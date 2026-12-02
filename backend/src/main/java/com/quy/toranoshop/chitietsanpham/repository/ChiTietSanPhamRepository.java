package com.quy.toranoshop.chitietsanpham.repository;

import com.quy.toranoshop.chitietsanpham.entity.ChiTietSanPham;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ChiTietSanPhamRepository extends JpaRepository<ChiTietSanPham, Long> {

    List<ChiTietSanPham> findBySanPham_MaSanPham(Long maSanPham);

    @Query("SELECT c FROM ChiTietSanPham c JOIN FETCH c.sanPham JOIN FETCH c.mau JOIN FETCH c.kichThuoc")
    List<ChiTietSanPham> findAllWithDetails();

    @Query("SELECT c FROM ChiTietSanPham c JOIN FETCH c.sanPham JOIN FETCH c.mau JOIN FETCH c.kichThuoc WHERE c.sanPham.maSanPham = :maSanPham")
    List<ChiTietSanPham> findBySanPham_MaSanPhamWithDetails(@Param("maSanPham") Long maSanPham);
}
