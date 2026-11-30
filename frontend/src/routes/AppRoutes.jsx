import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { getAuthSession } from '../services/apiClient';
import { MainLayout } from '../layouts/MainLayout';
import { HomePage } from '../pages/HomePage';
import { AuthPage } from '../pages/AuthPage';
import { EmailVerificationPage } from '../pages/EmailVerificationPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';

// Candidate Imports
import { JobsPage } from '../pages/candidate/JobsPage';
import { JobDetailPage } from '../pages/candidate/JobDetailPage';
import { SavedJobsPage } from '../pages/candidate/SavedJobsPage';
import { ApplyPage } from '../pages/candidate/ApplyPage';
import { ApplicationHistoryPage } from '../pages/candidate/ApplicationHistoryPage';
import { CompaniesPage } from '../pages/candidate/CompaniesPage';
import { CompanyDetailPage } from '../pages/candidate/CompanyDetailPage';

// Payment Imports (Shared VietQR SePay)
import { PaymentPage } from '../pages/payment/PaymentPage';
import { PaymentResultPage } from '../pages/payment/PaymentResultPage';

// Candidate Imports (Ví Token)
import { CandidateWalletPage } from '../pages/candidate/CandidateWalletPage';
import { CandidateDashboardPage } from '../pages/candidate/CandidateDashboardPage';

// Admin Imports
import { AdminLayout } from '../layouts/AdminLayout';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { AdminUsers } from '../pages/admin/AdminUsers';
import { AdminJobs } from '../pages/admin/AdminJobs';
import { AdminCompanies } from '../pages/admin/AdminCompanies';
import { AdminPayments } from '../pages/admin/AdminPayments';
import { AdminRevenuePage } from '../pages/admin/AdminRevenuePage.jsx';
import { AdminPackagesPage } from '../pages/admin/AdminPackagesPage.jsx';
import { AdminTokenConfigPage } from '../pages/admin/AdminTokenConfigPage.jsx';

// Employer Imports
import { EmployerLandingPage } from '../pages/employer/EmployerLandingPage';
import { EmployerLandingHeader } from '../components/employer/EmployerLandingHeader';
import { EmployerLandingFooter } from '../components/employer/EmployerLandingFooter';
import { EmployerRegisterPage } from '../pages/employer/EmployerRegisterPage';
import { EmployerLoginPage } from '../pages/employer/EmployerLoginPage';
import { EmployerLayout } from '../layouts/EmployerLayout';
import { EmployerDashboard } from '../pages/employer/EmployerDashboard';
import { EmployerJobs } from '../pages/employer/EmployerJobs';
import { EmployerCreateJob } from '../pages/employer/EmployerCreateJob';
import { EmployerApplications } from '../pages/employer/EmployerApplications';
import { EmployerPricingPage } from '../pages/employer/EmployerPricingPage.jsx';
import { EmployerSubscriptionPage } from '../pages/employer/EmployerSubscriptionPage.jsx';
import { EmployerMessagesPage } from '../pages/employer/EmployerMessagesPage.jsx';
import { EmployerCompanyPage } from '../pages/employer/EmployerCompanyPage.jsx';
import { EmployerReviewsPage } from '../pages/employer/EmployerReviewsPage.jsx';
import { EmployerCandidateSearchPage } from '../pages/employer/EmployerCandidateSearchPage.jsx';

/**
 * Tuyến đường Bảng giá cho Nhà tuyển dụng:
 * - Khi đã đăng nhập là NTD: hiển thị cùng Workspace Layout (Sidebar + Topbar)
 * - Khi là Khách hoặc Ứng viên: hiển thị công khai cùng Header/Footer Cổng Tuyển dụng
 */
