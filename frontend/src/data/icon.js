/**
 * ============================================================================
 * BỘ THƯ VIỆN 59 ICON TUYỂN DỤNG & JOBVIET (HR & RECRUITMENT ICON LIBRARY)
 * ============================================================================
 * Hướng dẫn cho AI (Antigravity, Cursor, Copilot) & Developer:
 * File này tổng hợp toàn bộ 59 vector icon chuẩn 24x24px (nét vẽ 1.75px)
 * bao phủ đầy đủ 32 icon tuyển dụng cốt lõi và 27 icon giao diện JobViet & Chuyên ngành IT.
 *
 * Cách dùng nhanh:
 * 1. JS / Vanilla HTML: getRecruitmentIcon('salary-money', { size: 20, className: 'text-emerald-600' })
 * 2. Auto-render HTML: <i data-icon="industry-it" class="w-5 h-5 text-blue-600"></i> (gọi initRecruitmentIcons())
 * 3. React / Vue: Lấy trực tiếp chuỗi SVG paths từ RECRUITMENT_ICONS[name].paths
 * ============================================================================
 */

export const RECRUITMENT_ICONS = {
  // ==========================================================================
  // NHÓM 1: VIỆC LÀM & TÌM KIẾM (8 icons)
  // ==========================================================================
  'briefcase': {
    description: 'Việc làm, vị trí tuyển dụng, cấp bậc, mô tả công việc, kinh nghiệm',
    paths: '<rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>'
  },
  'job-search': {
    description: 'Tìm kiếm việc làm, bộ lọc thông minh, tra cứu tin tuyển dụng',
    paths: '<circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><path d="M8 11h6"></path><path d="M11 8v6"></path>'
  },
  'location-pin': {
    description: 'Địa điểm làm việc, khu vực, thành phố, địa điểm văn phòng, bản đồ',
    paths: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>'
  },
  'remote-work': {
    description: 'Làm việc từ xa (Remote), Work From Home (WFH), làm việc online',
    paths: '<rect x="3" y="4" width="18" height="12" rx="2" ry="2"></rect><line x1="2" y1="20" x2="22" y2="20"></line><path d="M9 10l2 2 4-4"></path>'
  },
  'work-hours': {
    description: 'Thời gian làm việc, Full-time, Part-time, hạn nộp hồ sơ, thời gian đăng tin',
    paths: '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>'
  },
  'hot-job': {
    description: 'Việc làm nổi bật, việc làm gấp, tuyển gấp (Hot Job / Top Hiring)',
    paths: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path>'
  },
  'save-job': {
    description: 'Lưu tin tuyển dụng, việc làm đã lưu, bookmark',
    paths: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>'
  },
  'job-alert': {
    description: 'Thông báo việc làm mới, chuông nhắc nhở',
    paths: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path>'
  },

  // ==========================================================================
  // NHÓM 2: HỒ SƠ & ỨNG VIÊN (8 icons)
  // ==========================================================================
  'resume-cv': {
    description: 'Hồ sơ cá nhân, tạo CV chuyên nghiệp, CV chuẩn ATS, Resume',
    paths: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><circle cx="10" cy="13" r="2"></circle><path d="M7 18c0-1.5 1.5-2 3-2s3 .5 3 2"></path>'
  },
  'upload-cv': {
    description: 'Tải lên CV, đính kèm hồ sơ, upload file',
    paths: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line>'
  },
  'candidate-user': {
    description: 'Tài khoản ứng viên, người tìm việc, hồ sơ cá nhân',
    paths: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>'
  },
  'talent-pool': {
    description: 'Nguồn ứng viên (Talent Pool), BA / PM, Business Analyst, Project Manager, đội nhóm nhân sự, quy mô công ty',
    paths: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>'
  },
  'education': {
    description: 'Học vấn, bằng cấp, trình độ đại học, đào tạo',
    paths: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path>'
  },
  'skills-award': {
    description: 'Kỹ năng chuyên môn, chứng chỉ, giải thưởng, doanh nghiệp hàng đầu',
    paths: '<circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>'
  },
  'experience-growth': {
    description: 'Kinh nghiệm làm việc, lịch sử công tác, hoạt động',
    paths: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>'
  },
  'portfolio-folder': {
    description: 'Portfolio, dự án đã thực hiện, tài liệu đính kèm',
    paths: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>'
  },

  // ==========================================================================
  // NHÓM 3: CÔNG TY & PHÚC LỢI (8 icons)
  // ==========================================================================
  'company-building': {
    description: 'Doanh nghiệp, công ty, thông tin chung, giới thiệu công ty, trụ sở chính',
    paths: '<rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01"></path><path d="M16 6h.01"></path><path d="M12 6h.01"></path><path d="M12 10h.01"></path><path d="M12 14h.01"></path><path d="M16 10h.01"></path><path d="M16 14h.01"></path><path d="M8 10h.01"></path><path d="M8 14h.01"></path>'
  },
  'salary-money': {
    description: 'Mức lương, thu nhập, đãi ngộ tài chính, lương cao nhất',
    paths: '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>'
  },
  'benefits-gift': {
    description: 'Phúc lợi, thưởng lễ tết, quà tặng nhân viên',
    paths: '<polyline points="20 12 20 22 4 22 4 12"></polyline><rect x="2" y="7" width="20" height="5"></rect><line x1="12" y1="22" x2="12" y2="7"></line><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>'
  },
  'insurance-shield': {
    description: 'Doanh nghiệp uy tín, tin tuyển dụng chính thức, bảo mật thông tin, bảo hiểm',
    paths: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M9 12l2 2 4-4"></path>'
  },
  'verified-employer': {
    description: 'Nhà tuyển dụng xác thực, công ty uy tín, huy hiệu xác thực',
    paths: '<path d="M12 2l2.4 2.4 3.4-.4.4 3.4L20.6 10l-1.4 3.1.4 3.4-3.4.4L14 19.3 12 22l-2.4-2.4-3.4.4-.4-3.4L3.4 14l1.4-3.1-.4-3.4 3.4-.4L10 4.7 12 2z"></path><polyline points="9 12 11 14 15 10"></polyline>'
  },
  'company-culture': {
    description: 'Văn hóa doanh nghiệp, môi trường làm việc',
    paths: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>'
  },
  'career-growth': {
    description: 'Yêu cầu ứng viên, lộ trình thăng tiến, thị trường lao động sôi động, tăng trưởng',
    paths: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline>'
  },
  'global-company': {
    description: 'Công ty đa quốc gia, website công ty, mạng xã hội toàn cầu',
    paths: '<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>'
  },

  // ==========================================================================
  // NHÓM 4: QUY TRÌNH TUYỂN DỤNG (8 icons)
  // ==========================================================================
  'apply-send': {
    description: 'Ứng tuyển ngay, nộp đơn ứng tuyển, gửi CV',
    paths: '<line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>'
  },
  'interview-schedule': {
    description: 'Lịch phỏng vấn, đặt lịch hẹn, ngày phỏng vấn',
    paths: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="M9 16l2 2 4-4"></path>'
  },
  'video-interview': {
    description: 'Phỏng vấn online, gọi video phỏng vấn từ xa',
    paths: '<polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>'
  },
  'hr-chat': {
    description: 'Chat với NTD, liên hệ trực tiếp HR, nhắn tin nhà tuyển dụng',
    paths: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>'
  },
  'shortlist-approve': {
    description: 'Duyệt hồ sơ (Shortlist), ứng viên đạt yêu cầu vòng loại',
    paths: '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline>'
  },
  'assessment-test': {
    description: 'QA / Tester, kiểm thử phần mềm, bài kiểm tra năng lực, bài test đầu vào, đánh giá kỹ năng',
    paths: '<path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>'
  },
  'offer-letter': {
    description: 'Email liên hệ, thư mời nhận việc (Offer Letter), thông báo trúng tuyển',
    paths: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline>'
  },
  'hired-contract': {
    description: 'Trúng tuyển, ký hợp đồng lao động, nhận việc (Onboarding)',
    paths: '<path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>'
  },

  // ==========================================================================
  // NHÓM 5: DANH MỤC NGÀNH NGHỀ & CHUYÊN NGÀNH IT - JOBVIET (10 icons)
  // ==========================================================================
  'industry-it': {
    description: 'Frontend, Công nghệ thông tin, giao diện web, màn hình máy tính',
    paths: '<rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line>'
  },
  'mobile-dev': {
    description: 'Lập trình Mobile, ứng dụng di động iOS / Android, điện thoại thông minh',
    paths: '<rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line>'
  },
  'cloud-devops': {
    description: 'DevOps / Cloud, hạ tầng đám mây, hệ thống máy chủ server',
    paths: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>'
  },
  'database-ai': {
    description: 'Data / AI, trí tuệ nhân tạo, dữ liệu lớn Big Data, cơ sở dữ liệu',
    paths: '<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>'
  },
  'industry-finance': {
    description: 'Ngành Tài chính, Kế toán, Ngân hàng, hóa đơn, sổ sách',
    paths: '<rect x="4" y="2" width="16" height="20" rx="2"></rect><line x1="8" y1="6" x2="16" y2="6"></line><line x1="8" y1="10" x2="16" y2="10"></line><line x1="8" y1="14" x2="12" y2="14"></line><line x1="8" y1="18" x2="10" y2="18"></line>'
  },
  'industry-marketing': {
    description: 'Ngành Marketing, Truyền thông, PR, loa thông báo, quảng cáo',
    paths: '<path d="M3 11l18-5v12L3 14v-3z"></path><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path>'
  },
  'industry-sales': {
    description: 'Ngành Kinh doanh, Bán hàng, thương mại, giỏ hàng',
    paths: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path>'
  },
  'industry-design': {
    description: 'UI / UX Design, Thiết kế, Đồ họa, Sáng tạo, la bàn sáng tạo',
    paths: '<circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>'
  },
  'industry-support': {
    description: 'Ngành Chăm sóc khách hàng, tổng đài viên, tai nghe hỗ trợ',
    paths: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>'
  },
  'industry-all': {
    description: 'Tất cả ngành nghề, danh mục tổng hợp, lưới 4 ô',
    paths: '<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect>'
  },

  // ==========================================================================
  // NHÓM 6: CÔNG CỤ, TIỆN ÍCH & TƯƠNG TÁC - JOBVIET (9 icons)
  // ==========================================================================
  'tool-salary-calc': {
    description: 'Công cụ tính lương Gross - Net, máy tính thu nhập, thuế TNCN',
    paths: '<rect x="4" y="2" width="16" height="20" rx="2"></rect><line x1="8" y1="6" x2="16" y2="6"></line><line x1="8" y1="10" x2="8.01" y2="10"></line><line x1="12" y1="10" x2="12.01" y2="10"></line><line x1="16" y1="10" x2="16.01" y2="10"></line><line x1="8" y1="14" x2="8.01" y2="14"></line><line x1="12" y1="14" x2="12.01" y2="14"></line><line x1="16" y1="14" x2="16.01" y2="14"></line><line x1="8" y1="18" x2="12" y2="18"></line><line x1="16" y1="18" x2="16.01" y2="18"></line>'
  },
  'ai-sparkle': {
    description: 'AI Đề xuất việc làm, việc làm mới đăng, công cụ thông minh, ngôi sao lấp lánh',
    paths: '<path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"></path><path d="M5 3v4"></path><path d="M3 5h4"></path>'
  },
  'handbook-book': {
    description: 'Cẩm nang nghề nghiệp, kiến thức & kinh nghiệm tuyển dụng, bài viết hướng dẫn',
    paths: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>'
  },
  'code-skills': {
    description: 'Backend, lập trình phần mềm, Tech Stack, thẻ code </>',
    paths: '<polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>'
  },
  'heart-save': {
    description: 'Việc đã lưu, lưu tin tuyển dụng yêu thích (trái tim)',
    paths: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>'
  },
  'star-rating': {
    description: 'Đánh giá công ty, viết đánh giá, bình luận sao',
    paths: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>'
  },
  'share-network': {
    description: 'Chia sẻ tin tuyển dụng, chia sẻ trang công ty',
    paths: '<circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>'
  },
  'directions-navigate': {
    description: 'Chỉ đường trên Google Maps, định vị đường đi',
    paths: '<polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>'
  },
  'phone-hotline': {
    description: 'Số điện thoại tổng đài hỗ trợ, hotline tư vấn (1900 6868)',
    paths: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>'
  },

  // ==========================================================================
  // NHÓM 7: UI, ĐIỀU HƯỚNG & TRẠNG THÁI (8 icons)
  // ==========================================================================
  'check-circle': {
    description: 'Dấu tích xác thực, gạch đầu dòng mô tả công việc & yêu cầu ứng viên',
    paths: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>'
  },
  'eye-views': {
    description: 'Số lượt xem tin tuyển dụng, xem chi tiết',
    paths: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>'
  },
  'external-link': {
    description: 'Liên kết ngoài, mở website công ty trong tab mới',
    paths: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line>'
  },
  'sliders-filter': {
    description: 'Bộ lọc nâng cao, tùy chỉnh tiêu chí tìm kiếm',
    paths: '<line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line>'
  },
  'arrow-right': {
    description: 'Mũi tên đi tiếp, xem tất cả, đọc bài viết, khám phá ngay',
    paths: '<line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>'
  },
  'chevron-down': {
    description: 'Mũi tên mở rộng dropdown, chọn địa điểm, menu tài khoản',
    paths: '<polyline points="6 9 12 15 18 9"></polyline>'
  },
  'chevron-right': {
    description: 'Mũi tên chuyển trang, breadcrumb, xem thêm số lượng việc làm',
    paths: '<polyline points="9 18 15 12 9 6"></polyline>'
  },
  'close-x': {
    description: 'Đóng cửa sổ modal, xóa từ khóa tìm kiếm',
    paths: '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>'
  }
};

