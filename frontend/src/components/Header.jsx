import React, { useState, useEffect, useRef } from 'react';
import './Header.css';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  Coins,
  PlusCircle,
  User,
  LogOut,
  ChevronDown,
  ShieldCheck,
  Briefcase,
  LayoutGrid,
  FileText,
  Inbox,
  Mail,
  Bell,
  Settings,
  MessageSquare,
  Star,
} from './common/Icon';
import { useSavedJobs } from '../context/SavedJobsContext';
import { useWallet } from '../context/WalletContext.jsx';
import { getAuthSession, clearAuthSession, updateAuthSession, apiClient } from '../services/apiClient';

const withCachedCandidateProfile = (user) => {
  if (!user || String(user.role).toUpperCase() !== 'CANDIDATE' || !user.email) return user;

  try {
    const profile = JSON.parse(localStorage.getItem('jobviet.candidateProfile') || 'null');
    if (!profile?.email || profile.email.toLowerCase() !== user.email.toLowerCase()) {
      return user;
    }
    return {
      ...user,
      fullName: user.fullName || profile.fullName,
      avatar: user.avatar || profile.avatarUrl || profile.avatar,
    };
  } catch {
    return user;
  }
};

/**
 * Thanh điều hướng chính (Header) của JobViet.
 * Tích hợp menu dropdown phong cách ITviec khi di chuột vào avatar.
 */
