package com.quy.toranoshop.donhang.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DemoDonHangRunner implements ApplicationRunner {

    private final DemoDonHangSeeder demoDonHangSeeder;

    @Value("${app.demo-orders.enabled:true}")
    private boolean enabled;

    @Override
    public void run(ApplicationArguments args) {
        if (enabled) {
            demoDonHangSeeder.seedIfEmpty();
        }
    }
}
