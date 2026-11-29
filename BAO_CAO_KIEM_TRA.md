# BÁO CÁO KIỂM TRA TOÀN DIỆN HỆ THỐNG TÌM VIỆC LÀM TRỰC TUYẾN
**Môn học:** Thương mại điện tử  
**Vai trò reviewer:** Senior Full-Stack Engineer  
**Thời điểm đánh giá:** 20/11/2026  
**Chế độ kiểm tra:** Đọc và phân tích tĩnh toàn bộ mã nguồn thực tế (Codebase Audit).

---

## BƯỚC 1: TỔNG QUAN HỆ THỐNG VÀ CÔNG NGHỆ

### 1. Cấu trúc thư mục dự án
Dự án được tổ chức theo mô hình phân tách rõ ràng giữa Frontend và Backend, kèm theo 2 microservices mở rộng:
- `frontend/`: Ứng dụng Single Page Application (SPA) viết bằng React.
- `backend/project/`: Dịch vụ máy chủ trung tâm (Core Monolith API) bằng Spring Boot.
- `socket-service/`: Microservice chuyển tiếp tin nhắn thời gian thực (Realtime Relay) bằng Node.js + Socket.IO.
- `ml-service/`: Microservice trí tuệ nhân tạo (AI/NLP) bằng Python FastAPI phục vụ kiểm duyệt tin và phân tích cảm xúc đánh giá bằng mô hình PhoBERT.
- `job_portal_db.sql`: Bản thiết kế cơ sở dữ liệu mẫu bằng MySQL/MariaDB.

### 2. Ngăn xếp công nghệ thực tế (Tech Stack)
- **Frontend (FE):**
  - Thư viện cốt lõi: React 19.2.8, React DOM 19.2.8.
  - Công cụ đóng gói: Vite 8.3.0.
  - Điều hướng: React Router DOM v7.18.4 (hỗ trợ phân chia Layout: MainLayout, AdminLayout, EmployerLayout).
  - Kết nối HTTP: Axios 1.20.0 (tích hợp interceptor tự động truyền `X-User-Id`).
  - Biểu đồ & Thống kê: Recharts 3.10.1 (sử dụng BarChart, PieChart).
  - Thời gian thực: Socket.io-client 4.8.4.
  - Biểu tượng & Giao diện: Lucide React, React Icons, React Toastify.
- **Backend (BE):**
  - Ngôn ngữ & Nền tảng: Java 21, Spring Boot 3.5.0-SNAPSHOT.
  - Truy xuất dữ liệu: Spring Data JPA (Hibernate 6), MySQL Connector/J.
  - Xác thực dữ liệu & Mật khẩu: Spring Boot Starter Validation (Jakarta Validation), Spring Security Crypto (`BCryptPasswordEncoder`).
  - Thư điện tử: Spring Boot Starter Mail (`JavaMailSender` giao thức SMTP).
  - OAuth 2.0: Google API Client (`GoogleIdTokenVerifier` thư viện com.google.api-client).
  - Tối ưu mã nguồn: Project Lombok.
- **Cơ sở dữ liệu (DB):**
  - Hệ quản trị: MySQL / MariaDB (tên CSDL: `job_portal_db`, múi giờ `Asia/Ho_Chi_Minh`, charset `utf8mb4`).
  - Cơ chế ánh xạ: Hibernate JPA ddl-auto=`update`.

### 3. Danh sách Route Frontend (`frontend/src/routes/AppRoutes.jsx`)
- **Công khai & Xác thực chung:**
  - `/dang-nhap`: Đăng nhập/Đăng ký ứng viên bằng mật khẩu hoặc Google OAuth.
  - `/xac-thuc-email`: Xác minh địa chỉ email qua mã số OTP 6 ký tự.
  - `/quen-mat-khau`: Gửi yêu cầu đặt lại mật khẩu và nhập mã xác thực OTP.
  - `/employer`: Landing Page giới thiệu dịch vụ dành cho Nhà tuyển dụng.
  - `/employer/register`: Đăng ký tài khoản NTD kèm thông tin doanh nghiệp.
  - `/employer/login`: Trang đăng nhập chuyên biệt cho NTD.
- **Phân hệ Ứng viên (Candidate - thuộc `MainLayout`):**
  - `/`: Trang chủ tìm kiếm việc làm, việc làm mới nhất, công ty tiêu biểu.
  - `/viec-lam`: Danh sách việc làm có bộ lọc đa tiêu chí và sắp xếp.
  - `/viec-lam/:id`: Chi tiết tin tuyển dụng và việc làm liên quan.
  - `/viec-lam/:id/ung-tuyen`: Biểu mẫu nộp hồ sơ ứng tuyển kèm CV.
  - `/cong-ty`: Danh bạ doanh nghiệp, tìm kiếm theo tên và ngành nghề.
  - `/cong-ty/:id`: Trang hồ sơ công ty, danh sách tin đăng, đánh giá & bình luận.
  - `/viec-lam-da-luu`: Danh sách việc làm quan tâm (Wishlist).
  - `/lich-su-ung-tuyen`: Theo dõi trạng thái đơn đã nộp và rút đơn.
  - `/ung-vien`, `/ung-vien/tong-quan`, `/ung-vien/ho-so`, `/ung-vien/tao-cv`: Quản lý hồ sơ cá nhân và CV tải lên.
  - `/candidate/wallet`, `/ung-vien/vi-token`: Ví Token ứng viên, nạp tiền VietQR SePay, mua combo tiện ích tuyển dụng.
  - `/thanh-toan`, `/thanh-toan/:orderId`, `/thanh-toan/ket-qua/:orderId`: Quét mã VietQR và kiểm tra kết quả giao dịch.
- **Phân hệ Nhà tuyển dụng (Employer - thuộc `EmployerLayout`):**
  - `/employer/dashboard`: Tổng quan tuyển dụng, biểu đồ nộp đơn, phân bố CV.
  - `/employer/pricing`: Bảng giá các gói dịch vụ tuyển dụng (Basic, Pro, VIP).
  - `/employer/subscription`: Thông tin gói đang dùng và hạn mức tin.
  - `/employer/jobs`: Danh sách tin tuyển dụng, đóng tin, xóa tin.
  - `/employer/jobs/create`, `/employer/jobs/:id/edit`: Đăng tin mới và sửa tin.
  - `/employer/candidates`: Chợ ứng viên tiềm năng (mở khóa theo gói dịch vụ).
  - `/employer/applications`: Quản lý danh sách ứng viên, duyệt hồ sơ, hẹn phỏng vấn.
  - `/employer/company`: Chỉnh sửa hồ sơ và thông tin liên hệ công ty.
  - `/employer/reviews`: Quản lý và phản hồi đánh giá của ứng viên.
  - `/employer/messages`: Nhắn tin thời gian thực với ứng viên.
- **Phân hệ Quản trị viên (Admin - thuộc `AdminLayout`):**
  - `/admin`: Bảng điều khiển trung tâm, biểu đồ tăng trưởng người dùng và trạng thái tin.
  - `/admin/revenue`: Báo cáo doanh thu phân tách theo nguồn gói NTD và ví Token ứng viên.
  - `/admin/packages`: Cấu hình danh mục gói dịch vụ NTD.
  - `/admin/token-config`: Quản lý gói nạp Token và bảng giá biểu phí.
  - `/admin/payments`, `/admin/transactions`: Giám sát giao dịch ngân hàng và đối soát.
  - `/admin/users`: Quản lý danh sách tài khoản, khóa và mở khóa tài khoản.
  - `/admin/jobs`: Duyệt tin tuyển dụng, gỡ tin vi phạm.
  - `/admin/companies`: Phê duyệt tính xác thực pháp lý của doanh nghiệp.

