package com.quy.toranoshop.chitietsanpham.entity;

import com.quy.toranoshop.enums.TinhTrang;
import com.quy.toranoshop.kichthuoc.entity.KichThuoc;
import com.quy.toranoshop.mau.entity.Mau;
import com.quy.toranoshop.sanpham.entity.SanPham;
import jakarta.persistence.*;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "CHITIETSANPHAM")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChiTietSanPham {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaSanPham", nullable = false)
    private SanPham sanPham;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaMau", nullable = false)
    private Mau mau;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaKichThuoc", nullable = false)
    private KichThuoc kichThuoc;

    @Builder.Default
    @Column(name = "SoLuongTon", nullable = false)
    private Integer soLuongTon = 0;

    @Column(name = "DonGia", nullable = false)
    private BigDecimal donGia;

    @Column(name = "TinhTrang")
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private TinhTrang tinhTrang = TinhTrang.DANG_BAN;
}
