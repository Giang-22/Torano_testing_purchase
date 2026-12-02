package com.quy.toranoshop.mau.controller;

import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.mau.dto.MauRequest;
import com.quy.toranoshop.mau.dto.MauResponse;
import com.quy.toranoshop.mau.service.MauService;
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
@RequestMapping("/api/mau")
@RequiredArgsConstructor
public class MauController {

    private final MauService mauService;

    @GetMapping
    public ApiResponse<List<MauResponse>> getAll() {
        return ApiResponse.success(mauService.getAll());
    }

    @GetMapping("/{maMau}")
    public ApiResponse<MauResponse> getById(@PathVariable Long maMau) {
        return ApiResponse.success(mauService.getById(maMau));
    }

    @PostMapping
    public ApiResponse<MauResponse> create(@RequestBody MauRequest request) {
        return ApiResponse.success("Thêm mới màu sắc thành công", mauService.create(request));
    }

    @PutMapping("/{maMau}")
    public ApiResponse<MauResponse> update(@PathVariable Long maMau, @RequestBody MauRequest request) {
        return ApiResponse.success("Cập nhật màu sắc thành công", mauService.update(maMau, request));
    }

    @DeleteMapping("/{maMau}")
    public ApiResponse<Void> delete(@PathVariable Long maMau) {
        mauService.delete(maMau);
        return ApiResponse.success("Xóa màu sắc thành công");
    }
}
