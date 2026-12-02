package com.quy.toranoshop.diachi.service;

import com.quy.toranoshop.diachi.dto.DiaChiResponse;
import com.quy.toranoshop.diachi.entity.DiaChi;
import com.quy.toranoshop.diachi.repository.DiaChiRepository;
import com.quy.toranoshop.donhang.entity.DonHang;
import com.quy.toranoshop.donhang.repository.DonHangRepository;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DiaChiService {

    private final DonHangRepository donHangRepository;
    private final DiaChiRepository diaChiRepository;

    public List<DiaChiResponse> layGoiYDiaChi(Long maTaiKhoan) {
        List<DiaChiResponse> ketQua = new ArrayList<>();
        Set<String> daCo = new HashSet<>();

        if (maTaiKhoan != null) {
            List<DonHang> danhSachDonHang = donHangRepository.findByKhachHang_TaiKhoan_MaTaiKhoanOrderByNgayLapDesc(maTaiKhoan);
            for (DonHang dh : danhSachDonHang) {
                themDonHangVaoGoiY(dh, ketQua, daCo);
            }

            List<DiaChi> danhSachDiaChi = diaChiRepository.findByKhachHang_TaiKhoan_MaTaiKhoan(maTaiKhoan);
            for (DiaChi dc : danhSachDiaChi) {
                themDiaChiVaoGoiY(dc, ketQua, daCo);
            }
        }

        return ketQua;
    }

    private void themDonHangVaoGoiY(DonHang dh, List<DiaChiResponse> ketQua, Set<String> daCo) {
        if (dh.getDiaChi() == null || dh.getDiaChi().getDiaChiCuThe() == null || dh.getDiaChi().getDiaChiCuThe().isBlank()) {
            return;
        }

        String fullAddress = dh.getDiaChi().getDiaChiCuThe().trim();
        String tenKhachHang = dh.getKhachHang() != null && dh.getKhachHang().getTenKhachHang() != null
                ? dh.getKhachHang().getTenKhachHang().trim() : "";
        String soDienThoai = dh.getKhachHang() != null && dh.getKhachHang().getSoDienThoai() != null
                ? dh.getKhachHang().getSoDienThoai().trim() : "";
        String email = dh.getKhachHang() != null && dh.getKhachHang().getEmail() != null
                ? dh.getKhachHang().getEmail().trim() : "";

        String key = (tenKhachHang + "|" + soDienThoai + "|" + fullAddress).toLowerCase();
        if (daCo.contains(key)) {
            return;
        }
        daCo.add(key);

        ketQua.add(phanRaDiaChi(dh.getDiaChi().getMaDiaChi(), tenKhachHang, soDienThoai, email, fullAddress));
    }

    private void themDiaChiVaoGoiY(DiaChi dc, List<DiaChiResponse> ketQua, Set<String> daCo) {
        if (dc.getDiaChiCuThe() == null || dc.getDiaChiCuThe().isBlank()) {
            return;
        }

        String fullAddress = dc.getDiaChiCuThe().trim();
        String tenKhachHang = dc.getKhachHang() != null && dc.getKhachHang().getTenKhachHang() != null
                ? dc.getKhachHang().getTenKhachHang().trim() : "";
        String soDienThoai = dc.getKhachHang() != null && dc.getKhachHang().getSoDienThoai() != null
                ? dc.getKhachHang().getSoDienThoai().trim() : "";
        String email = dc.getKhachHang() != null && dc.getKhachHang().getEmail() != null
                ? dc.getKhachHang().getEmail().trim() : "";

        String key = (tenKhachHang + "|" + soDienThoai + "|" + fullAddress).toLowerCase();
        if (daCo.contains(key)) {
            return;
        }
        daCo.add(key);

        ketQua.add(phanRaDiaChi(dc.getMaDiaChi(), tenKhachHang, soDienThoai, email, fullAddress));
    }

    private DiaChiResponse phanRaDiaChi(Long id, String ten, String sdt, String email, String diaChiDayDu) {
        String[] parts = diaChiDayDu.split(",");
        for (int i = 0; i < parts.length; i++) {
            parts[i] = parts[i].trim();
        }

        String tinhThanh = "";
        String quanHuyen = "";
        String phuongXa = "";
        String diaChiCuThe = diaChiDayDu;

        if (parts.length >= 4) {
            tinhThanh = parts[parts.length - 1];
            quanHuyen = parts[parts.length - 2];
            phuongXa = parts[parts.length - 3];
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < parts.length - 3; i++) {
                if (sb.length() > 0) sb.append(", ");
                sb.append(parts[i]);
            }
            diaChiCuThe = sb.toString();
        } else if (parts.length == 3) {
            tinhThanh = parts[2];
            quanHuyen = parts[1];
            phuongXa = parts[0];
            diaChiCuThe = parts[0];
        }

        return DiaChiResponse.builder()
                .id(id)
                .tenKhachHang(ten)
                .soDienThoai(sdt)
                .email(email)
                .tinhThanh(tinhThanh)
                .quanHuyen(quanHuyen)
                .phuongXa(phuongXa)
                .diaChiCuThe(diaChiCuThe)
                .diaChiDayDu(diaChiDayDu)
                .build();
    }
}