### 4. Danh sách Endpoint Backend (REST Controllers)
- **Xác thực (`AuthController` - `/api/auth`):**
  - `POST /login`: Đăng nhập email/mật khẩu.
  - `POST /google`: Đăng nhập bằng Google ID Token.
  - `POST /register`: Đăng ký tài khoản Ứng viên.
  - `POST /employer/register`: Đăng ký tài khoản NTD.
  - `POST /verify-email`: Xác minh OTP email.
  - `POST /resend-verification`: Gửi lại mã OTP.
  - `POST /forgot-password`: Yêu cầu mã OTP đổi mật khẩu.
  - `POST /reset-password`: Đặt mật khẩu mới qua mã OTP.
  - `POST /change-password`: Đổi mật khẩu trong tài khoản.
- **Tin tuyển dụng (`JobController` - `/api/jobs`):**
  - `GET /`: Tìm kiếm, lọc và phân trang việc làm công khai.
  - `GET /{id}`: Chi tiết một tin tuyển dụng đang mở.
  - `GET /{id}/related`: Danh sách tin liên quan tương thích.
- **Doanh nghiệp & Đánh giá (`CompanyController` - `/api/companies`):**
  - `GET /`: Danh sách doanh nghiệp có bộ lọc.
  - `GET /{id}`: Chi tiết hồ sơ doanh nghiệp.
  - `GET /{id}/reviews`: Danh sách đánh giá của ứng viên.
  - `POST /{id}/reviews`: Ứng viên gửi đánh giá mới (kèm AI sentiment).
  - `POST /{id}/reviews/{reviewId}/reply`: Phản hồi đánh giá.
- **Ứng viên (`CandidateController` - `/api/candidate`):**
  - `GET /profile`, `PUT /profile`: Xem và cập nhật thông tin hồ sơ.
  - `GET /cvs`, `POST /cvs`, `DELETE /cvs/{id}`: Quản lý danh sách file CV.
  - `GET /applications`, `POST /applications`, `DELETE /applications/{id}`: Nộp đơn, xem lịch sử và rút đơn.
- **Nhà tuyển dụng (`EmployerController` - `/api/employer`):**
  - `GET /subscription`: Thông tin gói dịch vụ hiện tại.
  - `GET /orders`: Lịch sử mua gói dịch vụ.
  - `GET /company`, `PUT /company`: Xem và cập nhật hồ sơ công ty.
  - `GET /jobs`, `POST /jobs`, `GET /jobs/{id}`, `PUT /jobs/{id}`, `PATCH /jobs/{id}/close`, `DELETE /jobs/{id}`: Quản lý tin đăng.
  - `GET /candidates`, `GET /candidates/{id}`: Tìm kiếm ứng viên theo gói.
  - `GET /applications`, `GET /applications/{id}`, `PATCH /applications/{id}/status`: Xử lý ứng viên.
  - `GET /stats`: Thống kê tuyển dụng theo khoảng thời gian.
  - `GET /reviews`, `POST /reviews/{reviewId}/reply`, `DELETE /reviews/{reviewId}/reply`: Quản lý phản hồi đánh giá.
- **Đơn hàng & Thanh toán (`OrderController`, `SepayWebhookController`, `DevPaymentController`):**
  - `POST /api/v1/orders`: Khởi tạo đơn hàng (Token hoặc Subscription).
  - `GET /api/v1/orders/{orderCode}`: Lấy thông tin VietQR và mã thanh toán.
  - `GET /api/v1/orders/{orderCode}/status`: Kiểm tra trạng thái đơn.
  - `POST /api/v1/orders/{orderCode}/cancel`: Hủy đơn thanh toán.
  - `POST /api/v1/webhooks/sepay`: Tiếp nhận Webhook thanh toán SePay.
  - `POST /api/v1/dev/payments/simulate`: Giả lập giao dịch thanh toán thành công (Môi trường Dev).
- **Ví Token & Tiện ích (`WalletController` - `/api/v1/wallet`):**
  - `GET /`: Số dư ví, tổng nạp, tổng tiêu.
  - `GET /transactions`: Lịch sử biến động token.
  - `GET /deposits`: Lịch sử đơn nạp tiền.
  - `POST /consume`: Trừ token khi dùng tính năng riêng lẻ.
  - `GET /benefits`: Trạng thái các quyền lợi combo đang có.
  - `POST /combo/purchase`: Mua gói combo tiện ích tuyển dụng.
- **Gói dịch vụ & Biểu phí (`PackageController`, `TokenPackageController`, `ServiceFeeController`):**
  - Quản lý gói subscription NTD: `GET`, `POST`, `PUT`, `PATCH /toggle-status` tại `/api/v1/packages`.
  - Quản lý mốc nạp token: `GET`, `POST`, `PUT`, `PATCH /toggle-status` tại `/api/v1/token-packages`.
  - Quản lý biểu phí: `GET`, `PUT /{id}` tại `/api/v1/service-fees`.
- **Trò chuyện trực tiếp (`ChatController` - `/api/v1/chat`):**
  - `GET /conversations`, `POST /conversations`: Quản lý danh sách hội thoại.
  - `GET /conversations/{id}/messages`, `POST /conversations/{id}/messages`: Xem và gửi tin nhắn.
  - `PUT /conversations/{id}/read`: Đánh dấu đã đọc.
  - `GET /unread-count`: Đếm tin nhắn chưa đọc.
- **Quản trị hệ thống (`AdminController` - `/api/admin`):**
  - Quản lý Users: `GET /users`, `GET /users/{id}`, `PATCH /users/{id}/status`, `PATCH /users/{id}/searchable`.
  - Quản lý Doanh nghiệp: `GET /companies`, `PATCH /companies/{id}/verification`.
  - Quản lý Việc làm: `GET /jobs`, `PATCH /jobs/{id}/review`, `PATCH /jobs/{id}/take-down`.
  - Thống kê Admin: `GET /stats/overview`, `GET /stats/monthly`, `GET /stats/job-status`, `GET /stats/revenue`.
- **Thống kê công khai & Tải file (`PublicStatsController`, `UploadController`):**
  - `GET /api/public/stats`: Số liệu công khai cho trang chủ.
  - `POST /api/upload/image`, `POST /api/upload/file`: Tải ảnh đại diện, logo và CV PDF lên máy chủ.

