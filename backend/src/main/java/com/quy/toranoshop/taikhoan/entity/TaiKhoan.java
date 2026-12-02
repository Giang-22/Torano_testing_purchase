package com.quy.toranoshop.taikhoan.entity;

import com.quy.toranoshop.enums.LoaiTaiKhoan;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "TAIKHOAN")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaiKhoan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaTaiKhoan")
    private Long maTaiKhoan;

    @Column(name = "Email")
    private String email;

    @Column(name = "MatKhau", nullable = false)
    private String matKhau;

    @Enumerated(EnumType.STRING)
    @Column(name = "LoaiTaiKhoan")
    private LoaiTaiKhoan loaiTaiKhoan;
}
