package com.quy.toranoshop.kichthuoc.service;

import com.quy.toranoshop.common.exception.AppException;
import com.quy.toranoshop.enums.ErrorCode;
import com.quy.toranoshop.kichthuoc.dto.KichThuocRequest;
import com.quy.toranoshop.kichthuoc.dto.KichThuocResponse;
import com.quy.toranoshop.kichthuoc.entity.KichThuoc;
import com.quy.toranoshop.kichthuoc.repository.KichThuocRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class KichThuocService {

    private final KichThuocRepository kichThuocRepository;

    public List<KichThuocResponse> getAll() {
        return kichThuocRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public KichThuocResponse getById(Long maKichThuoc) {
        KichThuoc kichThuoc = kichThuocRepository.findById(maKichThuoc)
                .orElseThrow(() -> new AppException(ErrorCode.KICH_THUOC_NOT_FOUND));
        return toResponse(kichThuoc);
    }

    public KichThuocResponse create(KichThuocRequest request) {
        KichThuoc kichThuoc = KichThuoc.builder()
                .tenKichThuoc(request.getTenKichThuoc())
                .build();
        return toResponse(kichThuocRepository.save(kichThuoc));
    }

    public KichThuocResponse update(Long maKichThuoc, KichThuocRequest request) {
        KichThuoc kichThuoc = kichThuocRepository.findById(maKichThuoc)
                .orElseThrow(() -> new AppException(ErrorCode.KICH_THUOC_NOT_FOUND));
        kichThuoc.setTenKichThuoc(request.getTenKichThuoc());
        return toResponse(kichThuocRepository.save(kichThuoc));
    }

    public void delete(Long maKichThuoc) {
        if (!kichThuocRepository.existsById(maKichThuoc)) {
            throw new AppException(ErrorCode.KICH_THUOC_NOT_FOUND);
        }
        kichThuocRepository.deleteById(maKichThuoc);
    }

    private KichThuocResponse toResponse(KichThuoc kichThuoc) {
        return KichThuocResponse.builder()
                .maKichThuoc(kichThuoc.getMaKichThuoc())
                .tenKichThuoc(kichThuoc.getTenKichThuoc())
                .build();
    }
}
