package com.quy.toranoshop.khachhang.repository;

import com.quy.toranoshop.khachhang.entity.KhachHang;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface KhachHangRepository extends JpaRepository<KhachHang, Long> {
    Optional<KhachHang> findFirstByTaiKhoan_MaTaiKhoan(Long maTaiKhoan);
    List<KhachHang> findByTaiKhoan_MaTaiKhoan(Long maTaiKhoan);
    Optional<KhachHang> findFirstByEmail(String email);
    List<KhachHang> findByEmail(String email);
    List<KhachHang> findBySoDienThoai(String soDienThoai);
}
