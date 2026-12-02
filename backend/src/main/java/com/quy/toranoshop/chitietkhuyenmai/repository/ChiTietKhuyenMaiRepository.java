package com.quy.toranoshop.chitietkhuyenmai.repository;

import com.quy.toranoshop.chitietkhuyenmai.entity.ChiTietKhuyenMai;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ChiTietKhuyenMaiRepository extends JpaRepository<ChiTietKhuyenMai, Long> {

    List<ChiTietKhuyenMai> findBySanPham_MaSanPham(Long maSanPham);

    @Query("SELECT ct FROM ChiTietKhuyenMai ct WHERE ct.sanPham.maSanPham = :maSanPham " +
            "AND ct.khuyenMai.ngayBatDau <= :now AND ct.khuyenMai.ngayKetThuc >= :now")
    Optional<ChiTietKhuyenMai> findActivePromotionForProduct(
            @Param("maSanPham") Long maSanPham,
            @Param("now") LocalDateTime now);

    @Query("SELECT ct FROM ChiTietKhuyenMai ct JOIN FETCH ct.khuyenMai JOIN FETCH ct.sanPham WHERE ct.khuyenMai.ngayBatDau <= :now AND ct.khuyenMai.ngayKetThuc >= :now")
    List<ChiTietKhuyenMai> findAllActivePromotions(@Param("now") LocalDateTime now);
}
