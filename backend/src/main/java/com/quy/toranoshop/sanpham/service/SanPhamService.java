package com.quy.toranoshop.sanpham.service;

import com.quy.toranoshop.chitietsanpham.entity.ChiTietSanPham;
import com.quy.toranoshop.chitietsanpham.repository.ChiTietSanPhamRepository;
import com.quy.toranoshop.common.exception.AppException;
import com.quy.toranoshop.danhmuc.entity.DanhMuc;
import com.quy.toranoshop.danhmuc.repository.DanhMucRepository;
import com.quy.toranoshop.enums.ErrorCode;
import com.quy.toranoshop.enums.TinhTrang;
import com.quy.toranoshop.hinhanh.entity.HinhAnh;
import com.quy.toranoshop.hinhanh.repository.HinhAnhRepository;
import com.quy.toranoshop.kichthuoc.entity.KichThuoc;
import com.quy.toranoshop.kichthuoc.repository.KichThuocRepository;
import com.quy.toranoshop.mau.entity.Mau;
import com.quy.toranoshop.mau.repository.MauRepository;
import com.quy.toranoshop.sanpham.dto.SanPhamRequest;
import com.quy.toranoshop.sanpham.dto.SanPhamResponse;
import com.quy.toranoshop.sanpham.entity.SanPham;
import com.quy.toranoshop.sanpham.repository.SanPhamRepository;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import static com.quy.toranoshop.enums.ErrorCode.SAN_PHAM_NOT_FOUND;
import static com.quy.toranoshop.enums.TinhTrang.NGUNG_KINH_DOANH;

@Service
@RequiredArgsConstructor
public class SanPhamService {

    private final SanPhamRepository sanPhamRepository;
    private final HinhAnhRepository hinhAnhRepository;
    private final DanhMucRepository danhMucRepository;
    private final ChiTietSanPhamRepository chiTietSanPhamRepository;
    private final MauRepository mauRepository;
    private final KichThuocRepository kichThuocRepository;

    @Transactional(readOnly = true)
    public List<SanPhamResponse> getAllSanPham() {
        List<SanPham> sanPhamList = sanPhamRepository.findAllWithDanhMuc();
        List<HinhAnh> allImages = hinhAnhRepository.findAll();
        Map<Long, List<String>> imageMap = new HashMap<>();
        for (HinhAnh img : allImages) {
            if (img.getSanPham() != null) {
                imageMap.computeIfAbsent(img.getSanPham().getMaSanPham(), k -> new ArrayList<>()).add(img.getDuongDan());
            }
        }
        List<SanPhamResponse> sanPhams = new ArrayList<>();
        for (SanPham sanPham : sanPhamList) {
            List<String> imgs = imageMap.getOrDefault(sanPham.getMaSanPham(), Collections.emptyList());
            sanPhams.add(toResponseWithImages(sanPham, imgs));
        }
        return sanPhams;
    }

    @Transactional(readOnly = true)
    public SanPhamResponse getSanPhamById(Long maSanPham) {
        SanPham sanPham = sanPhamRepository.findById(maSanPham)
                .orElseThrow(() -> new AppException(SAN_PHAM_NOT_FOUND));
        return toResponse(sanPham);
    }

    @Transactional
    public SanPhamResponse createSanPham(SanPhamRequest request) {
        DanhMuc danhMuc = danhMucRepository.findById(request.getMaDanhMuc())
                .orElseThrow(() -> new AppException(ErrorCode.DANH_MUC_NOT_FOUND));
        SanPham sanPham = SanPham.builder()
                .tenSanPham(request.getTenSanPham())
                .thuongHieu(request.getThuongHieu())
                .moTa(request.getMoTa())
                .tinhTrang(request.getTinhTrang())
                .danhMuc(danhMuc)
                .build();
        SanPham savedSanPham = sanPhamRepository.save(sanPham);
        saveHinhAnhs(savedSanPham, request.getHinhAnh());
        return toResponse(savedSanPham);
    }

    public void restoreSanPham(Long id) {
        SanPham sanPham = sanPhamRepository.findById(id).orElseThrow(() -> new AppException(ErrorCode.SAN_PHAM_NOT_FOUND));
        sanPham.setTinhTrang(TinhTrang.DANG_BAN);
        sanPhamRepository.save(sanPham);
    }

