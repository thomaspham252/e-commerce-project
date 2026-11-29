import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Building2, Crown, Loader2, ArrowRight } from 'lucide-react';
import { CompanyLogo } from '../common/CompanyLogo';
import { companyService } from '../../services/companyService';
import './FeaturedCompaniesHome.css';

/**
 * Danh sách Tech Stack chuẩn theo từng công ty hoặc ngành nghề công nghệ
 */
const COMPANY_TECH_STACKS = {
  'techasia': ['Java', 'Spring Boot', 'ReactJS', 'Python', 'Docker', 'RESTful API'],
  'fpt software': ['Java', '.NET Core', 'Spring Boot', 'Python', 'ReactJS', 'C#'],
  'vng corporation': ['Golang', 'Python', 'Java', 'Kubernetes', 'Swift', 'Kafka'],
  'viettel digital': ['Java', 'Spring Cloud', 'AWS', 'Python', 'Kubernetes', 'Spark'],
  'momo': ['ReactJS', 'TypeScript', 'Python', 'Swift', 'FastAPI', 'CI/CD'],
  'shopee vietnam': ['Golang', 'Java', 'Next.js', 'Python', 'Kubernetes', 'Docker'],
  'tiki corporation': ['Flutter', 'ReactJS', 'Node.js', 'PHP', 'Python', 'GCP'],
  'one mount group': ['Java', 'Spring Boot', 'Python', 'ReactJS', 'Kubernetes', 'Docker'],
  'toshiba': ['QA QC', 'C++', 'Java', 'C#', 'C language', 'Embedded'],
  'mb bank': ['Python', 'Java', 'JavaScript', 'Oracle', 'AngularJS', 'ReactJS'],
  'motorola': ['C++', 'Java', 'Linux', 'Embedded', 'Cloud Architecture'],
};

/**
 * Trích xuất danh sách công nghệ hiển thị cho công ty
 */
const getCompanyTechTags = (company) => {
  if (Array.isArray(company.skills) && company.skills.length > 0) {
    return company.skills.slice(0, 6);
  }
  const nameKey = (company.name || '').toLowerCase().trim();
  for (const [key, tags] of Object.entries(COMPANY_TECH_STACKS)) {
    if (nameKey.includes(key)) return tags;
  }
  return ['Java', 'ReactJS', 'Python', 'NodeJS', 'SQL', 'Git'];
};

/**
 * Rút gọn địa điểm thành Tỉnh/Thành phố
 */
const formatCity = (address) => {
  if (!address) return 'Hà Nội';
  const str = address.toLowerCase();
  if (
    str.includes('hồ chí minh') ||
    str.includes('tp.hcm') ||
    str.includes('hcm') ||
    str.includes('quận') ||
    str.includes('sài gòn')
  ) {
    return 'TP Hồ Chí Minh';
  }
  if (str.includes('hà nội')) return 'Hà Nội';
  if (str.includes('đà nẵng')) return 'Đà Nẵng';
  if (str.includes('cần thơ')) return 'Cần Thơ';
  return address.split(',').pop()?.trim() || 'Việt Nam';
};

/**
 * Khối Nhà tuyển dụng hàng đầu (Top Employers) chuẩn phong cách ITviec
 */
