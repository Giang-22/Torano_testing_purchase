package com.quy.toranoshop.enums;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {
    UNCATEGORIZED_EXCEPTION(9999, "Lỗi hệ thống không xác định", HttpStatus.INTERNAL_SERVER_ERROR),
    DANH_MUC_NOT_FOUND(1001, "Không tìm thấy danh mục", HttpStatus.NOT_FOUND),
    DANH_MUC_EXISTED(1002, "Mã danh mục đã tồn tại", HttpStatus.BAD_REQUEST),
    MAU_NOT_FOUND(1003, "Không tìm thấy màu sắc", HttpStatus.NOT_FOUND),
    MAU_EXISTED(1004, "Mã màu sắc đã tồn tại", HttpStatus.BAD_REQUEST),
    KICH_THUOC_NOT_FOUND(1005, "Không tìm thấy kích thước", HttpStatus.NOT_FOUND),
    KICH_THUOC_EXISTED(1006, "Mã kích thước đã tồn tại", HttpStatus.BAD_REQUEST),
    TAI_KHOAN_NOT_FOUND(1007, "Không tìm thấy tài khoản", HttpStatus.NOT_FOUND),
    TAI_KHOAN_EXISTED(1008, "Mã tài khoản đã tồn tại", HttpStatus.BAD_REQUEST),
    EMAIL_EXISTED(1009, "Email đã được sử dụng", HttpStatus.BAD_REQUEST),
    SAI_MAT_KHAU(1010, "Mật khẩu không chính xác", HttpStatus.BAD_REQUEST),
    SAN_PHAM_NOT_FOUND(1011, "Không tìm thấy sản phẩm", HttpStatus.NOT_FOUND),
    SAN_PHAM_EXISTED(1012, "Mã sản phẩm đã tồn tại", HttpStatus.BAD_REQUEST),
    CHI_TIET_SAN_PHAM_NOT_FOUND(1013, "Không tìm thấy biến thể", HttpStatus.NOT_FOUND),
    HINH_ANH_EXISTED(1014, "Mã hình ảnh đã tồn tại", HttpStatus.BAD_REQUEST),
    INVALID_PRODUCT_DATA(1015, "Dữ liệu sản phẩm không hợp lệ", HttpStatus.BAD_REQUEST),
    GIO_HANG_NOT_FOUND(1016, "Không tìm thấy giỏ hàng", HttpStatus.NOT_FOUND),
    CHI_TIET_GIO_HANG_NOT_FOUND(1017, "Sản phẩm không có trong giỏ hàng", HttpStatus.NOT_FOUND),
    SO_LUONG_TON_KHONG_DU(1018, "Không đủ số lượng tồn kho", HttpStatus.BAD_REQUEST),
    VUOT_QUA_SO_LUONG_TON(1019, "Vượt quá số lượng tồn kho khả dụng", HttpStatus.BAD_REQUEST),
    KHACH_HANG_NOT_FOUND(1020, "Không tìm thấy thông tin khách hàng", HttpStatus.NOT_FOUND),
    UNAUTHENTICATED(1021, "Vui lòng đăng nhập để sử dụng tính năng này", HttpStatus.UNAUTHORIZED),
    DON_HANG_NOT_FOUND(1022, "Không tìm thấy đơn hàng", HttpStatus.NOT_FOUND),
    PHUONG_THUC_THANH_TOAN_NOT_FOUND(1023, "Không tìm thấy phương thức thanh toán", HttpStatus.NOT_FOUND),
    PHUONG_THUC_VAN_CHUYEN_NOT_FOUND(1024, "Không tìm thấy phương thức vận chuyển", HttpStatus.NOT_FOUND),
    GIAM_GIA_NOT_FOUND(1025, "Mã giảm giá không hợp lệ", HttpStatus.NOT_FOUND),
    GIAM_GIA_HET_LUOT(1026, "Mã giảm giá đã hết lượt sử dụng", HttpStatus.BAD_REQUEST),
    GIAM_GIA_CHUA_DU_DIEU_KIEN(1027, "Đơn hàng chưa đạt giá trị tối thiểu để áp dụng mã giảm giá này", HttpStatus.BAD_REQUEST),
    GIAM_GIA_CHUA_DEN_NGAY(1028, "Mã giảm giá chưa thể sử dụng", HttpStatus.BAD_REQUEST),
    GIAM_GIA_DA_HET_HAN(1029, "Mã giảm giá đã hết hạn sử dụng", HttpStatus.BAD_REQUEST),
    FORBIDDEN(1030, "Bạn không có quyền thực hiện thao tác này", HttpStatus.FORBIDDEN),
    DON_HANG_STATE_CONFLICT(1031, "Trạng thái đơn hàng không cho phép thao tác này", HttpStatus.CONFLICT);

    private final int code;
    private final String message;
    private final HttpStatus httpStatus;

    ErrorCode(int code, String message, HttpStatus httpStatus) {
        this.code = code;
        this.message = message;
        this.httpStatus = httpStatus;
    }
}
