package com.quy.toranoshop.phuongthucthanhtoan.repository;

import com.quy.toranoshop.phuongthucthanhtoan.entity.PhuongThucThanhToan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PhuongThucThanhToanRepository extends JpaRepository<PhuongThucThanhToan, Long> {
}
