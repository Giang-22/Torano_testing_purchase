package com.quy.toranoshop.hinhanh.repository;

import com.quy.toranoshop.hinhanh.entity.HinhAnh;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HinhAnhRepository extends JpaRepository<HinhAnh, Long> {
    List<HinhAnh> findBySanPham_MaSanPham(Long maSanPham);
    void deleteBySanPham_MaSanPham(Long maSanPham);
}
