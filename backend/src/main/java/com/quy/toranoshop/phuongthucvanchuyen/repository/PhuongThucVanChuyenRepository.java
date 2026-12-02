package com.quy.toranoshop.phuongthucvanchuyen.repository;

import com.quy.toranoshop.phuongthucvanchuyen.entity.PhuongThucVanChuyen;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PhuongThucVanChuyenRepository extends JpaRepository<PhuongThucVanChuyen, Long> {
}
