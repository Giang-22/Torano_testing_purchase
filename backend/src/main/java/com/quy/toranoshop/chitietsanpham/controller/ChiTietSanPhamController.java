package com.quy.toranoshop.chitietsanpham.controller;

import com.quy.toranoshop.chitietsanpham.dto.ChiTietSPUpdateRq;
import com.quy.toranoshop.chitietsanpham.dto.ChiTietSanPhamRequest;
import com.quy.toranoshop.chitietsanpham.dto.ChiTietSanPhamResponse;
import com.quy.toranoshop.chitietsanpham.service.ChiTietSanPhamService;
import com.quy.toranoshop.common.dto.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/chi-tiet-san-pham")
public class ChiTietSanPhamController {

    private final ChiTietSanPhamService chiTietSanPhamService;

    @GetMapping
    public ApiResponse<List<ChiTietSanPhamResponse>> getAll() {
        return ApiResponse.success("Lấy danh sách biến thể thành công", chiTietSanPhamService.getAllChiTietSanPham());
    }

    @GetMapping("/{id}")
    public ApiResponse<ChiTietSanPhamResponse> getById(@PathVariable Long id) {
        return ApiResponse.success(chiTietSanPhamService.getChiTietSanPhambyId(id));
    }

    @GetMapping("/san-pham/{maSanPham}")
    public ApiResponse<List<ChiTietSanPhamResponse>> getByMaSanPham(@PathVariable Long maSanPham) {
        return ApiResponse.success("Lấy danh sách biến thể theo sản phẩm thành công", chiTietSanPhamService.getChiTietSanPhamByMaSanPham(maSanPham));
    }

    @PostMapping
    public ApiResponse<ChiTietSanPhamResponse> create(@Valid @RequestBody ChiTietSanPhamRequest request) {
        return ApiResponse.success("Thêm biến thể thành công", chiTietSanPhamService.createChiTietSanPham(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<ChiTietSanPhamResponse> update(@Valid @PathVariable Long id, @RequestBody ChiTietSPUpdateRq request) {
        return ApiResponse.success("Cập nhật biến thể thành công", chiTietSanPhamService.updateChiTietSanPham(id, request));
    }

    @PutMapping("/restore/{id}")
    public ApiResponse<ChiTietSanPhamResponse> restore(@PathVariable Long id) {
        chiTietSanPhamService.restoreChiTietSanPham(id);
        return ApiResponse.success("Biến thể đã được bán lại");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<?> delete(@PathVariable Long id) {
        chiTietSanPhamService.deleteChiTietSanPham(id);
        return ApiResponse.success("Xoá biến thể thành công");
    }
}
