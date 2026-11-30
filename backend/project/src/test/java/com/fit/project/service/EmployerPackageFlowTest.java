package com.fit.project.service;

import com.fit.project.dto.employer.EmployerSubscriptionResponse;
import com.fit.project.entity.*;
import com.fit.project.entity.Package;
import com.fit.project.enums.*;
import com.fit.project.exception.ApiException;
import com.fit.project.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@Transactional
class EmployerPackageFlowTest {

    @Autowired private FulfillmentService fulfillmentService;
    @Autowired private EmployerSubscriptionService subscriptionService;
    @Autowired private CandidateSearchService candidateSearchService;
    @Autowired private UserRepository userRepository;
    @Autowired private CompanyRepository companyRepository;
    @Autowired private PackageRepository packageRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private SubscriptionRepository subscriptionRepository;
    @Autowired private JobRepository jobRepository;
    @Autowired private CandidateProfileRepository candidateProfileRepository;
    @Autowired private CandidateProfileViewRepository candidateProfileViewRepository;

    private User employer;
    private Company company;
    private Package basicPkg;
    private Package proPkg;
    private Package enterprisePkg;

    @BeforeEach
    void setUp() {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        employer = userRepository.save(User.builder()
                .email("emp_" + suffix + "@jobviet.vn")
                .passwordHash("hash")
                .role(UserRole.EMPLOYER)
                .status(UserStatus.ACTIVE)
                .emailVerified(true)
                .build());

        company = companyRepository.save(Company.builder()
                .owner(employer)
                .name("Company " + suffix)
                .legalName("Cong ty " + suffix)
                .taxCode("010" + suffix)
                .verificationStatus(VerificationStatus.VERIFIED)
                .build());

        basicPkg = packageRepository.save(Package.builder()
                .name("Basic").price(BigDecimal.valueOf(500_000)).durationDays(30)
                .jobPostLimit(5).cvViewLimit(20).includedTokens(0)
                .canHighlightJobs(false).canPrioritizeJobs(false)
                .canSearchCandidates(true).canDirectContact(true)
                .isTopEmployer(false).isActive(true).build());

        proPkg = packageRepository.save(Package.builder()
                .name("Pro").price(BigDecimal.valueOf(1_200_000)).durationDays(30)
                .jobPostLimit(15).cvViewLimit(100).includedTokens(0)
                .canHighlightJobs(true).canPrioritizeJobs(true)
                .canSearchCandidates(true).canDirectContact(true)
                .isTopEmployer(false).isActive(true).build());

        enterprisePkg = packageRepository.save(Package.builder()
                .name("Enterprise").price(BigDecimal.valueOf(3_000_000)).durationDays(90)
                .jobPostLimit(45).cvViewLimit(300).includedTokens(0)
                .canHighlightJobs(true).canPrioritizeJobs(true)
                .canSearchCandidates(true).canDirectContact(true)
                .isTopEmployer(true).isActive(true).build());
    }

    private Order createPaidOrder(Package pkg) {
        Order order = orderRepository.save(Order.builder()
                .orderCode("PAY-TEST-" + UUID.randomUUID().toString().substring(0, 8))
                .user(employer)
                .orderType(OrderType.SUBSCRIPTION)
                .packageEntity(pkg)
                .subtotal(pkg.getPrice())
                .discountAmount(BigDecimal.ZERO)
                .totalAmount(pkg.getPrice())
                .productSnapshot("{\"packageId\":" + pkg.getId() + "}")
                .status(OrderStatus.PAID)
                .paidAt(LocalDateTime.now())
                .build());
        fulfillmentService.fulfillOrder(order);
        return order;
    }

    private Job createJob(Subscription sub, String title) {
        return jobRepository.save(Job.builder()
                .company(company)
                .subscription(sub)
                .title(title)
                .location("Hà Nội")
                .status(JobStatus.OPEN)
                .deadline(LocalDate.now().plusDays(15))
                .build());
    }

