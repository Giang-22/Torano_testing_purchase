package com.quy.toranoshop.taikhoan.controller;

import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.taikhoan.dto.TaiKhoanResponse;
import com.quy.toranoshop.taikhoan.service.TaiKhoanService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tai-khoan")
@RequiredArgsConstructor
public class TaiKhoanController {

    private final TaiKhoanService taiKhoanService;

    @GetMapping
    public ApiResponse<List<TaiKhoanResponse>> getAll() {
        return ApiResponse.success(taiKhoanService.getAll());
    }

    @GetMapping("/{maTaiKhoan}")
    public ApiResponse<TaiKhoanResponse> getById(@PathVariable Long maTaiKhoan) {
        return ApiResponse.success(taiKhoanService.getById(maTaiKhoan));
    }

    @DeleteMapping("/{maTaiKhoan}")
    public ApiResponse<Void> delete(@PathVariable Long maTaiKhoan) {
        taiKhoanService.delete(maTaiKhoan);
        return ApiResponse.success("Xóa tài khoản thành công");
    }
}
