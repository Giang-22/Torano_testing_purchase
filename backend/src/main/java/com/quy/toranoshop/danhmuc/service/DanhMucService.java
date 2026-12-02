package com.quy.toranoshop.danhmuc.service;

import com.quy.toranoshop.common.exception.AppException;
import com.quy.toranoshop.danhmuc.dto.DanhMucRequest;
import com.quy.toranoshop.danhmuc.dto.DanhMucResponse;
import com.quy.toranoshop.danhmuc.entity.DanhMuc;
import com.quy.toranoshop.danhmuc.repository.DanhMucRepository;
import com.quy.toranoshop.enums.ErrorCode;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DanhMucService {

    private final DanhMucRepository danhMucRepository;

    public List<DanhMucResponse> getAll() {
        return danhMucRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public DanhMucResponse getById(Long maDanhMuc) {
        DanhMuc danhMuc = danhMucRepository.findById(maDanhMuc)
                .orElseThrow(() -> new AppException(ErrorCode.DANH_MUC_NOT_FOUND));
        return toResponse(danhMuc);
    }

    public DanhMucResponse create(DanhMucRequest request) {
        DanhMuc danhMuc = DanhMuc.builder()
                .tenDanhMuc(request.getTenDanhMuc())
                .build();
        return toResponse(danhMucRepository.save(danhMuc));
    }

    public DanhMucResponse update(Long maDanhMuc, DanhMucRequest request) {
        DanhMuc danhMuc = danhMucRepository.findById(maDanhMuc)
                .orElseThrow(() -> new AppException(ErrorCode.DANH_MUC_NOT_FOUND));
        danhMuc.setTenDanhMuc(request.getTenDanhMuc());
        return toResponse(danhMucRepository.save(danhMuc));
    }

    public void delete(Long maDanhMuc) {
        if (!danhMucRepository.existsById(maDanhMuc)) {
            throw new AppException(ErrorCode.DANH_MUC_NOT_FOUND);
        }
        danhMucRepository.deleteById(maDanhMuc);
    }

    private DanhMucResponse toResponse(DanhMuc danhMuc) {
        return DanhMucResponse.builder()
                .maDanhMuc(danhMuc.getMaDanhMuc())
                .tenDanhMuc(danhMuc.getTenDanhMuc())
                .build();
    }
}
