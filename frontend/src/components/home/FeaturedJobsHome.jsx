import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote,
  MapPin,
  Clock,
  Heart,
  ArrowRight,
  Flame,
  Sparkles,
  Loader2,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import { CompanyLogo } from '../common/CompanyLogo';
import { useSavedJobs } from '../../context/SavedJobsContext';
import { jobService } from '../../services/jobService';
import './FeaturedJobsHome.css';

/**
 * Khối Việc làm mới đăng / nổi bật trên Trang chủ:
 * Hỗ trợ chuyển đổi sắp xếp giữa 'Mới nhất' và 'Lương cao nhất',
 * hiển thị lưới 3 cột hiện đại, lưu việc làm nhanh và banner CTA bên dưới.
 */
export const FeaturedJobsHome = () => {
  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortOption, setSortOption] = useState('latest');
  const { toggleSaveJob, isJobSaved } = useSavedJobs();

  useEffect(() => {
    let active = true;

    const loadJobs = async () => {
      setLoading(true);
      setError(null);
      try {
        const paged = await jobService.getJobsPaged({
          sort: sortOption,
          page: 0,
          size: 6,
        });
        if (!active) return;
        setJobs(paged.content || []);
        setTotalJobs(paged.totalElements || 0);
      } catch (err) {
        console.error('Lỗi khi tải việc làm trang chủ:', err);
        if (active) setError('Không thể tải danh sách việc làm lúc này.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadJobs();
    return () => {
      active = false;
    };
  }, [sortOption]);

  return (
    <section className="featured-jobs-section" id="featured-jobs-section">
      <div className="container">
        {/* Tiêu đề & Điều khiển sắp xếp */}
        <div className="jobs-section-header">
          <div className="header-left-col">
            <div className="jobs-eyebrow-pill">
              <Sparkles size={14} strokeWidth={2} />
              <span>Cập nhật liên tục 24/7</span>
            </div>
            <h2 className="jobs-main-title">
              {sortOption === 'latest' ? 'Việc làm mới đăng hôm nay' : 'Việc làm lương cao hấp dẫn'}
            </h2>
            <p className="jobs-subtitle">
              Khám phá các vị trí tuyển dụng vừa được mở tuyển với chế độ đãi ngộ vượt trội
            </p>
          </div>

          <div className="header-right-actions">
            {/* Bộ lọc sắp xếp nhanh */}
            <div className="jobs-sort-switcher" role="tablist" aria-label="Sắp xếp việc làm">
              <button
                type="button"
                role="tab"
                aria-selected={sortOption === 'latest'}
                className={`sort-tab-btn ${sortOption === 'latest' ? 'is-active' : ''}`}
                onClick={() => setSortOption('latest')}
              >
                <Clock size={14} strokeWidth={2} />
                <span>Mới nhất</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sortOption === 'salary_desc'}
                className={`sort-tab-btn ${sortOption === 'salary_desc' ? 'is-active' : ''}`}
                onClick={() => setSortOption('salary_desc')}
              >
                <TrendingUp size={14} strokeWidth={2} />
                <span>Lương cao nhất</span>
              </button>
            </div>

            <Link to="/viec-lam" className="jobs-view-all-btn">
              <span>Xem tất cả {totalJobs > 0 ? `(${totalJobs.toLocaleString('vi-VN')})` : ''}</span>
              <ArrowRight size={15} strokeWidth={2} />
            </Link>
          </div>
        </div>

        {/* Trạng thái Loading */}
        {loading ? (
          <div className="jobs-loading-container">
            <Loader2 size={32} className="spin-loader" />
            <p>Đang làm mới danh sách việc làm...</p>
          </div>
        ) : error ? (
          <div className="jobs-feedback-box">
            <AlertCircle size={32} color="#EF4444" />
            <p>{error}</p>
            <Link to="/viec-lam" className="btn-explore-jobs">
              Xem trang tất cả việc làm
            </Link>
          </div>
        ) : jobs.length === 0 ? (
          <div className="jobs-feedback-box">
            <p>Hiện chưa có công việc nào theo tiêu chí này.</p>
            <Link to="/viec-lam" className="btn-explore-jobs">
              Khám phá tất cả việc làm
            </Link>
          </div>
        ) : (
          <>
            {/* Lưới việc làm: 3 cột Desktop, 2 cột Tablet, 1 cột Mobile */}
            <div className="jobs-grid-three-col">
              {jobs.map((job) => {
                const saved = isJobSaved(job.id);
                return (
                  <article key={job.id} className="home-job-item-card">
                    {/* Header thẻ: Logo + Chức danh (2 dòng tối đa) + Nút lưu trái tim */}
                    <div className="card-top-row">
                      <CompanyLogo
                        companyName={job.companyName}
                        initials={job.initials}
                        logoUrl={job.logoUrl}
                        size={48}
                        className="job-brand-logo"
                      />

                      <div className="job-title-container">
                        <Link to={`/viec-lam/${job.id}`} className="job-title-link">
                          <h3 className="job-heading-text" title={job.title}>
                            {job.title}
                          </h3>
                        </Link>
                        <p className="job-company-name" title={job.companyName}>
                          {job.companyName}
                        </p>
                      </div>

                      <button
                        type="button"
                        className={`job-heart-btn ${saved ? 'is-active-saved' : ''}`}
                        onClick={() => toggleSaveJob(job.id)}
                        title={saved ? 'Bỏ lưu việc làm' : 'Lưu việc làm'}
                        aria-label={saved ? 'Bỏ lưu việc làm' : 'Lưu việc làm'}
                      >
                        <Heart
                          size={18}
                          strokeWidth={1.8}
                          className={saved ? 'heart-icon-fill' : 'heart-icon-outline'}
                        />
                      </button>
                    </div>

                    {/* Tags trạng thái: Mới / Hot, Toàn thời gian, Cấp bậc */}
                    <div className="card-tags-row">
                      {job.isHot ? (
                        <span className="badge-chip chip-hot">
                          <Flame size={12} strokeWidth={2.2} />
                          <span>Hot</span>
                        </span>
                      ) : (
                        <span className="badge-chip chip-new">
                          <Sparkles size={12} strokeWidth={2.2} />
                          <span>Mới</span>
                        </span>
                      )}
                      <span className="badge-chip chip-neutral">{job.jobType || 'Toàn thời gian'}</span>
                      {job.level && <span className="badge-chip chip-neutral">{job.level}</span>}
                    </div>

                    {/* Mức lương nổi bật màu xanh lục bảo + Địa điểm làm việc */}
                    <div className="card-attributes-row">
                      <div className="attr-salary">
                        <Banknote size={16} strokeWidth={2} className="attr-salary-icon" />
                        <span className="attr-salary-val">{job.salary}</span>
                      </div>

                      <div className="attr-location">
                        <MapPin size={14} strokeWidth={1.8} className="attr-loc-icon" />
                        <span className="attr-loc-val">{job.location}</span>
                      </div>
                    </div>

                    {/* Chân card: Thời gian đăng + Nút xem chi tiết */}
                    <div className="card-bottom-row">
                      <div className="post-timestamp">
                        <Clock size={13} strokeWidth={1.8} />
                        <span>{job.timeAgo || 'Vừa cập nhật'}</span>
                      </div>

                      <Link to={`/viec-lam/${job.id}`} className="card-detail-action-link">
                        <span>Chi tiết</span>
                        <ArrowRight size={14} strokeWidth={2} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Banner CTA ngang ngay bên dưới */}
            <div className="jobs-bottom-cta-banner">
              <div className="cta-banner-content">
                <h4 className="cta-banner-title">Vẫn chưa tìm thấy vị trí phù hợp với bạn?</h4>
                <p className="cta-banner-desc">
                  Khám phá toàn bộ danh mục việc làm với đầy đủ bộ lọc ngành nghề, dải lương và chế độ đãi ngộ.
                </p>
              </div>
              <Link to="/viec-lam" className="cta-banner-btn">
                <span>Xem tất cả việc làm</span>
                <ArrowRight size={16} strokeWidth={2} />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
