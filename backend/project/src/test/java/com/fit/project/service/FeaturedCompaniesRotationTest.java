package com.fit.project.service;

import com.fit.project.dto.common.PageResponse;
import com.fit.project.dto.company.CompanySummaryResponse;
import com.fit.project.entity.*;
import com.fit.project.entity.Package;
import com.fit.project.enums.*;
import com.fit.project.repository.*;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@Transactional
class FeaturedCompaniesRotationTest {

    @Autowired private WebApplicationContext context;
    @Autowired private CompanyPublicService companyPublicService;
    @Autowired private UserRepository userRepository;
    @Autowired private CompanyRepository companyRepository;
    @Autowired private PackageRepository packageRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private SubscriptionRepository subscriptionRepository;
    @Autowired private JobRepository jobRepository;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        companyPublicService.setClock(Clock.system(ZoneId.of("Asia/Ho_Chi_Minh")));
        companyPublicService.clearFeaturedCache();
        companyPublicService.resetRotationCounter();
    }

    @AfterEach
    void tearDown() {
        companyPublicService.setClock(Clock.system(ZoneId.of("Asia/Ho_Chi_Minh")));
        companyPublicService.clearFeaturedCache();
        companyPublicService.resetRotationCounter();
    }

    @Test
    @DisplayName("1. pickFeatured với n = 0, 8, 12, 13, 100")
    void pickFeaturedHandlesAllSizes() {
        assertThat(companyPublicService.pickFeatured(List.of())).isEmpty();

        List<Integer> list8 = IntStream.rangeClosed(1, 8).boxed().toList();
        assertThat(companyPublicService.pickFeatured(list8)).containsExactlyElementsOf(list8);

        List<Integer> list12 = IntStream.rangeClosed(1, 12).boxed().toList();
        assertThat(companyPublicService.pickFeatured(list12)).containsExactlyElementsOf(list12);

        List<Integer> list13 = IntStream.rangeClosed(1, 13).boxed().toList();
        companyPublicService.resetRotationCounter();
        List<Integer> turn0 = companyPublicService.pickFeatured(list13);
        List<Integer> turn1 = companyPublicService.pickFeatured(list13);
        assertThat(turn0).containsExactly(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12);
        assertThat(turn1).containsExactly(13, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11);

        List<Integer> list100 = IntStream.rangeClosed(1, 100).boxed().toList();
        companyPublicService.resetRotationCounter();
        Map<Integer, Integer> counts = new HashMap<>();
        for (int t = 0; t < 25; t++) {
            List<Integer> picked = companyPublicService.pickFeatured(list100);
            assertThat(picked).hasSize(12);
            for (Integer id : picked) {
                counts.merge(id, 1, Integer::sum);
            }
        }
        assertThat(counts).hasSize(100);
        assertThat(counts.values()).allMatch(c -> c == 3);
    }

    @Test
    @DisplayName("2. DN hết hạn gói hoặc 0 tin không lên Trang chủ; kiểm tra cache TTL 5 phút với Clock")
    void expiredOrZeroJobCompaniesExcludedAndCacheRespectsTtl() {
        String tag = "ROT_" + UUID.randomUUID().toString().substring(0, 6);
        Package entPkg = packageRepository.save(Package.builder()
                .name("EntTest_" + tag).price(BigDecimal.valueOf(3_000_000)).durationDays(90)
                .jobPostLimit(45).cvViewLimit(300).isTopEmployer(true).isActive(true).build());

        Instant t0 = Instant.parse("2026-11-30T03:00:00Z");
        companyPublicService.setClock(Clock.fixed(t0, ZoneId.of("Asia/Ho_Chi_Minh")));
        companyPublicService.clearFeaturedCache();

        Company cActiveWithJob = createCompanyWithSub(tag + "_ActiveJob", entPkg, true, true, t0);
        // Thêm subscription thứ 2 cùng owner để test không trùng công ty
        createExtraSubForCompany(cActiveWithJob, entPkg, t0);
        Company cActiveZeroJob = createCompanyWithSub(tag + "_ZeroJob", entPkg, true, false, t0);
        Company cExpiredWithJob = createCompanyWithSub(tag + "_Expired", entPkg, false, true, t0);

        List<CompanySummaryResponse> featured = companyPublicService.getFeaturedCompaniesForHome();
        List<Integer> featuredIds = featured.stream().map(CompanySummaryResponse::id).toList();
        assertThat(featuredIds).contains(cActiveWithJob.getId());
        assertThat(featuredIds).doesNotContain(cActiveZeroJob.getId(), cExpiredWithJob.getId());
        // Đảm bảo không trùng công ty dù có 2 subscription
        assertThat(Collections.frequency(featuredIds, cActiveWithJob.getId())).isEqualTo(1);

        // Thêm job cho cActiveZeroJob nhưng trong vòng 5 phút cache vẫn giữ danh sách cũ
        createOpenJob(cActiveZeroJob, "New Job Inside TTL");
        companyPublicService.setClock(Clock.fixed(t0.plus(Duration.ofMinutes(4)), ZoneId.of("Asia/Ho_Chi_Minh")));
        List<Integer> cachedIds = companyPublicService.getFeaturedCompaniesForHome().stream().map(CompanySummaryResponse::id).toList();
        assertThat(cachedIds).doesNotContain(cActiveZeroJob.getId());

        // Sau 5 phút cache hết hạn -> tự nạp lại có cActiveZeroJob
        companyPublicService.setClock(Clock.fixed(t0.plus(Duration.ofMinutes(6)), ZoneId.of("Asia/Ho_Chi_Minh")));
        List<Integer> refreshedIds = companyPublicService.getFeaturedCompaniesForHome().stream().map(CompanySummaryResponse::id).toList();
        assertThat(refreshedIds).contains(cActiveZeroJob.getId());
    }

    @Test
    @DisplayName("3. Phân trang /cong-ty: nhóm Enterprise (kể cả 0 tin) đứng đầu, gộp các trang đủ và không trùng, trang vượt giới hạn trả rỗng")
    void companiesPageGroupsEnterpriseFirstAndPaginatesWithoutDuplicates() {
        String tag = "PG_" + UUID.randomUUID().toString().substring(0, 6);
        Package entPkg = packageRepository.save(Package.builder()
                .name("EntPage_" + tag).price(BigDecimal.valueOf(3_000_000)).durationDays(90)
                .jobPostLimit(45).cvViewLimit(300).isTopEmployer(true).isActive(true).build());
        Package basicPkg = packageRepository.save(Package.builder()
                .name("BasicPage_" + tag).price(BigDecimal.valueOf(500_000)).durationDays(30)
                .jobPostLimit(5).cvViewLimit(20).isTopEmployer(false).isActive(true).build());

        Instant nowInst = Instant.now();
        Company ent0 = createCompanyWithSub(tag + "_EntZero", entPkg, true, false, nowInst);
        Company ent1 = createCompanyWithSub(tag + "_EntOne", entPkg, true, true, nowInst);
        Company norm1 = createCompanyWithSub(tag + "_Norm1", basicPkg, true, true, nowInst);
        Company norm2 = createCompanyWithSub(tag + "_Norm2", basicPkg, false, false, nowInst);

        // Lọc theo keyword = tag, mỗi trang 2 phần tử -> có 2 trang, tổng 4 phần tử
        PageResponse<CompanySummaryResponse> page0 = companyPublicService.getPublicCompanies(tag, null, null, null, null, "latest", null, 0, 2);
        PageResponse<CompanySummaryResponse> page1 = companyPublicService.getPublicCompanies(tag, null, null, null, null, "latest", null, 1, 2);
        PageResponse<CompanySummaryResponse> pageOverflow = companyPublicService.getPublicCompanies(tag, null, null, null, null, "latest", null, 5, 2);

        assertThat(page0.totalElements()).isEqualTo(4);
        assertThat(page0.totalPages()).isEqualTo(2);
        assertThat(page0.content()).hasSize(2);
        assertThat(page1.content()).hasSize(2);
        assertThat(pageOverflow.content()).isEmpty();

        // 2 phần tử trang đầu phải là 2 công ty Enterprise (kể cả ent0 có 0 tin)
        assertThat(page0.content()).extracting(CompanySummaryResponse::isTopEmployer).containsOnly(true);
        assertThat(page1.content()).extracting(CompanySummaryResponse::isTopEmployer).containsOnly(false);

        List<Integer> combinedIds = new ArrayList<>();
        page0.content().forEach(c -> combinedIds.add(c.id()));
        page1.content().forEach(c -> combinedIds.add(c.id()));
        assertThat(combinedIds).containsExactlyInAnyOrder(ent0.getId(), ent1.getId(), norm1.getId(), norm2.getId());
    }

    @Test
    @DisplayName("4. Endpoint GET /api/companies/featured công khai cho khách (200 OK)")
    void featuredEndpointIsPubliclyAccessible() throws Exception {
        mockMvc.perform(get("/api/companies/featured"))
                .andExpect(status().isOk());
    }

    private Company createCompanyWithSub(String suffix, Package pkg, boolean activeSub, boolean withJob, Instant refNow) {
        User u = userRepository.save(User.builder()
                .email("emp_" + suffix + "@jobviet.vn").passwordHash("hash")
                .role(UserRole.EMPLOYER).status(UserStatus.ACTIVE).emailVerified(true).build());
        Company c = companyRepository.save(Company.builder()
                .owner(u).name("Corp " + suffix).legalName("Cong ty " + suffix)
                .taxCode("TX" + UUID.randomUUID().toString().substring(0, 8))
                .verificationStatus(VerificationStatus.VERIFIED).build());
        createExtraSubForCompany(c, pkg, activeSub ? refNow : refNow.minus(Duration.ofDays(100)), activeSub);
        if (withJob) {
            createOpenJob(c, "Engineer " + suffix);
        }
        return c;
    }

    private void createExtraSubForCompany(Company c, Package pkg, Instant refNow) {
        createExtraSubForCompany(c, pkg, refNow, true);
    }

    private void createExtraSubForCompany(Company c, Package pkg, Instant refNow, boolean active) {
        LocalDateTime start = LocalDateTime.ofInstant(refNow, ZoneId.of("Asia/Ho_Chi_Minh")).minusDays(1);
        LocalDateTime end = active ? start.plusDays(90) : start.plusDays(30);
        if (!active) {
            start = LocalDateTime.ofInstant(refNow, ZoneId.of("Asia/Ho_Chi_Minh")).minusDays(60);
            end = start.plusDays(30);
        }
        Order order = orderRepository.save(Order.builder()
                .orderCode("ORD-" + UUID.randomUUID().toString().substring(0, 8))
                .user(c.getOwner()).orderType(OrderType.SUBSCRIPTION).packageEntity(pkg)
                .subtotal(pkg.getPrice()).discountAmount(BigDecimal.ZERO).totalAmount(pkg.getPrice())
                .productSnapshot("{}").status(OrderStatus.FULFILLED).build());
        subscriptionRepository.save(Subscription.builder()
                .employer(c.getOwner()).packageEntity(pkg).order(order)
                .startAt(start).endAt(end)
                .status(active ? SubscriptionStatus.ACTIVE : SubscriptionStatus.EXPIRED)
                .build());
    }

    private void createOpenJob(Company c, String title) {
        jobRepository.save(Job.builder()
                .company(c).title(title).location("Hà Nội")
                .status(JobStatus.OPEN).deadline(LocalDate.now().plusDays(15)).build());
    }
}
