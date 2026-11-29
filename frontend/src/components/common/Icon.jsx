import React from 'react';
import { RECRUITMENT_ICONS } from '../../data/icon';

/**
 * Bảng ánh xạ các alias phổ biến sang 56 vector icon chuẩn của JobViet (RECRUITMENT_ICONS)
 */
const ICON_ALIAS_MAP = {
  // 1. VIỆC LÀM & TÌM KIẾM
  'briefcase': 'briefcase',
  'job': 'briefcase',
  'search': 'job-search',
  'job-search': 'job-search',
  'map-pin': 'location-pin',
  'location': 'location-pin',
  'location-pin': 'location-pin',
  'pin': 'location-pin',
  'remote': 'remote-work',
  'remote-work': 'remote-work',
  'clock': 'work-hours',
  'time': 'work-hours',
  'work-hours': 'work-hours',
  'flame': 'hot-job',
  'fire': 'hot-job',
  'hot': 'hot-job',
  'hot-job': 'hot-job',
  'save': 'save-job',
  'save-job': 'save-job',
  'bookmark': 'save-job',
  'bell': 'job-alert',
  'alert': 'job-alert',
  'job-alert': 'job-alert',

  // 2. HỒ SƠ & ỨNG VIÊN
  'file-text': 'resume-cv',
  'file': 'resume-cv',
  'cv': 'resume-cv',
  'resume': 'resume-cv',
  'resume-cv': 'resume-cv',
  'upload': 'upload-cv',
  'upload-cv': 'upload-cv',
  'user': 'candidate-user',
  'candidate': 'candidate-user',
  'candidate-user': 'candidate-user',
  'users': 'talent-pool',
  'team': 'talent-pool',
  'talent-pool': 'talent-pool',
  'education': 'education',
  'graduation-cap': 'education',
  'award': 'skills-award',
  'trophy': 'skills-award',
  'skills-award': 'skills-award',
  'growth': 'experience-growth',
  'experience-growth': 'experience-growth',
  'folder': 'portfolio-folder',
  'portfolio': 'portfolio-folder',
  'portfolio-folder': 'portfolio-folder',

  // 3. CÔNG TY & PHÚC LỢI
  'building': 'company-building',
  'building2': 'company-building',
  'company': 'company-building',
  'company-building': 'company-building',
  'banknote': 'salary-money',
  'wallet': 'salary-money',
  'money': 'salary-money',
  'salary': 'salary-money',
  'salary-money': 'salary-money',
  'gift': 'benefits-gift',
  'benefits': 'benefits-gift',
  'benefits-gift': 'benefits-gift',
  'shield': 'insurance-shield',
  'shield-check': 'insurance-shield',
  'insurance-shield': 'insurance-shield',
  'verified': 'verified-employer',
  'verified-employer': 'verified-employer',
  'heart': 'heart-save',
  'company-culture': 'company-culture',
  'trending-up': 'career-growth',
  'career-growth': 'career-growth',
  'globe': 'global-company',
  'world': 'global-company',
  'global-company': 'global-company',

  // 4. QUY TRÌNH TUYỂN DỤNG
  'send': 'apply-send',
  'apply': 'apply-send',
  'apply-send': 'apply-send',
  'calendar': 'interview-schedule',
  'calendar-clock': 'interview-schedule',
  'interview-schedule': 'interview-schedule',
  'video': 'video-interview',
  'video-interview': 'video-interview',
  'chat': 'hr-chat',
  'message': 'hr-chat',
  'message-square': 'hr-chat',
  'hr-chat': 'hr-chat',
  'shortlist-approve': 'shortlist-approve',
  'test': 'assessment-test',
  'assessment-test': 'assessment-test',
  'mail': 'offer-letter',
  'offer-letter': 'offer-letter',
  'contract': 'hired-contract',
  'hired-contract': 'hired-contract',

  // 5. DANH MỤC NGÀNH NGHỀ
  'monitor': 'industry-it',
  'tech': 'industry-it',
  'it': 'industry-it',
  'industry-it': 'industry-it',
  'calculator': 'industry-finance',
  'finance': 'industry-finance',
  'industry-finance': 'industry-finance',
  'megaphone': 'industry-marketing',
  'marketing': 'industry-marketing',
  'industry-marketing': 'industry-marketing',
  'shopping-cart': 'industry-sales',
  'sales': 'industry-sales',
  'industry-sales': 'industry-sales',
  'compass': 'industry-design',
  'design': 'industry-design',
  'industry-design': 'industry-design',
  'headphones': 'industry-support',
  'support': 'industry-support',
  'industry-support': 'industry-support',
  'layout-grid': 'industry-all',
  'all': 'industry-all',
  'industry-all': 'industry-all',

  // 6. TIỆN ÍCH & CÔNG CỤ
  'calc': 'tool-salary-calc',
  'tool-salary-calc': 'tool-salary-calc',
  'sparkles': 'ai-sparkle',
  'ai': 'ai-sparkle',
  'ai-sparkle': 'ai-sparkle',
  'book': 'handbook-book',
  'book-open': 'handbook-book',
  'handbook-book': 'handbook-book',
  'code': 'code-skills',
  'code2': 'code-skills',
  'code-skills': 'code-skills',
  'heart-save': 'heart-save',
  'star': 'star-rating',
  'star-rating': 'star-rating',
  'share': 'share-network',
  'share2': 'share-network',
  'share-network': 'share-network',
  'navigation': 'directions-navigate',
  'directions-navigate': 'directions-navigate',
  'phone': 'phone-hotline',
  'phone-hotline': 'phone-hotline',
  'mobile-dev': 'mobile-dev',
  'mobile': 'mobile-dev',
  'smartphone': 'mobile-dev',
  'cloud-devops': 'cloud-devops',
  'cloud': 'cloud-devops',
  'devops': 'cloud-devops',
  'database-ai': 'database-ai',
  'database': 'database-ai',
  'data': 'database-ai',

  // 7. UI & ĐIỀU HƯỚNG
  'check': 'check-circle',
  'check-circle': 'check-circle',
  'check-circle2': 'check-circle',
  'eye': 'eye-views',
  'eye-views': 'eye-views',
  'external-link': 'external-link',
  'sliders': 'sliders-filter',
  'sliders-horizontal': 'sliders-filter',
  'sliders-filter': 'sliders-filter',
  'arrow-right': 'arrow-right',
  'arrow': 'arrow-right',
  'chevron-down': 'chevron-down',
  'chevron-right': 'chevron-right',
  'chevron-left': 'chevron-left',
  'close': 'close-x',
  'x': 'close-x',
  'close-x': 'close-x',
};

