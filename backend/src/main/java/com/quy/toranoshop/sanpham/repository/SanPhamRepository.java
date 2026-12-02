package com.quy.toranoshop.sanpham.repository;

import com.quy.toranoshop.sanpham.entity.SanPham;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface SanPhamRepository extends JpaRepository<SanPham, Long> {

    @Query("SELECT s FROM SanPham s JOIN FETCH s.danhMuc")
    List<SanPham> findAllWithDanhMuc();

    Optional<SanPham> findByTenSanPham(String tenSanPham);
}
