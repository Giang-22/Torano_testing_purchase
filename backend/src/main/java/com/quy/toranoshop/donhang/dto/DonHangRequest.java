package com.quy.toranoshop.donhang.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DonHangRequest {

    @NotBlank(message = "Họ và tên không được để trống")
    private String tenKhachHang;

    @NotBlank(message = "Số điện thoại không được để trống")
    @Pattern(regexp = "^[0-9]{10}$", message = "Số điện thoại phải gồm đúng 10 chữ số")
    private String soDienThoai;

    @Pattern(regexp = "^$|^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$", message = "Email phải đúng định dạng @domain.tail")
    private String email;

    @NotBlank(message = "Tỉnh/Thành phố không được để trống")
    private String tinhThanh;

    @NotBlank(message = "Quận/Huyện không được để trống")
    private String quanHuyen;

    @NotBlank(message = "Phường/Xã không được để trống")
    private String phuongXa;

    @NotBlank(message = "Địa chỉ chi tiết không được để trống")
    private String diaChiCuThe;

    private String ghiChu;

    @NotNull(message = "Phương thức vận chuyển không được để trống")
    private Long maPhuongThucVanChuyen;

    @NotNull(message = "Phương thức thanh toán không được để trống")
    private Long maPhuongThucThanhToan;

    private String maGiamGiaCode;

    private Long maTaiKhoan;

    private Boolean xoaKhoiGioHang;

    private Boolean daThanhToan;

    @NotEmpty(message = "Danh sách sản phẩm không được để trống")
    @Valid
    private List<DonHangItemRequest> items;
}
