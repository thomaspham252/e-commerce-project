import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { getAuthSession } from '../services/apiClient';
import { ForbiddenPage } from '../pages/ForbiddenPage';

/**
 * Route Guard dùng chung cho các khu vực yêu cầu đăng nhập.
 * - Chưa đăng nhập -> Chuyển hướng ngay đến trang đăng nhập tương ứng, lưu lại URL cần quay lại
 * - Sai vai trò (role) -> Hiển thị trang 403 Forbidden
 * - Đủ quyền -> Hiển thị Outlet
 */
export const ProtectedRoute = ({ allowedRoles = [] }) => {
  const location = useLocation();
  const session = getAuthSession();

  // 1. Chưa đăng nhập -> Điều hướng ngay lập tức về trang đăng nhập
  if (!session) {
    const isEmployerArea = allowedRoles.includes('EMPLOYER') || location.pathname.startsWith('/employer');
    const loginTarget = isEmployerArea ? '/employer/login' : '/dang-nhap';

    return (
      <Navigate
        to={loginTarget}
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  // 2. Đã đăng nhập nhưng không đủ quyền (Role mismatch) -> Hiển thị 403
  if (allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    return <ForbiddenPage requiredRole={allowedRoles[0]} />;
  }

  // 3. Đúng quyền -> hiển thị trang con
  return <Outlet />;
};
