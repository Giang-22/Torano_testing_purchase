package com.quy.toranoshop.donhang.controller;

import com.quy.toranoshop.auth.service.AuthSessionService;
import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.common.exception.AppException;
import com.quy.toranoshop.donhang.dto.DonHangRequest;
import com.quy.toranoshop.donhang.dto.DonHangAdminFilterRequest;
import com.quy.toranoshop.donhang.dto.DonHangResponse;
import com.quy.toranoshop.donhang.service.DonHangService;
import com.quy.toranoshop.enums.ErrorCode;
import com.quy.toranoshop.enums.LoaiTaiKhoan;
import com.quy.toranoshop.taikhoan.entity.TaiKhoan;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/don-hang")
@RequiredArgsConstructor
public class DonHangController {

    private final DonHangService donHangService;
    private final AuthSessionService authSessionService;

    @PostMapping
    public ApiResponse<DonHangResponse> taoDonHang(
            @Valid @RequestBody DonHangRequest request,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        TaiKhoan account = requireAuthenticated(authorization);
        request.setMaTaiKhoan(account.getMaTaiKhoan());
        return ApiResponse.success("Đặt hàng thành công", donHangService.taoDonHang(request));
    }

    @GetMapping("/{id:\\d+}")
    public ApiResponse<DonHangResponse> layChiTietDonHang(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        TaiKhoan account = requireAuthenticated(authorization);
        return ApiResponse.success(donHangService.layChiTietDonHangCuaTaiKhoan(id, account.getMaTaiKhoan()));
    }

    @PatchMapping("/{id:\\d+}/huy")
    public ApiResponse<DonHangResponse> huyDonHang(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        TaiKhoan account = requireAuthenticated(authorization);
        return ApiResponse.success("Đã hủy đơn hàng thành công", donHangService.huyDonHangCuaTaiKhoan(id, account.getMaTaiKhoan()));
    }

    @GetMapping
    public ApiResponse<List<DonHangResponse>> layLichSuDonHang(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        TaiKhoan account = requireAuthenticated(authorization);
        return ApiResponse.success(donHangService.layLichSuDonHangCuaTaiKhoan(account.getMaTaiKhoan()));
    }

    @GetMapping("/admin")
    public ApiResponse<List<DonHangResponse>> layTatCaDonHangAdmin(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(value = "filterStatuses", required = false) Boolean filterStatuses,
            @RequestParam(value = "statuses", required = false) List<String> statuses,
            @RequestParam(value = "filterPayments", required = false) Boolean filterPayments,
            @RequestParam(value = "paid", required = false) List<Boolean> paid,
            @RequestParam(value = "dateFrom", required = false) java.time.LocalDate dateFrom,
            @RequestParam(value = "dateTo", required = false) java.time.LocalDate dateTo,
            @RequestParam(value = "keyword", required = false) String keyword,
            @RequestParam(value = "filterProvinces", required = false) Boolean filterProvinces,
            @RequestParam(value = "provinceAliases", required = false) List<String> provinceAliases) {
        requireAdmin(authorization);
        DonHangAdminFilterRequest filters = new DonHangAdminFilterRequest();
        filters.setFilterStatuses(filterStatuses);
        filters.setStatuses(statuses);
        filters.setFilterPayments(filterPayments);
        filters.setPaid(paid);
        filters.setDateFrom(dateFrom);
        filters.setDateTo(dateTo);
        filters.setKeyword(keyword);
        filters.setFilterProvinces(filterProvinces);
        filters.setProvinceAliases(provinceAliases);
        return ApiResponse.success(donHangService.layTatCaDonHangAdmin(filters));
    }

    @PatchMapping("/admin/{id}/duyet")
    public ApiResponse<DonHangResponse> duyetDonHangAdmin(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        requireAdmin(authorization);
        return ApiResponse.success("Đã duyệt đơn hàng", donHangService.duyetDonHangAdmin(id));
    }

    @DeleteMapping("/admin/{id}")
    public ApiResponse<Void> xoaDonHangAdmin(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        requireAdmin(authorization);
        donHangService.xoaDonHangAdmin(id);
        return ApiResponse.success("Đã xóa đơn hàng và hoàn lại tồn kho", null);
    }

    private void requireAdmin(String authorization) {
        TaiKhoan account = requireAuthenticated(authorization);
        if (account.getLoaiTaiKhoan() != LoaiTaiKhoan.QUAN_TRI) {
            throw new AppException(ErrorCode.FORBIDDEN);
        }
    }

    private TaiKhoan requireAuthenticated(String authorization) {
        if (authorization == null || !authorization.regionMatches(true, 0, "Bearer ", 0, 7)) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }

        String token = authorization.substring(7).trim();
        TaiKhoan account = authSessionService.findAccount(token)
                .orElseThrow(() -> new AppException(ErrorCode.UNAUTHENTICATED));
        return account;
    }
}
