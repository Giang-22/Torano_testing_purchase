package com.quy.toranoshop.kichthuoc.repository;

import com.quy.toranoshop.kichthuoc.entity.KichThuoc;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface KichThuocRepository extends JpaRepository<KichThuoc, Long> {

    Optional<KichThuoc> findByTenKichThuoc(String tenKichThuoc);
}