    @Test
    @DisplayName("1. Mua mới gói Basic hoạt động đúng hạn mức và quyền lợi")
    void buyNewPackage() {
        createPaidOrder(basicPkg);

        EmployerSubscriptionResponse res = subscriptionService.getCurrent(employer);
        assertThat(res.status()).isEqualTo("ACTIVE");
        assertThat(res.packageId()).isEqualTo(basicPkg.getId());
        assertThat(res.maxJobPosts()).isEqualTo(5);
        assertThat(res.cvViewLimit()).isEqualTo(20);
        assertThat(res.canSearchCandidates()).isTrue();
        assertThat(res.allowRealtimeChat()).isTrue();
        assertThat(res.canHighlightJobs()).isFalse();
        assertThat(res.canPrioritizeJobs()).isFalse();
        assertThat(res.isTopEmployer()).isFalse();
    }

    @Test
    @DisplayName("2. Gia hạn cùng gói sẽ nối tiếp sau gói hiện tại")
    void renewSamePackageQueuesAfterCurrent() {
        createPaidOrder(basicPkg);
        EmployerSubscriptionResponse first = subscriptionService.getCurrent(employer);

        createPaidOrder(basicPkg);
        EmployerSubscriptionResponse second = subscriptionService.getCurrent(employer);

        assertThat(second.subscriptionId()).isEqualTo(first.subscriptionId());
        assertThat(second.queuedSubscription()).isNotNull();
        assertThat(second.queuedSubscription().startDate()).isEqualTo(first.endDate());
    }

    @Test
    @DisplayName("3. Nâng cấp lên gói cao hơn kích hoạt ngay và cộng dồn lượt còn dư")
    void upgradeHigherPackageActivatesImmediatelyAndCarriesOverRemaining() {
        createPaidOrder(basicPkg);
        Subscription oldSub = subscriptionRepository.findInEffect(employer.getId(), SubscriptionStatus.ACTIVE, LocalDateTime.now())
                .stream().findFirst().orElseThrow();
        createJob(oldSub, "Java Dev");
        createJob(oldSub, "React Dev");

        // Còn dư 5 - 2 = 3 tin và 20 - 0 = 20 lượt xem CV
        createPaidOrder(proPkg);

        EmployerSubscriptionResponse upgraded = subscriptionService.getCurrent(employer);
        assertThat(upgraded.packageId()).isEqualTo(proPkg.getId());
        assertThat(upgraded.bonusJobPosts()).isEqualTo(3);
        assertThat(upgraded.maxJobPosts()).isEqualTo(15 + 3);
        assertThat(upgraded.bonusCvViews()).isEqualTo(20);
        assertThat(upgraded.cvViewLimit()).isEqualTo(100 + 20);
        assertThat(upgraded.canHighlightJobs()).isTrue();

        Subscription reloadedOld = subscriptionRepository.findById(oldSub.getId()).orElseThrow();
        assertThat(reloadedOld.getStatus()).isEqualTo(SubscriptionStatus.EXPIRED);
    }

    @Test
    @DisplayName("4. Mua gói thấp hơn sẽ xếp hàng nối tiếp sau gói hiện tại")
    void buyLowerPackageQueuesAfterCurrent() {
        createPaidOrder(proPkg);
        EmployerSubscriptionResponse activePro = subscriptionService.getCurrent(employer);

        createPaidOrder(basicPkg);
        EmployerSubscriptionResponse afterBuy = subscriptionService.getCurrent(employer);

        assertThat(afterBuy.packageId()).isEqualTo(proPkg.getId());
        assertThat(afterBuy.queuedSubscription()).isNotNull();
        assertThat(afterBuy.queuedSubscription().packageName()).isEqualTo("Basic");
        assertThat(afterBuy.queuedSubscription().startDate()).isEqualTo(activePro.endDate());
    }

    @Test
    @DisplayName("5. Gói hết hạn bị chặn đăng tin với PACKAGE_EXPIRED")
    void expiredPackageBlocksJobPosting() {
        createPaidOrder(basicPkg);
        Subscription sub = subscriptionRepository.findInEffect(employer.getId(), SubscriptionStatus.ACTIVE, LocalDateTime.now())
                .stream().findFirst().orElseThrow();
        sub.setStartAt(LocalDateTime.now().minusDays(40));
        sub.setEndAt(LocalDateTime.now().minusDays(1));
        sub.setStatus(SubscriptionStatus.EXPIRED);
        subscriptionRepository.save(sub);

        assertThatThrownBy(() -> subscriptionService.assertCanPostJob(employer))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("PACKAGE_EXPIRED");
    }

