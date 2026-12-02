const columnLettersToIndex = (cellRef) => {
  if (!cellRef) return -1
  const match = String(cellRef).match(/^[A-Za-z]+/)
  if (!match) return -1
  const letters = match[0].toUpperCase()
  let index = 0
  for (let i = 0; i < letters.length; i += 1) {
    index = index * 26 + (letters.charCodeAt(i) - 64)
  }
  return index - 1
}

const inflateRawBytes = async (compressedBytes) => {
  const ds = new DecompressionStream('deflate-raw')
  const writer = ds.writable.getWriter()
  writer.write(compressedBytes)
  writer.close()

  const reader = ds.readable.getReader()
  const chunks = []
  let totalLength = 0

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    totalLength += value.length
  }

  const output = new Uint8Array(totalLength)
  let offset = 0
  for (const chunk of chunks) {
    output.set(chunk, offset)
    offset += chunk.length
  }
  return output
}

const extractZipEntries = async (arrayBuffer) => {
  const bytes = new Uint8Array(arrayBuffer)
  const view = new DataView(arrayBuffer)
  const decoder = new TextDecoder('utf-8')

  let eocdOffset = -1
  const minEocdSearch = Math.max(0, bytes.length - 65557)
  for (let i = bytes.length - 22; i >= minEocdSearch; i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i
      break
    }
  }

  if (eocdOffset === -1) {
    throw new Error('File không đúng định dạng Excel (.xlsx)')
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true)
  const centralDirOffset = view.getUint32(eocdOffset + 16, true)

  const entries = new Map()
  let ptr = centralDirOffset

  for (let i = 0; i < totalEntries; i += 1) {
    if (ptr + 46 > bytes.length || view.getUint32(ptr, true) !== 0x02014b50) {
      break
    }
    const compressionMethod = view.getUint16(ptr + 10, true)
    const compressedSize = view.getUint32(ptr + 20, true)
    const fileNameLen = view.getUint16(ptr + 28, true)
    const extraLen = view.getUint16(ptr + 30, true)
    const commentLen = view.getUint16(ptr + 32, true)
    const localHeaderOffset = view.getUint32(ptr + 42, true)

    const fileName = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + fileNameLen))

    entries.set(fileName, {
      compressionMethod,
      compressedSize,
      localHeaderOffset,
    })

    ptr += 46 + fileNameLen + extraLen + commentLen
  }

  const readEntryText = async (entryName) => {
    const info = entries.get(entryName)
    if (!info) return null
    const localOff = info.localHeaderOffset
    if (localOff + 30 > bytes.length || view.getUint32(localOff, true) !== 0x04034b50) {
      return null
    }
    const localNameLen = view.getUint16(localOff + 26, true)
    const localExtraLen = view.getUint16(localOff + 28, true)
    const dataStart = localOff + 30 + localNameLen + localExtraLen
    const rawSlice = bytes.subarray(dataStart, dataStart + info.compressedSize)

    if (info.compressionMethod === 0) {
      return decoder.decode(rawSlice)
    }
    if (info.compressionMethod === 8) {
      const inflated = await inflateRawBytes(rawSlice)
      return decoder.decode(inflated)
    }
    throw new Error(`Phương thức nén không hỗ trợ (${info.compressionMethod})`)
  }

  return {
    entryNames: Array.from(entries.keys()),
    readEntryText,
  }
}

const getElementsByLocalName = (root, localName) => {
  const result = []
  const all = root.getElementsByTagName('*')
  for (let i = 0; i < all.length; i += 1) {
    const el = all[i]
    const elLocal = el.localName || el.tagName.split(':').pop()
    if (elLocal === localName) {
      result.push(el)
    }
  }
  return result
}

const parseSharedStrings = (xmlText) => {
  if (!xmlText) return []
  const parser = new DOMParser()
  const doc = parser.parseFromString(xmlText, 'application/xml')
  const siNodes = getElementsByLocalName(doc, 'si')
  return siNodes.map((si) => {
    const tNodes = getElementsByLocalName(si, 't')
    return tNodes.map((t) => t.textContent || '').join('')
  })
}

