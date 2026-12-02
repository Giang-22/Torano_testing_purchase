package com.quy.toranoshop.phuongthucthanhtoan.controller;

import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.phuongthucthanhtoan.dto.PhuongThucThanhToanResponse;
import com.quy.toranoshop.phuongthucthanhtoan.service.PhuongThucThanhToanService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/phuong-thuc-thanh-toan")
@RequiredArgsConstructor
public class PhuongThucThanhToanController {

    private final PhuongThucThanhToanService phuongThucThanhToanService;

    @GetMapping
    public ApiResponse<List<PhuongThucThanhToanResponse>> layDanhSach() {
        return ApiResponse.success("Lấy danh sách phương thức thanh toán thành công", phuongThucThanhToanService.layDanhSach());
    }
}
