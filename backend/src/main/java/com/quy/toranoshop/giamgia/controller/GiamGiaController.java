package com.quy.toranoshop.giamgia.controller;

import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.giamgia.dto.GiamGiaResponse;
import com.quy.toranoshop.giamgia.service.GiamGiaService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/giam-gia")
@RequiredArgsConstructor
public class GiamGiaController {

    private final GiamGiaService giamGiaService;

    @GetMapping
    public ApiResponse<List<GiamGiaResponse>> layDanhSachGiamGia() {
        return ApiResponse.success("Lấy danh sách mã giảm giá thành công", giamGiaService.layDanhSachGiamGia());
    }
}
