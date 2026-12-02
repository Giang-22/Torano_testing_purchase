package com.quy.toranoshop.phuongthucvanchuyen.controller;

import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.phuongthucvanchuyen.dto.PhuongThucVanChuyenResponse;
import com.quy.toranoshop.phuongthucvanchuyen.service.PhuongThucVanChuyenService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/phuong-thuc-van-chuyen")
@RequiredArgsConstructor
public class PhuongThucVanChuyenController {

    private final PhuongThucVanChuyenService phuongThucVanChuyenService;

    @GetMapping
    public ApiResponse<List<PhuongThucVanChuyenResponse>> layDanhSach() {
        return ApiResponse.success("Lấy danh sách phương thức vận chuyển thành công", phuongThucVanChuyenService.layDanhSach());
    }
}
