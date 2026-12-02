package com.quy.toranoshop.taikhoan.service;

import com.quy.toranoshop.common.exception.AppException;
import com.quy.toranoshop.enums.ErrorCode;
import com.quy.toranoshop.taikhoan.dto.TaiKhoanResponse;
import com.quy.toranoshop.taikhoan.entity.TaiKhoan;
import com.quy.toranoshop.taikhoan.repository.TaiKhoanRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TaiKhoanService {

    private final TaiKhoanRepository taiKhoanRepository;

    public List<TaiKhoanResponse> getAll() {
        return taiKhoanRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public TaiKhoanResponse getById(Long maTaiKhoan) {
        TaiKhoan taiKhoan = taiKhoanRepository.findById(maTaiKhoan)
                .orElseThrow(() -> new AppException(ErrorCode.TAI_KHOAN_NOT_FOUND));
        return toResponse(taiKhoan);
    }

    public void delete(Long maTaiKhoan) {
        if (!taiKhoanRepository.existsById(maTaiKhoan)) {
            throw new AppException(ErrorCode.TAI_KHOAN_NOT_FOUND);
        }
        taiKhoanRepository.deleteById(maTaiKhoan);
    }

    private TaiKhoanResponse toResponse(TaiKhoan taiKhoan) {
        return TaiKhoanResponse.builder()
                .maTaiKhoan(taiKhoan.getMaTaiKhoan())
                .email(taiKhoan.getEmail())
                .loaiTaiKhoan(taiKhoan.getLoaiTaiKhoan())
                .build();
    }
}
