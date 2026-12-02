package com.quy.toranoshop.danhmuc.controller;

import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.danhmuc.dto.DanhMucRequest;
import com.quy.toranoshop.danhmuc.dto.DanhMucResponse;
import com.quy.toranoshop.danhmuc.service.DanhMucService;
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
@RequestMapping("/api/danh-muc")
@RequiredArgsConstructor
public class DanhMucController {

    private final DanhMucService danhMucService;

    @GetMapping
    public ApiResponse<List<DanhMucResponse>> getAll() {
        return ApiResponse.success(danhMucService.getAll());
    }

    @GetMapping("/{maDanhMuc}")
    public ApiResponse<DanhMucResponse> getById(@PathVariable Long maDanhMuc) {
        return ApiResponse.success(danhMucService.getById(maDanhMuc));
    }

    @PostMapping
    public ApiResponse<DanhMucResponse> create(@RequestBody DanhMucRequest request) {
        return ApiResponse.success("Thêm mới danh mục thành công", danhMucService.create(request));
    }

    @PutMapping("/{maDanhMuc}")
    public ApiResponse<DanhMucResponse> update(@PathVariable Long maDanhMuc, @RequestBody DanhMucRequest request) {
        return ApiResponse.success("Cập nhật danh mục thành công", danhMucService.update(maDanhMuc, request));
    }

    @DeleteMapping("/{maDanhMuc}")
    public ApiResponse<Void> delete(@PathVariable Long maDanhMuc) {
        danhMucService.delete(maDanhMuc);
        return ApiResponse.success("Xóa danh mục thành công");
    }
}