export const Header = () => {
  const navigate = useNavigate();
  const { savedJobIds } = useSavedJobs();
  const { balance = 0, loading = false } = useWallet();
  const [currentUser, setCurrentUser] = useState(() => withCachedCandidateProfile(getAuthSession()));
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const dropdownRef = useRef(null);
  const hoverTimeoutRef = useRef(null);
  const userId = currentUser?.id;
  const userRole = currentUser?.role;

  useEffect(() => {
    if (!currentUser) {
      setChatUnreadCount(0);
      return;
    }

    const fetchUnread = async () => {
      try {
        const res = await apiClient.get('/v1/chat/unread-count');
        setChatUnreadCount(res.data?.totalUnread ?? 0);
      } catch {
        // ignore
      }
    };

    fetchUnread();
    const interval = setInterval(() => {
      if (!document.hidden) fetchUnread();
    }, 10000);

    return () => clearInterval(interval);
  }, [currentUser]);

  useEffect(() => {
    const handleAuthChange = () => {
      setCurrentUser(withCachedCandidateProfile(getAuthSession()));
    };

    window.addEventListener('auth-session-changed', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('auth-session-changed', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
      document.removeEventListener('mousedown', handleClickOutside);
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!userId || String(userRole).toUpperCase() !== 'CANDIDATE') return undefined;

    let active = true;
    apiClient.get('/candidate/profile')
      .then(({ data }) => {
        if (!active || !data) return;

        const session = getAuthSession();
        if (!session || session.id !== userId) return;

        const updates = {};
        if (data.fullName && data.fullName !== session.fullName) updates.fullName = data.fullName;
        if ((data.avatar || '') !== (session.avatar || '')) updates.avatar = data.avatar || '';
        if (Object.keys(updates).length > 0) {
          updateAuthSession(updates);
        }

        try {
          const cached = JSON.parse(localStorage.getItem('jobviet.candidateProfile') || 'null');
          if (cached && cached.email && cached.email.toLowerCase() !== session.email?.toLowerCase()) {
            localStorage.removeItem('jobviet.candidateProfile');
          } else if (cached) {
            localStorage.setItem('jobviet.candidateProfile', JSON.stringify({
              ...cached,
              email: session.email,
              fullName: data.fullName || cached.fullName,
              avatarUrl: data.avatar || cached.avatarUrl,
            }));
          }
        } catch {
          // ignore
        }
      })
      .catch((error) => {
        console.warn('Không thể tải thông tin hồ sơ để hiển thị trong menu:', error);
      });

    return () => {
      active = false;
    };
  }, [userId, userRole]);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setDropdownOpen(true);
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setDropdownOpen(false);
    }, 220);
  };

  const handleLogout = () => {
    clearAuthSession();
    setCurrentUser(null);
    setDropdownOpen(false);
    navigate('/', { replace: true });
  };

  const getEmployerLink = () => {
    if (!currentUser) return '/employer';
    if (currentUser.role === 'EMPLOYER') return '/employer/dashboard';
    return '/employer';
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN':
        return { label: 'Quản trị viên', className: 'role-badge-admin' };
      case 'EMPLOYER':
        return { label: 'Nhà tuyển dụng', className: 'role-badge-employer' };
      default:
        return { label: 'Ứng viên', className: 'role-badge-candidate' };
    }
  };

  const getDisplayName = (user) => {
    if (!user) return 'Người dùng';
    return user.fullName?.trim() || user.name?.trim() || (user.email ? user.email.split('@')[0] : 'Người dùng');
  };

  const getAvatarLetter = (user) => {
    if (!user) return 'U';
    const name = getDisplayName(user);
    return name.trim().charAt(0).toUpperCase();
  };

  const displayName = currentUser ? getDisplayName(currentUser) : '';
  const avatarLetter = currentUser ? getAvatarLetter(currentUser) : 'U';

  return (
    <header className="header">
      <div className="container header-container">
        <div className="header-left-cluster">
          <Link to="/" className="logo">
            JobViet
          </Link>
          <nav className="main-nav" aria-label="Điều hướng chính">
            <ul>
              <li>
                <NavLink
                  to="/viec-lam"
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                >
                  Việc làm
                </NavLink>
              </li>
              <li><NavLink to="/cong-ty" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>Công ty</NavLink></li>
              <li>
                <NavLink
                  to="/ung-vien/tao-cv"
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                >
                  Tạo CV
                </NavLink>
              </li>
              <li><a href="#cam-nang-section">Cẩm nang</a></li>
              <li>
                <NavLink
                  to="/viec-lam-da-luu"
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  title="Danh sách việc làm đã lưu"
                >
                  <Heart size={16} strokeWidth={1.75} />
                  <span>Việc đã lưu</span>
                  {savedJobIds?.size > 0 && <span className="nav-count">{savedJobIds.size}</span>}
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>

        <div className="header-actions">
          {currentUser ? (
            <>
              {/* Chỉ hiển thị token và tin nhắn cho Ứng viên */}
              {currentUser.role !== 'EMPLOYER' && (
                <>
                  <Link
                    to="/candidate/wallet"
                    className="header-token-badge"
                    title="Xem và quản lý ví token ứng viên"
                    id="header-token-wallet-badge"
                  >
                    <div className="token-badge-icon-box">
                      <Coins size={16} strokeWidth={1.75} />
                    </div>
                    <div className="token-badge-info">
                      <span className="token-badge-amount">
                        {loading ? '...' : Number(balance).toLocaleString('vi-VN')}
                      </span>
                      <span className="token-badge-unit">token</span>
                    </div>
                    <span className="token-badge-add-btn" title="Nạp thêm token">
                      <PlusCircle size={14} strokeWidth={1.75} />
                    </span>
                  </Link>

                  {/* Nút Chat nhanh với Nhà tuyển dụng */}
                  <Link
                    to="/ung-vien/tin-nhan"
                    className="header-chat-action-btn"
                    title="Tin nhắn với Nhà tuyển dụng"
                    id="header-chat-messages-btn"
                  >
                    <MessageSquare size={17} strokeWidth={1.8} />
                    {chatUnreadCount > 0 && (
                      <span className="header-chat-unread-dot" title={`${chatUnreadCount} tin nhắn mới`}>
                        {chatUnreadCount > 99 ? '99+' : chatUnreadCount}
                      </span>
                    )}
                  </Link>
                </>
              )}

              <div
                className="header-user-menu"
                ref={dropdownRef}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  className={`header-user-btn ${dropdownOpen ? 'is-active' : ''}`}
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="true"
                >
                  <div className="header-user-avatar">
                    {currentUser.avatar ? <img src={currentUser.avatar} alt="" /> : <span>{avatarLetter}</span>}
                  </div>
                  <div className="header-user-summary">
                    <span className="header-user-name" title={displayName}>
                      {displayName}
                    </span>
                    <span className={`header-role-badge ${getRoleBadge(currentUser.role).className}`}>
                      {getRoleBadge(currentUser.role).label}
                    </span>
                  </div>
                  <ChevronDown size={14} className={`header-chevron ${dropdownOpen ? 'open' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="header-dropdown-menu">
                    <div className="header-dropdown-user-header">
                      <div className="dropdown-avatar-circle">
                        {currentUser.avatar ? <img src={currentUser.avatar} alt="" /> : <span>{avatarLetter}</span>}
                      </div>
                      <div className="dropdown-user-info-text">
                        <h4 className="dropdown-user-name">{displayName}</h4>
                        {currentUser.email && currentUser.email !== displayName && (
                          <p className="dropdown-user-email" title={currentUser.email}>
                            {currentUser.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="header-dropdown-divider" />

                    <div className="header-dropdown-list">
                      {/* VAI TRÒ 1: ADMIN */}
                      {String(currentUser.role).toUpperCase() === 'ADMIN' && (
                        <>
                          <Link
                            to="/admin"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <ShieldCheck size={18} className="dropdown-item-icon" />
                            <span>Dashboard Quản trị</span>
                          </Link>
                          <Link
                            to="/admin/jobs"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <Briefcase size={18} className="dropdown-item-icon" />
                            <span>Quản lý tin tuyển dụng</span>
                          </Link>
                          <Link
                            to="/admin/companies"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <LayoutGrid size={18} className="dropdown-item-icon" />
                            <span>Quản lý doanh nghiệp</span>
                          </Link>
                          <Link
                            to="/admin/users"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <User size={18} className="dropdown-item-icon" />
                            <span>Quản lý người dùng</span>
                          </Link>
                        </>
                      )}

                      {/* VAI TRÒ 2: NHÀ TUYỂN DỤNG (EMPLOYER) */}
                      {String(currentUser.role).toUpperCase() === 'EMPLOYER' && (
                        <>
                          <Link
                            to="/employer/dashboard"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <LayoutGrid size={18} className="dropdown-item-icon" />
                            <span>Dashboard Tuyển dụng</span>
                          </Link>
                          <Link
                            to="/employer/jobs"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <Briefcase size={18} className="dropdown-item-icon" />
                            <span>Tin tuyển dụng của tôi</span>
                          </Link>
                          <Link
                            to="/employer/applications"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <Inbox size={18} className="dropdown-item-icon" />
                            <span>Hồ sơ ứng tuyển</span>
                          </Link>
                          <Link
                            to="/employer/company"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <Settings size={18} className="dropdown-item-icon" />
                            <span>Hồ sơ doanh nghiệp</span>
                          </Link>
                        </>
                      )}

                      {/* VAI TRÒ 3: ỨNG VIÊN (CANDIDATE) */}
                      {String(currentUser.role).toUpperCase() !== 'ADMIN' && String(currentUser.role).toUpperCase() !== 'EMPLOYER' && (
                        <>
                          <Link
                            to="/ung-vien"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <LayoutGrid size={18} className="dropdown-item-icon" />
                            <span>Tổng quan nghề nghiệp</span>
                          </Link>

                          <Link
                            to="/ung-vien/ho-so"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <User size={18} className="dropdown-item-icon" />
                            <span>Hồ sơ của tôi</span>
                          </Link>

                          <Link
                            to="/ung-vien/viec-lam"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <Briefcase size={18} className="dropdown-item-icon" />
                            <span>Việc làm của tôi</span>
                          </Link>

                          <Link
                            to="/ung-vien/tin-nhan"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <MessageSquare size={18} className="dropdown-item-icon" />
                            <div className="header-dropdown-badge-row">
                              <span>Tin nhắn với NTD</span>
                              {chatUnreadCount > 0 && (
                                <span className="itv-pill-count">{chatUnreadCount}</span>
                              )}
                            </div>
                          </Link>

                          <Link
                            to="/candidate/wallet"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <Coins size={18} className="dropdown-item-icon" />
                            <span>Ví token ứng viên</span>
                          </Link>

                          <div className="header-dropdown-divider" />

                          <Link
                            to="/employer"
                            className="header-dropdown-item"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <Briefcase size={18} className="dropdown-item-icon" />
                            <span>Dành cho Nhà tuyển dụng</span>
                          </Link>
                        </>
                      )}
                    </div>

                    <div className="header-dropdown-divider" />

                    <button
                      type="button"
                      className="header-dropdown-item header-logout-item"
                      onClick={handleLogout}
                    >
                      <LogOut size={18} className="dropdown-item-icon" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/dang-nhap" className="btn btn-outline">Đăng nhập</Link>
              <Link to="/employer" className="btn btn-primary">Nhà tuyển dụng</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
