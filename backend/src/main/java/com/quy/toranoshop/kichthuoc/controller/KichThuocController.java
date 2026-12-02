package com.quy.toranoshop.kichthuoc.controller;

import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.kichthuoc.dto.KichThuocRequest;
import com.quy.toranoshop.kichthuoc.dto.KichThuocResponse;
import com.quy.toranoshop.kichthuoc.service.KichThuocService;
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
@RequestMapping("/api/kich-thuoc")
@RequiredArgsConstructor
public class KichThuocController {

    private final KichThuocService kichThuocService;

    @GetMapping
    public ApiResponse<List<KichThuocResponse>> getAll() {
        return ApiResponse.success(kichThuocService.getAll());
    }

    @GetMapping("/{maKichThuoc}")
    public ApiResponse<KichThuocResponse> getById(@PathVariable Long maKichThuoc) {
        return ApiResponse.success(kichThuocService.getById(maKichThuoc));
    }

    @PostMapping
    public ApiResponse<KichThuocResponse> create(@RequestBody KichThuocRequest request) {
        return ApiResponse.success("Thêm mới kích thước thành công", kichThuocService.create(request));
    }

    @PutMapping("/{maKichThuoc}")
    public ApiResponse<KichThuocResponse> update(@PathVariable Long maKichThuoc, @RequestBody KichThuocRequest request) {
        return ApiResponse.success("Cập nhật kích thước thành công", kichThuocService.update(maKichThuoc, request));
    }

    @DeleteMapping("/{maKichThuoc}")
    public ApiResponse<Void> delete(@PathVariable Long maKichThuoc) {
        kichThuocService.delete(maKichThuoc);
        return ApiResponse.success("Xóa kích thước thành công");
    }
}
