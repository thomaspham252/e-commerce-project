package com.fit.project.service;

import com.fit.project.dto.JobResponse;
import com.fit.project.dto.common.PageResponse;
import com.fit.project.dto.company.*;
import com.fit.project.entity.*;
import com.fit.project.enums.JobStatus;
import com.fit.project.enums.ReviewStatus;
import com.fit.project.enums.SubscriptionStatus;
import com.fit.project.enums.VerificationStatus;
import com.fit.project.exception.ApiException;
import com.fit.project.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Slf4j
@Service
@RequiredArgsConstructor
public class CompanyPublicService {

    private static final int HOME_SLOTS = 12;
    private static final Duration FEATURED_CACHE_TTL = Duration.ofMinutes(5);
    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final CompanyReviewRepository reviewRepository;
    private final ReviewReplyRepository replyRepository;
    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final ApplicationRepository applicationRepository;
    private final SubscriptionRepository subscriptionRepository;

    private final AtomicLong rotationCounter = new AtomicLong();
    private final Object featuredCacheLock = new Object();
    private Clock clock = Clock.system(VIETNAM_ZONE);
    private volatile List<CompanySummaryResponse> cachedEligibleFeatured;
    private volatile Instant cachedEligibleAt;

    private static final String ML_SENTIMENT_URL = "http://localhost:8000/api/sentiment/predict";
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(2))
            .build();

    record SentimentResult(String label, Double score) {}

    private SentimentResult predictSentiment(String content, int rating) {
        if (content == null || content.isBlank()) {
            return new SentimentResult("neutral", 0.5);
        }
        try {
            String escaped = content
                    .replace("\\", "\\\\")
                    .replace("\"", "\\\"")
                    .replace("\n", " ")
                    .replace("\r", " ");
            String jsonBody = "{\"text\":\"" + escaped + "\"}";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(ML_SENTIMENT_URL))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(3))
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() == 200) {
                String resp = response.body();
                Matcher labelMatcher = Pattern.compile("\"label\"\\s*:\\s*\"([^\"]+)\"").matcher(resp);
                Matcher scoreMatcher = Pattern.compile("\"score\"\\s*:\\s*([0-9.]+)").matcher(resp);
                String label = labelMatcher.find() ? labelMatcher.group(1) : "neutral";
                double score = scoreMatcher.find() ? Double.parseDouble(scoreMatcher.group(1)) : 0.9;
                log.info("ML Sentiment Prediction for review: label={}, score={}", label, score);
                return new SentimentResult(label, score);
            }
        } catch (Exception e) {
            log.warn("ML Service sentiment call failed or timed out: {}. Using fallback based on rating.", e.getMessage());
        }

        // Graceful fallback based on rating
        if (rating >= 4) {
            return new SentimentResult("positive", 0.88);
        } else if (rating == 3) {
            return new SentimentResult("neutral", 0.75);
        } else {
            return new SentimentResult("negative", 0.88);
        }
    }

    @Transactional(readOnly = true)
    public PageResponse<CompanySummaryResponse> getPublicCompanies(
            String keyword,
            String industry,
            String location,
            int page,
            int size
    ) {
        return getPublicCompanies(keyword, industry, location, null, null, "latest", null, page, size);
    }

    @Transactional(readOnly = true)
    public PageResponse<CompanySummaryResponse> getPublicCompanies(
            String keyword,
            String industry,
            String location,
            String companySize,
            String status,
            String sort,
            int page,
            int size
    ) {
        return getPublicCompanies(keyword, industry, location, companySize, status, sort, null, page, size);
    }

    public void setClock(Clock clock) {
        this.clock = clock != null ? clock : Clock.system(VIETNAM_ZONE);
    }

    public void clearFeaturedCache() {
        synchronized (featuredCacheLock) {
            cachedEligibleFeatured = null;
            cachedEligibleAt = null;
        }
    }

    public void resetRotationCounter() {
        rotationCounter.set(0);
    }

    /**
     * Lấy danh sách doanh nghiệp nổi bật cho Trang chủ (tối đa 12 ô):
     * - Điều kiện: isTopEmployer = true, gói còn hạn, có ít nhất 1 tin đang mở (openJobsCount > 0).
     * - Chỉ cache danh sách đủ điều kiện (DTO bất biến) trong 5 phút, KHÔNG cache kết quả xoay vòng 12 DN.
     */
    @Transactional(readOnly = true)
    public List<CompanySummaryResponse> getFeaturedCompaniesForHome() {
        List<CompanySummaryResponse> eligible = getCachedEligibleFeatured();
        return pickFeatured(eligible);
    }

    public <T> List<T> pickFeatured(List<T> eligible) {
        int n = eligible.size();
        if (n <= HOME_SLOTS) return eligible;
        long turn = rotationCounter.getAndIncrement();
        int start = (int) Math.floorMod(turn * HOME_SLOTS, (long) n);
        return IntStream.range(0, HOME_SLOTS)
                .mapToObj(i -> eligible.get((start + i) % n))
                .toList();
    }

    private List<CompanySummaryResponse> getCachedEligibleFeatured() {
        Instant nowInstant = clock.instant();
        List<CompanySummaryResponse> current = cachedEligibleFeatured;
        Instant loadedAt = cachedEligibleAt;
        if (current != null && loadedAt != null && Duration.between(loadedAt, nowInstant).compareTo(FEATURED_CACHE_TTL) < 0) {
            return current;
        }
        synchronized (featuredCacheLock) {
            nowInstant = clock.instant();
            if (cachedEligibleFeatured != null && cachedEligibleAt != null
                    && Duration.between(cachedEligibleAt, nowInstant).compareTo(FEATURED_CACHE_TTL) < 0) {
                return cachedEligibleFeatured;
            }
            List<CompanySummaryResponse> fresh = List.copyOf(loadEligibleFeaturedCompanies());
            cachedEligibleFeatured = fresh;
            cachedEligibleAt = nowInstant;
            return fresh;
        }
    }

    private List<CompanySummaryResponse> loadEligibleFeaturedCompanies() {
        LocalDateTime now = LocalDateTime.now(clock);
        LocalDate today = now.toLocalDate();
        List<Integer> activeTopOwnerIds = subscriptionRepository.findActiveTopEmployerOwnerIds(SubscriptionStatus.ACTIVE, now);
        if (activeTopOwnerIds.isEmpty()) {
            return List.of();
        }
        List<Company> companies = companyRepository.findByOwnerIdIn(activeTopOwnerIds);
        if (companies.isEmpty()) {
            return List.of();
        }
        // Loại trùng theo company.id và sắp xếp tăng dần theo id
        Map<Integer, Company> uniqueById = new TreeMap<>();
        for (Company c : companies) {
            uniqueById.putIfAbsent(c.getId(), c);
        }
        Set<Integer> ownerIdSet = new HashSet<>(activeTopOwnerIds);
        List<CompanySummaryResponse> summaries = buildCompanySummaries(new ArrayList<>(uniqueById.values()), ownerIdSet, today);
        return summaries.stream()
                .filter(c -> Boolean.TRUE.equals(c.isTopEmployer()) && c.openJobsCount() > 0)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<CompanySummaryResponse> getPublicCompanies(
            String keyword,
            String industry,
            String location,
            String companySize,
            String status,
            String sort,
            Boolean isTopEmployer,
            int page,
            int size
    ) {
        String kwPattern = (keyword != null && !keyword.isBlank()) ? "%" + keyword.trim().toLowerCase() + "%" : null;
        String indPattern = (industry != null && !industry.isBlank() && !industry.equalsIgnoreCase("all"))
                ? "%" + industry.trim().toLowerCase() + "%" : null;

        String locPattern = null;
        if (location != null && !location.isBlank() && !location.equalsIgnoreCase("all")) {
            String loc = location.trim().toLowerCase();
            if (loc.contains("hcm") || loc.contains("hồ chí minh")) {
                locPattern = "%hcm%";
            } else if (loc.contains("hà nội")) {
                locPattern = "%hà nội%";
            } else if (loc.contains("đà nẵng")) {
                locPattern = "%đà nẵng%";
            } else if (loc.contains("cần thơ")) {
                locPattern = "%cần thơ%";
            } else {
                locPattern = "%" + loc + "%";
            }
        }

        VerificationStatus vStatus = null;
        if ("verified".equalsIgnoreCase(status)) {
            vStatus = VerificationStatus.VERIFIED;
        }

        List<Company> allMatching = companyRepository.findAllPublicCompanies(kwPattern, indPattern, locPattern, vStatus);

        if (companySize != null && !companySize.isBlank() && !companySize.equalsIgnoreCase("all")) {
            String targetSize = companySize.trim();
            allMatching = allMatching.stream()
                    .filter(c -> c.getSize() != null && c.getSize().contains(targetSize))
                    .toList();
        }

        LocalDateTime now = LocalDateTime.now(clock);
        LocalDate today = now.toLocalDate();
        Set<Integer> ownerIds = allMatching.stream()
                .map(c -> c.getOwner() != null ? c.getOwner().getId() : null)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        List<Subscription> activeSubs = ownerIds.isEmpty() ? Collections.emptyList()
                : subscriptionRepository.findInEffectForEmployers(ownerIds, SubscriptionStatus.ACTIVE, now);

        Set<Integer> topEmployerOwnerIds = activeSubs.stream()
                .filter(s -> s.getPackageEntity() != null && Boolean.TRUE.equals(s.getPackageEntity().getIsTopEmployer()))
                .map(s -> s.getEmployer().getId())
                .collect(Collectors.toSet());

        List<CompanySummaryResponse> responses = new ArrayList<>(buildCompanySummaries(allMatching, topEmployerOwnerIds, today));

        if (Boolean.TRUE.equals(isTopEmployer)) {
            responses.removeIf(c -> !Boolean.TRUE.equals(c.isTopEmployer()));
        }

        if ("high_rating".equalsIgnoreCase(status)) {
            responses.removeIf(c -> c.rating() == null || c.rating() < 4.5);
        } else if ("has_jobs".equalsIgnoreCase(status)) {
            responses.removeIf(c -> c.openJobsCount() <= 0);
        }

        // Tách nhóm Enterprise còn hạn và nhóm còn lại sau khi đã áp dụng toàn bộ filter/search
        List<CompanySummaryResponse> topCompanies = new ArrayList<>();
        List<CompanySummaryResponse> normalCompanies = new ArrayList<>();
        for (CompanySummaryResponse c : responses) {
            if (Boolean.TRUE.equals(c.isTopEmployer())) {
                topCompanies.add(c);
            } else {
                normalCompanies.add(c);
            }
        }

        String sortType = sort != null ? sort.trim().toLowerCase() : "latest";
        if ("latest".equals(sortType) || sortType.isBlank()) {
            topCompanies.sort(Comparator.comparing(CompanySummaryResponse::id));
            long seed = LocalDate.now(clock.withZone(VIETNAM_ZONE)).toEpochDay();
            Collections.shuffle(topCompanies, new Random(seed));
            normalCompanies.sort((a, b) -> Integer.compare(b.id(), a.id()));
        } else {
            Comparator<CompanySummaryResponse> comparator = switch (sortType) {
                case "rating_desc" -> (a, b) -> Double.compare(
                        b.rating() != null ? b.rating() : 0.0,
                        a.rating() != null ? a.rating() : 0.0);
                case "jobs_desc" -> (a, b) -> Long.compare(b.openJobsCount(), a.openJobsCount());
                case "name_asc" -> (a, b) -> a.name().compareToIgnoreCase(b.name());
                default -> (a, b) -> Integer.compare(b.id(), a.id());
            };
            topCompanies.sort(comparator);
            normalCompanies.sort(comparator);
        }

        List<CompanySummaryResponse> ordered = new ArrayList<>(topCompanies.size() + normalCompanies.size());
        ordered.addAll(topCompanies);
        ordered.addAll(normalCompanies);

        int totalElements = ordered.size();
        int pageSize = Math.max(1, size);
        int totalPages = Math.max(1, (int) Math.ceil((double) totalElements / pageSize));
        int requestedPage = Math.max(0, page);

        int fromIndex = requestedPage * pageSize;
        List<CompanySummaryResponse> pagedContent;
        if (fromIndex >= totalElements) {
            pagedContent = List.of();
        } else {
            int toIndex = Math.min(fromIndex + pageSize, totalElements);
            pagedContent = ordered.subList(fromIndex, toIndex);
        }

        return new PageResponse<>(pagedContent, requestedPage, pageSize, totalElements, totalPages);
    }

    private List<CompanySummaryResponse> buildCompanySummaries(
            List<Company> companies,
            Set<Integer> topEmployerOwnerIds,
            LocalDate today
    ) {
        if (companies == null || companies.isEmpty()) {
            return List.of();
        }
        List<Integer> companyIds = companies.stream().map(Company::getId).toList();
        Map<Integer, Long> openJobsMap = new HashMap<>();
        for (Object[] row : jobRepository.countOpenJobsGroupByCompanyIds(companyIds, JobStatus.OPEN, today)) {
            openJobsMap.put((Integer) row[0], ((Number) row[1]).longValue());
        }

        Map<Integer, Long> reviewCountMap = new HashMap<>();
        Map<Integer, Double> ratingAvgMap = new HashMap<>();
        for (Object[] row : reviewRepository.getReviewStatsGroupByCompanyIds(companyIds, ReviewStatus.visible)) {
            Integer cid = (Integer) row[0];
            long count = ((Number) row[1]).longValue();
            Double avg = row[2] != null ? ((Number) row[2]).doubleValue() : null;
            reviewCountMap.put(cid, count);
            if (count > 0 && avg != null) {
                ratingAvgMap.put(cid, Math.round(avg * 10.0) / 10.0);
            }
        }

        return companies.stream().map(c -> {
            long openJobsCount = openJobsMap.getOrDefault(c.getId(), 0L);
            long reviewCount = reviewCountMap.getOrDefault(c.getId(), 0L);
            Double rating = ratingAvgMap.get(c.getId());
            Integer ownerId = c.getOwner() != null ? c.getOwner().getId() : null;
            boolean isTop = ownerId != null && topEmployerOwnerIds.contains(ownerId);
            return CompanySummaryResponse.of(c, openJobsCount, rating, reviewCount, isTop);
        }).toList();
    }

    @Transactional(readOnly = true)
    public CompanyDetailResponse getCompanyDetail(Integer id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Không tìm thấy doanh nghiệp có id: " + id));

        List<Job> openJobsList = jobRepository.findByCompanyIdAndStatus(id, JobStatus.OPEN);
        List<JobResponse> openJobs = openJobsList.stream().map(j -> {
            long appCount = applicationRepository.countByJobId(j.getId());
            return JobResponse.of(j, appCount);
        }).toList();

        List<CompanyReview> reviewsList = reviewRepository.findByCompanyIdAndStatusOrderByCreatedAtDesc(id, ReviewStatus.visible);
        List<CompanyReviewResponse> reviews = reviewsList.stream().map(CompanyReviewResponse::of).toList();

        long reviewCount = reviewsList.size();
        Double avg = reviewRepository.calculateAverageRating(id, ReviewStatus.visible);
        Double rating = (reviewCount > 0 && avg != null) ? Math.round(avg * 10.0) / 10.0 : null;

        Map<Integer, Long> breakdown = new HashMap<>();
        for (int i = 1; i <= 5; i++) breakdown.put(i, 0L);
        for (CompanyReview r : reviewsList) {
            int score = Math.max(1, Math.min(5, r.getRating()));
            breakdown.put(score, breakdown.get(score) + 1);
        }

        long positiveReviews = breakdown.get(4) + breakdown.get(5);
        Integer recommendRate = reviewCount > 0 ? (int) Math.round((double) positiveReviews * 100.0 / reviewCount) : null;

        Integer ownerId = company.getOwner() != null ? company.getOwner().getId() : null;
        boolean isTop = false;
        if (ownerId != null) {
            List<Subscription> subs = subscriptionRepository.findInEffect(ownerId, SubscriptionStatus.ACTIVE, LocalDateTime.now());
            isTop = subs.stream().anyMatch(s -> s.getPackageEntity() != null && Boolean.TRUE.equals(s.getPackageEntity().getIsTopEmployer()));
        }

        return new CompanyDetailResponse(
                company.getId(),
                company.getName(),
                company.getLegalName(),
                company.getTaxCode(),
                company.getLogo(),
                company.getIndustry(),
                company.getSize(),
                company.getAddress(),
                company.getDescription(),
                company.getWebsite(),
                company.getVerificationStatus(),
                rating,
                reviewCount,
                recommendRate,
                breakdown,
                openJobs,
                reviews,
                isTop
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<CompanyReviewResponse> getReviews(Integer companyId, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size), Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<CompanyReview> reviewPage = reviewRepository.findByCompanyIdAndStatus(companyId, ReviewStatus.visible, pageable);
        List<CompanyReviewResponse> content = reviewPage.getContent().stream().map(CompanyReviewResponse::of).toList();
        return new PageResponse<>(content, reviewPage.getNumber(), reviewPage.getSize(),
                reviewPage.getTotalElements(), reviewPage.getTotalPages());
    }

    @Transactional
    public CompanyReviewResponse createReview(Integer userId, Integer companyId, CreateReviewRequest req) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> ApiException.notFound("Không tìm thấy doanh nghiệp có id: " + companyId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.badRequest("Tài khoản người dùng không hợp lệ"));

        CandidateProfile profile = candidateProfileRepository.findById(userId)
                .orElseGet(() -> {
                    String defaultName = user.getEmail().split("@")[0];
                    return candidateProfileRepository.save(CandidateProfile.builder()
                            .user(user)
                            .fullName(defaultName)
                            .build());
                });

        // Tự động phân loại cảm xúc bằng mô hình AI PhoBERT
        SentimentResult sentiment = predictSentiment(req.content(), req.rating());

        CompanyReview review = CompanyReview.builder()
                .company(company)
                .candidate(profile)
                .rating(req.rating())
                .content(req.content().trim())
                .sentimentLabel(sentiment.label())
                .sentimentScore(sentiment.score())
                .status(ReviewStatus.visible)
                .build();

        CompanyReview saved = reviewRepository.save(review);
        return CompanyReviewResponse.of(saved);
    }

    @Transactional
    public CompanyReviewResponse replyReview(Integer userId, Integer companyId, Integer reviewId, CreateReplyRequest req) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> ApiException.notFound("Không tìm thấy doanh nghiệp có id: " + companyId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.badRequest("Tài khoản người dùng không hợp lệ"));

        if (!company.getOwner().getId().equals(user.getId())) {
            throw ApiException.forbidden("Chỉ người đại diện doanh nghiệp mới có quyền phản hồi đánh giá này");
        }

        CompanyReview review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> ApiException.notFound("Không tìm thấy đánh giá"));

        if (!review.getCompany().getId().equals(companyId)) {
            throw ApiException.badRequest("Đánh giá không thuộc doanh nghiệp này");
        }

        ReviewReply reply = replyRepository.findByReviewId(reviewId)
                .orElseGet(() -> ReviewReply.builder().review(review).employer(user).build());

        reply.setContent(req.content().trim());
        replyRepository.save(reply);
        review.setReply(reply);

        return CompanyReviewResponse.of(review);
    }

    @Transactional(readOnly = true)
    public EmployerReviewsSummaryResponse getEmployerReviews(
            Integer userId,
            Integer rating,
            String replyStatus,
            String sentiment,
            String keyword,
            int page,
            int size
    ) {
        Company company = companyRepository.findFirstByOwnerIdOrderByIdAsc(userId)
                .orElseThrow(() -> ApiException.badRequest("Doanh nghiệp của bạn chưa tạo hồ sơ công ty"));

        Integer companyId = company.getId();
        String kwPattern = (keyword != null && !keyword.isBlank()) ? "%" + keyword.trim().toLowerCase() + "%" : null;
        String repStatus = (replyStatus != null && !replyStatus.isBlank() && !replyStatus.equalsIgnoreCase("all"))
                ? replyStatus.trim().toLowerCase() : null;
        String sentParam = (sentiment != null && !sentiment.isBlank() && !sentiment.equalsIgnoreCase("all"))
                ? sentiment.trim().toLowerCase() : null;

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size), Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<CompanyReview> reviewPage = reviewRepository.searchEmployerReviews(
                companyId,
                ReviewStatus.visible,
                rating,
                repStatus,
                sentParam,
                kwPattern,
                pageable
        );

        List<CompanyReviewResponse> content = reviewPage.getContent().stream().map(CompanyReviewResponse::of).toList();
        PageResponse<CompanyReviewResponse> pagedReviews = new PageResponse<>(
                content,
                reviewPage.getNumber(),
                reviewPage.getSize(),
                reviewPage.getTotalElements(),
                reviewPage.getTotalPages()
        );

        long totalReviews = reviewRepository.countByCompanyIdAndStatus(companyId, ReviewStatus.visible);
        Double avg = reviewRepository.calculateAverageRating(companyId, ReviewStatus.visible);
        double avgRating = avg != null ? Math.round(avg * 10.0) / 10.0 : 5.0;
        long repliedCount = reviewRepository.countRepliedReviews(companyId, ReviewStatus.visible);
        long unrepliedCount = Math.max(0, totalReviews - repliedCount);
        int responseRate = totalReviews > 0 ? (int) Math.round((double) repliedCount * 100.0 / totalReviews) : 100;

        // Thống kê phân bổ sao
        Map<Integer, Long> breakdown = new HashMap<>();
        for (int i = 1; i <= 5; i++) breakdown.put(i, 0L);
        List<Object[]> groups = reviewRepository.countGroupByRating(companyId, ReviewStatus.visible);
        for (Object[] g : groups) {
            if (g[0] != null && g[1] != null) {
                int score = ((Number) g[0]).intValue();
                long c = ((Number) g[1]).longValue();
                breakdown.put(score, c);
            }
        }

        // Thống kê phân bổ cảm xúc AI (Positive, Neutral, Negative)
        Map<String, Long> sentBreakdown = new HashMap<>();
        sentBreakdown.put("positive", 0L);
        sentBreakdown.put("neutral", 0L);
        sentBreakdown.put("negative", 0L);
        List<Object[]> sentGroups = reviewRepository.countGroupBySentimentLabel(companyId, ReviewStatus.visible);
        for (Object[] g : sentGroups) {
            if (g[0] != null && g[1] != null) {
                String lbl = g[0].toString().toLowerCase();
                long c = ((Number) g[1]).longValue();
                sentBreakdown.put(lbl, c);
            }
        }

        return EmployerReviewsSummaryResponse.builder()
                .companyId(companyId)
                .companyName(company.getName())
                .averageRating(avgRating)
                .totalReviews(totalReviews)
                .repliedCount(repliedCount)
                .unrepliedCount(unrepliedCount)
                .responseRate(responseRate)
                .ratingBreakdown(breakdown)
                .sentimentBreakdown(sentBreakdown)
                .reviews(pagedReviews)
                .build();
    }

    @Transactional
    public void deleteReply(Integer userId, Integer reviewId) {
        CompanyReview review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> ApiException.notFound("Không tìm thấy đánh giá"));

        Company company = review.getCompany();
        if (!company.getOwner().getId().equals(userId)) {
            throw ApiException.forbidden("Bạn không có quyền xóa phản hồi của doanh nghiệp này");
        }

        if (review.getReply() != null) {
            ReviewReply reply = review.getReply();
            review.setReply(null);
            replyRepository.delete(reply);
            reviewRepository.save(review);
        }
    }
}
