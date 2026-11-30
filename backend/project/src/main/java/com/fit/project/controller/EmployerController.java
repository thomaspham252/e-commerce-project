package com.fit.project.controller;

import com.fit.project.dto.CompanyResponse;
import com.fit.project.dto.JobResponse;
import com.fit.project.dto.common.PageResponse;
import com.fit.project.dto.company.CompanyReviewResponse;
import com.fit.project.dto.company.CreateReplyRequest;
import com.fit.project.dto.company.EmployerReviewsSummaryResponse;
import com.fit.project.dto.employer.*;
import com.fit.project.entity.User;
import com.fit.project.enums.ApplicationStatus;
import com.fit.project.enums.JobStatus;
import com.fit.project.enums.UserRole;
import com.fit.project.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/employer")
@RequiredArgsConstructor
public class EmployerController {

    private final CurrentUserService currentUserService;
    private final EmployerService employerService;
    private final ApplicationManagementService applicationService;
    private final StatisticsService statisticsService;
    private final CompanyPublicService companyPublicService;
    private final EmployerSubscriptionService subscriptionService;
    private final CandidateSearchService candidateSearchService;

    // ===== Gói dịch vụ =====

    /** Gói đang dùng (ACTIVE / EXPIRED / FREE) và hạn mức tin đăng đã dùng. */
    @GetMapping("/subscription")
    public EmployerSubscriptionResponse getSubscription(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId) {
        return subscriptionService.getCurrent(employer(userId));
    }

    /** Lịch sử đơn mua gói của chính NTD. */
    @GetMapping("/orders")
    public List<EmployerOrderResponse> listOrders(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId) {
        return subscriptionService.listOrders(employer(userId));
    }

    // ===== Hồ sơ doanh nghiệp =====

    /** 204 khi NTD chưa tạo hồ sơ doanh nghiệp. */
    @GetMapping("/company")
    public ResponseEntity<CompanyResponse> getCompany(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId) {
        return employerService.getCompany(employer(userId))
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PutMapping("/company")
    public CompanyResponse saveCompany(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
                                       @Valid @RequestBody CompanyRequest req) {
        return employerService.saveCompany(employer(userId), req);
    }

    // ===== Tin tuyển dụng =====

    @GetMapping("/jobs")
    public PageResponse<JobResponse> listJobs(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
                                              @RequestParam(required = false) String keyword,
                                              @RequestParam(required = false) JobStatus status,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "10") int size) {
        return employerService.listJobs(employer(userId), keyword, status, page, size);
    }

    @GetMapping("/jobs/{id}")
    public JobResponse getJob(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId, @PathVariable Integer id) {
        return employerService.getJob(employer(userId), id);
    }

    @PostMapping("/jobs")
    @ResponseStatus(HttpStatus.CREATED)
    public JobResponse createJob(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
                                 @Valid @RequestBody JobRequest req) {
        return employerService.createJob(employer(userId), req);
    }

    @PutMapping("/jobs/{id}")
    public JobResponse updateJob(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
                                 @PathVariable Integer id,
                                 @Valid @RequestBody JobRequest req) {
        return employerService.updateJob(employer(userId), id, req);
    }

    @PatchMapping("/jobs/{id}/close")
    public JobResponse closeJob(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId, @PathVariable Integer id) {
        return employerService.closeJob(employer(userId), id);
    }

    @DeleteMapping("/jobs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteJob(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId, @PathVariable Integer id) {
        employerService.deleteJob(employer(userId), id);
    }

    // ===== Quản lý ứng tuyển =====

    @GetMapping("/candidates")
    public PageResponse<CandidateSummaryResponse> searchCandidates(
            @RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size
    ) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(
                Math.max(0, page),
                Math.clamp(size, 1, 100),
                org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "userId"));
        return candidateSearchService.searchCandidates(employer(userId), keyword, location, pageable);
    }

    @GetMapping("/candidates/{id}")
    public CandidateDetailResponse getCandidateDetail(
            @RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
            @PathVariable Integer id
    ) {
        return candidateSearchService.getCandidateDetail(employer(userId), id);
    }

    @GetMapping("/applications")
    public PageResponse<ApplicationResponse> listApplications(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
                                                              @RequestParam(required = false) Integer jobId,
                                                              @RequestParam(required = false) ApplicationStatus status,
                                                              @RequestParam(required = false) String keyword,
                                                              @RequestParam(defaultValue = "0") int page,
                                                              @RequestParam(defaultValue = "10") int size) {
        return applicationService.list(employer(userId), jobId, status, keyword, page, size);
    }

    @GetMapping("/applications/{id}")
    public ApplicationDetailResponse applicationDetail(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
                                                       @PathVariable Integer id) {
        return applicationService.detail(employer(userId), id);
    }

    @PatchMapping("/applications/{id}/status")
    public ApplicationDetailResponse updateApplicationStatus(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
                                                             @PathVariable Integer id,
                                                             @Valid @RequestBody UpdateApplicationStatusRequest req) {
        return applicationService.updateStatus(employer(userId), id, req);
    }

    // ===== Thống kê =====

    @GetMapping("/stats")
    public EmployerStatsResponse stats(@RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
                                       @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                       @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return statisticsService.employerStats(employer(userId).getId(), from, to);
    }

    // ===== Quản lý Đánh giá & Bình luận của ứng viên =====

    @GetMapping("/reviews")
    public EmployerReviewsSummaryResponse getEmployerReviews(
            @RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
            @RequestParam(required = false) Integer rating,
            @RequestParam(required = false) String replyStatus,
            @RequestParam(required = false) String sentiment,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size
    ) {
        return companyPublicService.getEmployerReviews(employer(userId).getId(), rating, replyStatus, sentiment, keyword, page, size);
    }

    @PostMapping("/reviews/{reviewId}/reply")
    public CompanyReviewResponse replyReview(
            @RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
            @PathVariable Integer reviewId,
            @Valid @RequestBody CreateReplyRequest req
    ) {
        User emp = employer(userId);
        var companyOpt = employerService.getCompany(emp);
        if (companyOpt.isEmpty()) {
            throw com.fit.project.exception.ApiException.badRequest("Doanh nghiệp chưa có hồ sơ công ty");
        }
        return companyPublicService.replyReview(emp.getId(), companyOpt.get().id(), reviewId, req);
    }

    @DeleteMapping("/reviews/{reviewId}/reply")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReply(
            @RequestHeader(value = CurrentUserService.HEADER, required = false) Integer userId,
            @PathVariable Integer reviewId
    ) {
        companyPublicService.deleteReply(employer(userId).getId(), reviewId);
    }

    private User employer(Integer userId) {
        return currentUserService.require(userId, UserRole.EMPLOYER);
    }
}
