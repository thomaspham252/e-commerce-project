import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../Icon';
import { CompanyLogo } from '../common/CompanyLogo';
import { useSavedJobs } from '../../context/SavedJobsContext';
import { jobService } from '../../services/jobService';
import './FeaturedJobsHome.css';

/**
 * Skeleton Loader hiển thị 2 cột khi đang tải dữ liệu việc làm
 */
const JobSkeletonCard = () => (
  <div className="job-item-card is-skeleton" aria-hidden="true">
    <div className="card-top-group">
      <div className="skeleton-logo skeleton-line" />
      <div className="skeleton-info-col">
        <div className="skeleton-line skeleton-title-bar" />
        <div className="skeleton-line skeleton-company-bar" />
      </div>
      <div className="skeleton-heart-btn skeleton-line" />
    </div>
    <div className="skeleton-meta-group">
      <div className="skeleton-line skeleton-meta-pill" style={{ width: '110px' }} />
      <div className="skeleton-line skeleton-meta-pill" style={{ width: '75px' }} />
      <div className="skeleton-line skeleton-meta-pill" style={{ width: '85px' }} />
    </div>
    <div className="skeleton-tags-group">
      <div className="skeleton-line skeleton-tech-pill" style={{ width: '60px' }} />
      <div className="skeleton-line skeleton-tech-pill" style={{ width: '70px' }} />
      <div className="skeleton-line skeleton-tech-pill" style={{ width: '55px' }} />
      <div className="skeleton-line skeleton-tech-pill" style={{ width: '65px' }} />
    </div>
  </div>
);

/**
 * Khối Việc làm mới đăng / nổi bật trên Trang chủ:
 * Thiết kế 2 cột chuẩn IT, ưu tiên quét nhanh mức lương, tech stack,
 * cấp bậc, hình thức làm việc và thời gian cập nhật.
 */