const parseSheetRows = (xmlText, sharedStrings) => {
  if (!xmlText) return []
  const parser = new DOMParser()
  const doc = parser.parseFromString(xmlText, 'application/xml')
  const rowNodes = getElementsByLocalName(doc, 'row')
  const rows = []

  for (let rIdx = 0; rIdx < rowNodes.length; rIdx += 1) {
    const rowEl = rowNodes[rIdx]
    const rowNumberAttr = Number(rowEl.getAttribute('r')) || rIdx + 1
    const cellNodes = getElementsByLocalName(rowEl, 'c')
    const cells = []
    let fallbackCol = 0

    for (let cIdx = 0; cIdx < cellNodes.length; cIdx += 1) {
      const cellEl = cellNodes[cIdx]
      const ref = cellEl.getAttribute('r')
      const colIndex = ref ? columnLettersToIndex(ref) : fallbackCol
      fallbackCol = colIndex + 1

      const cellType = cellEl.getAttribute('t') || ''
      let textValue = ''

      if (cellType === 'inlineStr') {
        const tNodes = getElementsByLocalName(cellEl, 't')
        textValue = tNodes.map((t) => t.textContent || '').join('')
      } else {
        const vNodes = getElementsByLocalName(cellEl, 'v')
        const rawVal = vNodes.length > 0 ? vNodes[0].textContent || '' : ''
        if (cellType === 's') {
          const strIdx = Number(rawVal)
          textValue = sharedStrings[strIdx] !== undefined ? sharedStrings[strIdx] : rawVal
        } else if (cellType === 'b') {
          textValue = rawVal === '1' ? 'TRUE' : 'FALSE'
        } else {
          textValue = rawVal
        }
      }

      if (colIndex >= 0) {
        cells[colIndex] = String(textValue).trim()
      }
    }

    rows.push({
      excelRowNumber: rowNumberAttr,
      cells,
    })
  }

  return rows
}

