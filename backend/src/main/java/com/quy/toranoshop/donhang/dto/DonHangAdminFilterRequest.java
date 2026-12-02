package com.quy.toranoshop.donhang.dto;

import java.time.LocalDate;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DonHangAdminFilterRequest {
    private Boolean filterStatuses;
    private List<String> statuses;
    private Boolean filterPayments;
    private List<Boolean> paid;
    private LocalDate dateFrom;
    private LocalDate dateTo;
    private String keyword;
    private Boolean filterProvinces;
    private List<String> provinceAliases;
}
