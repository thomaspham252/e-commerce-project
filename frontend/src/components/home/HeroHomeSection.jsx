import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../services/apiClient';
import { Icon } from '../Icon';
import {
  HERO_POPULAR_KEYWORDS,
  HERO_SIDEBAR_CATEGORIES,
} from '../../data/homeConstants';
import './HeroHomeSection.css';

const CATEGORY_ICON_MAP = {
  Monitor: 'industry-it',
  Calculator: 'industry-finance',
  Megaphone: 'industry-marketing',
  ShoppingCart: 'industry-sales',
  Building2: 'company-building',
  Compass: 'industry-design',
  Headphones: 'industry-support',
  Briefcase: 'briefcase',
  Users: 'talent-pool',
};

export const HeroHomeSection = ({ onSearch }) => {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [stats, setStats] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(keyword.trim(), location.trim());
    }
  };

  const handleKeywordClick = (kw) => {
    setKeyword(kw);
    if (onSearch) {
      onSearch(kw, location.trim());
    }
  };

  // Lấy số liệu thực tế từ API /public/stats
  useEffect(() => {
    let active = true;
    apiClient
      .get('/public/stats')
      .then((res) => {
        if (active && res.data) {
          setStats({
            jobCount: res.data.jobCount || 0,
            companyCount: res.data.companyCount || 0,
            candidateCount: res.data.candidateCount || 0,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="hero-section-wrapper">
      {/* 1. Hero Banner chính (Nền tối phẳng #0E1726, không gradient, không blob trang trí) */}
      <section className="hero-it-banner">
        <div className="container hero-banner-container">
          <div className="hero-grid-layout">
            {/* Cột trái (60%): Tiêu đề, Ô tìm kiếm điểm nhấn, Tech tags, Thống kê thực tế */}
            <div className="hero-col-left">
              <h1 className="hero-title hero-home-title">
                Việc làm IT cho lập trình viên Việt Nam
              </h1>

              <p className="hero-subtitle">
                Tìm kiếm cơ hội việc làm IT từ các công ty công nghệ hàng đầu với mức lương minh bạch, tech stack rõ ràng và quy trình tuyển dụng nhanh chóng.
              </p>

              {/* Thanh tìm kiếm là điểm nhấn chính */}
              <form className="hero-search-bar" onSubmit={handleSubmit}>
                <div className="search-field search-keyword">
                  <Icon name="job-search" size={18} className="search-field-icon" />
                  <input
                    type="text"
                    placeholder="Vị trí tuyển dụng, công nghệ (React, Java, Python...)"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    aria-label="Từ khóa tìm kiếm vị trí hoặc kỹ năng"
                  />
                </div>

                <div className="search-field-separator" />

                <div className="search-field search-location">
                  <Icon name="location-pin" size={18} className="search-field-icon" />
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    aria-label="Chọn địa điểm làm việc"
                  >
                    <option value="">Tất cả địa điểm</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                    <option value="Đà Nẵng">Đà Nẵng</option>
                    <option value="Làm việc từ xa">Remote / Từ xa</option>
                  </select>
                </div>

                <button type="submit" className="hero-search-btn">
                  <Icon name="job-search" size={16} strokeWidth={2} />
                  <span>Tìm việc IT</span>
                </button>
              </form>

              {/* Dãy từ khóa công nghệ & vị trí IT */}
              <div className="hero-tech-row">
                <span className="tech-row-label">Từ khóa:</span>
                <div className="tech-tags-list">
                  {HERO_POPULAR_KEYWORDS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="tech-tag-btn"
                      onClick={() => handleKeywordClick(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Số liệu thống kê thực tế từ API (chỉ hiện khi có số liệu thật) */}
              {stats && (stats.jobCount > 0 || stats.companyCount > 0) && (
                <div className="hero-stats-row">
                  {stats.jobCount > 0 && (
                    <div className="hero-stat-item">
                      <span className="hero-stat-value">{stats.jobCount.toLocaleString('vi-VN')}</span>
                      <span className="hero-stat-label">Việc làm IT đang tuyển</span>
                    </div>
                  )}
                  {stats.jobCount > 0 && stats.companyCount > 0 && (
                    <div className="hero-stat-sep" />
                  )}
                  {stats.companyCount > 0 && (
                    <div className="hero-stat-item">
                      <span className="hero-stat-value">{stats.companyCount.toLocaleString('vi-VN')}</span>
                      <span className="hero-stat-label">Công ty công nghệ</span>
                    </div>
                  )}
                  {stats.companyCount > 0 && stats.candidateCount > 0 && (
                    <div className="hero-stat-sep" />
                  )}
                  {stats.candidateCount > 0 && (
                    <div className="hero-stat-item">
                      <span className="hero-stat-value">{stats.candidateCount.toLocaleString('vi-VN')}</span>
                      <span className="hero-stat-label">Lập trình viên tham gia</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cột phải (40%): Ảnh văn phòng IT thực tế, không có card nổi đè lên */}
            <div className="hero-col-right">
              <div className="hero-media-frame">
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80"
                  alt="Đội ngũ kỹ sư công nghệ làm việc tại văn phòng IT"
                  className="hero-media-photo"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Thanh Danh mục nhanh & Banner Career Boost */}
      <section className="hero-docked-section">
        <div className="container hero-docked-container">
          <div className="hero-docked-grid">
            {/* Cột trái (lg:col-span-4): Card Danh mục IT phổ biến */}
            <div className="docked-categories-card">
              <div className="docked-card-header">
                <h2 className="docked-card-title">Danh mục IT phổ biến</h2>
                <Link to="/viec-lam" className="docked-view-all-link">
                  <span>Xem tất cả</span>
                  <Icon name="chevron-right" size={13} />
                </Link>
              </div>

              <div className="docked-categories-list">
                {HERO_SIDEBAR_CATEGORIES.map((cat) => (
                  <a
                    key={cat.id}
                    href={`/viec-lam?keyword=${encodeURIComponent(cat.name)}`}
                    className="docked-category-item"
                    onClick={(e) => {
                      e.preventDefault();
                      handleKeywordClick(cat.name);
                    }}
                  >
                    <div className="cat-item-left">
                      <span className="cat-icon-box">
                        <Icon name={cat.icon || 'code-skills'} size={16} />
                      </span>
                      <span className="cat-item-name">{cat.name}</span>
                    </div>
                    <div className="cat-item-right">
                      <span className="cat-item-count">{cat.count}</span>
                      <Icon name="chevron-right" size={13} className="cat-arrow" />
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Cột phải (lg:col-span-8): Card Khởi đầu sự nghiệp với hồ sơ chuẩn tuyển dụng IT */}
            <div className="docked-career-card">
              <div className="docked-career-layout">
                {/* Khối nội dung bên trái (flex-1 space-y-5) */}
                <div className="career-card-content">
                  <h2 className="career-card-title">
                    Khởi đầu sự nghiệp với hồ sơ chuẩn tuyển dụng IT
                  </h2>

                  <p className="career-card-desc">
                    Tạo CV chuẩn ATS chỉ trong 5 phút, tối ưu hóa từ khóa kỹ năng công nghệ và kết nối hồ sơ trực tiếp đến các nhà tuyển dụng IT hàng đầu.
                  </p>

                  <div className="career-perks-list">
                    <div className="career-perk-item">
                      <Icon name="check-circle" size={18} className="perk-icon" />
                      <span>Hơn 50+ mẫu CV chuyên nghiệp chuẩn ATS được các công ty công nghệ ưa chuộng</span>
                    </div>
                    <div className="career-perk-item">
                      <Icon name="check-circle" size={18} className="perk-icon" />
                      <span>Gợi ý việc làm phù hợp dựa trên tech stack, số năm kinh nghiệm và mức lương kỳ vọng</span>
                    </div>
                    <div className="career-perk-item">
                      <Icon name="check-circle" size={18} className="perk-icon" />
                      <span>Bảo mật thông tin cá nhân và chủ động bật/tắt trạng thái tìm việc linh hoạt</span>
                    </div>
                  </div>

                  <div className="career-cta-row">
                    <Link to="/ung-vien/tao-cv" className="career-action-btn">
                      <span>Tạo CV ngay</span>
                      <Icon name="arrow-right" size={16} />
                    </Link>
                    <a href="#candidate-tools-section" className="career-secondary-link">
                      Xem công cụ ứng viên
                    </a>
                  </div>
                </div>

                {/* Khối thẻ Mockup CV bên phải (w-full xl:w-[290px] shrink-0) */}
                <div className="career-cv-preview-col">
                  <div className="cv-mockup-frame">
                    <div className="cv-mockup-topbar">
                      <div className="cv-mockup-dots">
                        <span className="mockup-dot" />
                        <span className="mockup-dot" />
                        <span className="mockup-dot" />
                      </div>
                      <span className="cv-mockup-badge">ATS Score 98%</span>
                    </div>

                    <div className="cv-mockup-body">
                      <div className="cv-mockup-user">
                        <div className="cv-mockup-avatar">IT</div>
                        <div className="cv-mockup-meta">
                          <strong className="cv-mockup-name">Lập trình viên IT</strong>
                          <span className="cv-mockup-role">Senior Fullstack Developer</span>
                        </div>
                      </div>

                      <div className="cv-mockup-tags">
                        <span className="cv-tag-pill">React</span>
                        <span className="cv-tag-pill">Node.js</span>
                        <span className="cv-tag-pill">Java</span>
                        <span className="cv-tag-pill">AWS</span>
                      </div>

                      <div className="cv-mockup-lines">
                        <div className="cv-line line-full" />
                        <div className="cv-line line-five-sixths" />
                        <div className="cv-line line-four-sixths" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