### 5. Danh sách Bảng / Entity trong CSDL
1. `users`: Tài khoản đăng nhập (email, password_hash, role, status, email_verified).
2. `email_verifications`: Mã OTP xác thực email và quên mật khẩu.
3. `candidate_profiles`: Hồ sơ thông tin ứng viên (họ tên, số điện thoại, ngày sinh, địa chỉ, giới thiệu).
4. `cvs`: File CV đã tải lên của ứng viên (fileName, fileUrl, isDefault).
5. `companies`: Hồ sơ doanh nghiệp (tên, logo, mã số thuế, quy mô, website, verification_status).
6. `jobs`: Tin tuyển dụng (tiêu đề, lương, yêu cầu, hạn nộp, trạng thái duyệt, nhãn kiểm duyệt AI).
7. `applications`: Hồ sơ ứng tuyển (job_id, candidate_id, cv_id, cover_letter, status).
8. `application_status_history`: Nhật ký chuyển đổi trạng thái hồ sơ (từ status cũ sang mới, người đổi, ghi chú).
9. `interview_invitations`: Thông tin lịch hẹn phỏng vấn (thời gian, địa điểm, ghi chú).
10. `candidate_profile_views`: Lịch sử NTD mở xem hồ sơ ứng viên để tính hạn mức gói.
11. `candidate_benefit_grants`: Quyền lợi combo của ứng viên (hạn đẩy CV, hạn huy hiệu, hạn mức chat NTD, AI score).
12. `candidate_unlocked_companies`: Danh sách công ty mà ứng viên đã mở khóa quyền chat.
13. `company_reviews`: Đánh giá của ứng viên cho công ty (số sao, nội dung, phân tích cảm xúc AI PhoBERT).
14. `review_replies`: Phản hồi của NTD đối với đánh giá của ứng viên.
15. `conversations`: Cuộc trò chuyện giữa Ứng viên và Doanh nghiệp.
16. `chat_messages` (hoặc bảng `messages` trong SQL): Nội dung tin nhắn chat thời gian thực.
17. `packages`: Danh mục gói dịch vụ trả phí dành cho NTD (Basic, Pro, VIP).
18. `subscriptions`: Gói dịch vụ NTD đang kích hoạt (ngày bắt đầu, ngày hết hạn, hạn mức tin).
19. `token_packages`: Các gói nạp token bằng tiền VNĐ dành cho Ứng viên.
20. `token_wallets`: Ví lưu trữ số dư token của tài khoản.
21. `token_transactions`: Sổ cái ghi nhận mọi giao dịch cộng/trừ token kèm khóa chống trùng (Idempotency Key).
22. `service_fees`: Bảng giá cấu hình chi phí trừ token cho từng tính năng tiện ích.
23. `orders`: Đơn hàng mua gói hoặc nạp token (mã đơn PAY-..., số tiền, loại đơn, trạng thái thanh toán).
24. `payments`: Bản ghi thanh toán chi tiết nhận từ cổng SePay (mã giao dịch, ngân hàng, số tiền đối soát).
25. *Bảng chỉ có trong file SQL nhưng chưa có Entity Java:* `wishlists`, `skills`, `candidate_skills`, `job_skills`, `chatbot_sessions`, `chatbot_messages`, `chatbot_suggested_jobs`, `chatbot_message_feedbacks`, `promotions`, `promotion_usages`.

---

## BƯỚC 2: BẢNG KIỂM KÊ 23 CHỨC NĂNG YÊU CẦU

| STT | Chức năng | Màn hình/Component FE | API BE | Bảng DB | Trạng thái | Bằng chứng (file:dòng) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **A** | **CÁC CHỨC NĂNG BẮT BUỘC (13)** | | | | | |
| 1 | Đăng ký (gửi email xác nhận) | `AuthPage.jsx`, `EmployerRegisterPage.jsx` | `POST /api/auth/register`, `POST /api/auth/employer/register`, `POST /api/auth/verify-email` | `users`, `candidate_profiles`, `companies`, `email_verifications` | **Hoàn chỉnh** | FE: `AuthPage.jsx:45`<br>BE: `AuthController.java:43,48`, `EmailVerificationService.java:39` |
| 2 | Đăng nhập | `AuthPage.jsx`, `EmployerLoginPage.jsx` | `POST /api/auth/login` | `users` | **Hoàn chỉnh** | FE: `AuthPage.jsx:95`<br>BE: `AuthController.java:33`, `AuthService.java:116` |
| 3 | Đăng xuất | Header dropdown, sidebar logout button | *Không có API BE* | *Không có* | **Chỉ có FE** | FE: `apiClient.js:36` (chỉ xóa `localStorage`)<br>BE: `AuthController.java` thiếu endpoint logout |
| 4 | Lấy lại mật khẩu | `ForgotPasswordPage.jsx` | `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` | `email_verifications`, `users` | **Hoàn chỉnh** | FE: `ForgotPasswordPage.jsx:20`<br>BE: `AuthController.java:66,71`, `EmailVerificationService.java:54` |
| 5 | Xem chi tiết tin tuyển dụng | `JobDetailPage.jsx` | `GET /api/jobs/{id}` | `jobs`, `companies` | **Hoàn chỉnh** | FE: `JobDetailPage.jsx:30`<br>BE: `JobController.java:46`, `JobService.java:108` |
| 6 | Quản lý token (tương ứng "Đặt hàng") | `CandidateWalletPage.jsx`, `ComboPurchaseModal.jsx` | `GET /api/v1/wallet`, `POST /api/v1/wallet/combo/purchase`, `POST /api/v1/orders` | `token_wallets`, `token_transactions`, `orders` | **Hoàn chỉnh** | FE: `CandidateWalletPage.jsx:53,457`<br>BE: `WalletController.java:51,224`, `WalletService.java:54` |
| 7 | Xem lịch sử ứng tuyển | `ApplicationHistoryPage.jsx` | `GET /api/candidate/applications` | `applications`, `jobs`, `interview_invitations` | **Hoàn chỉnh** | FE: `ApplicationHistoryPage.jsx:20`<br>BE: `CandidateController.java:58`, `CandidateApplicationService.java:75` |
| 8 | Thanh toán trực tuyến (VNPay) | `PaymentPage.jsx`, `PaymentResultPage.jsx` | *Chỉ có API SePay VietQR* (`/api/v1/webhooks/sepay`) | `orders`, `payments` | **Chưa làm** *(đang dùng SePay thay thế)* | FE: `PaymentPage.jsx:1-180`<br>BE: `SepayWebhookController.java:14`, không có SDK/URL VNPay |
| 9 | Thống kê biểu đồ cột theo thời gian | `AdminRevenuePage.jsx`, `EmployerAnalyticsCharts.jsx` | `GET /api/admin/stats/revenue`, `GET /api/employer/stats` | `orders`, `applications` | **Hoàn chỉnh** | FE: `EmployerAnalyticsCharts.jsx:1-120`<br>BE: `AdminController.java:135`, `StatisticsService.java:50,150` |
| 10 | Thống kê biểu đồ tròn | `AdminDashboard.jsx`, `EmployerAnalyticsCharts.jsx` | `GET /api/admin/stats/job-status`, `GET /api/employer/stats` | `jobs`, `applications` | **Hoàn chỉnh** | FE: `EmployerAnalyticsCharts.jsx:125-180`<br>BE: `AdminController.java:128`, `StatisticsService.java:185,215` |
| 11 | Admin quản lý cơ bản (user, hồ sơ, tin) | `AdminUsers.jsx`, `AdminCompanies.jsx`, `AdminJobs.jsx` | `GET/PATCH /api/admin/users/*`, `/companies/*`, `/jobs/*` | `users`, `companies`, `jobs` | **Hoàn chỉnh** | FE: `AdminUsers.jsx:1`, `AdminJobs.jsx:1`<br>BE: `AdminController.java:33,78,97,104`, `AdminService.java:1-200` |
| 12 | NTD quản lý cơ bản (tin, doanh thu, ứng viên) | `EmployerJobs.jsx`, `EmployerApplications.jsx`, `EmployerDashboard.jsx` | `GET /api/employer/jobs`, `GET /api/employer/applications` | `jobs`, `applications`, `orders` | **BE dở dang** | FE: `EmployerJobs.jsx:1`, `EmployerDashboard.jsx:1`<br>BE: `EmployerController.java:70,134` (thiếu API doanh thu NTD) |
| 13 | Quản lý wishlist (tương ứng giỏ hàng) | `SavedJobsPage.jsx`, `JobCard.jsx` | *Không có API BE* | *DB có bảng wishlists nhưng BE chưa dùng* | **Chỉ có FE** | FE: `SavedJobsContext.jsx:15-35` (`localStorage`)<br>BE: `job_portal_db.sql:216` có bảng nhưng thiếu Entity Java |
| **B** | **CÁC CHỨC NĂNG TỰ CHỌN (10)** | | | | | |
| 14 | Cập nhật hồ sơ cá nhân | `CandidateDashboardPage.jsx`, `EmployerCompanyPage.jsx` | `PUT /api/candidate/profile`, `PUT /api/employer/company` | `candidate_profiles`, `companies` | **Hoàn chỉnh** | FE: `CandidateDashboardPage.jsx:250`<br>BE: `CandidateController.java:34`, `EmployerController.java:62` |
| 15 | Quản lý ứng tuyển (xem CV, duyệt/từ chối) | `EmployerApplications.jsx` | `GET /api/employer/applications`, `PATCH /api/employer/applications/{id}/status` | `applications`, `application_status_history` | **Hoàn chỉnh** | FE: `EmployerApplications.jsx:1-200`<br>BE: `EmployerController.java:134,150`, `ApplicationManagementService.java:25` |
| 16 | Gỡ tin tuyển dụng (quy trình, thông báo, hoàn token) | `EmployerJobs.jsx`, `AdminJobs.jsx` | `PATCH /api/employer/jobs/{id}/close`, `PATCH /api/admin/jobs/{id}/take-down` | `jobs` | **BE dở dang** | FE: `EmployerJobs.jsx:120`<br>BE: `EmployerService.java:150` (chỉ đổi status, chưa hoàn token & báo UV) |
| 17 | Bình luận/đánh giá doanh nghiệp | `CompanyDetailPage.jsx` | `GET /api/companies/{id}/reviews`, `POST /api/companies/{id}/reviews` | `company_reviews` | **Hoàn chỉnh** | FE: `CompanyDetailPage.jsx:120`<br>BE: `CompanyController.java:38,47`, `CompanyPublicService.java:180` |
| 18 | Phản hồi đánh giá | `EmployerReviewsPage.jsx` | `POST /api/employer/reviews/{reviewId}/reply` | `review_replies` | **Hoàn chỉnh** | FE: `EmployerReviewsPage.jsx:1-180`<br>BE: `EmployerController.java:181`, `CompanyPublicService.java:235` |
| 19 | Đăng nhập bằng Google (OAuth) | `AuthPage.jsx`, `EmployerLoginPage.jsx` | `POST /api/auth/google` | `users`, `candidate_profiles` | **Hoàn chỉnh** | FE: `AuthPage.jsx:120`<br>BE: `AuthController.java:38`, `GoogleIdentityService.java:20` |
| 20 | Tìm kiếm doanh nghiệp theo tên, ngành nghề | `CompaniesPage.jsx` | `GET /api/companies` | `companies` | **Hoàn chỉnh** | FE: `CompaniesPage.jsx:1-150`<br>BE: `CompanyController.java:19`, `CompanyPublicService.java:112` |
| 21 | Lọc tin tuyển dụng (ngành, lương, địa điểm, hình thức) | `JobsPage.jsx` | `GET /api/jobs` | `jobs` | **Hoàn chỉnh** | FE: `JobsPage.jsx:1-220`<br>BE: `JobController.java:21`, `JobService.java:40` |
| 22 | Sắp xếp tin tuyển dụng (mới nhất, lương cao, phù hợp) | `JobsPage.jsx` | `GET /api/jobs?sort=...` | `jobs` | **BE dở dang** | FE: `JobsPage.jsx:185` (thiếu sort phù hợp)<br>BE: `JobService.java:49` (thiếu case sort phù hợp) |
| 23 | Hiển thị tin mới nhất trên trang chủ | `HomePage.jsx` (`FeaturedJobsHome.jsx`) | `GET /api/jobs?sort=latest&size=6` | `jobs` | **Hoàn chỉnh** | FE: `FeaturedJobsHome.jsx:30-80`<br>BE: `JobController.java:21`, `JobService.java:40` |

