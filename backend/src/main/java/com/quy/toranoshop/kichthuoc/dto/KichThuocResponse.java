package com.quy.toranoshop.kichthuoc.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KichThuocResponse {
    private Long maKichThuoc;
    private String tenKichThuoc;
}
