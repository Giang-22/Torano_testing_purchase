package com.quy.toranoshop.diachi.controller;

import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.diachi.dto.DiaChiResponse;
import com.quy.toranoshop.diachi.service.DiaChiService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dia-chi")
@RequiredArgsConstructor
public class DiaChiController {

    private final DiaChiService diaChiService;

    @GetMapping("/goi-y")
    public ApiResponse<List<DiaChiResponse>> layGoiYDiaChi(
            @RequestParam(value = "maTaiKhoan", required = false) Long maTaiKhoan) {
        return ApiResponse.success("Lấy danh sách địa chỉ gợi ý thành công", diaChiService.layGoiYDiaChi(maTaiKhoan));
    }
}