const EmployerPricingRoute = () => {
  const session = getAuthSession();
  if (session?.role === 'EMPLOYER') {
    return (
      <EmployerLayout>
        <EmployerPricingPage />
      </EmployerLayout>
    );
  }
  return (
    <div className="employer-landing-wrapper">
      <EmployerLandingHeader />
      <EmployerPricingPage />
      <EmployerLandingFooter />
    </div>
  );
};

export const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        <Route path="/dang-nhap" element={<AuthPage />} />
        <Route path="/xac-thuc-email" element={<EmailVerificationPage />} />
        <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />

        {/* Public Employer Portal Routes */}
        <Route path="/employer" element={<EmployerLandingPage />} />
        <Route path="/employer/register" element={<EmployerRegisterPage />} />
        <Route path="/employer/login" element={<EmployerLoginPage />} />
        <Route path="/employer/pricing" element={<EmployerPricingRoute />} />

        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/viec-lam" element={<JobsPage />} />
          <Route path="/viec-lam/:id" element={<JobDetailPage />} />
          <Route path="/cong-ty" element={<CompaniesPage />} />
          <Route path="/cong-ty/:id" element={<CompanyDetailPage />} />

          {/* Candidate Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['CANDIDATE']} />}>
            <Route path="/viec-lam/:id/ung-tuyen" element={<ApplyPage />} />
            <Route path="/viec-lam-da-luu" element={<SavedJobsPage />} />
            <Route path="/lich-su-ung-tuyen" element={<ApplicationHistoryPage />} />
            <Route path="/ung-vien" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/tong-quan" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/ho-so" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/tao-cv" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/cv" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/viec-lam" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/lich-su-ung-tuyen" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/viec-lam-cua-toi" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/loi-moi" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/tin-nhan" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/chat" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/dang-ky-email" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/thong-bao" element={<CandidateDashboardPage />} />
            <Route path="/ung-vien/cai-dat" element={<CandidateDashboardPage />} />
            <Route path="/candidate/dashboard" element={<CandidateDashboardPage />} />
            <Route path="/candidate/wallet" element={<CandidateWalletPage />} />
            <Route path="/ung-vien/vi-token" element={<CandidateWalletPage />} />
          </Route>

          {/* Authenticated Payment Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/thanh-toan" element={<PaymentPage />} />
            <Route path="/thanh-toan/:orderId" element={<PaymentPage />} />
            <Route path="/thanh-toan/ket-qua/:orderId" element={<PaymentResultPage />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/revenue" element={<AdminRevenuePage />} />
            <Route path="/admin/packages" element={<AdminPackagesPage />} />
            <Route path="/admin/token-config" element={<AdminTokenConfigPage />} />
            <Route path="/admin/payments" element={<AdminPayments />} />
            <Route path="/admin/transactions" element={<AdminPayments />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/jobs" element={<AdminJobs />} />
            <Route path="/admin/companies" element={<AdminCompanies />} />
          </Route>
        </Route>

        {/* Employer Authenticated Workspace Routes */}
        <Route element={<ProtectedRoute allowedRoles={['EMPLOYER']} />}>
          <Route element={<EmployerLayout />}>
            <Route path="/employer/dashboard" element={<EmployerDashboard />} />
            <Route path="/employer/subscription" element={<EmployerSubscriptionPage />} />
            <Route path="/employer/jobs" element={<EmployerJobs />} />
            <Route path="/employer/candidates" element={<EmployerCandidateSearchPage />} />
            <Route path="/employer/jobs/create" element={<EmployerCreateJob />} />
            <Route path="/employer/jobs/:id/edit" element={<EmployerCreateJob />} />
            <Route path="/employer/company" element={<EmployerCompanyPage />} />
            <Route path="/employer/reviews" element={<EmployerReviewsPage />} />
            <Route path="/employer/applications" element={<EmployerApplications />} />
            <Route path="/employer/messages" element={<EmployerMessagesPage />} />
          </Route>
        </Route>

        {/* Fallback Catch-all: Điều hướng về trang chủ nếu đường dẫn không tồn tại, chống trắng trang */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};
