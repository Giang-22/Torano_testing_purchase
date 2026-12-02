package com.quy.toranoshop.giohang.controller;

import com.quy.toranoshop.chitietgiohang.dto.ChiTietGioHangRequest;
import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.giohang.dto.GioHangResponse;
import com.quy.toranoshop.giohang.service.GioHangService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/gio-hang")
@RequiredArgsConstructor
public class GioHangController {

    private final GioHangService gioHangService;

    @GetMapping
    public ApiResponse<GioHangResponse> layGioHang(@RequestParam(value = "maTaiKhoan", required = false) Long maTaiKhoan) {
        return ApiResponse.success(gioHangService.layGioHang(maTaiKhoan));
    }

    @GetMapping("/count")
    public ApiResponse<Integer> demSoLuong(@RequestParam(value = "maTaiKhoan", required = false) Long maTaiKhoan) {
        return ApiResponse.success(gioHangService.demSoLuong(maTaiKhoan));
    }

    @PostMapping("/items")
    public ApiResponse<GioHangResponse> themSanPham(
            @RequestParam(value = "maTaiKhoan", required = false) Long maTaiKhoan,
            @RequestBody ChiTietGioHangRequest request) {
        return ApiResponse.success("Thêm sản phẩm vào giỏ hàng thành công", gioHangService.themSanPham(maTaiKhoan, request));
    }

    @PutMapping("/items/{id}")
    public ApiResponse<GioHangResponse> capNhatSoLuong(
            @PathVariable("id") Long id,
            @RequestParam(value = "maTaiKhoan", required = false) Long maTaiKhoan,
            @RequestBody ChiTietGioHangRequest request) {
        return ApiResponse.success("Cập nhật số lượng thành công", gioHangService.capNhatSoLuong(maTaiKhoan, id, request.getSoLuong()));
    }

    @DeleteMapping("/items/{id}")
    public ApiResponse<GioHangResponse> xoaSanPham(
            @PathVariable("id") Long id,
            @RequestParam(value = "maTaiKhoan", required = false) Long maTaiKhoan) {
        return ApiResponse.success("Đã xóa sản phẩm khỏi giỏ hàng", gioHangService.xoaSanPham(maTaiKhoan, id));
    }

    @DeleteMapping("/items/selected")
    public ApiResponse<GioHangResponse> xoaCacMucDaChon(
            @RequestParam(value = "maTaiKhoan", required = false) Long maTaiKhoan,
            @RequestBody List<Long> itemIds) {
        return ApiResponse.success("Đã xóa các sản phẩm được chọn", gioHangService.xoaCacMucDaChon(maTaiKhoan, itemIds));
    }

    @DeleteMapping("/clear")
    public ApiResponse<GioHangResponse> xoaToanBoGio(
            @RequestParam(value = "maTaiKhoan", required = false) Long maTaiKhoan) {
        return ApiResponse.success("Đã dọn sạch giỏ hàng", gioHangService.xoaToanBoGio(maTaiKhoan));
    }
}
