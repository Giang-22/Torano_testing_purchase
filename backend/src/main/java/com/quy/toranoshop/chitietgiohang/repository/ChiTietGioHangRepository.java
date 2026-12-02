package com.quy.toranoshop.chitietgiohang.repository;

import com.quy.toranoshop.chitietgiohang.entity.ChiTietGioHang;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ChiTietGioHangRepository extends JpaRepository<ChiTietGioHang, Long> {
    List<ChiTietGioHang> findByGioHang_MaGioHang(Long maGioHang);
    Optional<ChiTietGioHang> findByGioHang_MaGioHangAndChiTietSanPham_Id(Long maGioHang, Long chiTietSanPhamId);
    void deleteByGioHang_MaGioHang(Long maGioHang);
    void deleteByIdInAndGioHang_MaGioHang(List<Long> ids, Long maGioHang);
}
