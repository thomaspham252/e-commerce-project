package com.fit.project.security;

import com.fit.project.entity.User;
import com.fit.project.enums.UserRole;
import com.fit.project.enums.UserStatus;
import com.fit.project.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
class SecurityAuthorizationTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UserRepository userRepository;

    private User adminUser;
    private User employerUser;
    private User candidateUser;

    private String adminToken;
    private String employerToken;
    private String candidateToken;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();

        long timestamp = System.currentTimeMillis();

        adminUser = userRepository.save(User.builder()
                .email("test_admin_" + timestamp + "@jobviet.vn")
                .passwordHash("hashed")
                .role(UserRole.ADMIN)
                .status(UserStatus.ACTIVE)
                .emailVerified(true)
                .build());

        employerUser = userRepository.save(User.builder()
                .email("test_employer_" + timestamp + "@jobviet.vn")
                .passwordHash("hashed")
                .role(UserRole.EMPLOYER)
                .status(UserStatus.ACTIVE)
                .emailVerified(true)
                .build());

        candidateUser = userRepository.save(User.builder()
                .email("test_candidate_" + timestamp + "@jobviet.vn")
                .passwordHash("hashed")
                .role(UserRole.CANDIDATE)
                .status(UserStatus.ACTIVE)
                .emailVerified(true)
                .build());

        adminToken = jwtService.generateToken(adminUser);
        employerToken = jwtService.generateToken(employerUser);
        candidateToken = jwtService.generateToken(candidateUser);
    }

    // ===== 1. Public Endpoints (Khách xem được) =====

    @Test
    @DisplayName("Khách truy cập API tin tuyển dụng công khai -> 200 OK")
    void publicJobsApiAccessibleByGuest() throws Exception {
        mockMvc.perform(get("/api/jobs"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Khách truy cập API danh sách công ty công khai -> 200 OK")
    void publicCompaniesApiAccessibleByGuest() throws Exception {
        mockMvc.perform(get("/api/companies"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Khách truy cập API thống kê chung công khai -> 200 OK")
    void publicStatsApiAccessibleByGuest() throws Exception {
        mockMvc.perform(get("/api/public/stats"))
                .andExpect(status().isOk());
    }

    // ===== 2. Chưa đăng nhập (401 Unauthorized) =====

    @Test
    @DisplayName("Khách chưa đăng nhập truy cập API Admin -> 401 Unauthorized")
    void unauthenticatedAdminAccessReturns401() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("Chưa đăng nhập hoặc phiên đăng nhập đã hết hạn"));
    }

    @Test
    @DisplayName("Khách chưa đăng nhập truy cập API NTD -> 401 Unauthorized")
    void unauthenticatedEmployerAccessReturns401() throws Exception {
        mockMvc.perform(get("/api/employer/jobs"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @DisplayName("Khách chưa đăng nhập truy cập API Ứng viên -> 401 Unauthorized")
    void unauthenticatedCandidateAccessReturns401() throws Exception {
        mockMvc.perform(get("/api/candidate/profile"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @DisplayName("Khách chưa đăng nhập gọi API tải file -> 401 Unauthorized")
    void unauthenticatedUploadReturns401() throws Exception {
        mockMvc.perform(multipart("/api/upload/image"))
                .andExpect(status().isUnauthorized());
    }

    // ===== 3. Chống giả mạo Header X-User-Id =====

    @Test
    @DisplayName("Kẻ tấn công gửi header X-User-Id: 1 giả mạo Admin không có token -> 401 Unauthorized")
    void spoofedHeaderWithoutTokenIsRejected() throws Exception {
        mockMvc.perform(get("/api/admin/users")
                        .header("X-User-Id", adminUser.getId().toString()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Token JWT bị sửa hoặc chữ ký sai -> 401 Unauthorized")
    void tamperedTokenIsRejected() throws Exception {
        String forgedToken = adminToken.substring(0, adminToken.length() - 5) + "xyz12";
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + forgedToken))
                .andExpect(status().isUnauthorized());
    }

    // ===== 4. Sai vai trò (403 Forbidden) =====

    @Test
    @DisplayName("Ứng viên cố tình gọi API Admin -> 403 Forbidden")
    void candidateAccessingAdminApiReturns403() throws Exception {
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("Bạn không có quyền truy cập chức năng này"));
    }

    @Test
    @DisplayName("Ứng viên cố tình gọi API NTD -> 403 Forbidden")
    void candidateAccessingEmployerApiReturns403() throws Exception {
        mockMvc.perform(get("/api/employer/jobs")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    @DisplayName("Nhà tuyển dụng cố tình gọi API Admin -> 403 Forbidden")
    void employerAccessingAdminApiReturns403() throws Exception {
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    @DisplayName("Nhà tuyển dụng cố tình gọi API cá nhân Ứng viên -> 403 Forbidden")
    void employerAccessingCandidateApiReturns403() throws Exception {
        mockMvc.perform(get("/api/candidate/profile")
                        .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    // ===== 5. Đúng vai trò -> 200 OK =====

    @Test
    @DisplayName("Admin truy cập API Admin với token hợp lệ -> 200 OK")
    void adminWithTokenCanAccessAdminApi() throws Exception {
        mockMvc.perform(get("/api/admin/stats/overview")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Nhà tuyển dụng truy cập API gói dịch vụ của mình với token hợp lệ -> 200 OK")
    void employerWithTokenCanAccessEmployerApi() throws Exception {
        mockMvc.perform(get("/api/employer/subscription")
                        .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Tài khoản bị khóa (LOCKED) dù có token hợp lệ -> 403 Forbidden")
    void lockedUserReturns403() throws Exception {
        candidateUser.setStatus(UserStatus.LOCKED);
        userRepository.save(candidateUser);

        mockMvc.perform(get("/api/candidate/profile")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden());
    }
}
