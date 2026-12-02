package com.quy.toranoshop.donhang.repository;

import com.quy.toranoshop.donhang.entity.DonHang;
import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface DonHangRepository extends JpaRepository<DonHang, Long>, JpaSpecificationExecutor<DonHang> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM DonHang d WHERE d.maDonHang = :maDonHang")
    Optional<DonHang> findByIdForUpdate(@Param("maDonHang") Long maDonHang);

    List<DonHang> findByKhachHang_MaKhachHangOrderByNgayLapDesc(Long maKhachHang);
    List<DonHang> findByKhachHang_TaiKhoan_MaTaiKhoanOrderByNgayLapDesc(Long maTaiKhoan);
    List<DonHang> findByKhachHang_EmailOrderByNgayLapDesc(String email);
    List<DonHang> findByKhachHang_SoDienThoaiOrderByNgayLapDesc(String soDienThoai);

    @Query("SELECT d FROM DonHang d WHERE " +
            "(:maTaiKhoan IS NOT NULL AND d.khachHang.taiKhoan.maTaiKhoan = :maTaiKhoan) " +
            "OR (:email IS NOT NULL AND d.khachHang.email = :email) " +
            "OR (:soDienThoai IS NOT NULL AND d.khachHang.soDienThoai = :soDienThoai) " +
            "ORDER BY d.ngayLap DESC")
    List<DonHang> findUserOrders(
            @Param("maTaiKhoan") Long maTaiKhoan,
            @Param("email") String email,
            @Param("soDienThoai") String soDienThoai);
}