/**
 * Hàm hỗ trợ xuất chuỗi HTML SVG hoàn chỉnh (Dùng cho Vanilla JS, EJS, PHP, Vue v-html...)
 * @param {string} name - Tên key của icon trong RECRUITMENT_ICONS (vd: 'briefcase', 'industry-it')
 * @param {object} options - Tùy chọn { size, color, strokeWidth, className }
 * @returns {string} Chuỗi thẻ <svg>...</svg>
 */
export function getRecruitmentIcon(name, options = {}) {
  const icon = RECRUITMENT_ICONS[name];
  if (!icon) {
    console.warn(`[RecruitmentIcons] Không tìm thấy icon: "${name}"`);
    return '';
  }

  const {
    size = 24,
    color = 'currentColor',
    strokeWidth = 1.75,
    className = ''
  } = options;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" class="${className}">${icon.paths}</svg>`;
}

/**
 * Tự động render icon cho HTML thuần thông qua thuộc tính data-icon
 * Cách dùng trong HTML: <i data-icon="industry-it" class="w-5 h-5 text-blue-600"></i>
 */
export function initRecruitmentIcons() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-icon]').forEach((el) => {
    const iconName = el.getAttribute('data-icon');
    const size = el.getAttribute('data-size') || 24;
    const strokeWidth = el.getAttribute('data-stroke') || 1.75;
    const className = el.getAttribute('class') || '';

    const svgString = getRecruitmentIcon(iconName, { size, strokeWidth, className });
    if (svgString) {
      el.outerHTML = svgString;
    }
  });
}

