import { api } from '../../services/api'
import { seedSoMiProducts } from '../../data/seedSoMiProducts'

const COLOR_HEX_BY_NAME = {
  'xam nhat': '#c5cbd0',
  den: '#202124',
  darknavy: '#263548',
  trang: '#f4f4f4',
  'trang kem': '#e9dfca',
  'xam cat nhat': '#c5c2b5',
  'xam dam': '#686b70',
  'hong dat': '#bd786e',
  'xanh da troi': '#91aec9',
  'nau nhat': '#b49a7d',
  'trang kem dam': '#ded3bd',
  'xam reu nhat': '#a4aa9c',
  'xam reu': '#818a7d',
  'phoi trang - xanh navy': 'linear-gradient(135deg, #f4f4f4 0 48%, #263548 52% 100%)',
  'phoi den - trang': 'linear-gradient(135deg, #202124 0 48%, #f4f4f4 52% 100%)',
  nau: '#75513e',
  xam: '#8a8f95',
  'xanh navy': '#263548',
  'xanh da dam': '#244a6b',
  'dark navy': '#263548',
  'xanh reu dam': '#465444',
  'xanh reu': '#68775d',
  'dusty blue': '#829caf',
  'grey sand': '#c5bfae',
  'xanh da troi phai': '#a4bbce',
  be: '#d8c8aa',
  'xanh da 2': '#315b7c',
  'xanh da 1': '#789ab4',
  'nau reu nhat': '#9a8e76',
  'nau nhat 2': '#c0a282',
  'xam be': '#b1aa9a',
  'nau dam': '#563b30',
  'phoi nau nhat - den': 'linear-gradient(135deg, #b49a7d 0 48%, #202124 52% 100%)',
}

// Keep these IDs aligned with the color records in torano_seed_full_system.sql.
const COLOR_HEX_BY_ID = {
  1: '#c5cbd0', 2: '#202124', 3: '#263548', 4: '#f4f4f4',
  5: '#e9dfca', 6: '#c5c2b5', 7: '#686b70', 8: '#bd786e',
  9: '#91aec9', 10: '#b49a7d', 11: '#ded3bd', 12: '#a4aa9c',
  13: '#818a7d',
  14: 'linear-gradient(135deg, #f4f4f4 0 48%, #263548 52% 100%)',
  15: 'linear-gradient(135deg, #202124 0 48%, #f4f4f4 52% 100%)',
  16: '#75513e', 17: '#8a8f95', 18: '#263548', 19: '#244a6b',
  20: '#263548', 21: '#465444', 22: '#68775d', 23: '#829caf',
  24: '#c5bfae', 25: '#a4bbce', 26: '#263548', 27: '#d8c8aa',
  28: '#315b7c', 29: '#789ab4', 30: '#9a8e76', 31: '#c0a282',
  32: '#b1aa9a', 33: '#563b30',
  34: 'linear-gradient(135deg, #b49a7d 0 48%, #202124 52% 100%)',
}

export function getColorHex(name, id) {
  if (COLOR_HEX_BY_ID[id]) return COLOR_HEX_BY_ID[id]

  const normalizedName = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')

  return COLOR_HEX_BY_NAME[normalizedName] || '#8b9096'
}

export async function getHomeProductsByCategory(categoryId) {
  try {
    const [productsResponse, variantsResponse] = await Promise.all([
      api.get('/san-pham'),
      api.get('/chi-tiet-san-pham'),
    ])

    const variantsByProduct = new Map()
    for (const variant of variantsResponse.data || []) {
      const variants = variantsByProduct.get(variant.maSanPham) || []
      variants.push(variant)
      variantsByProduct.set(variant.maSanPham, variants)
    }

    const matchedProducts = (productsResponse.data || [])
      .filter((product) => Number(product.maDanhMuc) === Number(categoryId))
      .map((product) => {
        const variants = variantsByProduct.get(product.maSanPham) || []
        const availableVariants = variants.filter((variant) => variant.tinhTrang !== 'NGUNG_KINH_DOANH')
        const prices = availableVariants.map((variant) => variant.donGia).filter((price) => price != null).map(Number).filter(Number.isFinite)
        const oldPrices = availableVariants.map((variant) => variant.giaGoc).filter((price) => price != null).map(Number).filter(Number.isFinite)
        const colors = [...new Map(availableVariants
          .filter((variant) => variant.tenMau)
          .map((variant) => [variant.maMau, { id: variant.maMau, name: variant.tenMau }])).values()]
        const sizeIds = Object.fromEntries(availableVariants.map((variant) => [variant.tenKichThuoc, variant.maKichThuoc]))

        return {
          id: product.maSanPham,
          name: product.tenSanPham,
          img: product.hinhAnh?.[0] || '',
          price: prices.length ? Math.min(...prices) : null,
          oldPrice: oldPrices.length ? Math.max(...oldPrices) : null,
          sizes: [...new Set(availableVariants.map((variant) => variant.tenKichThuoc).filter(Boolean))],
          sizeIds,
          variants: availableVariants,
          colors: colors.map((color) => ({ ...color, hex: getColorHex(color.name, color.id) })),
        }
      })

    if (matchedProducts.length) return matchedProducts
  } catch {
    // Keep this homepage category populated while the product SQL seed is absent.
  }

  return Number(categoryId) === 2 ? seedSoMiProducts : []
}

export async function getHomeSaleProducts() {
  const [productsResponse, variantsResponse] = await Promise.all([
    api.get('/san-pham'),
    api.get('/chi-tiet-san-pham'),
  ])

  const variantsByProduct = new Map()
  for (const variant of variantsResponse.data || []) {
    if (!variant.coKhuyenMai || variant.tinhTrang === 'NGUNG_KINH_DOANH' || Number(variant.soLuongTon) <= 0) continue
    const variants = variantsByProduct.get(variant.maSanPham) || []
    variants.push(variant)
    variantsByProduct.set(variant.maSanPham, variants)
  }

  return (productsResponse.data || [])
    .filter((product) => product.tinhTrang !== 'NGUNG_KINH_DOANH' && variantsByProduct.has(product.maSanPham))
    .map((product) => {
      const variants = variantsByProduct.get(product.maSanPham)
      const prices = variants.map((variant) => Number(variant.donGia)).filter(Number.isFinite)
      const oldPrices = variants.map((variant) => Number(variant.giaGoc)).filter(Number.isFinite)
      const firstVariant = variants[0]
      const colors = [...new Map(variants
        .filter((variant) => variant.tenMau)
        .map((variant) => [variant.maMau, { id: variant.maMau, name: variant.tenMau }])).values()]

      return {
        id: product.maSanPham,
        name: product.tenSanPham,
        img: product.hinhAnh?.[0] || '',
        price: prices.length ? Math.min(...prices) : null,
        oldPrice: oldPrices.length ? Math.min(...oldPrices) : null,
        sizes: [...new Set(variants.map((variant) => variant.tenKichThuoc).filter(Boolean))],
        sizeIds: Object.fromEntries(variants.map((variant) => [variant.tenKichThuoc, variant.maKichThuoc])),
        variants,
        colors: colors.map((color) => ({ ...color, hex: getColorHex(color.name, color.id) })),
        discount: Number(firstVariant.phanTramGiam) || 0,
        tag: 'SALE HOT',
        note: `Đang giảm giá · Còn ${variants.reduce((total, variant) => total + Number(variant.soLuongTon || 0), 0)} sản phẩm`,
      }
    })
}
