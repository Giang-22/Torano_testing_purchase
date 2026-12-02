package com.quy.toranoshop.khuyenmai.repository;

import com.quy.toranoshop.khuyenmai.entity.KhuyenMai;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface KhuyenMaiRepository extends JpaRepository<KhuyenMai, Long> {

    @Query("SELECT km FROM KhuyenMai km WHERE km.ngayBatDau <= :now AND km.ngayKetThuc >= :now")
    List<KhuyenMai> findActivePromotions(@Param("now") LocalDateTime now);
}
