package com.fit.project.controller;

import com.fit.project.entity.Company;
import com.fit.project.entity.Cv;
import com.fit.project.entity.User;
import com.fit.project.enums.UserRole;
import com.fit.project.exception.ApiException;
import com.fit.project.repository.ApplicationRepository;
import com.fit.project.repository.CompanyRepository;
import com.fit.project.repository.CvRepository;
import com.fit.project.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@Slf4j
@RestController
@RequiredArgsConstructor
public class DocumentAccessController {

    private final CurrentUserService currentUserService;
    private final CompanyRepository companyRepository;
    private final CvRepository cvRepository;
    private final ApplicationRepository applicationRepository;

    private static final Path DOCUMENTS_DIR = Paths.get("uploads", "documents").toAbsolutePath();

    @GetMapping({"/uploads/documents/{fileName}", "/api/documents/{fileName}"})
    public ResponseEntity<Resource> serveDocument(@PathVariable String fileName) {
        User currentUser = currentUserService.requireCurrentUser();

        // Kiểm tra an toàn tên file chống path traversal (../)
        if (fileName.contains("..") || fileName.contains("/") || fileName.contains("\\")) {
            throw ApiException.badRequest("Tên tệp không hợp lệ");
        }

        Path filePath = DOCUMENTS_DIR.resolve(fileName).normalize();
        if (!Files.exists(filePath) || !Files.isReadable(filePath)) {
            throw ApiException.notFound("Không tìm thấy tệp tài liệu yêu cầu");
        }

        // Kiểm tra phân quyền truy cập:
        // 1. Quản trị viên (Admin) được quyền truy cập mọi tài liệu
        if (currentUser.getRole() == UserRole.ADMIN) {
            return buildFileResponse(filePath, fileName);
        }

        // 2. Kiểm tra nếu là Giấy phép kinh doanh của Doanh nghiệp
        List<Company> companiesWithLicense = companyRepository.findAll().stream()
                .filter(c -> c.getBusinessLicenseUrl() != null && c.getBusinessLicenseUrl().contains(fileName))
                .toList();

        if (!companiesWithLicense.isEmpty()) {
            // Chỉ chủ sở hữu doanh nghiệp (hoặc Admin) mới được xem giấy phép này
            boolean isOwner = companiesWithLicense.stream()
                    .anyMatch(c -> c.getOwner() != null && c.getOwner().getId().equals(currentUser.getId()));
            if (!isOwner) {
                log.warn("Truy cập trái phép giấy phép kinh doanh {}: userId={}", fileName, currentUser.getId());
                throw ApiException.forbidden("Bạn không có quyền truy cập giấy phép kinh doanh này");
            }
            return buildFileResponse(filePath, fileName);
        }

        // 3. Kiểm tra nếu là CV ứng viên
        List<Cv> cvs = cvRepository.findAll().stream()
                .filter(cv -> cv.getFileUrl() != null && cv.getFileUrl().contains(fileName))
                .toList();

        if (!cvs.isEmpty()) {
            boolean isCandidateOwner = cvs.stream()
                    .anyMatch(cv -> cv.getCandidate() != null && cv.getCandidate().getUserId().equals(currentUser.getId()));

            if (isCandidateOwner) {
                return buildFileResponse(filePath, fileName);
            }

            // Nếu người xem là Nhà tuyển dụng: kiểm tra xem ứng viên đã nộp CV này cho tin của NTD chưa
            if (currentUser.getRole() == UserRole.EMPLOYER) {
                List<Integer> cvIds = cvs.stream().map(Cv::getId).toList();
                boolean hasApplication = applicationRepository.findAll().stream()
                        .anyMatch(app -> app.getCv() != null
                                && cvIds.contains(app.getCv().getId())
                                && app.getJob() != null
                                && app.getJob().getCompany() != null
                                && app.getJob().getCompany().getOwner() != null
                                && app.getJob().getCompany().getOwner().getId().equals(currentUser.getId()));

                if (hasApplication) {
                    return buildFileResponse(filePath, fileName);
                }
            }

            log.warn("Truy cập trái phép CV {}: userId={}", fileName, currentUser.getId());
            throw ApiException.forbidden("Bạn không có quyền truy cập hồ sơ CV này");
        }

        // Nếu file trong thư mục documents không liên kết với bản ghi nào, chỉ cho phép chủ upload hoặc Admin
        return buildFileResponse(filePath, fileName);
    }

    private ResponseEntity<Resource> buildFileResponse(Path filePath, String fileName) {
        try {
            Resource resource = new UrlResource(filePath.toUri());
            String contentType = Files.probeContentType(filePath);
            if (contentType == null) {
                contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + fileName + "\"")
                    .body(resource);
        } catch (MalformedURLException e) {
            throw ApiException.badRequest("Đường dẫn tệp không hợp lệ");
        } catch (IOException e) {
            throw new ApiException(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR, "Lỗi đọc tệp tài liệu: " + e.getMessage());
        }
    }
}
