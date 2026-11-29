import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Briefcase, MapPin, ArrowRight, Loader2, Sparkles, Award } from 'lucide-react';
import { CompanyLogo } from '../common/CompanyLogo';
import { companyService } from '../../services/companyService';
import { COMPANY_SECTORS } from '../../data/homeConstants';
import './FeaturedCompaniesHome.css';

export const FeaturedCompaniesHome = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSector, setSelectedSector] = useState('all');

  useEffect(() => {
    let active = true;
    const fetchCompanies = async () => {
      setLoading(true);
      try {
        // Chỉ lấy các Nhà tuyển dụng đã mua Gói Doanh Nghiệp (isTopEmployer = true)
        const res = await companyService.getCompaniesPaged({ isTopEmployer: true, page: 0, size: 8 });
        if (active) {
          setCompanies(res.content || []);
        }
      } catch (err) {
        console.warn('Lỗi khi tải doanh nghiệp tiêu biểu:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchCompanies();
    return () => {
      active = false;
    };
  }, []);

  const filteredCompanies = useMemo(() => {
    if (selectedSector === 'all') return companies;
    return companies.filter((comp) => {
      const ind = (comp.industry || '').toLowerCase();
      if (selectedSector === 'it') return ind.includes('công nghệ') || ind.includes('it') || ind.includes('phần mềm') || ind.includes('internet');
      if (selectedSector === 'finance') return ind.includes('tài chính') || ind.includes('ngân hàng') || ind.includes('fintech') || ind.includes('thanh toán') || ind.includes('banking');
      if (selectedSector === 'retail') return ind.includes('thương mại') || ind.includes('bán lẻ') || ind.includes('tiêu dùng');
      if (selectedSector === 'logistics') return ind.includes('vận tải') || ind.includes('logistics') || ind.includes('giao vận') || ind.includes('di chuyển');
      return true;
    });
  }, [selectedSector, companies]);

  return (
    <section className="featured-companies-section" id="companies-section">
      <div className="container">
        {/* Section Header */}
        <div className="companies-section-header">
          <div className="header-text-block">
            <div className="section-eyebrow-pill">
              <Award size={14} strokeWidth={2} />
              <span>Đối tác Doanh nghiệp tiêu biểu</span>
            </div>
            <div className="title-row-between">
              <h2 className="section-title-dark">Doanh nghiệp tiêu biểu</h2>
              <Link to="/cong-ty" className="section-header-link">
                <span>Xem tất cả công ty</span>
                <ArrowRight size={16} strokeWidth={2} />
              </Link>
            </div>
            <p className="section-subtitle-muted">
              Khám phá các tổ chức hàng đầu và tập đoàn uy tín đã tham gia Gói Doanh nghiệp, đang tích cực tuyển dụng nhân sự trên JobViet
            </p>
          </div>
        </div>

        {/* Tab Lọc theo ngành nghề */}
        <div className="company-sectors-bar" role="tablist" aria-label="Lọc công ty theo ngành">
          {COMPANY_SECTORS.map((sector) => (
            <button
              key={sector.id}
              type="button"
              role="tab"
              aria-selected={selectedSector === sector.id}
              className={`company-tab-btn ${selectedSector === sector.id ? 'is-active' : ''}`}
              onClick={() => setSelectedSector(sector.id)}
            >
              {sector.label}
            </button>
          ))}
        </div>

        {/* Trạng thái tải / Danh sách rỗng / Lưới dữ liệu */}
        {loading ? (
          <div className="companies-loading-wrap">
            <Loader2 size={32} className="spin-loader" />
            <p>Đang tải danh sách doanh nghiệp tiêu biểu...</p>
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="companies-empty-state">
            <div className="empty-icon-circle">
              <Building2 size={32} strokeWidth={1.5} />
            </div>
            <h3 className="empty-title">Không tìm thấy doanh nghiệp phù hợp</h3>
            <p className="empty-desc">
              Hiện chưa có doanh nghiệp tiêu biểu nào trong danh mục ngành này. Hãy khám phá toàn bộ danh bạ doanh nghiệp trên hệ thống.
            </p>
            <Link to="/cong-ty" className="empty-action-btn">
              <span>Khám phá tất cả doanh nghiệp</span>
              <ArrowRight size={16} strokeWidth={2} />
            </Link>
          </div>
        ) : (
          /* Lưới 4 cột (Desktop), 2 cột (Tablet), 1 cột (Mobile) */
          <div className="companies-cards-grid">
            {filteredCompanies.map((company) => (
              <Link
                key={company.id}
                to={`/cong-ty/${company.id}`}
                className="company-showcase-card"
              >
                {/* Huy hiệu Doanh nghiệp Tiêu biểu cho NTD mua Gói Doanh nghiệp */}
                <div className="company-top-badge">
                  <Sparkles size={11} strokeWidth={2.4} />
                  <span>Doanh nghiệp tiêu biểu</span>
                </div>

                <div className="company-card-head">
                  <CompanyLogo
                    companyName={company.name}
                    initials={company.initials}
                    logoUrl={company.logoUrl}
                    size={52}
                    className="company-logo-img"
                  />
                  <div className="company-job-count-badge">
                    <Briefcase size={12} strokeWidth={2} />
                    <span>{company.openJobsCount || 0} việc làm</span>
                  </div>
                </div>

                <div className="company-card-body">
                  <h3 className="company-name" title={company.name}>
                    {company.name}
                  </h3>
                  <span className="company-industry-tag">
                    {company.industry || 'Đa ngành nghề'}
                  </span>
                </div>

                <div className="company-card-foot">
                  <div className="company-location">
                    <MapPin size={13} strokeWidth={1.8} />
                    <span>{company.location || 'Toàn quốc'}</span>
                  </div>
                  <div className="company-explore-btn">
                    <span>Xem việc</span>
                    <ArrowRight size={13} strokeWidth={2} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
