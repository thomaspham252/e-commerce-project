import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../Icon';
import './EmployerCtaHome.css';

export const EmployerCtaHome = () => {
  return (
    <section className="employer-cta-section" id="employer-cta-section">
      <div className="container">
        <div className="employer-cta-card">
          {/* Họa tiết ánh sáng nền */}
          <div className="cta-bg-geometry" aria-hidden="true">
            <div className="geo-radial-blob blob-left" />
            <div className="geo-radial-blob blob-right" />
          </div>

          <div className="employer-cta-two-col">
            {/* Cột trái: Tiêu đề, mô tả, quyền lợi, nút CTA */}
            <div className="employer-col-content">
              <div className="employer-cta-badge">
                <Icon name="verified-employer" size={14} />
                <span>Dành riêng cho Doanh nghiệp & Nhà tuyển dụng</span>
              </div>

              <h2 className="employer-cta-title">
                Doanh nghiệp của bạn đang tìm kiếm <span className="title-mint-accent">nhân tài đột phá?</span>
              </h2>

              <p className="employer-cta-desc">
                Tiếp cận mạng lưới hơn 350.000+ ứng viên tiềm năng trên toàn quốc. Đăng tin nhanh chóng, quản lý quy trình ứng tuyển tập trung và tối ưu hóa chi phí cùng JobViet for Work.
              </p>

              <div className="employer-cta-perks">
                <div className="perk-badge-item">
                  <Icon name="apply-send" size={16} className="perk-icon-mint" />
                  <span>Tiết kiệm 50% thời gian sàng lọc hồ sơ ứng viên</span>
                </div>
                <div className="perk-badge-item">
                  <Icon name="insurance-shield" size={16} className="perk-icon-mint" />
                  <span>Hồ sơ ứng viên được xác thực danh tính & kỹ năng</span>
                </div>
                <div className="perk-badge-item">
                  <Icon name="career-growth" size={16} className="perk-icon-mint" />
                  <span>Giải pháp chi phí linh hoạt, không phát sinh phụ phí ẩn</span>
                </div>
              </div>

              <div className="employer-cta-actions">
                <Link to="/employer/jobs/create" className="btn-cta-primary">
                  <span>Đăng tin tuyển dụng ngay</span>
                  <Icon name="arrow-right" size={16} />
                </Link>
                <Link to="/employer" className="btn-cta-secondary">
                  <span>Khám phá giải pháp cho NTD</span>
                </Link>
              </div>
            </div>

            {/* Cột phải: Card số liệu trực quan & Đội ngũ nhân tài */}
            <div className="employer-col-visual">
              <div className="visual-glass-panel">
                <div className="panel-header">
                  <div className="panel-status-indicator">
                    <span className="live-pulse-dot" />
                    <span className="panel-status-text">JobViet Recruitment Suite</span>
                  </div>
                </div>

                <div className="kpi-metrics-grid">
                  <div className="kpi-metric-box">
                    <strong className="kpi-number">+50%</strong>
                    <span className="kpi-label">Tốc độ tuyển dụng</span>
                  </div>

                  <div className="kpi-metric-box">
                    <strong className="kpi-number">98%</strong>
                    <span className="kpi-label">Doanh nghiệp hài lòng</span>
                  </div>

                  <div className="kpi-metric-box">
                    <strong className="kpi-number">24h</strong>
                    <span className="kpi-label">Tiếp nhận hồ sơ đầu tiên</span>
                  </div>

                  <div className="kpi-metric-box">
                    <strong className="kpi-number">5.200+</strong>
                    <span className="kpi-label">Doanh nghiệp tin dùng</span>
                  </div>
                </div>

                <div className="panel-guarantee-note">
                  <Icon name="check-circle" size={16} className="note-check-icon" />
                  <span>Hỗ trợ tư vấn đăng tin và giải pháp tuyển dụng 24/7</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