// Fallback paths cho một số icon UI phụ trợ
const EXTRA_PATHS = {
  'chevron-left': '<polyline points="15 18 9 12 15 6"></polyline>',
  'crown': '<path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14v2H5z"></path>',
  'copy': '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>',
  'thumbs-up': '<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>',
  'alert-circle': '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>',
  'rotate-ccw': '<polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>',
  'wrench': '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>',
  'coins': '<circle cx="8" cy="8" r="6"></circle><path d="M18.09 10.37A6 6 0 1 1 10.34 18"></path><path d="M7 6h1v4"></path><path d="M16.7 13.8A5 5 0 0 1 13 17"></path>',
  'plus': '<line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>',
  'plus-circle': '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line>',
  'image': '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline>',
};

const SIZE_PRESETS = {
  xs: 12,
  sm: 14,
  badge: 14,
  meta: 16,
  md: 18,
  job: 20,
  lg: 24,
  category: 28,
  feature: 28,
  xl: 32,
};

/**
 * Component Icon chuẩn của JobViet
 * Đảm bảo 100% sử dụng vector SVG paths từ data/icon.js
 */
export const Icon = React.forwardRef(({
  name,
  size = 20,
  strokeWidth = 1.75,
  color = 'currentColor',
  fill = 'none',
  className = '',
  style = {},
  ...rest
}, ref) => {
  if (!name) return null;

  const rawKey = String(name).toLowerCase().trim();
  const canonicalKey = ICON_ALIAS_MAP[rawKey] || rawKey;

  // Lấy paths từ RECRUITMENT_ICONS (data/icon.js) hoặc fallback EXTRA_PATHS
  const iconData = RECRUITMENT_ICONS[canonicalKey];
  const svgPaths = iconData?.paths || EXTRA_PATHS[canonicalKey] || EXTRA_PATHS[rawKey] || '';

  if (!svgPaths) {
    console.warn(`[JobVietIcon] Không tìm thấy vector icon cho "${name}"`);
    return null;
  }

  const pixelSize = typeof size === 'number' ? size : (SIZE_PRESETS[size] || 20);

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={pixelSize}
      height={pixelSize}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`jobviet-icon jobviet-icon-${canonicalKey} ${className}`}
      style={style}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svgPaths }}
      {...rest}
    />
  );
});

// Helper tạo các Component Icon riêng biệt
const createIconComponent = (canonicalName) => {
  return React.forwardRef((props, ref) => <Icon ref={ref} name={canonicalName} {...props} />);
};

// Xuất các Named Icons tiện dụng (100% vector từ data/icon.js)
export const Briefcase = createIconComponent('briefcase');
export const Search = createIconComponent('job-search');
export const MapPin = createIconComponent('location-pin');
export const Clock = createIconComponent('work-hours');
export const Flame = createIconComponent('hot-job');
export const Heart = createIconComponent('heart-save');
export const FileText = createIconComponent('resume-cv');
export const Users = createIconComponent('talent-pool');
export const Building2 = createIconComponent('company-building');
export const Banknote = createIconComponent('salary-money');
export const Wallet = createIconComponent('salary-money');
export const ShieldCheck = createIconComponent('verified-employer');
export const Globe = createIconComponent('global-company');
export const Send = createIconComponent('apply-send');
export const MessageSquare = createIconComponent('hr-chat');
export const Sparkles = createIconComponent('ai-sparkle');
export const Star = createIconComponent('star-rating');
export const Share2 = createIconComponent('share-network');
export const Navigation = createIconComponent('directions-navigate');
export const CheckCircle2 = createIconComponent('check-circle');
export const Check = createIconComponent('check-circle');
export const Eye = createIconComponent('eye-views');
export const ExternalLink = createIconComponent('external-link');
export const SlidersHorizontal = createIconComponent('sliders-filter');
export const ArrowRight = createIconComponent('arrow-right');
export const ChevronDown = createIconComponent('chevron-down');
export const ChevronRight = createIconComponent('chevron-right');
export const ChevronLeft = createIconComponent('chevron-left');
export const X = createIconComponent('close-x');
export const AlertCircle = createIconComponent('alert-circle');
export const Award = createIconComponent('skills-award');
export const Trophy = createIconComponent('skills-award');
export const Code2 = createIconComponent('code-skills');
export const Calendar = createIconComponent('interview-schedule');
export const CalendarClock = createIconComponent('interview-schedule');
export const ThumbsUp = createIconComponent('thumbs-up');
export const Copy = createIconComponent('copy');
export const Crown = createIconComponent('crown');
export const RotateCcw = createIconComponent('rotate-ccw');
export const Image = createIconComponent('image');
export const TrendingUp = createIconComponent('career-growth');
