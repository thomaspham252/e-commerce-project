import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, LogOut, Briefcase } from '../components/Icon';
import { getAuthSession, clearAuthSession } from '../services/apiClient';

export const ForbiddenPage = ({ requiredRole }) => {
  const navigate = useNavigate();
  const session = getAuthSession();

  const handleLogout = () => {
    clearAuthSession();
    const loginTarget = requiredRole === 'EMPLOYER' ? '/employer/login' : '/dang-nhap';
    navigate(loginTarget, { replace: true });
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'ADMIN': return 'Quản trị viên';
      case 'EMPLOYER': return 'Nhà tuyển dụng';
      case 'CANDIDATE': return 'Ứng viên';
      default: return 'Khách';
    }
  };

  const getDefaultDestination = () => {
    if (!session) return '/';
    if (session.role === 'ADMIN') return '/admin';
    if (session.role === 'EMPLOYER') return '/employer/dashboard';
    return '/';
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#F6F7F9',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      fontFamily: "'Be Vietnam Pro', -apple-system, sans-serif"
    }}>
      <div style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E5EA',
        borderRadius: '12px',
        padding: '40px 32px',
        maxWidth: '520px',
        width: '100%',
        textAlign: 'center',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)'
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: '#FEE2E2',
          color: '#DC2626',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px auto'
        }}>
          <AlertCircle size={36} />
        </div>

        <h1 style={{
          fontSize: '24px',
          fontWeight: '700',
          color: '#17202E',
          marginBottom: '12px'
        }}>
          403 - Giới hạn quyền truy cập
        </h1>

        <p style={{
          fontSize: '14px',
          color: '#556070',
          lineHeight: '1.6',
          marginBottom: '24px'
        }}>
          Bạn đang đăng nhập với vai trò <strong>{getRoleLabel(session?.role)}</strong> ({session?.email}).
          Khu vực này yêu cầu quyền <strong>{getRoleLabel(requiredRole)}</strong>.
        </p>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          marginTop: '8px'
        }}>
          <Link
            to={getDefaultDestination()}
            replace
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              height: '42px',
              backgroundColor: '#1F4FD8',
              color: '#FFFFFF',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              textDecoration: 'none',
              transition: 'background-color 0.2s',
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#173EAD'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#1F4FD8'}
          >
            <Briefcase size={18} />
            Quay về khu vực của bạn
          </Link>

          <button
            onClick={handleLogout}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              height: '40px',
              backgroundColor: '#FFFFFF',
              color: '#556070',
              border: '1px solid #E2E5EA',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#F6F7F9';
              e.currentTarget.style.borderColor = '#CBD5E1';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#FFFFFF';
              e.currentTarget.style.borderColor = '#E2E5EA';
            }}
          >
            <LogOut size={16} />
            Đăng xuất và đăng nhập tài khoản khác
          </button>
        </div>
      </div>
    </div>
  );
};
