package com.quy.toranoshop.danhmuc.dto;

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
public class DanhMucResponse {

    private Long maDanhMuc;
    private String tenDanhMuc;
}
