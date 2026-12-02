package com.quy.toranoshop.sanpham.controller;

import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.sanpham.dto.SanPhamRequest;
import com.quy.toranoshop.sanpham.dto.SanPhamResponse;
import com.quy.toranoshop.sanpham.service.SanPhamService;
import java.io.IOException;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/san-pham")
@RequiredArgsConstructor
public class SanPhamController {

    private final SanPhamService sanPhamService;

    @GetMapping
    public ApiResponse<List<SanPhamResponse>> getAll() {
        return ApiResponse.success(sanPhamService.getAllSanPham());
    }

    @GetMapping("/{maSanPham}")
    public ApiResponse<SanPhamResponse> getById(@PathVariable Long maSanPham) {
        return ApiResponse.success(sanPhamService.getSanPhamById(maSanPham));
    }

    @PostMapping
    public ApiResponse<SanPhamResponse> create(@RequestBody SanPhamRequest request) {
        return ApiResponse.success("Thêm mới sản phẩm thành công", sanPhamService.createSanPham(request));
    }

    @PostMapping(value = "/import-excel", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<List<SanPhamResponse>> importExcel(@RequestParam("file") MultipartFile file) throws IOException {
        return ApiResponse.success("Import sản phẩm từ Excel thành công", sanPhamService.importFromExcel(file));
    }

    @PutMapping("/{maSanPham}")
    public ApiResponse<SanPhamResponse> update(@PathVariable Long maSanPham, @RequestBody SanPhamRequest request) {
        return ApiResponse.success("Cập nhật sản phẩm thành công", sanPhamService.updateSanPham(maSanPham, request));
    }

    @PutMapping("/restore/{maSanPham}")
    public ApiResponse<SanPhamResponse> restore(@PathVariable Long maSanPham) {
        sanPhamService.restoreSanPham(maSanPham);
        return ApiResponse.success("Sản phẩm đã được bán");
    }

    @DeleteMapping("/{maSanPham}")
    public ApiResponse<Void> delete(@PathVariable Long maSanPham) {
        sanPhamService.deleteSanPham(maSanPham);
        return ApiResponse.success("Xóa sản phẩm thành công");
    }
}
