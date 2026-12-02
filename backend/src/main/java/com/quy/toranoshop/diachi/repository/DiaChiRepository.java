package com.quy.toranoshop.diachi.repository;

import com.quy.toranoshop.diachi.entity.DiaChi;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DiaChiRepository extends JpaRepository<DiaChi, Long> {
    List<DiaChi> findByKhachHang_MaKhachHang(Long maKhachHang);
    List<DiaChi> findByKhachHang_TaiKhoan_MaTaiKhoan(Long maTaiKhoan);
}
