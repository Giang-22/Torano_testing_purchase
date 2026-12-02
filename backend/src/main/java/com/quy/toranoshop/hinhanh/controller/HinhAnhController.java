package com.quy.toranoshop.hinhanh.controller;

import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.hinhanh.service.UploadImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/hinh-anh")
@RequiredArgsConstructor
public class HinhAnhController {

    private final UploadImageService uploadImageService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<List<String>> uploadImages(@RequestParam("files") MultipartFile[] files) throws IOException {
        List<String> imageUrls = uploadImageService.uploadMultipleFiles(files);
        return ApiResponse.<List<String>>builder()
                .code(1000)
                .message("Tải ảnh lên Cloudinary thành công")
                .data(imageUrls)
                .build();
    }
}