    @Transactional
    public List<SanPhamResponse> importFromExcel(MultipartFile file) throws IOException {
        Map<String, SanPham> sanPhamMap = new LinkedHashMap<>();
        DataFormatter formatter = new DataFormatter();

        try (InputStream is = file.getInputStream();
             Workbook workbook = new XSSFWorkbook(is)) {

            Sheet sheet = workbook.getSheetAt(0);

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) {
                    continue;
                }

                String tenSanPham = formatter.formatCellValue(row.getCell(0)).trim();
                if (tenSanPham.isBlank()) {
                    continue;
                }

                String tenDanhMuc = formatter.formatCellValue(row.getCell(1)).trim();
                String thuongHieu = formatter.formatCellValue(row.getCell(2)).trim();
                String moTa = formatter.formatCellValue(row.getCell(3)).trim();
                String tenMau = formatter.formatCellValue(row.getCell(4)).trim();
                String tenKichThuoc = formatter.formatCellValue(row.getCell(5)).trim();

                int soLuongTon;
                try {
                    soLuongTon = Integer.parseInt(formatter.formatCellValue(row.getCell(6)).trim());
                } catch (Exception e) {
                    soLuongTon = 0;
                }

                BigDecimal donGia;
                try {
                    donGia = new BigDecimal(formatter.formatCellValue(row.getCell(7)).trim());
                } catch (Exception e) {
                    donGia = BigDecimal.ZERO;
                }

                String hinhAnhStr = formatter.formatCellValue(row.getCell(8)).trim();

                DanhMuc danhMuc = danhMucRepository.findByTenDanhMuc(tenDanhMuc)
                        .orElseGet(() -> danhMucRepository.save(DanhMuc.builder().tenDanhMuc(tenDanhMuc).build()));

                SanPham sanPham = sanPhamMap.get(tenSanPham);
                if (sanPham == null) {
                    final String desc = moTa;
                    final String brand = thuongHieu.isBlank() ? "TORANO" : thuongHieu;
                    sanPham = sanPhamRepository.findByTenSanPham(tenSanPham)
                            .orElseGet(() -> {
                                SanPham sp = SanPham.builder()
                                        .tenSanPham(tenSanPham)
                                        .thuongHieu(brand)
                                        .moTa(desc)
                                        .tinhTrang(TinhTrang.DANG_BAN)
                                        .danhMuc(danhMuc)
                                        .build();
                                return sanPhamRepository.save(sp);
                            });

                    if (!hinhAnhStr.isBlank()) {
                        List<String> urls = Arrays.asList(hinhAnhStr.split("[,;\\s]+"));
                        saveHinhAnhs(sanPham, urls);
                    }

                    sanPhamMap.put(tenSanPham, sanPham);
                }

                Mau mau = mauRepository.findByTenMau(tenMau)
                        .orElseGet(() -> mauRepository.save(Mau.builder().tenMau(tenMau).build()));

                KichThuoc kichThuoc = kichThuocRepository.findByTenKichThuoc(tenKichThuoc)
                        .orElseGet(() -> kichThuocRepository.save(KichThuoc.builder().tenKichThuoc(tenKichThuoc).build()));

                ChiTietSanPham chiTiet = ChiTietSanPham.builder()
                        .sanPham(sanPham)
                        .mau(mau)
                        .kichThuoc(kichThuoc)
                        .soLuongTon(soLuongTon)
                        .donGia(donGia)
                        .tinhTrang(TinhTrang.DANG_BAN)
                        .build();

                chiTietSanPhamRepository.save(chiTiet);
            }
        }

        List<SanPhamResponse> responses = new ArrayList<>();
        for (SanPham sp : sanPhamMap.values()) {
            responses.add(toResponse(sp));
        }
        return responses;
    }

    private void saveHinhAnhs(SanPham sanPham, List<String> urls) {
        if (urls == null || urls.isEmpty()) {
            return;
        }
        for (String url : urls) {
            if (url != null && !url.isBlank()) {
                HinhAnh hinhAnh = HinhAnh.builder()
                        .tenAnh(sanPham.getTenSanPham())
                        .duongDan(url.trim())
                        .sanPham(sanPham)
                        .build();
                hinhAnhRepository.save(hinhAnh);
            }
        }
    }

    @Transactional
    public SanPhamResponse updateSanPham(Long maSanPham, SanPhamRequest request) {
        SanPham sanPham = sanPhamRepository.findById(maSanPham)
                .orElseThrow(() -> new AppException(ErrorCode.SAN_PHAM_NOT_FOUND));
        if (request.getMaDanhMuc() != null) {
            DanhMuc danhMuc = danhMucRepository.findById(request.getMaDanhMuc())
                    .orElseThrow(() -> new AppException(ErrorCode.DANH_MUC_NOT_FOUND));
            sanPham.setDanhMuc(danhMuc);
        }
        sanPham.setTenSanPham(request.getTenSanPham());
        sanPham.setThuongHieu(request.getThuongHieu());
        sanPham.setMoTa(request.getMoTa());
        if (request.getTinhTrang() != null) {
            sanPham.setTinhTrang(request.getTinhTrang());
        }
        SanPham updatedSanPham = sanPhamRepository.save(sanPham);
        if (request.getHinhAnh() != null) {
            hinhAnhRepository.deleteBySanPham_MaSanPham(maSanPham);
            saveHinhAnhs(updatedSanPham, request.getHinhAnh());
        }
        return toResponse(updatedSanPham);
    }

    @Transactional
    public void deleteSanPham(Long maSanPham) {
        SanPham sanPham = sanPhamRepository.findById(maSanPham)
                .orElseThrow(() -> new AppException(SAN_PHAM_NOT_FOUND));
        sanPham.setTinhTrang(NGUNG_KINH_DOANH);
        sanPhamRepository.save(sanPham);
    }

    private SanPhamResponse toResponse(SanPham sanPham) {
        List<String> hinhAnhStr = new ArrayList<>();
        List<HinhAnh> hinhAnhList = hinhAnhRepository.findBySanPham_MaSanPham(sanPham.getMaSanPham());
        for (HinhAnh hinhAnh : hinhAnhList) {
            hinhAnhStr.add(hinhAnh.getDuongDan());
        }
        return toResponseWithImages(sanPham, hinhAnhStr);
    }

    private SanPhamResponse toResponseWithImages(SanPham sanPham, List<String> hinhAnhStr) {
        return SanPhamResponse.builder()
                .maSanPham(sanPham.getMaSanPham())
                .tenSanPham(sanPham.getTenSanPham())
                .tinhTrang(sanPham.getTinhTrang())
                .thuongHieu(sanPham.getThuongHieu())
                .moTa(sanPham.getMoTa())
                .maDanhMuc(sanPham.getDanhMuc().getMaDanhMuc())
                .tenDanhMuc(sanPham.getDanhMuc().getTenDanhMuc())
                .hinhAnh(hinhAnhStr)
                .build();
    }
}
