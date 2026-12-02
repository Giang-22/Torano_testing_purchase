package com.quy.toranoshop.chitietdonhang.repository;

import com.quy.toranoshop.chitietdonhang.entity.ChiTietDonHang;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ChiTietDonHangRepository extends JpaRepository<ChiTietDonHang, Long> {
    List<ChiTietDonHang> findByDonHang_MaDonHang(Long maDonHang);
}