export const FeaturedJobsHome = () => {
  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('featured');
  const { toggleSaveJob, isJobSaved } = useSavedJobs();

  useEffect(() => {
    let active = true;

    const loadJobs = async () => {
      setLoading(true);
      setError(null);
      try {
        const paged = await jobService.getJobsPaged({
          sort: activeTab === 'featured' ? 'latest' : activeTab,
          featuredOnly: activeTab === 'featured' ? true : undefined,
          page: 0,
          size: 8,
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
  }, [activeTab]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    jobService
      .getJobsPaged({
        sort: activeTab === 'featured' ? 'latest' : activeTab,
        featuredOnly: activeTab === 'featured' ? true : undefined,
        page: 0,
        size: 8,
      })
      .then((paged) => {
        setJobs(paged.content || []);
        setTotalJobs(paged.totalElements || 0);
      })
      .catch(() => {
        setError('Không thể tải danh sách việc làm lúc này.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const sectionTitle =
    activeTab === 'featured'
      ? 'Việc làm IT nổi bật'
      : activeTab === 'latest'
        ? 'Việc làm IT mới nhất'
        : 'Việc làm IT lương cao';

  return (
    <section className="featured-jobs-section" id="featured-jobs-section">
      <div className="container">
        {/* Header section: Canh trái, tiêu đề rõ ràng, không badge rườm rà */}
        <div className="jobs-section-header">
          <div className="header-left-col">
            <h2 className="jobs-section-title">{sectionTitle}</h2>
            <p className="jobs-section-subtitle">
              Tổng hợp các vị trí tuyển dụng công nghệ thông tin vừa được mở tuyển từ các doanh nghiệp uy tín
            </p>
          </div>

          <div className="header-right-controls">
            {/* Bộ chuyển đổi tab sắp xếp */}
            <div className="jobs-sort-tabs" role="tablist" aria-label="Sắp xếp việc làm">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'featured'}
                className={`sort-tab-item ${activeTab === 'featured' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('featured')}
              >
                Nổi bật
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'latest'}
                className={`sort-tab-item ${activeTab === 'latest' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('latest')}
              >
                Mới nhất
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'salary_desc'}
                className={`sort-tab-item ${activeTab === 'salary_desc' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('salary_desc')}
              >
                Lương cao nhất
              </button>
            </div>

            <Link to="/viec-lam" className="jobs-all-link">
              <span>Xem tất cả {totalJobs > 0 ? `(${totalJobs.toLocaleString('vi-VN')})` : ''}</span>
              <Icon name="arrow-right" size={15} />
            </Link>
          </div>
        </div>

        {/* Trạng thái Loading: 8 Skeleton Cards (2 cột x 4 dòng) */}
        {loading ? (
          <div className="jobs-grid-two-col">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <JobSkeletonCard key={n} />
            ))}
          </div>
        ) : error ? (
          /* Trạng thái Lỗi có nút thử lại */
          <div className="jobs-state-box">
            <Icon name="alert-circle" size={28} className="state-icon-error" />
            <p className="state-message">{error}</p>
            <div className="state-actions">
              <button type="button" className="btn-state-retry" onClick={handleRetry}>
                Thử tải lại
              </button>
              <Link to="/viec-lam" className="btn-state-link">
                Đến trang việc làm
              </Link>
            </div>
          </div>
        ) : jobs.length === 0 ? (
          /* Trạng thái Rỗng */
          <div className="jobs-state-box">
            <Icon name="briefcase" size={28} className="state-icon-empty" />
            <p className="state-message">Hiện chưa có công việc nào theo tiêu chí được chọn.</p>
            <Link to="/viec-lam" className="btn-state-link">
              Khám phá toàn bộ việc làm
            </Link>
          </div>
        ) : (
          /* Danh sách việc làm 2 cột */
          <div className="jobs-grid-two-col">
            {jobs.map((job) => {
              const saved = isJobSaved(job.id);
              const techTags = (Array.isArray(job.skills) ? job.skills : [])
                .filter(Boolean)
                .slice(0, 4);

              // Xác định hình thức làm việc từ vị trí hoặc địa điểm
              const isRemote =
                (job.location || '').toLowerCase().includes('remote') ||
                (job.location || '').toLowerCase().includes('từ xa') ||
                (job.title || '').toLowerCase().includes('remote');
              const workMode = isRemote ? 'Remote' : (job.jobType || 'Onsite');

              const hasRibbon = job.isPrioritized || job.isHighlighted || job.isTopEmployer;
              return (
                <article key={job.id} className={`job-item-card ${job.isHighlighted ? 'is-highlighted' : ''}`}>
                  {hasRibbon && (
                    <div className="home-job-ribbon-row">
                      <div className="home-job-ribbon-group">
                        {job.isPrioritized && (
                          <span className="home-job-ribbon home-job-ribbon--priority">
                            <Icon name="ai-sparkle" size={11} />
                            <span>Ưu tiên</span>
                          </span>
                        )}
                        {job.isHighlighted && (
                          <span className="home-job-ribbon home-job-ribbon--hot">
                            <Icon name="hot-job" size={11} />
                            <span>Nổi bật</span>
                          </span>
                        )}
                        {job.isTopEmployer && (
                          <span className="home-job-ribbon home-job-ribbon--top">
                            <span>TOP HIRING</span>
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Hàng trên: Logo công ty + Tiêu đề & Công ty + Nút lưu trái tim */}
                  <div className="card-top-group">
                    <CompanyLogo
                      companyName={job.companyName}
                      initials={job.initials}
                      logoUrl={job.logoUrl}
                      size={48}
                      className="job-brand-logo"
                    />

                    <div className="job-heading-col">
                      <Link to={`/viec-lam/${job.id}`} className="job-title-link">
                        <h3 className="job-title-text" title={job.title}>
                          {job.title}
                        </h3>
                      </Link>
                      <p className="job-company-text" title={job.companyName}>
                        {job.companyName}
                      </p>
                    </div>

                    <button
                      type="button"
                      className={`job-save-btn ${saved ? 'is-saved' : ''}`}
                      onClick={() => toggleSaveJob(job.id)}
                      title={saved ? 'Bỏ lưu việc làm' : 'Lưu việc làm'}
                      aria-label={saved ? 'Bỏ lưu việc làm' : 'Lưu việc làm'}
                    >
                      <Icon
                        name="heart-save"
                        size={17}
                        className={saved ? 'heart-icon-fill' : 'heart-icon-outline'}
                        fill={saved ? '#DC2626' : 'none'}
                        color={saved ? '#DC2626' : 'currentColor'}
                      />
                    </button>
                  </div>

                  {/* Hàng giữa: Lương nổi bật (#0F7B4F) + Cấp bậc + Hình thức + Địa điểm + Nhãn Hot nếu có */}
                  <div className="card-middle-group">
                    <div className="job-salary-box">
                      <Icon name="salary-money" size={15} className="salary-icon" />
                      <span className="salary-text">{job.salary}</span>
                    </div>

                    <div className="job-meta-pills">
                      {job.level && (
                        <span className="meta-badge badge-level">
                          {job.level}
                        </span>
                      )}
                      <span className="meta-badge badge-mode">
                        {workMode}
                      </span>
                      <span className="meta-badge badge-location">
                        <Icon name="location-pin" size={12} className="loc-pin" />
                        <span>{job.location}</span>
                      </span>
                    </div>
                  </div>

                  {/* Dãy tối đa 4 tag công nghệ */}
                  {techTags.length > 0 && (
                    <div className="card-tech-group">
                      {techTags.map((tech, idx) => (
                        <span key={idx} className="tech-stack-pill">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Hàng dưới: Thời gian đăng + Link xem chi tiết */}
                  <div className="card-bottom-group">
                    <div className="job-posted-time">
                      <Icon name="work-hours" size={13} />
                      <span>{job.timeAgo || 'Vừa đăng'}</span>
                    </div>

                    <Link to={`/viec-lam/${job.id}`} className="job-detail-link">
                      <span>Chi tiết</span>
                      <Icon name="arrow-right" size={13} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
