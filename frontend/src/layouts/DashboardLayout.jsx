import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { Menu, Bell, User, LogOut } from '../components/Icon';
import { Sidebar } from '../components/common/Sidebar';
import { clearAuthSession } from '../services/apiClient';
import './DashboardLayout.css';

export const DashboardLayout = ({ title, sidebarItems, children }) => {
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!isSidebarOpen);
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate(title === 'Nhà Tuyển Dụng' ? '/employer/login' : '/dang-nhap', { replace: true });
  };

  return (
    <div className="dashboard-layout">
      <Sidebar 
        title={title} 
        items={sidebarItems} 
        isOpen={isSidebarOpen} 
        toggleSidebar={toggleSidebar} 
      />
      
      <div className="dashboard-main">
        <header className="dashboard-header">
          <div className="header-left">
            <button className="menu-btn" onClick={toggleSidebar} aria-label="Mở menu">
              <Menu size={22} />
            </button>
          </div>
          
          <div className="header-right">
            <button className="icon-btn" title="Thông báo" aria-label="Thông báo">
              <Bell size={19} />
            </button>

            <div className="user-profile-menu" title="Tài khoản">
              <div className="user-avatar">
                <User size={18} />
              </div>
            </div>

            <button
              type="button"
              className="logout-header-btn"
              title="Đăng xuất khỏi hệ thống"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              <span>Đăng xuất</span>
            </button>
          </div>
        </header>
        
        <main className="dashboard-content">
          <div className="container-fluid">
            {children || <Outlet />}
            <ToastContainer position="top-right" autoClose={3000} newestOnTop />
          </div>
        </main>
      </div>
    </div>
  );
};
