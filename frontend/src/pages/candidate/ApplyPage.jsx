import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Loader2,
  MapPin,
  PartyPopper,
  PenLine,
  Send,
  ShieldCheck,
  Upload,
  Wallet,
  Eye,
  ExternalLink,
  Briefcase
} from '../../components/Icon';
import { CompanyLogo } from '../../components/CompanyLogo';
import { useApplications } from '../../context/ApplicationsContext';
import { getAuthSession, getErrorMessage, openProtectedDocument } from '../../services/apiClient';
import { candidateService } from '../../services/candidateService';
import { jobService } from '../../services/jobService';
import { uploadService } from '../../services/uploadService';
import { formatSalary } from '../../utils/formatSalary';
import './CandidateShared.css';
import './ApplyPage.css';

const COVER_LETTER_MAX = 1500;

export const ApplyPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addApplication, hasApplied } = useApplications();

  const [job, setJob] = useState(null);
  const [cvs, setCvs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCvId, setSelectedCvId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [uploadingCv, setUploadingCv] = useState(false);
  const cvFileInputRef = useRef(null);

  const session = getAuthSession();
  const isCandidate = session?.role?.toString().toUpperCase() === 'CANDIDATE';

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setLoading(true);
      try {
        const [detail, cvList] = await Promise.all([
          jobService.getJobById(id),
          isCandidate ? candidateService.getCvs() : Promise.resolve([])
        ]);
        if (!active) return;
        setJob(detail);
        setCvs(cvList);
        const defaultCv = cvList.find(cv => cv.isDefault) || cvList[0];
        if (defaultCv) setSelectedCvId(defaultCv.id);
      } catch (err) {
        console.error('Không tải được dữ liệu ứng tuyển', err);
        if (active) setJob(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    return () => {
      active = false;
    };
  }, [id, isCandidate]);

  const validate = () => {
    const nextErrors = {};

    if (!selectedCvId) {
      nextErrors.cv = 'Vui lòng chọn một CV để gửi cho nhà tuyển dụng.';
    }
    if (coverLetter.trim().length > 0 && coverLetter.trim().length < 30) {
      nextErrors.coverLetter = 'Thư giới thiệu nên có tối thiểu 30 ký tự để mô tả mục tiêu hoặc điểm mạnh của bạn.';
    }
    if (!confirmed) {
      nextErrors.confirmed = 'Vui lòng đánh dấu xác nhận thông tin trước khi nộp hồ sơ.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleInsertTemplate = () => {
    const template = `Kính gửi bộ phận tuyển dụng ${job?.companyName || 'quý công ty'},\n\nTôi viết thư này để bày tỏ nguyện vọng ứng tuyển vào vị trí ${job?.title || 'này'}. Với các kỹ năng chuyên môn và kinh nghiệm thực chiến trong các dự án công nghệ, tôi tin tưởng mình có thể hòa nhập nhanh và đóng góp giá trị thiết thực cho đội ngũ phát triển của công ty.\n\nRất mong có cơ hội được trao đổi kỹ hơn với quý công ty trong buổi phỏng vấn.\n\nTrân trọng cảm ơn!`;
    setCoverLetter(template);
    setErrors((prev) => ({ ...prev, coverLetter: undefined }));
  };

  const handleUploadNewCv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, cv: 'Kích thước tệp CV vượt quá 15MB.' }));
      return;
    }

    setUploadingCv(true);
    setErrors((prev) => ({ ...prev, cv: undefined }));
    try {
      const uploadRes = await uploadService.uploadFile(file);
      if (uploadRes?.url) {
        let newCv;
        try {
          newCv = await candidateService.createCv({
            fileName: file.name,
            fileUrl: uploadRes.url,
            isDefault: cvs.length === 0,
          });
        } catch (saveErr) {
          console.warn('Lưu CV vào backend thất bại, dùng tạm thời:', saveErr);
          newCv = {
            id: Date.now(),
            name: file.name,
            fileUrl: uploadRes.url,
            isDefault: cvs.length === 0,
            updatedAt: 'Vừa xong',
          };
        }
        setCvs((prev) => [newCv, ...prev]);
        setSelectedCvId(newCv.id);
      }
    } catch (err) {
      console.error('Lỗi khi tải CV:', err);
      setErrors((prev) => ({ ...prev, cv: err.message || 'Không thể tải tệp CV lên máy chủ.' }));
    } finally {
      setUploadingCv(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      await addApplication({
        jobId: job.id,
        cvId: selectedCvId,
        coverLetter: coverLetter.trim()
      });
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="cd-page apply-page">
        <div className="container apply-container">
          <div className="ap-loading-card">
            <Loader2 size={36} className="ap-spinner text-primary" />
            <h3>Đang tải thông tin ứng tuyển...</h3>
            <p>Vui lòng chờ trong giây lát trong khi hệ thống kết nối dữ liệu.</p>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="cd-page apply-page">
        <div className="container apply-container">
          <div className="ap-state-card ap-state-error">
            <div className="ap-state-icon">
              <AlertCircle size={32} />
            </div>
            <h3>Không tìm thấy tin tuyển dụng</h3>
            <p>Tin tuyển dụng này có thể đã hết hạn hoặc tạm dừng nhận hồ sơ.</p>
            <Link to="/viec-lam" className="btn btn-primary">
              Tìm việc làm khác
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* Chưa đăng nhập bằng tài khoản ứng viên */
  if (!isCandidate) {
    return (
      <div className="cd-page apply-page">
        <div className="container apply-container">
          <div className="ap-state-card">
            <div className="ap-state-icon">
              <AlertCircle size={32} />
            </div>
            <h3>Yêu cầu tài khoản Ứng viên</h3>
            <p>Vui lòng đăng nhập với vai trò ứng viên để gửi hồ sơ ứng tuyển vị trí <strong>{job.title}</strong>.</p>
            <div className="ap-state-actions">
              <Link to="/dang-nhap" className="btn btn-primary">
                Đăng nhập ngay
              </Link>
              <Link to="/" className="btn btn-outline">
                Về trang chủ
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Đã gửi hồ sơ thành công */
  if (submitted) {
    return (
      <div className="cd-page apply-page">
        <div className="container apply-container">
          <div className="ap-success-card">
            <div className="ap-success-icon-wrapper">
              <PartyPopper size={40} />
            </div>
            <h1 className="ap-success-title">Nộp hồ sơ ứng tuyển thành công!</h1>
            <p className="ap-success-desc">
              Hồ sơ của bạn cho vị trí <strong>{job.title}</strong> tại{' '}
              <strong>{job.companyName}</strong> đã được chuyển trực tiếp tới nhà tuyển dụng.
            </p>
            <div className="ap-success-meta-box">
              <div className="ap-success-meta-item">
                <span className="ap-meta-label">CV đã nộp:</span>
                <span className="ap-meta-value">{cvs.find(cv => cv.id === selectedCvId)?.name || 'CV của bạn'}</span>
              </div>
              <div className="ap-success-meta-item">
                <span className="ap-meta-label">Thời gian nộp:</span>
                <span className="ap-meta-value">Vừa xong</span>
              </div>
              <div className="ap-success-meta-item">
                <span className="ap-meta-label">Trạng thái:</span>
                <span className="ap-badge-submitted">Đã tiếp nhận</span>
              </div>
            </div>
            <div className="ap-success-actions">
              <Link to="/ung-vien/lich-su-ung-tuyen" className="btn btn-primary">
                Xem lịch sử ứng tuyển
              </Link>
              <Link to="/viec-lam" className="btn btn-outline">
                Tiếp tục tìm việc IT khác
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Đã ứng tuyển trước đó */
  if (hasApplied(job.id)) {
    return (
      <div className="cd-page apply-page">
        <div className="container apply-container">
          <div className="ap-state-card ap-state-applied">
            <div className="ap-state-icon">
              <CheckCircle2 size={36} />
            </div>
            <h3>Bạn đã ứng tuyển vị trí này</h3>
            <p>
              Hồ sơ của bạn cho vị trí <strong>{job.title}</strong> tại <strong>{job.companyName}</strong> đã được gửi trước đó. Bạn có thể theo dõi tiến độ xét duyệt trong mục Lịch sử ứng tuyển.
            </p>
            <div className="ap-state-actions">
              <Link to="/ung-vien/lich-su-ung-tuyen" className="btn btn-primary">
                Xem lịch sử ứng tuyển
              </Link>
              <Link to={`/viec-lam/${job.id}`} className="btn btn-outline">
                Quay lại chi tiết tin
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cd-page apply-page">
      <div className="container apply-container">
        {/* Navigation & Breadcrumbs */}
        <div className="apply-top-cluster">
          <nav className="cd-breadcrumb apply-breadcrumb" aria-label="Đường dẫn">
            <Link to="/">Trang chủ</Link>
            <ChevronRight size={14} />
            <Link to="/viec-lam">Việc làm IT</Link>
            <ChevronRight size={14} />
            <Link to={`/viec-lam/${job.id}`}>{job.title}</Link>
            <ChevronRight size={14} />
            <span className="cd-breadcrumb-current">Ứng tuyển</span>
          </nav>

          <button
            className="ap-back-btn"
            type="button"
            onClick={() => navigate(`/viec-lam/${job.id}`)}
          >
            <ArrowLeft size={16} />
            <span>Quay lại chi tiết tin</span>
          </button>
        </div>

        {/* Page Head */}
        <div className="apply-hero-head">
          <div className="apply-hero-main">
            <h1 className="apply-hero-title">Ứng tuyển vị trí</h1>
            <p className="apply-hero-desc">
              Kiểm tra kỹ thông tin hồ sơ và thư giới thiệu trước khi gửi trực tiếp tới nhà tuyển dụng.
            </p>
          </div>
          <div className="apply-hero-deadline">
            <Clock size={16} />
            <span>Hạn nộp hồ sơ: <strong>{job.deadline}</strong></span>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="ap-layout">
          {/* Cột trái: Form 3 bước */}
          <form className="ap-form" onSubmit={handleSubmit} noValidate>
            
            {/* BƯỚC 1: CHỌN CV */}
            <section className="ap-card ap-step-card" id="step-cv">
              <div className="ap-step-header">
                <div className="ap-step-badge">1</div>
                <div className="ap-step-header-text">
                  <h2 className="ap-step-title">Chọn CV ứng tuyển</h2>
                  <p className="ap-step-subtitle">Nhà tuyển dụng sẽ nhận và đánh giá hồ sơ dựa trên bản CV bạn chọn dưới đây.</p>
                </div>
              </div>

              <div className="ap-cv-list" role="radiogroup" aria-label="Chọn CV ứng tuyển">
                {cvs.map((cv) => {
                  const isSelected = selectedCvId === cv.id;
                  return (
                    <label
                      key={cv.id}
                      className={`ap-cv-item ${isSelected ? 'is-selected' : ''}`}
                    >
                      <div className="ap-cv-radio-col">
                        <input
                          type="radio"
                          name="cv"
                          value={cv.id}
                          checked={isSelected}
                          onChange={() => {
                            setSelectedCvId(cv.id);
                            setErrors((prev) => ({ ...prev, cv: undefined }));
                          }}
                          className="ap-cv-radio-native"
                        />
                        <span className="ap-cv-radio-custom" aria-hidden="true">
                          <span className="ap-cv-radio-dot" />
                        </span>
                      </div>

                      <div className="ap-cv-icon-box">
                        <FileText size={20} />
                      </div>

                      <div className="ap-cv-info">
                        <div className="ap-cv-title-row">
                          <span className="ap-cv-name" title={cv.name}>{cv.name}</span>
                          {cv.isDefault && <span className="ap-cv-default-pill">Mặc định</span>}
                        </div>
                        <span className="ap-cv-meta">
                          Cập nhật: {cv.updatedAt}
                        </span>
                      </div>

                      {cv.fileUrl && (
                        <button
                          type="button"
                          className="ap-cv-view-action"
                          title="Xem bản CV này"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            openProtectedDocument(cv.fileUrl, { fileName: cv.fileName }).catch((err) => {
                              setUploadError(getErrorMessage(err));
                            });
                          }}
                        >
                          <Eye size={15} />
                          <span>Xem</span>
                        </button>
                      )}
                    </label>
                  );
                })}

                {cvs.length === 0 && (
                  <div className="ap-cv-empty-notice">
                    <FileText size={24} />
                    <span>Bạn chưa có CV nào trên hệ thống. Hãy tải lên CV đầu tiên bên dưới.</span>
                  </div>
                )}
              </div>

              {/* Khu vực Upload CV mới */}
              <div className="ap-upload-wrapper">
                <input
                  type="file"
                  ref={cvFileInputRef}
                  accept=".pdf,.doc,.docx"
                  onChange={handleUploadNewCv}
                  style={{ display: 'none' }}
                />

                <button
                  type="button"
                  className="ap-upload-trigger-btn"
                  onClick={() => cvFileInputRef.current?.click()}
                  disabled={uploadingCv}
                >
                  <div className="ap-upload-icon-circle">
                    {uploadingCv ? <Loader2 size={18} className="ap-spinner" /> : <Upload size={18} />}
                  </div>
                  <div className="ap-upload-trigger-info">
                    <span className="ap-upload-main-text">
                      {uploadingCv ? 'Đang tải CV lên hệ thống...' : 'Tải lên CV mới từ máy tính'}
                    </span>
                    <span className="ap-upload-sub-text">
                      Định dạng .pdf, .doc, .docx (Dung lượng tối đa 15MB)
                    </span>
                  </div>
                </button>
              </div>

              {errors.cv && (
                <div className="ap-error-alert" role="alert">
                  <AlertCircle size={16} />
                  <span>{errors.cv}</span>
                </div>
              )}
            </section>

            {/* BƯỚC 2: THƯ GIỚI THIỆU */}
            <section className="ap-card ap-step-card" id="step-letter">
              <div className="ap-step-header">
                <div className="ap-step-badge">2</div>
                <div className="ap-step-header-text">
                  <div className="ap-step-title-row">
                    <h2 className="ap-step-title">Thư giới thiệu</h2>
                    <span className="ap-optional-tag">Không bắt buộc</span>
                  </div>
                  <p className="ap-step-subtitle">
                    Một lá thư ngắn nêu rõ điểm mạnh và lý do bạn phù hợp sẽ tăng đáng kể cơ hội được nhà tuyển dụng chú ý.
                  </p>
                </div>
              </div>

              <div className="ap-cover-letter-controls">
                <label htmlFor="coverLetter" className="ap-field-label">
                  <PenLine size={16} />
                  <span>Nội dung thư</span>
                </label>
                <div className="ap-letter-quick-actions">
                  <button
                    type="button"
                    className="ap-quick-template-btn"
                    onClick={handleInsertTemplate}
                  >
                    Gợi ý mẫu thư chuẩn
                  </button>
                  {coverLetter.length > 0 && (
                    <button
                      type="button"
                      className="ap-clear-letter-btn"
                      onClick={() => setCoverLetter('')}
                    >
                      Xóa nội dung
                    </button>
                  )}
                </div>
              </div>

              <div className="ap-textarea-wrapper">
                <textarea
                  id="coverLetter"
                  className={`ap-textarea ${errors.coverLetter ? 'has-error' : ''}`}
                  rows={8}
                  maxLength={COVER_LETTER_MAX}
                  value={coverLetter}
                  onChange={(e) => {
                    setCoverLetter(e.target.value);
                    setErrors((prev) => ({ ...prev, coverLetter: undefined }));
                  }}
                  placeholder={`Kính gửi bộ phận tuyển dụng ${job.companyName},\n\nTôi rất quan tâm tới vị trí ${job.title}. Với kinh nghiệm và kỹ năng trong các công nghệ liên quan...`}
                />
                <div className="ap-textarea-bottom-bar">
                  {errors.coverLetter ? (
                    <span className="ap-field-error" role="alert">
                      <AlertCircle size={14} />
                      {errors.coverLetter}
                    </span>
                  ) : (
                    <span className="ap-hint-text">
                      Gợi ý: nêu từ 2 - 3 thành tích hoặc dự án nổi bật sát với vị trí này.
                    </span>
                  )}
                  <span className={`ap-char-counter ${coverLetter.length > COVER_LETTER_MAX - 100 ? 'is-warning' : ''}`}>
                    {coverLetter.length} / {COVER_LETTER_MAX}
                  </span>
                </div>
              </div>
            </section>

            {/* BƯỚC 3: XÁC NHẬN VÀ GỬI */}
            <section className="ap-card ap-step-card" id="step-submit">
              <div className="ap-step-header">
                <div className="ap-step-badge">3</div>
                <div className="ap-step-header-text">
                  <h2 className="ap-step-title">Xác nhận và gửi hồ sơ</h2>
                  <p className="ap-step-subtitle">Hãy kiểm tra lại thông tin lần cuối trước khi nộp đơn.</p>
                </div>
              </div>

              {/* Hộp tóm tắt hồ sơ */}
              <div className="ap-summary-box">
                <div className="ap-summary-row">
                  <span className="ap-summary-label">Vị trí ứng tuyển:</span>
                  <strong className="ap-summary-value text-primary">{job.title}</strong>
                </div>
                <div className="ap-summary-row">
                  <span className="ap-summary-label">Công ty nhận hồ sơ:</span>
                  <strong className="ap-summary-value">{job.companyName}</strong>
                </div>
                <div className="ap-summary-row">
                  <span className="ap-summary-label">CV đã chọn:</span>
                  <strong className="ap-summary-value ap-cv-selected-name">
                    <FileText size={15} />
                    <span>{cvs.find(cv => cv.id === selectedCvId)?.name || 'Chưa chọn CV'}</span>
                  </strong>
                </div>
                <div className="ap-summary-row">
                  <span className="ap-summary-label">Thư giới thiệu:</span>
                  <strong className="ap-summary-value">
                    {coverLetter.trim() ? `${coverLetter.trim().length} ký tự kèm theo` : 'Không gửi kèm'}
                  </strong>
                </div>
              </div>

              {/* Điều khoản xác nhận */}
              <label className={`ap-confirm-card ${confirmed ? 'is-active' : ''} ${errors.confirmed ? 'has-error' : ''}`}>
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => {
                    setConfirmed(e.target.checked);
                    setErrors((prev) => ({ ...prev, confirmed: undefined }));
                  }}
                  className="ap-confirm-input"
                />
                <span className="ap-confirm-custom-check" aria-hidden="true" />
                <span className="ap-confirm-label-text">
                  Tôi xác nhận các thông tin trong hồ sơ là chính xác và đồng ý cho JobViet chia sẻ CV này với <strong>{job.companyName}</strong>.
                </span>
              </label>

              {errors.confirmed && (
                <div className="ap-error-alert" role="alert">
                  <AlertCircle size={15} />
                  <span>{errors.confirmed}</span>
                </div>
              )}

              {submitError && (
                <div className="ap-error-alert" role="alert">
                  <AlertCircle size={15} />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Hàng nút gửi & quay lại */}
              <div className="ap-action-buttons-row">
                <button
                  className="ap-btn-submit"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="ap-spinner" />
                      <span>Đang gửi hồ sơ...</span>
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      <span>Gửi hồ sơ ứng tuyển</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="ap-btn-cancel"
                  onClick={() => navigate(`/viec-lam/${job.id}`)}
                >
                  Hủy và quay lại
                </button>
              </div>

              {/* Cam kết bảo mật */}
              <div className="ap-security-note">
                <ShieldCheck size={16} />
                <span>Thông tin của bạn được bảo mật tuyệt đối theo tiêu chuẩn JobViet và chỉ hiển thị với nhà tuyển dụng của tin này.</span>
              </div>
            </section>
          </form>

          {/* Cột phải: Tóm tắt tin tuyển dụng & Mẹo */}
          <aside className="ap-sidebar">
            {/* Card Tóm tắt công việc */}
            <div className="ap-card ap-sidebar-job-card">
              <div className="ap-sidebar-badge-top">Bạn đang ứng tuyển</div>
              
              <div className="ap-sidebar-company-header">
                <CompanyLogo
                  logoUrl={job.companyLogo || job.logoUrl}
                  companyName={job.companyName}
                  size={52}
                />
                <div className="ap-sidebar-company-meta">
                  <h3 className="ap-sidebar-job-title" title={job.title}>{job.title}</h3>
                  <Link to={`/cong-ty/${job.companyId || ''}`} className="ap-sidebar-company-name">
                    <Building2 size={14} />
                    <span>{job.companyName}</span>
                  </Link>
                </div>
              </div>

              <div className="ap-sidebar-salary-box">
                <Wallet size={18} />
                <span className="ap-sidebar-salary-value">{formatSalary(job.salary)}</span>
              </div>

              <div className="ap-sidebar-facts-list">
                <div className="ap-sidebar-fact-item">
                  <MapPin size={16} />
                  <span>{job.location}</span>
                </div>
                <div className="ap-sidebar-fact-item">
                  <Briefcase size={16} />
                  <span>{job.jobType || 'Toàn thời gian'} • {job.level || 'Junior / Middle'}</span>
                </div>
                <div className="ap-sidebar-fact-item">
                  <Clock size={16} />
                  <span>Hạn nộp: {job.deadline}</span>
                </div>
              </div>

              {job.skills && job.skills.length > 0 && (
                <div className="ap-sidebar-skills-block">
                  <span className="ap-sidebar-skills-title">Kỹ năng yêu cầu:</span>
                  <div className="ap-sidebar-skill-chips">
                    {job.skills.slice(0, 5).map((skill) => (
                      <span key={skill} className="ap-skill-chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="ap-sidebar-view-more">
                <Link to={`/viec-lam/${job.id}`} target="_blank" className="ap-sidebar-view-job-link">
                  <span>Xem lại toàn bộ mô tả tin tuyển dụng</span>
                  <ExternalLink size={14} />
                </Link>
              </div>
            </div>

            {/* Card Mẹo tuyển dụng */}
            <div className="ap-card ap-sidebar-tips-card">
              <div className="ap-tips-header">
                <CheckCircle2 size={18} className="text-emerald" />
                <h4 className="ap-tips-title">Mẹo tăng cơ hội được gọi</h4>
              </div>
              <ul className="ap-tips-list">
                <li>
                  <span className="ap-tip-dot" />
                  <span>Chọn bản CV có kỹ năng công nghệ và kinh nghiệm sát nhất với vị trí ứng tuyển.</span>
                </li>
                <li>
                  <span className="ap-tip-dot" />
                  <span>Viết thư giới thiệu ngắn gọn, tập trung vào 2 - 3 kết quả công việc cụ thể đã đạt được.</span>
                </li>
                <li>
                  <span className="ap-tip-dot" />
                  <span>Bật thông báo để nhận phản hồi từ bộ phận nhân sự nhanh chóng nhất.</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

