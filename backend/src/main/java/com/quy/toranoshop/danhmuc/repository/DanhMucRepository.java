package com.quy.toranoshop.danhmuc.repository;

import com.quy.toranoshop.danhmuc.entity.DanhMuc;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DanhMucRepository extends JpaRepository<DanhMuc, Long> {

    Optional<DanhMuc> findByTenDanhMuc(String tenDanhMuc);
}