export const FeaturedCompaniesHome = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchCompanies = async () => {
      setLoading(true);
      try {
        // Lấy các NTD tiêu biểu (mua Gói Doanh Nghiệp)
        const res = await companyService.getCompaniesPaged({
          isTopEmployer: true,
          page: 0,
          size: 6,
        });
        if (active) {
          const list = res.content || [];
          // Nếu danh sách từ API rỗng hoặc ít hơn 3, có thể lấy thêm danh sách công khai
          if (list.length === 0) {
            const fallbackRes = await companyService.getCompaniesPaged({ page: 0, size: 6 });
            if (active) setCompanies(fallbackRes.content || []);
          } else {
            setCompanies(list);
          }
        }
      } catch (err) {
        console.warn('Lỗi khi tải nhà tuyển dụng hàng đầu:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchCompanies();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="top-employers-section" id="top-employers-section">
      <div className="container">
        {/* Tiêu đề căn giữa theo mẫu thiết kế */}
        <div className="top-employers-header">
          <h2 className="top-employers-title">Nhà tuyển dụng hàng đầu</h2>
        </div>

        {/* Trạng thái Loading */}
        {loading ? (
          <div className="top-employers-loading">
            <Loader2 size={32} className="spin-loader" />
            <p>Đang tải danh sách nhà tuyển dụng hàng đầu...</p>
          </div>
        ) : companies.length === 0 ? (
          <div className="top-employers-empty">
            <Building2 size={36} strokeWidth={1.5} />
            <p>Hiện chưa có thông tin nhà tuyển dụng tiêu biểu.</p>
            <Link to="/cong-ty" className="top-employers-explore-btn">
              Khám phá danh bạ công ty
            </Link>
          </div>
        ) : (
          /* Lưới 3 cột chuẩn mẫu */
          <div className="top-employers-grid">
            {companies.slice(0, 6).map((comp, index) => {
              const techTags = getCompanyTechTags(comp);
              const cityName = formatCity(comp.address);
              const hasJobs = comp.openJobsCount > 0;
              // Thẻ có huy hiệu TOP HIRING (ví dụ công ty đầu hoặc các công ty có việc làm)
              const showTopHiring = comp.isTopEmployer || comp.openJobsCount >= 5 || index === 1;

              return (
                <div key={comp.id} className="top-employer-card">
                  {/* Dải ruy băng TOP HIRING chéo góc trên bên phải */}
                  {showTopHiring && (
                    <div className="top-hiring-ribbon" title="Top Hiring Employer">
                      <span className="ribbon-text">TOP HIRING</span>
                      <Crown size={11} strokeWidth={2.4} className="ribbon-crown" />
                    </div>
                  )}

                  {/* Họa tiết sóng tròn đồng tâm chìm sau Logo */}
                  <div className="card-ripple-pattern" aria-hidden="true">
                    <svg
                      width="100%"
                      height="140"
                      viewBox="0 0 320 140"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle cx="160" cy="50" r="44" stroke="#EAECEF" strokeWidth="1" strokeDasharray="3 3" />
                      <circle cx="160" cy="50" r="70" stroke="#EAECEF" strokeWidth="1" strokeDasharray="3 3" />
                      <circle cx="160" cy="50" r="96" stroke="#EAECEF" strokeWidth="1" strokeDasharray="3 3" />
                      <circle cx="160" cy="50" r="124" stroke="#EAECEF" strokeWidth="1" strokeDasharray="3 3" />
                    </svg>
                  </div>

                  {/* Logo công ty trong khung trắng bo tròn có đổ bóng nhẹ */}
                  <div className="employer-logo-wrapper">
                    <Link to={`/cong-ty/${comp.id}`} className="employer-logo-link">
                      <CompanyLogo
                        companyName={comp.name}
                        initials={comp.initials}
                        logoUrl={comp.logoUrl}
                        size={64}
                        className="employer-logo-img"
                      />
                    </Link>
                  </div>

                  {/* Tên công ty căn giữa */}
                  <div className="employer-name-wrapper">
                    <Link to={`/cong-ty/${comp.id}`} className="employer-name-link">
                      <h3 className="employer-name" title={comp.name}>
                        {comp.name}
                      </h3>
                    </Link>
                  </div>

                  {/* Cụm Tech Stack chips dạng viên thuốc căn giữa */}
                  <div className="employer-tech-chips">
                    {techTags.map((tech, idx) => (
                      <span key={idx} className="tech-chip-pill">
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Chân card: Địa điểm bên trái & Số việc làm / Xem công ty bên phải */}
                  <div className="employer-card-footer">
                    <span className="employer-city">{cityName}</span>

                    <Link to={`/cong-ty/${comp.id}`} className="employer-action-link">
                      {hasJobs ? (
                        <div className="footer-job-badge">
                          <span className="live-pulse-dot" />
                          <span className="job-count-text">{comp.openJobsCount} Việc làm</span>
                          <ChevronRight size={14} className="arrow-icon" />
                        </div>
                      ) : (
                        <div className="footer-view-company">
                          <span>Xem công ty</span>
                          <ChevronRight size={14} className="arrow-icon" />
                        </div>
                      )}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Nút xem toàn bộ công ty bên dưới */}
        <div className="top-employers-bottom-bar">
          <Link to="/cong-ty" className="view-all-companies-btn">
            <span>Xem tất cả công ty</span>
            <ArrowRight size={15} strokeWidth={2} />
          </Link>
        </div>
      </div>
    </section>
  );
};
