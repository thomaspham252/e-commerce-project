/**
 * Danh mục, công cụ và bài viết cẩm nang cho Giao diện Trang chủ JobViet
 */

export const HERO_POPULAR_KEYWORDS = [
  'ReactJS',
  'Java Backend',
  'Marketing Executive',
  'Kế toán tổng hợp',
  'Data Analyst',
  'Chăm sóc khách hàng',
  'UI/UX Designer',
];

export const HERO_SIDEBAR_CATEGORIES = [
  { id: 'cat-it', name: 'Công nghệ thông tin', icon: 'Monitor', count: '1.240+' },
  { id: 'cat-finance', name: 'Tài chính / Kế toán', icon: 'Calculator', count: '890+' },
  { id: 'cat-marketing', name: 'Marketing / Truyền thông', icon: 'Megaphone', count: '650+' },
  { id: 'cat-sales', name: 'Kinh doanh / Bán lẻ', icon: 'ShoppingCart', count: '1.120+' },
  { id: 'cat-hr', name: 'Nhân sự / Hành chính', icon: 'Building2', count: '430+' },
  { id: 'cat-design', name: 'Thiết kế / Đồ họa', icon: 'Compass', count: '380+' },
  { id: 'cat-support', name: 'Chăm sóc khách hàng', icon: 'Headphones', count: '520+' },
];

export const COMPANY_SECTORS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'it', label: 'Công nghệ thông tin' },
  { id: 'finance', label: 'Tài chính & Ngân hàng' },
  { id: 'retail', label: 'Bán lẻ & Tiêu dùng' },
  { id: 'logistics', label: 'Vận tải & Logistics' },
];

export const HIGHLIGHT_CATEGORIES = [
  { id: 'cat-it', name: 'Công nghệ thông tin', iconName: 'Monitor', subtitle: 'Hơn 1.200+ vị trí mở' },
  { id: 'cat-finance', name: 'Tài chính / Ngân hàng', iconName: 'Calculator', subtitle: 'Hơn 850+ vị trí mở' },
  { id: 'cat-marketing', name: 'Marketing & PR', iconName: 'Megaphone', subtitle: 'Hơn 640+ vị trí mở' },
  { id: 'cat-sales', name: 'Kinh doanh & Bán hàng', iconName: 'ShoppingCart', subtitle: 'Hơn 1.100+ vị trí mở' },
  { id: 'cat-hr', name: 'Nhân sự & Hành chính', iconName: 'Building2', subtitle: 'Hơn 420+ vị trí mở' },
  { id: 'cat-design', name: 'Thiết kế & Sáng tạo', iconName: 'Compass', subtitle: 'Hơn 360+ vị trí mở' },
  { id: 'cat-support', name: 'Chăm sóc khách hàng', iconName: 'Headphones', subtitle: 'Hơn 510+ vị trí mở' },
  { id: 'cat-all', name: 'Tất cả ngành nghề', iconName: 'Briefcase', subtitle: 'Khám phá 18.500+ tin' },
];

export const CANDIDATE_TOOLS = [
  {
    id: 'tool-cv',
    title: 'Tạo CV chuyên nghiệp',
    description: 'Thiết kế hồ sơ chuẩn ATS, đa dạng phong cách, thu hút nhà tuyển dụng chỉ trong vài phút.',
    iconName: 'FileText',
    actionText: 'Tạo CV ngay',
    link: '/ung-vien/tao-cv',
  },
  {
    id: 'tool-job',
    title: 'Tìm việc làm thông minh',
    description: 'Bộ lọc đa tiêu chí theo mức lương, địa điểm, cấp bậc và hình thức làm việc tức thì.',
    iconName: 'Sparkles',
    actionText: 'Khám phá việc làm',
    link: '/viec-lam',
  },
  {
    id: 'tool-company',
    title: 'Tra cứu doanh nghiệp',
    description: 'Tìm hiểu quy mô, môi trường làm việc, chế độ đãi ngộ và đánh giá thực tế trước khi ứng tuyển.',
    iconName: 'Building2',
    actionText: 'Xem doanh nghiệp',
    link: '/cong-ty',
  },
  {
    id: 'tool-salary',
    title: 'Tính lương Gross - Net',
    description: 'Công cụ quy đổi thu nhập chuẩn xác theo quy định bảo hiểm xã hội và thuế thu nhập cá nhân mới nhất.',
    iconName: 'Calculator',
    actionText: 'Tính lương ngay',
    link: '/viec-lam',
  },
];

export const CAREER_ARTICLES = [
  {
    id: 'art-1',
    title: 'Bí quyết viết CV chuẩn ATS chinh phục nhà tuyển dụng công nghệ',
    excerpt: 'Tìm hiểu cách lựa chọn từ khóa kỹ năng, cấu trúc đề mục và định dạng tối ưu để vượt qua bộ lọc tự động.',
    category: 'Viết CV',
    readTime: '5 phút đọc',
    publishedAt: 'Hôm nay',
    imageUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80',
    link: '/viec-lam',
  },
  {
    id: 'art-2',
    title: 'Top câu hỏi phỏng vấn hành vi theo mô hình STAR và cách trả lời ấn tượng',
    excerpt: 'Phương pháp STAR giúp bạn sắp xếp tình huống, nhiệm vụ, hành động và kết quả đạt được một cách thuyết phục.',
    category: 'Phỏng vấn',
    readTime: '7 phút đọc',
    publishedAt: '2 ngày trước',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
    link: '/viec-lam',
  },
  {
    id: 'art-3',
    title: 'Báo cáo thị trường nhân lực & Lộ trình thăng tiến ngành CNTT 2026',
    excerpt: 'Tổng hợp mức thu nhập theo cấp bậc và các kỹ năng chuyên môn đang được doanh nghiệp săn đón nhiều nhất.',
    category: 'Định hướng',
    readTime: '6 phút đọc',
    publishedAt: '4 ngày trước',
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    link: '/viec-lam',
  },
];
