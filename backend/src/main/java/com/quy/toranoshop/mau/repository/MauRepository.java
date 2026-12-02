package com.quy.toranoshop.mau.repository;

import com.quy.toranoshop.mau.entity.Mau;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MauRepository extends JpaRepository<Mau, Long> {

    Optional<Mau> findByTenMau(String tenMau);
}