---

## BƯỚC 3: CHI TIẾT CÁC CHỨC NĂNG "CHỈ CÓ FE" HOẶC "BE DỞ DANG"

### 1. Chức năng 3: Đăng xuất (Trạng thái: Chỉ có FE)
- **Thực trạng:** 
  - FE gọi `clearAuthSession()` tại `frontend/src/services/apiClient.js:36` để xóa dữ liệu `jobviet.authSession` khỏi `localStorage` và `sessionStorage`.
  - Backend hoàn toàn không có endpoint xử lý đăng xuất (`AuthController.java` không có `@PostMapping("/logout")`). Do hệ thống xác thực dựa trên header tùy biến `X-User-Id` thay vì JWT hoặc Server Session, phía server không thể chủ động vô hiệu hóa phiên làm việc của người dùng.
- **Endpoint cần bổ sung:**
  - `POST /api/auth/logout`
  - Header: `X-User-Id: <userId>` hoặc `Authorization: Bearer <token>`
  - Body: Trống
  - Response mẫu:
    ```json
    { "success": true, "message": "Đăng xuất thành công" }
    ```
- **Bảng/trường DB cần thêm:**
  - Nếu chuyển sang cơ chế JWT Token: Cần bảng `revoked_tokens (id, token_hash, user_id, expires_at)`.
  - Nếu duy trì session header: Cập nhật trường `last_logout_at TIMESTAMP` trong bảng `users`.
- **Logic nghiệp vụ & Phân quyền:**
  - Kiểm tra `userId` đăng nhập hợp lệ. Ghi nhận thời điểm đăng xuất, xóa refresh token (nếu có).
- **Lệch tên trường FE - BE:** Không có.

---



### 3. Chức năng 12: NTD quản lý cơ bản - Mục Doanh thu (Trạng thái: BE dở dang)
- **Thực trạng:**
  - Phía Admin có API thống kê doanh thu toàn sàn (`/api/admin/stats/revenue` tại `StatisticsService.java:50`), phân tách rõ nguồn thu từ Subscription và Token.
  - Phía NTD: Trong thực tế sàn việc làm, NTD là người chi trả tiền mua dịch vụ đăng tin, không trực tiếp tạo ra "doanh thu bán hàng". Backend hiện chỉ có `GET /api/employer/orders` (`EmployerController.java:47`) trả về lịch sử hóa đơn mua gói, chưa có thống kê tổng chi phí hoặc doanh thu đối tác.
- **Endpoint cần bổ sung (nếu quy ước "doanh thu" của NTD là báo cáo chi phí tuyển dụng):**
  - `GET /api/employer/stats/spending`
  - Header: `X-User-Id: <employerId>`
  - Params: `from=yyyy-MM-dd&to=yyyy-MM-dd`
  - Response mẫu:
    ```json
    {
      "totalSpent": 1500000,
      "spentOnSubscriptions": 1500000,
      "spentOnTokens": 0,
      "orderCount": 2
    }
    ```
