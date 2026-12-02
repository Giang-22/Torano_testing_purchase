package com.quy.toranoshop.phuongthucthanhtoan.service;

import com.quy.toranoshop.phuongthucthanhtoan.dto.PhuongThucThanhToanResponse;
import com.quy.toranoshop.phuongthucthanhtoan.repository.PhuongThucThanhToanRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PhuongThucThanhToanService {

    private final PhuongThucThanhToanRepository phuongThucThanhToanRepository;

    public List<PhuongThucThanhToanResponse> layDanhSach() {
        return phuongThucThanhToanRepository.findAll().stream()
                .map(item -> PhuongThucThanhToanResponse.builder()
                        .maPhuongThucThanhToan(item.getMaPhuongThucThanhToan())
                        .tenPhuongThucThanhToan(item.getTenPhuongThucThanhToan())
                        .build())
                .toList();
    }
}
