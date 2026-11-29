import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../services/apiClient';
import {
  Search,
  MapPin,
  ChevronRight,
  Monitor,
  Calculator,
  Megaphone,
  ShoppingCart,
  Building2,
  Compass,
  Headphones,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Briefcase,
  Users,
  ShieldCheck,
  Zap
} from 'lucide-react';
import {
  HERO_POPULAR_KEYWORDS,
  HERO_SIDEBAR_CATEGORIES,
} from '../../data/homeConstants';
import './HeroHomeSection.css';

const ICON_MAP = {
  Monitor,
  Calculator,
  Megaphone,
  ShoppingCart,
  Building2,
  Compass,
  Headphones,
  Briefcase,
  Users,
};

export const HeroHomeSection = ({ onSearch }) => {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');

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

  // Lấy 3 chỉ số chính để hiển thị gọn gàng trong Hero
  const [stats, setStats] = useState({ jobCount: 0, companyCount: 0, candidateCount: 0 });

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

  const heroStats = [
    {
      id: 'jobs',
      value: stats.jobCount > 0 ? stats.jobCount.toLocaleString('vi-VN') + '+' : '18.500+',
      label: 'Việc làm mở tuyển',
      icon: Briefcase,
    },
    {
      id: 'companies',
      value: stats.companyCount > 0 ? stats.companyCount.toLocaleString('vi-VN') + '+' : '5.200+',
      label: 'Doanh nghiệp uy tín',
      icon: Building2,
    },
    {
      id: 'candidates',
      value: stats.candidateCount > 0 ? stats.candidateCount.toLocaleString('vi-VN') + '+' : '350.000+',
      label: 'Ứng viên gia nhập',
      icon: Users,
    },
  ];

  return (
    <div className="hero-section-wrapper">
      {/* 1. Hero Banner chính (Gradient xanh đậm, bố cục 2 cột hiện đại) */}
      <section className="hero-home-banner">
        <div className="hero-bg-overlay" aria-hidden="true" />
        <div className="container hero-banner-container">
          <div className="hero-two-col-grid">
            {/* Cột trái (60%): Tiêu đề, Ô tìm kiếm, Tags, Thống kê */}
            <div className="hero-col-left">
              <div className="hero-badge-pill">
                <span className="hero-badge-dot" />
                <span>Nền tảng việc làm & kết nối nhân tài số 1</span>
              </div>

              <h1 className="hero-main-heading">
                Tìm việc làm mơ ước. <span className="hero-mint-highlight">Định hình tương lai.</span>
              </h1>

              <p className="hero-subtext">
                Khám phá hàng ngàn cơ hội nghề nghiệp chất lượng cao, mức lương cạnh tranh và môi trường làm việc lý tưởng từ các doanh nghiệp hàng đầu.
              </p>

              {/* Thanh tìm kiếm nổi bật */}
              <form className="hero-search-card" onSubmit={handleSubmit}>
                <div className="search-input-group keyword-group">
                  <Search size={20} strokeWidth={2} className="search-field-icon" />
                  <input
                    type="text"
                    placeholder="Vị trí tuyển dụng, kỹ năng, tên công ty..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    aria-label="Từ khóa tìm kiếm"
                  />
                </div>

                <div className="search-field-divider" />

                <div className="search-input-group location-group">
                  <MapPin size={20} strokeWidth={2} className="search-field-icon" />
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    aria-label="Chọn địa điểm làm việc"
                  >
                    <option value="">Tất cả địa điểm</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                    <option value="Đà Nẵng">Đà Nẵng</option>
                    <option value="Cần Thơ">Cần Thơ</option>
                    <option value="Làm việc từ xa">Làm việc từ xa (Remote)</option>
                  </select>
                </div>

                <button type="submit" className="hero-search-submit-btn">
                  <Search size={18} strokeWidth={2.2} />
                  <span>Tìm kiếm</span>
                </button>
              </form>

              {/* Dãy từ khóa phổ biến dạng pill */}
              <div className="hero-trending-row">
                <span className="trending-title">Từ khóa nổi bật:</span>
                <div className="trending-tags-wrap">
                  {HERO_POPULAR_KEYWORDS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="trending-pill-btn"
                      onClick={() => handleKeywordClick(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hàng chỉ số nền tảng gọn gàng */}
              <div className="hero-stats-strip">
                {heroStats.map((st) => {
                  const Icon = st.icon;
                  return (
                    <div key={st.id} className="hero-stat-pill">
                      <div className="stat-icon-circle">
                        <Icon size={16} strokeWidth={2} />
                      </div>
                      <div className="stat-meta">
                        <span className="stat-number">{st.value}</span>
                        <span className="stat-label">{st.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cột phải (40%): Hình ảnh trực quan + Thẻ nổi floating badges */}
            <div className="hero-col-right">
              <div className="hero-visual-card">
                <div className="hero-image-frame">
                  <img
                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80"
                    alt="Đội ngũ nhân sự công nghệ chuyên nghiệp làm việc tại JobViet"
                    className="hero-main-photo"
                    loading="eager"
                  />
                  <div className="hero-image-vignette" />
                </div>

                {/* Thẻ nổi 1: Xác thực uy tín */}
                <div className="floating-badge badge-top-left">
                  <div className="badge-icon-wrap icon-emerald">
                    <ShieldCheck size={20} strokeWidth={2.2} />
                  </div>
                  <div className="badge-info">
                    <strong className="badge-title">Tuyển dụng xác thực 100%</strong>
                    <span className="badge-desc">Doanh nghiệp đã kiểm duyệt pháp lý</span>
                  </div>
                </div>

                {/* Thẻ nổi 2: Ứng tuyển 1 chạm */}
                <div className="floating-badge badge-bottom-right">
                  <div className="badge-icon-wrap icon-amber">
                    <Zap size={20} strokeWidth={2.2} />
                  </div>
                  <div className="badge-info">
                    <strong className="badge-title">Ứng tuyển 1 chạm</strong>
                    <span className="badge-desc">Gửi CV trực tiếp đến nhà tuyển dụng</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Thanh Danh mục nhanh & Banner Career Boost (Khối nổi bo tròn) */}
      <section className="hero-docked-section">
        <div className="container hero-docked-container">
          <div className="hero-docked-grid">
            {/* Cột trái: Danh mục nghề phổ biến */}
            <div className="docked-categories-card">
              <div className="docked-card-header">
                <h2 className="docked-card-title">Danh mục nghề phổ biến</h2>
                <Link to="/viec-lam" className="docked-view-all-link">
                  <span>Xem tất cả</span>
                  <ChevronRight size={15} />
                </Link>
              </div>

              <ul className="docked-categories-list">
                {HERO_SIDEBAR_CATEGORIES.map((cat) => {
                  const IconComp = ICON_MAP[cat.icon] || Monitor;
                  return (
                    <li key={cat.id}>
                      <button
                        type="button"
                        className="docked-category-item"
                        onClick={() => handleKeywordClick(cat.name)}
                      >
                        <div className="cat-item-left">
                          <span className="cat-item-icon">
                            <IconComp size={17} strokeWidth={1.8} />
                          </span>
                          <span className="cat-item-name">{cat.name}</span>
                        </div>
                        <div className="cat-item-right">
                          <span className="cat-item-count">{cat.count}</span>
                          <ChevronRight size={15} strokeWidth={2} className="cat-arrow" />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Cột phải: Banner Career Boost */}
            <div className="docked-career-card">
              <div className="career-card-content">
                <div className="career-tag">
                  <Sparkles size={14} strokeWidth={2} />
                  <span>JobViet Career Boost</span>
                </div>

                <h2 className="career-card-title">
                  Khởi đầu sự nghiệp vững vàng với <span className="highlight-text">hồ sơ chuẩn tuyển dụng</span>
                </h2>

                <p className="career-card-desc">
                  Tạo CV chuẩn ATS chỉ trong 5 phút, tự động tối ưu hóa từ khóa và kết nối hồ sơ của bạn với các nhà tuyển dụng hàng đầu.
                </p>

                <div className="career-perks-list">
                  <div className="career-perk-item">
                    <CheckCircle2 size={18} strokeWidth={2} className="perk-icon" />
                    <span>Hơn 50+ mẫu CV chuyên nghiệp chuẩn ATS được nhà tuyển dụng ưa chuộng</span>
                  </div>
                  <div className="career-perk-item">
                    <CheckCircle2 size={18} strokeWidth={2} className="perk-icon" />
                    <span>Tự động gợi ý việc làm tương thích với kỹ năng và kinh nghiệm</span>
                  </div>
                  <div className="career-perk-item">
                    <CheckCircle2 size={18} strokeWidth={2} className="perk-icon" />
                    <span>Bảo mật thông tin cá nhân và quản lý trạng thái hồ sơ linh hoạt</span>
                  </div>
                </div>

                <div className="career-cta-row">
                  <Link to="/ung-vien/tao-cv" className="career-action-btn">
                    <span>Tạo CV chuyên nghiệp ngay</span>
                    <ArrowRight size={16} strokeWidth={2} />
                  </Link>
                  <a href="#candidate-tools-section" className="career-secondary-link">
                    Khám phá công cụ ứng viên
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