- **Bảng/trường DB cần thêm:** Sử dụng bảng `orders` hiện có (`user_id`, `total_amount`, `status = PAID`).
- **Logic nghiệp vụ & Phân quyền:** Kiểm tra user có vai trò `EMPLOYER`, chỉ tính tổng tiền các đơn của chính mình.
- **Lệch tên trường FE - BE:** FE `EmployerDashboard.jsx` không có component hiển thị doanh thu, chỉ hiển thị thống kê đơn ứng tuyển (`EmployerAnalyticsCharts.jsx`).

---

### 4. Chức năng 13: Quản lý Wishlist - Việc làm đã lưu (Trạng thái: Chỉ có FE)
- **Thực trạng:**
  - FE: Quản lý danh sách việc làm đã lưu bằng `localStorage` (`frontend/src/context/SavedJobsContext.jsx:15-35`). Khi mở trang `SavedJobsPage.jsx`, FE gọi `GET /api/jobs` tải toàn bộ tin về rồi dùng JavaScript lọc lại theo danh sách ID lưu ở máy client.
  - BE: Chưa có bất kỳ Entity, Repository hay Controller nào cho Wishlist.
  - DB: Bảng `wishlists` đã có sẵn trong file `job_portal_db.sql:216-230` (`candidate_id`, `job_id`, `created_at`) nhưng chưa được đưa vào mã nguồn Spring Boot.
- **Endpoint cần bổ sung:**
  - `GET /api/candidate/wishlists`: Lấy danh sách tin tuyển dụng ứng viên đã lưu từ DB.
  - `POST /api/candidate/wishlists/{jobId}`: Lưu một tin tuyển dụng vào DB.
  - `DELETE /api/candidate/wishlists/{jobId}`: Bỏ lưu tin tuyển dụng khỏi DB.
  - Response mẫu `GET`:
    ```json
    [
      { "jobId": 12, "title": "Frontend Developer", "companyName": "TechAsia", "savedAt": "2026-11-20T10:00:00" }
    ]
    ```
- **Bảng/trường DB cần thêm:**
  - Tạo Entity Java `Wishlist.java` ánh xạ bảng `wishlists` đã có trong SQL.
  - Khóa chính tổng hợp `@EmbeddedId WishlistId(candidateId, jobId)`.
- **Logic nghiệp vụ & Phân quyền:**
  - Bắt buộc kiểm tra `UserRole.CANDIDATE`.
  - Không cho phép lưu tin không tồn tại hoặc tin đã bị xóa/đóng.
- **Lệch tên trường FE - BE:**
  - FE đang dùng Context `savedJobIds` (kiểu `Set<Integer>`), trong khi BE cần trả về DTO danh sách đối tượng tin tuyển dụng.

---

### 5. Chức năng 16: Gỡ tin tuyển dụng - Hoàn token & Thông báo (Trạng thái: BE dở dang)
- **Thực trạng:**
  - NTD đóng tin qua `PATCH /api/employer/jobs/{id}/close` (`EmployerService.java:150`) và Admin gỡ tin qua `PATCH /api/admin/jobs/{id}/take-down` (`AdminService.java:140`).
  - Cả 2 hàm này chỉ đơn thuần gán `job.setStatus(JobStatus.CLOSED)`.
  - Trong `WalletService.java:179` đã viết sẵn hàm `refundComboTokensForClosedJob(candidateUserId, comboName, tokenAmount)` nhưng **không hề được gọi** trong luồng đóng/gỡ tin.
  - Không có email hoặc bản ghi thông báo nào gửi đến ứng viên đã nộp đơn vào tin tuyển dụng bị gỡ.
- **Endpoint cần bổ sung:** Duy trì endpoint hiện tại nhưng bổ sung logic hoàn tất bên dưới Service.
- **Bảng/trường DB cần thêm:**
  - Bảng `notifications`: Lưu thông báo in-app cho ứng viên (`id, user_id, title, content, type, is_read, created_at`).
- **Logic nghiệp vụ & Phân quyền:**
  - Khi tin tuyển dụng bị gỡ hoặc đóng:
    1. Truy vấn toàn bộ ứng viên đã nộp hồ sơ (`applicationRepository.findByJobId(jobId)`).
    2. Nếu ứng viên từng tiêu tốn token để mua quyền liên hệ/đẩy CV liên kết với tin này, gọi `walletService.refundComboTokensForClosedJob()`.
    3. Gửi email thông báo qua `mailSender` cho các ứng viên: *"Tin tuyển dụng [Tên tin] đã đóng. Hồ sơ của bạn đã được ghi nhận hoàn tất"*.
- **Lệch tên trường FE - BE:** FE chỉ bắt sự kiện đóng tin thành công, chưa nhận được mảng dữ liệu về số ứng viên đã được thông báo hoặc số token đã hoàn trả.

---

### 6. Chức năng 22: Sắp xếp tin tuyển dụng - Tiêu chí "Phù hợp" (Trạng thái: BE dở dang)
- **Thực trạng:**
  - FE `JobsPage.jsx:185` chỉ có 3 tùy chọn: Mới nhất (`latest`), Lương cao (`salary_desc`), Lương thấp (`salary_asc`).
  - BE `JobService.java:49` chỉ hỗ trợ `latest`, `salary_desc`, `salary_asc`, `deadline`. Không hề có điều kiện xử lý case `matching` hoặc `relevant`.
- **Endpoint cần nâng cấp:**
  - `GET /api/jobs?sort=matching`
  - Header: `X-User-Id: <candidateUserId>` (bắt buộc để lấy hồ sơ/kỹ năng ứng viên đối chiếu).
- **Bảng/trường DB cần thêm:** Bảng `candidate_skills` và `job_skills` (đã có trong file SQL nhưng chưa có logic tính điểm match ở query).
- **Logic nghiệp vụ & Phân quyền:**
  - Nếu ứng viên đã đăng nhập: Lấy danh sách kỹ năng trong hồ sơ ứng viên đối chiếu với `jobs.skills`. Sắp xếp các tin có số lượng kỹ năng trùng khớp nhiều nhất lên đầu.
  - Nếu khách vãng lai (chưa đăng nhập): Tự động fallback về sắp xếp theo ngày tạo mới nhất (`createdAt DESC`).
- **Lệch tên trường FE - BE:** FE thiếu thẻ `<option value="matching">Phù hợp nhất</option>`.

---

### 7. Tính năng phụ phát hiện thêm: Trợ lý Chatbot AI (Trạng thái: Chỉ có FE)
- **Thực trạng:**
  - Giao diện có widget Chatbot nổi ở góc dưới màn hình (`frontend/src/components/ChatWidget.jsx`).
  - File `frontend/src/services/chatbot.js:5` ghi chú rõ: `TODO: Backend Spring Boot hiện chưa có endpoint /api/chat hoặc /api/chatbot`. Khi gửi tin nhắn, hàm luôn trả về lỗi fallback.
  - Trong CSDL `job_portal_db.sql` đã thiết kế sẵn 4 bảng: `chatbot_sessions`, `chatbot_messages`, `chatbot_suggested_jobs`, `chatbot_message_feedbacks` nhưng phía Spring Boot hoàn toàn chưa xây dựng Controller.
- **Endpoint cần bổ sung:**
  - `POST /api/chatbot/message`: Nhận tin nhắn của người dùng, phân tích ý định và gợi ý việc làm phù hợp.

