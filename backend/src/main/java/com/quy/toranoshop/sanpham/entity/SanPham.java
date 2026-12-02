package com.quy.toranoshop.sanpham.entity;

import com.quy.toranoshop.danhmuc.entity.DanhMuc;
import com.quy.toranoshop.enums.TinhTrang;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "SANPHAM")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SanPham {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaSanPham")
    private Long maSanPham;

    @Column(name = "TenSanPham", nullable = false)
    private String tenSanPham;

    @Enumerated(EnumType.STRING)
    @Column(name = "TinhTrang")
    @Builder.Default
    private TinhTrang tinhTrang = TinhTrang.DANG_BAN;

    @Column(name = "ThuongHieu")
    private String thuongHieu;

    @Lob
    @Column(name = "MoTa", columnDefinition = "LONGTEXT")
    private String moTa;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaDanhMuc", nullable = false)
    private DanhMuc danhMuc;
}
