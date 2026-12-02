import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  ChevronRight,
  Clock,
  Heart,
  Info,
  MapPin,
  Search,
  Trash2,
} from '../../components/Icon';
import { CompanyLogo } from '../../components/common/CompanyLogo';
import { useSavedJobs } from '../../context/SavedJobsContext';
import { jobService } from '../../services/jobService';
import './CandidateShared.css';
import './SavedJobsPage.css';

export const SavedJobsPage = () => {
  const { savedJobIds, toggleSaveJob, isJobSaved } = useSavedJobs();
  const [allJobs, setAllJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');

  // Tải một lần toàn bộ tin, sau đó lọc theo danh sách đã lưu ở client.
  // Nhờ vậy bỏ lưu một tin không khiến cả trang phải tải lại.
  useEffect(() => {
    let active = true;

    const loadJobs = async () => {
      try {
        const data = await jobService.getJobs();
        if (active) setAllJobs(data);
      } catch (err) {
        console.error('Không tải được danh sách việc làm đã lưu', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadJobs();
    return () => {
      active = false;
    };
  }, []);

  const savedJobs = useMemo(() => {
    return allJobs.filter(job => savedJobIds.has(job.id));
  }, [allJobs, savedJobIds]);

  const visibleJobs = useMemo(() => {
    const term = keyword.trim().toLowerCase();
    if (!term) return savedJobs;
    return savedJobs.filter(
      job =>
        job.title.toLowerCase().includes(term) ||
        job.companyName.toLowerCase().includes(term) ||
        job.location.toLowerCase().includes(term)
    );
  }, [savedJobs, keyword]);

  // Gợi ý tối đa 3 việc làm chưa lưu từ danh sách đã tải
  const suggestedJobs = useMemo(() => {
    return allJobs.filter(job => !savedJobIds.has(job.id)).slice(0, 3);
  }, [allJobs, savedJobIds]);

  const handleClearAll = () => {
    savedJobs.forEach(job => toggleSaveJob(job.id));
    setKeyword('');
  };

  return (
    <div className="cd-page saved-jobs-page">
      <div className="container">
        <nav className="cd-breadcrumb" aria-label="Đường dẫn">
          <Link to="/">Trang chủ</Link>
          <ChevronRight size={14} />
          <span className="cd-breadcrumb-current">Việc làm đã lưu</span>
        </nav>

        <div className="sj-head">
          <div className="sj-head-left">
            <h1>Việc làm đã lưu</h1>
            <p className="sj-head-subtitle">
              {savedJobs.length > 0 ? (
                <>
                  Đang lưu <strong>{savedJobs.length}</strong> tin tuyển dụng · Ứng tuyển sớm để không bỏ lỡ cơ hội
                </>
              ) : (
                'Lưu lại những tin tuyển dụng bạn quan tâm để xem lại sau.'
              )}
            </p>
          </div>

          {savedJobs.length > 0 && (
            <button className="sj-clear-btn" type="button" onClick={handleClearAll}>
              <Trash2 size={15} />
              <span>Bỏ lưu tất cả</span>
            </button>
          )}
        </div>

        {loading && (
          <div className="sj-state">
            <div className="sj-state-icon">
              <Clock size={26} />
            </div>
            <h3>Đang tải danh sách...</h3>
            <p>Vui lòng chờ trong giây lát.</p>
          </div>
        )}

        {/* Chưa lưu tin nào hoặc đã lưu -> Luôn giữ bố cục 2 cột hiện đại */}
        {!loading && (
          <div className="sj-workspace">
            <div className="sj-main-col">
              {savedJobs.length === 0 ? (
                <div className="sj-state sj-state--empty">
                  <div className="sj-state-icon sj-state-icon--heart">
                    <Heart size={28} />
                  </div>
                  <h3>Bạn chưa lưu tin tuyển dụng nào</h3>
                  <p>
                    Nhấn vào biểu tượng trái tim trên mỗi tin tuyển dụng để lưu lại và theo dõi hạn nộp.
                  </p>
                  <Link to="/viec-lam" className="sj-btn sj-btn--primary sj-btn--lg">
                    Khám phá việc làm
                  </Link>
                </div>
              ) : (
                <>
                  {/* Thanh tìm kiếm gọn, không có thanh filter pill */}
                  <div className="sj-toolbar">
                    <div className="sj-search">
                      <Search size={16} />
                      <input
                        type="text"
                        value={keyword}
                        onChange={event => setKeyword(event.target.value)}
                        placeholder="Tìm theo chức danh, công ty, địa điểm..."
                        aria-label="Tìm trong tin đã lưu"
                      />
                    </div>
                  </div>

                  {visibleJobs.length === 0 ? (
                    <div className="sj-state">
                      <div className="sj-state-icon">
                        <Search size={26} />
                      </div>
                      <h3>Không có tin nào khớp với &ldquo;{keyword}&rdquo;</h3>
                      <p>Thử từ khoá khác hoặc xoá ô tìm kiếm để xem lại toàn bộ tin đã lưu.</p>
                      <button className="sj-btn sj-btn--primary sj-btn--lg" type="button" onClick={() => setKeyword('')}>
                        Xem tất cả tin đã lưu
                      </button>
                    </div>
                  ) : (
                    <div className="sj-list">
                      {visibleJobs.map(job => (
                        <article key={job.id} className="sj-job-card">
                          <div className="sj-job-card__top">
                            <div className="sj-job-card__brand">
                              <Link to={`/viec-lam/${job.id}`} className="sj-job-logo-link">
                                <CompanyLogo
                                  companyName={job.companyName}
                                  logoUrl={job.logoUrl || job.companyLogo}
                                  size={52}
                                  className="sj-job-logo"
                                />
                              </Link>
                              <div className="sj-job-card__heading">
                                <div className="sj-job-title-row">
                                  <Link to={`/viec-lam/${job.id}`} className="sj-job-title">
                                    {job.title}
                                  </Link>
                                  {job.isHot && (
                                    <span className="sj-badge sj-badge--hot">Hot</span>
                                  )}
                                </div>
                                <p className="sj-job-company">{job.companyName}</p>
                              </div>
                            </div>

                            <button
                              type="button"
                              className="sj-heart-btn is-saved"
                              onClick={() => toggleSaveJob(job.id)}
                              aria-label="Bỏ lưu tin tuyển dụng"
                              title="Bỏ lưu"
                            >
                              <Heart size={16} fill="currentColor" />
                            </button>
                          </div>

                          <div className="sj-job-card__chips">
                            <span className="sj-chip sj-chip--salary">{job.salary}</span>
                            <span className="sj-chip">
                              <MapPin size={13} />
                              <span>{job.location}</span>
                            </span>
                            <span className="sj-chip">
                              <Briefcase size={13} />
                              <span>{job.jobType}</span>
                            </span>
                            {job.level && (
                              <span className="sj-chip">{job.level}</span>
                            )}
                          </div>

                          <div className="sj-job-card__footer">
                            <div className="sj-job-meta">
                              <span className="sj-job-meta-item">
                                <Clock size={13} />
                                <span>{job.timeAgo || 'Mới đăng'}</span>
                              </span>
                              {job.deadline && (
                                <span className="sj-job-deadline">
                                  Hạn nộp: {job.deadline}
                                </span>
                              )}
                            </div>

                            <div className="sj-job-actions">
                              <Link to={`/viec-lam/${job.id}`} className="sj-btn sj-btn--outline">
                                Xem chi tiết
                              </Link>
                              <Link to={`/viec-lam/${job.id}/ung-tuyen`} className="sj-btn sj-btn--primary">
                                Ứng tuyển ngay
                              </Link>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Cột phải: Gợi ý việc làm & Mẹo ứng tuyển */}
            <aside className="sj-side-col">
              {suggestedJobs.length > 0 && (
                <section className="sj-side-card">
                  <div className="sj-side-card__head">
                    <h3>Gợi ý việc làm tương tự</h3>
                    <Link to="/viec-lam" className="sj-side-link">
                      Xem thêm
                    </Link>
                  </div>

                  <div className="sj-suggest-list">
                    {suggestedJobs.map(item => (
                      <div key={item.id} className="sj-suggest-item">
                        <Link to={`/viec-lam/${item.id}`} className="sj-suggest-logo-wrap">
                          <CompanyLogo
                            companyName={item.companyName}
                            logoUrl={item.logoUrl || item.companyLogo}
                            size={40}
                          />
                        </Link>
                        <div className="sj-suggest-info">
                          <Link to={`/viec-lam/${item.id}`} className="sj-suggest-title">
                            {item.title}
                          </Link>
                          <p className="sj-suggest-sub">
                            {item.companyName} · {item.location}
                          </p>
                          <p className="sj-suggest-salary">
                            {item.salary} · {item.jobType}
                          </p>
                        </div>
                        <button
                          type="button"
                          className={`sj-suggest-heart ${isJobSaved(item.id) ? 'is-saved' : ''}`}
                          onClick={() => toggleSaveJob(item.id)}
                          aria-label="Lưu việc làm gợi ý"
                          title="Lưu việc làm"
                        >
                          <Heart size={15} fill={isJobSaved(item.id) ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section className="sj-side-card sj-tips-card">
                <div className="sj-tips-head">
                  <Info size={16} />
                  <h3>Mẹo ứng tuyển hiệu quả</h3>
                </div>
                <ul className="sj-tips-list">
                  <li>Ưu tiên ứng tuyển các tin sắp hết hạn để hồ sơ được nhà tuyển dụng xem sớm.</li>
                  <li>Kiểm tra kỹ kỹ năng yêu cầu và cập nhật CV phù hợp trước khi bấm gửi hồ sơ.</li>
                </ul>
              </section>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