---

## BƯỚC 4: KIỂM TRA RIÊNG 7 ĐIỂM DỄ SAI TRONG ĐỒ ÁN

### 1. JWT và Phân quyền Session
- **Đăng xuất có vô hiệu hóa token không?**
  - **KHÔNG**. Hệ thống hiện tại không sử dụng chuẩn JWT (JSON Web Token). Phiên đăng nhập được quản lý bằng đối tượng lưu ở `localStorage` của trình duyệt. Khi gọi API, Axios Interceptor tự động đọc `id` gán vào header `X-User-Id` (`frontend/src/services/apiClient.js:42-48`). Khi người dùng đăng xuất, FE chỉ xóa dữ liệu ở trình duyệt, Backend hoàn toàn không có cơ chế vô hiệu hóa phiên ở server.
- **Có Middleware phân quyền theo vai trò không?**
  - **KHÔNG CÓ MIDDLEWARE TẬP TRUNG**. Backend không cấu hình `SecurityFilterChain` hay `HandlerInterceptor` để chặn request từ sớm.
  - Thay vào đó, backend phân quyền phân tán bằng cách gọi thủ công `currentUserService.require(userId, UserRole.ROLE)` ở dòng đầu tiên của từng phương thức trong Controller (`backend/project/src/main/java/com/fit/project/service/CurrentUserService.java:23-38`).

### 2. Email xác nhận và Đặt lại mật khẩu
- **Token OTP có thời hạn dùng không?**
  - **CÓ**. Mã OTP 6 chữ số có hiệu lực chính xác trong **10 phút** (`EmailVerificationService.java:33` - `CODE_VALIDITY_MINUTES = 10`).
- **Token OTP có dùng một lần (Single-use) không?**
  - **CÓ**. Ngay sau khi xác thực thành công, mã xác minh bị xóa vĩnh viễn khỏi CSDL qua lệnh `verificationRepository.delete(verification)` (`EmailVerificationService.java:80,135`).
- **Mã OTP có được bảo mật không?**
  - **CÓ**. Mã OTP được băm bảo mật bằng BCrypt (`verification.setCodeHash(passwordEncoder.encode(code))`) trước khi ghi vào CSDL; có giới hạn tối đa 5 lần nhập sai (`MAX_FAILED_ATTEMPTS = 5`) và thời gian chờ gửi lại 60 giây (`RESEND_COOLDOWN_SECONDS = 60`).

### 3. Cổng thanh toán trực tuyến (VNPay vs SePay)
- **Có kiểm tra chữ ký callback/IPN không?**
  - **CÓ** đối với SePay VietQR (`PaymentWebhookService.java:128-140` kiểm tra API Key truyền qua header `Authorization`).
  - **KHÔNG CÓ** đối với VNPay vì chưa tích hợp cổng VNPay.
  - *Lỗ hổng cần lưu ý ở SePay:* Dòng 130 trong `PaymentWebhookService.java` có đoạn: `if (sepayApiKey == null || sepayApiKey.isBlank()) return;`. Nếu hệ thống quên cấu hình API key trên file properties, webhook sẽ bỏ qua bước xác thực chữ ký.
- **Token chỉ được cộng ở IPN/Webhook chứ không ở trang redirect?**
  - **CÓ (ĐÚNG CHUẨN)**. Trang redirect `PaymentResultPage.jsx` chỉ thực hiện đọc trạng thái đơn hàng (`GET /api/v1/orders/{orderCode}/status`) để thông báo cho người dùng. Việc kích hoạt dịch vụ và cộng token được thực hiện nguyên tử duy nhất tại `FulfillmentService.java:36` khi Webhook máy chủ gửi tín hiệu thanh toán thành công.

### 4. Quản lý Secret Key & File cấu hình môi trường
- **API Key có bị hardcode hoặc lộ ở Frontend không?**
  - **CÓ BỊ LỘ MẬT KHẨU EMAIL**. File `backend/project/.env.example` và `frontend/.env.example` đang để lộ thông tin tài khoản SMTP thực tế:
    - `MAIL_USERNAME=23130054@st.hcmuaf.edu.vn`
    - `MAIL_PASSWORD=xdbv nrcm phlu yday` (Mật khẩu ứng dụng Gmail thực tế).
  - Khóa SePay API key mặc định bị hardcode giá trị kiểm thử: `@Value("${sepay.api-key:test_sepay_api_key_2026}")` tại `PaymentWebhookService.java:31`.
  - Client ID Google OAuth công khai ở FE: `419849138035-efjs8sn510q87s17hg18trihmqdmfcl4...` (đây là định danh công khai của Google Web Client, chấp nhận được).
  - Không có API key Gemini nào trong mã nguồn (dự án sử dụng mô hình NLP nội bộ PhoBERT).
- **Có file `.env.example` không?**
  - **CÓ**. Đầy đủ tại thư mục gốc, `frontend/.env.example` và `backend/project/.env.example`.

### 5. Băm mật khẩu người dùng
- **Mật khẩu có được băm không?**
  - **CÓ (ĐẠT CHUẨN)**. Mật khẩu được mã hóa một chiều bằng thuật toán BCrypt thông qua `PasswordEncoder` (`PasswordConfig.java:14`). Toàn bộ luồng đăng ký ứng viên, đăng ký NTD và đổi mật khẩu đều sử dụng `passwordEncoder.encode(rawPassword)` trước khi lưu vào cột `password_hash` của bảng `users` (`AuthService.java:55,79,159`).

### 6. Xử lý Lọc, Sắp xếp và Phân trang (BE vs FE)
- **Lọc, sắp xếp, phân trang tin tuyển dụng:** Thực hiện **100% tại Backend** bằng câu lệnh truy vấn JPA/Hibernate có phân trang (`JobRepository.searchPublicJobs` và `JobService.java:49`).
- **Lọc và phân trang ứng viên phía NTD:** Thực hiện **100% tại Backend** (`ApplicationManagementService.java:31`).
- **Lọc và tìm kiếm doanh nghiệp:** Thực hiện **100% tại Backend** (`CompanyPublicService.java:112`).
- **Ngoại lệ duy nhất:** Tính năng **Việc làm đã lưu (Wishlist)** đang bị xử lý tạm bợ **100% tại Frontend** thông qua `localStorage` (`SavedJobsPage.jsx:21-45`).

### 7. Socket.io & Xác thực người dùng thời gian thực
- **Có xác thực người dùng khi kết nối Socket.io không?**
  - **KHÔNG**. Microservice `socket-service/server.js:42-55` không sử dụng middleware xác thực (`io.use(...)`). Người dùng chỉ cần gửi sự kiện `socket.emit('register_user', userId)` là có thể tham gia vào bất kỳ phòng cá nhân của người khác mà không cần chữ ký số hay token chứng thực.
- **Lịch sử tin nhắn có được lưu vào CSDL không?**
  - **CÓ**. Hệ thống sử dụng mô hình lai (Hybrid): Tin nhắn được lưu kiên cố vào bảng `chat_messages` và `conversations` của MySQL thông qua REST API Spring Boot (`ChatController.java:72` và `ChatServiceImpl.java`), sau đó Socket.IO đóng vai trò chuyển tiếp tức thì dữ liệu đó đến người nhận.

---

## BƯỚC 5: PHÂN TÍCH VÀ ĐỀ XUẤT GIẢI QUYẾT 10 ĐIỂM MƠ HỒ

