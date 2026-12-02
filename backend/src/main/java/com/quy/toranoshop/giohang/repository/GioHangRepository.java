package com.quy.toranoshop.giohang.repository;

import com.quy.toranoshop.giohang.entity.GioHang;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GioHangRepository extends JpaRepository<GioHang, Long> {
    Optional<GioHang> findByKhachHang_MaKhachHang(Long maKhachHang);
    Optional<GioHang> findByKhachHang_TaiKhoan_MaTaiKhoan(Long maTaiKhoan);
}
