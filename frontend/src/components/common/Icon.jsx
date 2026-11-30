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

  // 8. CÁC ALIAS BỔ SUNG ĐỒNG BỘ TOÀN DỰ ÁN
  'mail': 'offer-letter',
  'message-circle': 'hr-chat',
  'phone': 'phone-hotline',
  'bookmark': 'save-job',
  'trash': 'trash-2',
  'trash-2': 'trash-2',
  'trash2': 'trash-2',
  'edit': 'edit-3',
  'edit-3': 'edit-3',
  'edit3': 'edit-3',
  'paperclip': 'paperclip',
  'zap': 'zap',
  'package': 'package',
  'dollar-sign': 'salary-money',
  'dollarsign': 'salary-money',
  'menu': 'menu',
  'layout-dashboard': 'layout-dashboard',
  'layoutdashboard': 'layout-dashboard',
  'credit-card': 'credit-card',
  'creditcard': 'credit-card',
  'lock': 'lock',
  'unlock': 'unlock',
  'x-circle': 'x-circle',
  'xcircle': 'x-circle',
  'help-circle': 'help-circle',
  'helpcircle': 'help-circle',
  'info': 'info',
  'bot': 'bot',
  'loader': 'loader-2',
  'loader-2': 'loader-2',
  'loader2': 'loader-2',
  'arrow-left': 'arrow-left',
  'arrowleft': 'arrow-left',
  'check-check': 'check-check',
  'checkcheck': 'check-check',
  'settings': 'settings',
  'download': 'download',
  'upload-cloud': 'upload-cv',
  'uploadcloud': 'upload-cv',
  'inbox': 'inbox',
  'filter': 'sliders-filter',
  'log-out': 'log-out',
  'logout': 'log-out',
  'refresh-cw': 'rotate-ccw',
  'refreshcw': 'rotate-ccw',
  'coins': 'coins',
  'plus': 'plus',
  'plus-circle': 'plus-circle',
  'pluscircle': 'plus-circle',
  'history': 'history',
  'party-popper': 'party-popper',
  'partypopper': 'party-popper',
  'pen-line': 'pen-line',
  'penline': 'pen-line',
  'square-pen': 'square-pen',
  'squarepen': 'square-pen',
  'clipboard-list': 'clipboard-list',
  'clipboardlist': 'clipboard-list',
  'cpu': 'cpu',
  'file-check': 'file-check',
  'filecheck': 'file-check',
  'folder-kanban': 'folder-kanban',
  'folderkanban': 'folder-kanban',
  'languages': 'languages',
  'pause': 'pause',
  'play': 'play',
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
  'menu': '<line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line>',
  'lock': '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>',
  'unlock': '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path>',
  'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line>',
  'trash-2': '<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line>',
  'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line>',
  'inbox': '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path>',
  'zap': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>',
  'package': '<line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line>',
  'credit-card': '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line>',
  'layout-dashboard': '<rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect>',
  'arrow-left': '<line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline>',
  'check-check': '<path d="M18 6L7 17l-5-5"></path><path d="M22 10l-7.5 7.5L13 16"></path>',
  'loader-2': '<line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>',
  'help-circle': '<circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line>',
  'info': '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>',
  'x-circle': '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>',
  'settings': '<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>',
  'bot': '<rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="12" cy="5" r="2"></circle><path d="M12 7v4"></path><line x1="8" y1="16" x2="8.01" y2="16"></line><line x1="16" y1="16" x2="16.01" y2="16"></line>',
  'edit-3': '<path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>',
  'paperclip': '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>',
  'history': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l4 2"></path>',
  'party-popper': '<path d="M5.8 11.3 2 22l10.7-3.79"></path><path d="M4 3h.01"></path><path d="M22 8h.01"></path><path d="M15 2h.01"></path><path d="M22 20h.01"></path><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12v0c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 12"></path><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11v0c-.11.66-.75 1.12-1.41.97l-.76-.17c-.8-.18-1.6.35-1.74 1.16l-.29 1.66"></path><path d="m10 7 1.31 1.31c.6.6 1.55.6 2.15 0l1.24-1.24c.6-.6.6-1.55 0-2.15L13.4 3.6"></path>',
  'pen-line': '<path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>',
  'square-pen': '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"></path>',
  'clipboard-list': '<rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><path d="M12 11h4"></path><path d="M12 16h4"></path><path d="M8 11h.01"></path><path d="M8 16h.01"></path>',
  'cpu': '<rect x="4" y="4" width="16" height="16" rx="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line>',
  'file-check': '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><path d="m9 15 2 2 4-4"></path>',
  'folder-kanban': '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"></path><path d="M8 10v4"></path><path d="M12 10v2"></path><path d="M16 10v6"></path>',
  'languages': '<path d="m5 8 6 6"></path><path d="m4 14 6-6 2-3"></path><path d="M2 5h12"></path><path d="M7 2h1"></path><path d="m22 22-5-10-5 10"></path><path d="M14 18h6"></path>',
  'pause': '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>',
  'play': '<polygon points="5 3 19 12 5 21 5 3"></polygon>',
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

export const Mail = createIconComponent('offer-letter');
export const Phone = createIconComponent('phone-hotline');
export const MessageCircle = createIconComponent('hr-chat');
export const User = createIconComponent('candidate-user');
export const LogOut = createIconComponent('log-out');
export const Bell = createIconComponent('job-alert');
export const Settings = createIconComponent('settings');
export const Upload = createIconComponent('upload-cv');
export const UploadCloud = createIconComponent('upload-cv');
export const Download = createIconComponent('download');
export const Trash2 = createIconComponent('trash-2');
export const Edit3 = createIconComponent('edit-3');
export const Plus = createIconComponent('plus');
export const PlusCircle = createIconComponent('plus-circle');
export const Lock = createIconComponent('lock');
export const Unlock = createIconComponent('unlock');
export const Paperclip = createIconComponent('paperclip');
export const Zap = createIconComponent('zap');
export const Package = createIconComponent('package');
export const DollarSign = createIconComponent('salary-money');
export const Menu = createIconComponent('menu');
export const LayoutDashboard = createIconComponent('layout-dashboard');
export const CreditCard = createIconComponent('credit-card');
export const Bot = createIconComponent('bot');
export const Loader2 = createIconComponent('loader-2');
export const RefreshCw = createIconComponent('rotate-ccw');
export const HelpCircle = createIconComponent('help-circle');
export const Info = createIconComponent('info');
export const XCircle = createIconComponent('x-circle');
export const CheckCheck = createIconComponent('check-check');
export const ArrowLeft = createIconComponent('arrow-left');
export const Filter = createIconComponent('sliders-filter');
export const Bookmark = createIconComponent('save-job');
export const Inbox = createIconComponent('inbox');
export const LayoutGrid = createIconComponent('industry-all');
export const History = createIconComponent('history');
export const PartyPopper = createIconComponent('party-popper');
export const PenLine = createIconComponent('pen-line');
export const SquarePen = createIconComponent('square-pen');
export const ClipboardList = createIconComponent('clipboard-list');
export const Cpu = createIconComponent('cpu');
export const FileCheck = createIconComponent('file-check');
export const FolderKanban = createIconComponent('folder-kanban');
export const Languages = createIconComponent('languages');
export const Pause = createIconComponent('pause');
export const Play = createIconComponent('play');
export const Coins = createIconComponent('coins');
export const GraduationCap = createIconComponent('education');

