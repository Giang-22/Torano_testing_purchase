package com.quy.toranoshop.phuongthucvanchuyen.service;

import com.quy.toranoshop.phuongthucvanchuyen.dto.PhuongThucVanChuyenResponse;
import com.quy.toranoshop.phuongthucvanchuyen.repository.PhuongThucVanChuyenRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PhuongThucVanChuyenService {

    private final PhuongThucVanChuyenRepository phuongThucVanChuyenRepository;

    public List<PhuongThucVanChuyenResponse> layDanhSach() {
        return phuongThucVanChuyenRepository.findAll().stream()
                .map(item -> PhuongThucVanChuyenResponse.builder()
                        .maPhuongThucVanChuyen(item.getMaPhuongThucVanChuyen())
                        .tenPhuongThucVanChuyen(item.getTenPhuongThucVanChuyen())
                        .phiVanChuyen(item.getPhiVanChuyen())
                        .build())
                .toList();
    }
}