### 1. Bản chất của "Token", đối tượng sử dụng và mục đích
- **Vấn đề:** Đề tài môn TMĐT có nghiệp vụ "Token" tương ứng giỏ hàng/đặt hàng, nhưng chưa quy định rõ ai mua token và token dùng để làm gì.
- **Phương án 1 (Chỉ Ứng viên mua token):** NTD trả tiền gói theo tháng; Ứng viên nạp token để mua combo tiện ích (đẩy CV 72h, gắn huy hiệu nổi bật, mở khóa chat NTD). *(Hệ thống hiện đang đi theo hướng này).*
  - *Ưu điểm:* Tạo ra luồng thương mại điện tử B2C hấp dẫn cho ứng viên; mô hình giống TopCV/JobStreet.
  - *Nhược điểm:* Khác biệt với đề xuất mặc định của một số giảng viên (cho rằng token là của NTD mua để đăng tin).
- **Phương án 2 (Chỉ NTD mua token để đăng tin):** Mỗi lần đăng tin trừ 10 token, đẩy tin trừ 5 token.
  - *Ưu điểm:* Dễ hiểu, đúng luồng quản lý hạn mức của nhà tuyển dụng truyền thống.
  - *Nhược điểm:* Xóa bỏ toàn bộ phân hệ Ví Token và quyền lợi combo ứng viên vừa xây dựng.
- **Phương án 3 (Cả 2 đối tượng cùng dùng token):** Hợp nhất thành sàn giao dịch token chung: Ứng viên nạp token mua tiện ích hồ sơ, NTD nạp token để đăng tin tuyển dụng và xem thông tin ứng viên.
  - *Ưu điểm:* Tính năng phong phú, điểm đồ án cao.
- **Khuyến nghị:** Chọn **Phương án 1** vì hiện tại codebase đã hoàn thiện 100% phân hệ `WalletController`, `TokenPackage`, `CandidateUtilityCombos` và `FulfillmentService`.

### 2. "Doanh thu" của NTD và ý nghĩa biểu đồ thống kê
- **Vấn đề:** Chức năng bắt buộc số 12 ghi: *"NTD quản lý cơ bản (tin tuyển dụng, doanh thu, ứng viên)"*. Trong thực tế sàn việc làm, NTD không bán sản phẩm nên không có "doanh thu".
- **Phương án 1 (Giữ nguyên tính thực tế - Đổi tên thành Chi phí tuyển dụng):** Biểu đồ hiển thị tổng chi phí NTD đã bỏ ra để mua các gói dịch vụ qua bảng `orders`.
  - *Ưu điểm:* Thực tế, chuyên nghiệp, không vô lý về mặt nghiệp vụ tuyển dụng.
- **Phương án 2 (Giả lập mô hình sàn trung gian Headhunter/Thu hộ):** Thêm trường phí tuyển dụng thành công nhận được khi tuyển được nhân sự.
  - *Nhược điểm:* Phức tạp, phá vỡ logic các bảng hiện tại.
- **Khuyến nghị:** Chọn **Phương án 1**. Đổi nhãn giao diện từ "Doanh thu" thành "Báo cáo chi phí tuyển dụng" và nối API với bảng `orders` của chính NTD.

### 3. Quy trình Wishlist: Chỉ lưu tin hay có ứng tuyển nhanh
- **Vấn đề:** Wishlist chỉ là danh sách đánh dấu tin hay cho phép bấm nộp đơn ngay.
- **Phương án 1 (Chỉ lưu và xem lại):** Bấm vào tin chuyển hướng sang trang chi tiết tin `/viec-lam/:id`.
- **Phương án 2 (Tích hợp nộp nhanh bằng CV mặc định):** Ngay tại danh sách việc làm đã lưu, có nút "Ứng tuyển nhanh" tự động chọn CV mặc định gửi đến nhà tuyển dụng.
- **Khuyến nghị:** Chọn **Phương án 2** để tăng tính tiện dụng và thể hiện rõ nghiệp vụ tương đương "Giỏ hàng -> Đặt hàng" trong môn TMĐT.

### 4. Quy trình gỡ tin: Hoàn token và thông báo ứng viên
- **Vấn đề:** Khi NTD chủ động đóng tin hoặc Admin gỡ tin vi phạm, quyền lợi của ứng viên và NTD xử lý ra sao.
- **Khuyến nghị:**
  - Nếu Admin gỡ tin do vi phạm: Không hoàn tiền cho NTD; tự động hoàn 100% token cho các ứng viên đã nộp đơn dùng combo liên hệ (`walletService.refundComboTokensForClosedJob`); gửi email thông báo giải thích rõ lý do tin bị gỡ.
  - Nếu NTD chủ động đóng tin do đã tuyển đủ: Giữ nguyên trạng thái hồ sơ, thông báo ứng viên quy trình tuyển dụng cho vị trí này đã kết thúc.

### 5. Vòng đời trạng thái ứng tuyển (Application Lifecycle)
- **Vấn đề:** Các trạng thái chuyển đổi giữa Ứng viên và NTD.
- **Khuyến nghị chuẩn hóa 5 bước:**
  `PENDING` (Mới nộp) $\rightarrow$ `VIEWED` (NTD đã mở xem CV) $\rightarrow$ `INVITED` (Đã gửi lịch hẹn phỏng vấn) $\rightarrow$ `HIRED` (Trúng tuyển) hoặc `REJECTED` (Từ chối).
  *Quy tắc nghiệp vụ:* Ứng viên chỉ được rút đơn khi ở trạng thái `PENDING` hoặc `VIEWED`.

### 6. Thẩm quyền đánh giá doanh nghiệp và kiểm duyệt nội dung
- **Vấn đề:** Ai được đánh giá công ty? Có cần kiểm duyệt trước khi hiển thị?
- **Khuyến nghị:**
  - *Điều kiện đánh giá:* Chỉ những ứng viên đã từng nộp hồ sơ (`applications`) vào công ty đó mới được viết đánh giá, tránh việc spam đánh giá ảo.
  - *Kiểm duyệt:* Đã có mô hình AI PhoBERT phân loại cảm xúc (`sentiment`). Cần bổ sung ngưỡng: Nếu điểm tiêu cực quá cao hoặc chứa từ khóa thô tục, trạng thái review sẽ là `PENDING_REVIEW` để Admin duyệt trước khi công khai.

### 7. Tiêu chí sắp xếp việc làm "Phù hợp"
- **Vấn đề:** Tiêu chí "Phù hợp" hiện chưa được cài đặt trong `JobService.java`.
- **Khuyến nghị:** Xây dựng công thức tính độ phù hợp dựa trên:
  1. Trùng khớp kỹ năng (Skills Match): Số kỹ năng trong hồ sơ ứng viên trùng với `jobs.skills`.
  2. Trùng khớp địa điểm (Location Match): Cùng thành phố/tỉnh thành.
  3. Mức lương kỳ vọng nằm trong khoảng `[salary_min, salary_max]`.
  Sắp xếp giảm dần theo điểm số tổng hợp.