export const parseProductExcelFile = async (
  file,
  { existingProducts = [], existingCategories = [], existingMaus = [], existingKichThuocs = [] } = {}
) => {
  const arrayBuffer = await file.arrayBuffer()
  const { entryNames, readEntryText } = await extractZipEntries(arrayBuffer)

  const sharedStringsXml = await readEntryText('xl/sharedStrings.xml')
  const sharedStrings = parseSharedStrings(sharedStringsXml)

  const sheetEntryName =
    entryNames.find((name) => name === 'xl/worksheets/sheet1.xml') ||
    entryNames
      .filter((name) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(name))
      .sort()[0]

  if (!sheetEntryName) {
    throw new Error('Không tìm thấy trang tính (Worksheet) nào trong file Excel')
  }

  const sheetXml = await readEntryText(sheetEntryName)
  const allRows = parseSheetRows(sheetXml, sharedStrings)

  if (allRows.length <= 1) {
    throw new Error('File Excel không có dòng dữ liệu sản phẩm nào (bắt đầu từ dòng 2)')
  }

  const existingProductNameSet = new Set(
    existingProducts.map((p) => (p.tenSanPham || '').trim().toLowerCase())
  )
  const existingCategoryNameSet = new Set(
    existingCategories.map((c) => (c.tenDanhMuc || '').trim().toLowerCase())
  )
  const existingMauNameSet = new Set(
    existingMaus.map((m) => (m.tenMau || '').trim().toLowerCase())
  )
  const existingSizeNameSet = new Set(
    existingKichThuocs.map((k) => (k.tenKichThuoc || '').trim().toLowerCase())
  )

  const headerCells = allRows[0]?.cells || []
  const dataRows = allRows.slice(1)

  const productMap = new Map()
  const warnings = []
  const newCategories = new Set()
  const newColors = new Set()
  const newSizes = new Set()

  let validRowCount = 0
  let skippedBlankRows = 0
  let totalStock = 0

  dataRows.forEach((rowObj) => {
    const c = rowObj.cells
    const tenSanPham = (c[0] || '').trim()
    if (!tenSanPham) {
      skippedBlankRows += 1
      return
    }

    validRowCount += 1
    const tenDanhMuc = (c[1] || '').trim()
    const rawThuongHieu = (c[2] || '').trim()
    const thuongHieu = rawThuongHieu || 'TORANO'
    const moTa = (c[3] || '').trim()
    const tenMau = (c[4] || '').trim()
    const tenKichThuoc = (c[5] || '').trim()
    const rawSoLuong = (c[6] || '').trim()
    const rawDonGia = (c[7] || '').trim()
    const hinhAnhStr = (c[8] || '').trim()

    const parsedSoLuong = Number.parseInt(rawSoLuong, 10)
    const soLuongTon = Number.isNaN(parsedSoLuong) ? 0 : parsedSoLuong

    const parsedDonGia = Number(rawDonGia)
    const donGia = Number.isNaN(parsedDonGia) ? 0 : parsedDonGia

    const rowWarnings = []
    if (!tenDanhMuc) {
      rowWarnings.push('Thiếu tên danh mục')
    }
    if (!tenMau) {
      rowWarnings.push('Thiếu màu sắc')
    }
    if (!tenKichThuoc) {
      rowWarnings.push('Thiếu kích thước')
    }
    if (Number.isNaN(parsedSoLuong) || soLuongTon < 0) {
      rowWarnings.push(`Số lượng tồn không hợp lệ ("${rawSoLuong || 'trống'}") → mặc định 0`)
    }
    if (Number.isNaN(parsedDonGia) || donGia <= 0) {
      rowWarnings.push(`Đơn giá bằng 0 hoặc không hợp lệ ("${rawDonGia || 'trống'}")`)
    }

    if (rowWarnings.length > 0) {
      warnings.push({
        excelRowNumber: rowObj.excelRowNumber,
        tenSanPham,
        messages: rowWarnings,
      })
    }

    if (tenDanhMuc && !existingCategoryNameSet.has(tenDanhMuc.toLowerCase())) {
      newCategories.add(tenDanhMuc)
    }
    if (tenMau && !existingMauNameSet.has(tenMau.toLowerCase())) {
      newColors.add(tenMau)
    }
    if (tenKichThuoc && !existingSizeNameSet.has(tenKichThuoc.toLowerCase())) {
      newSizes.add(tenKichThuoc)
    }

    if (!productMap.has(tenSanPham)) {
      const imageUrls = hinhAnhStr
        ? hinhAnhStr
            .split(/[,;\s]+/)
            .map((u) => u.trim())
            .filter(Boolean)
        : []

      const isExistingInDb = existingProductNameSet.has(tenSanPham.toLowerCase())

      productMap.set(tenSanPham, {
        tenSanPham,
        tenDanhMuc: tenDanhMuc || 'Chưa phân loại',
        isNewCategory: Boolean(
          tenDanhMuc && !existingCategoryNameSet.has(tenDanhMuc.toLowerCase())
        ),
        thuongHieu,
        moTa,
        hinhAnh: imageUrls,
        isExistingInDb,
        variants: [],
      })
    }

    const productEntry = productMap.get(tenSanPham)
    productEntry.variants.push({
      excelRowNumber: rowObj.excelRowNumber,
      tenMau: tenMau || '(Trống)',
      isNewMau: Boolean(tenMau && !existingMauNameSet.has(tenMau.toLowerCase())),
      tenKichThuoc: tenKichThuoc || '(Trống)',
      isNewKichThuoc: Boolean(
        tenKichThuoc && !existingSizeNameSet.has(tenKichThuoc.toLowerCase())
      ),
      soLuongTon,
      donGia,
      rowWarnings,
    })

    totalStock += soLuongTon
  })

  const products = Array.from(productMap.values()).map((p, index) => {
    const productStock = p.variants.reduce((sum, v) => sum + v.soLuongTon, 0)
    const prices = p.variants.map((v) => v.donGia).filter((val) => val > 0)
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0
    const hasWarning = p.variants.some((v) => v.rowWarnings.length > 0)

    return {
      ...p,
      previewIndex: index + 1,
      totalStock: productStock,
      minPrice,
      maxPrice,
      hasWarning,
    }
  })

  if (products.length === 0) {
    throw new Error('Không tìm thấy sản phẩm hợp lệ nào trong file Excel')
  }

  return {
    fileName: file.name,
    fileSize: file.size,
    headerCells,
    totalRowsRead: validRowCount,
    skippedBlankRows,
    totalProducts: products.length,
    newProductCount: products.filter((p) => !p.isExistingInDb).length,
    existingProductCount: products.filter((p) => p.isExistingInDb).length,
    totalVariants: validRowCount,
    totalStock,
    newCategories: Array.from(newCategories),
    newColors: Array.from(newColors),
    newSizes: Array.from(newSizes),
    warnings,
    products,
  }
}