    @Test
    @DisplayName("6. Gói miễn phí chỉ được 1 tin và gói trả phí đủ số tin sẽ bị chặn")
    void freeQuotaIsOneAndPaidQuotaEnforced() {
        EmployerSubscriptionResponse freeRes = subscriptionService.getCurrent(employer);
        assertThat(freeRes.status()).isEqualTo("FREE");
        assertThat(freeRes.maxJobPosts()).isEqualTo(1);

        createJob(null, "Free Job 1");
        assertThatThrownBy(() -> subscriptionService.assertCanPostJob(employer))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("QUOTA_EXCEEDED");

        createPaidOrder(basicPkg);
        Subscription sub = subscriptionRepository.findInEffect(employer.getId(), SubscriptionStatus.ACTIVE, LocalDateTime.now())
                .stream().findFirst().orElseThrow();
        for (int i = 0; i < 5; i++) {
            createJob(sub, "Basic Job " + i);
        }

        assertThatThrownBy(() -> subscriptionService.assertCanPostJob(employer))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("QUOTA_EXCEEDED");
    }

    @Test
    @DisplayName("7. Hết lượt xem CV sẽ bị chặn khi mở hồ sơ ứng viên mới")
    void cvViewLimitEnforced() {
        Package limitedViewPkg = packageRepository.save(Package.builder()
                .name("LimitedView").price(BigDecimal.valueOf(300_000)).durationDays(30)
                .jobPostLimit(2).cvViewLimit(1).includedTokens(0)
                .canSearchCandidates(true).canDirectContact(true).isActive(true).build());
        createPaidOrder(limitedViewPkg);

        String suffix = UUID.randomUUID().toString().substring(0, 6);
        User c1 = userRepository.save(User.builder().email("c1_" + suffix + "@jobviet.vn").passwordHash("x").role(UserRole.CANDIDATE).status(UserStatus.ACTIVE).build());
        User c2 = userRepository.save(User.builder().email("c2_" + suffix + "@jobviet.vn").passwordHash("x").role(UserRole.CANDIDATE).status(UserStatus.ACTIVE).build());
        CandidateProfile p1 = candidateProfileRepository.save(CandidateProfile.builder().user(c1).fullName("UV 1").build());
        CandidateProfile p2 = candidateProfileRepository.save(CandidateProfile.builder().user(c2).fullName("UV 2").build());

        // Xem ứng viên 1 thành công (dùng hết 1/1 lượt)
        assertThat(candidateSearchService.getCandidateDetail(employer, p1.getUserId()).fullName()).isEqualTo("UV 1");

        // Xem ứng viên 2 bị chặn
        assertThatThrownBy(() -> candidateSearchService.getCandidateDetail(employer, p2.getUserId()))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("QUOTA_EXCEEDED");
    }

    @Test
    @DisplayName("8. Gói cũ bị ẩn (isActive=false) và thêm gói mới vẫn giữ nguyên quyền lợi cho người đã mua gói cũ")
    void existingSubscriptionRetainsOldPackageBenefitsWhenOldPackageArchived() {
        Package legacyPro = packageRepository.save(Package.builder()
                .name("Gói Chuyên nghiệp (Pro)").price(BigDecimal.valueOf(1_500_000)).durationDays(30)
                .jobPostLimit(20).cvViewLimit(100).includedTokens(0)
                .canHighlightJobs(true).canPrioritizeJobs(true)
                .canSearchCandidates(true).canDirectContact(true)
                .isTopEmployer(false).isActive(true).build());

        createPaidOrder(legacyPro);

        // Ẩn gói cũ (Phương án A)
        legacyPro.setIsActive(false);
        packageRepository.save(legacyPro);

        EmployerSubscriptionResponse res = subscriptionService.getCurrent(employer);
        assertThat(res.status()).isEqualTo("ACTIVE");
        assertThat(res.packageName()).isEqualTo("Gói Chuyên nghiệp (Pro)");
        assertThat(res.maxJobPosts()).isEqualTo(20);
        assertThat(res.cvViewLimit()).isEqualTo(100);
        assertThat(res.canHighlightJobs()).isTrue();
    }
}