### 8. Phê duyệt Nhà tuyển dụng và Định dạng Hồ sơ
- **Vấn đề:** NTD đăng ký có đăng tin được ngay không? "Hồ sơ" là form nhập liệu hay file PDF?
- **Khuyến nghị:**
  - NTD sau khi đăng ký sẽ ở trạng thái `company.verificationStatus = PENDING`. NTD vẫn được tạo tin nhưng tin chỉ được hiển thị công khai khi công ty được Admin duyệt hoặc có gói dịch vụ hợp lệ.
  - Hồ sơ ứng viên: Tách biệt rõ 2 khái niệm:
    - *Candidate Profile:* Thông tin cá nhân, tiểu sử, số điện thoại, link mạng xã hội (form nhập liệu).
    - *CV Attachment:* File đính kèm PDF được lưu trữ trong thư mục `uploads/` và quản lý trong bảng `cvs`.

### 9. Xử lý đồng bộ tài khoản Google OAuth trùng Email
- **Vấn đề:** Nếu người dùng đã đăng ký bằng mật khẩu, sau đó bấm "Đăng nhập Google" với cùng email thì xử lý thế nào?
- **Khuyến nghị:** `AuthService.java:94` hiện tại đã xử lý rất tốt: Tự động liên kết tài khoản, tự động kích hoạt `email_verified = true`, giữ nguyên thông tin cá nhân hiện có mà không tạo tài khoản trùng lặp.

### 10. Quyền khởi tạo trò chuyện (Chat) và Chatbot AI
- **Vấn đề:** Ai được nhắn tin trước? Chatbot lấy nguồn dữ liệu từ đâu?
- **Khuyến nghị:**
  - *Quyền nhắn tin trước:* Ứng viên muốn nhắn trước phải dùng Token mua gói combo "Liên hệ nhanh" / "Toàn diện" (`contactUnlockQuota > 0`). NTD muốn nhắn trước phải có Subscription đang hoạt động và gói có quyền `canDirectContact = true`.
  - *Dữ liệu Chatbot AI:* Chatbot cần truy vấn trực tiếp từ bảng `jobs` (`JobRepository`) các việc làm đang `OPEN`, lấy thông tin kỹ năng, mức lương và địa điểm để phản hồi tự nhiên cho ứng viên qua prompt định dạng JSON.

---

## BƯỚC 6: LỘ TRÌNH HOÀN THIỆN BACKEND

| Mức ưu tiên | Hạng mục công việc | Độ khó | Ràng buộc / Phụ thuộc | Mô tả chi tiết |
| :---: | :--- | :---: | :--- | :--- |
| **P0 (Khẩn cấp)** | Tạo Entity, Repository và API cho **Wishlist** | Dễ | Đã có sẵn bảng `wishlists` trong DB | Viết `Wishlist.java`, `WishlistRepository`, tạo 3 API GET/POST/DELETE tại `CandidateController`, nối lại với `SavedJobsPage.jsx` để bỏ hoàn toàn `localStorage`. |
| **P0 (Khẩn cấp)** | Tích hợp cổng thanh toán **VNPay** | Vừa | Phụ thuộc vào `OrderService` | Tạo `VnpayService`, tích hợp thuật toán ký hash HMAC-SHA512, tạo URL thanh toán VNPay Sandbox, viết endpoint IPN và Return URL xử lý đơn hàng. |
| **P1 (Quan trọng)** | Hoàn thiện luồng **Gỡ tin: Hoàn token & Báo ứng viên** | Vừa | Phụ thuộc `WalletService`, `JavaMailSender` | Trong `EmployerService.closeJob` và `AdminService.takeDownJob`, bổ sung vòng lặp hoàn token cho ứng viên và gửi email thông báo đóng tin tuyển dụng. |
| **P1 (Quan trọng)** | Viết thuật toán sắp xếp tin **"Phù hợp"** | Vừa | Phụ thuộc bảng `jobs` và `candidate_profiles` | Thêm case `matching` trong `JobService.java`, truy vấn đối chiếu skills giữa ứng viên và tin đăng, bổ sung option trên giao diện FE `JobsPage.jsx`. |
| **P1 (Quan trọng)** | Chuẩn hóa **JWT Authentication & Filter** | Khó | Thay thế cơ chế header `X-User-Id` | Bổ sung thư viện `jjwt`, tạo `JwtAuthenticationFilter`, sinh Access Token khi login, tạo API `POST /api/auth/logout` và xử lý blacklist token. |
| **P2 (Nâng cao)** | Xây dựng API cho **Chatbot AI** | Khó | Đã có sẵn 4 bảng chatbot trong SQL | Tạo Controller `/api/chatbot`, tích hợp gọi mô hình ngôn ngữ hoặc rule-based search truy vấn việc làm từ CSDL `jobs` trả về cho `ChatWidget.jsx`. |
| **P2 (Nâng cao)** | Bảo mật **Socket.IO handshake authentication** | Dễ | Phụ thuộc vào JWT Token | Thêm middleware `io.use()` trong `socket-service/server.js`, kiểm tra token trước khi cho phép client join phòng chat cá nhân. |

---

## BƯỚC 7: 5 CÂU HỎI QUAN TRỌNG CẦN XÁC NHẬN ĐỂ CHỐT PHẠM VI

1. **Về Cổng thanh toán:** Thầy/Cô bộ môn có bắt buộc phải dùng cổng **VNPay** không, hay chấp nhận giữ nguyên giải pháp quét mã chuyển khoản ngân hàng tự động **SePay VietQR** hiện tại?
2. **Về Nghiệp vụ Token:** Xác nhận mô hình: *"Token là ví tiện ích của Ứng viên (mua gói combo đẩy CV, huy hiệu, mở khóa chat NTD)"* hay Thầy/Cô yêu cầu *"Token là đơn vị để NTD trả phí đăng tin"*?
3. **Về Doanh thu NTD (Mục 12):** Xác nhận đổi tên và bản chất mục này thành *"Báo cáo chi phí tuyển dụng của NTD"* (lấy từ các đơn hàng mua gói dịch vụ), hay có yêu cầu nghiệp vụ khác?
4. **Về Lưu việc làm (Wishlist):** Có đồng ý triển khai lưu Wishlist vào CSDL MySQL (dùng bảng `wishlists` có sẵn) để đồng bộ trên mọi thiết bị thay vì lưu tạm ở `localStorage` hiện tại không?
5. **Về Chatbot AI:** Chatbot nổi ở góc màn hình có phải là chức năng bắt buộc chấm điểm không? Nếu có, ưu tiên phương án kết nối mô hình Gemini API hay chỉ cần bot tự động lọc việc làm theo từ khóa từ DB?

---

### TÓM TẮT TÌNH TRẠNG ĐỒ ÁN (5 DÒNG)
- **Tổng số chức năng đã khảo sát:** 23 chức năng (13 Bắt buộc, 10 Tự chọn).
- **Trạng thái chi tiết:** 17 Hoàn chỉnh (73.9%), 2 Chỉ có FE (8.7%), 3 BE dở dang (13.0%), 1 Chưa làm (4.3% - cổng VNPay do đang dùng SePay thay thế).
- **Việc cần làm 1 (P0):** Viết API Backend cho Wishlist để lưu việc làm vào MySQL thay cho `localStorage`.
- **Việc cần làm 2 (P0):** Chốt phương án thanh toán: Nếu bắt buộc VNPay thì phải tích hợp ngay bộ mã tạo URL và Webhook IPN VNPay.
- **Việc cần làm 3 (P1):** Hoàn thiện logic hoàn token và gửi email thông báo cho ứng viên khi NTD hoặc Admin gỡ tin tuyển dụng.
