import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../Icon';
import './EmployerCtaHome.css';

export const EmployerCtaHome = () => {
  return (
    <section className="employer-cta-section" id="employer-cta-section">
      <div className="container">
        <div className="employer-cta-card">
          <div className="employer-cta-two-col">
            {/* Cột trái: Tiêu đề, mô tả, quyền lợi, nút CTA */}
            <div className="employer-col-content">
              <h2 className="employer-cta-title">
                Tuyển dụng nhân sự IT chất lượng cao cho doanh nghiệp
              </h2>

              <p className="employer-cta-desc">
                Tiếp cận mạng lưới hơn 350.000 hồ sơ lập trình viên, kỹ sư công nghệ tại Việt Nam. Đăng tin nhanh chóng, quản lý hồ sơ ứng viên tập trung và tối ưu chi phí tuyển dụng.
              </p>

              <div className="employer-cta-perks">
                <div className="perk-badge-item">
                  <Icon name="check-circle" size={16} className="perk-icon-accent" />
                  <span>Sàng lọc hồ sơ ứng viên nhanh chóng theo kỹ năng và kinh nghiệm</span>
                </div>
                <div className="perk-badge-item">
                  <Icon name="check-circle" size={16} className="perk-icon-accent" />
                  <span>Hồ sơ ứng viên được xác thực danh tính & cập nhật liên tục</span>
                </div>
                <div className="perk-badge-item">
                  <Icon name="check-circle" size={16} className="perk-icon-accent" />
                  <span>Giải pháp chi phí linh hoạt, bảng giá niêm yết rõ ràng</span>
                </div>
              </div>

              <div className="employer-cta-actions">
                <Link to="/employer/jobs/create" className="btn-cta-primary">
                  <span>Đăng tin tuyển dụng ngay</span>
                  <Icon name="arrow-right" size={16} />
                </Link>
                <Link to="/employer" className="btn-cta-secondary">
                  <span>Khám phá giải pháp cho NTD</span>
                  <Icon name="chevron-right" size={14} />
                </Link>
              </div>
            </div>

            {/* Cột phải: Card số liệu trực quan & Đội ngũ nhân tài */}
            <div className="employer-col-visual">
              <div className="visual-metrics-panel">
                <div className="panel-header">
                  <span className="panel-status-text">JobViet Recruitment Suite</span>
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
                  <Icon name="insurance-shield" size={16} className="note-check-icon" />
                  <span>Hỗ trợ kỹ thuật và tư vấn dịch vụ tuyển dụng 24/7</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
