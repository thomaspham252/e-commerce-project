import axios from 'axios';

/** Axios dùng chung cho backend Spring Boot. Vite proxy /api → backend (xem vite.config.js). */
export const apiClient = axios.create({ baseURL: '/api' });

export const DEV_USER_IDS = {
  admin: import.meta.env.VITE_DEV_ADMIN_ID || '1',
  employer: import.meta.env.VITE_DEV_EMPLOYER_ID || '2',
  candidate: import.meta.env.VITE_DEV_CANDIDATE_ID || '35',
};

const AUTH_SESSION_KEY = 'jobviet.authSession';

export const getAuthSession = () => {
  try {
    const savedSession = localStorage.getItem(AUTH_SESSION_KEY) || sessionStorage.getItem(AUTH_SESSION_KEY);
    return savedSession ? JSON.parse(savedSession) : null;
  } catch {
    return null;
  }
};

export const saveAuthSession = (user) => {
  // Luôn luôn lưu phiên đăng nhập vào localStorage để thống nhất tài khoản trên toàn bộ trình duyệt
  sessionStorage.removeItem(AUTH_SESSION_KEY);
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('auth-session-changed'));
};

export const updateAuthSession = (updates) => {
  const session = getAuthSession();
  if (!session) return;
  saveAuthSession({ ...session, ...updates });
};

export const clearAuthSession = () => {
  localStorage.removeItem(AUTH_SESSION_KEY);
  sessionStorage.removeItem(AUTH_SESSION_KEY);
  localStorage.removeItem('jobviet.candidateProfile');
  localStorage.removeItem('jobviet.candidateCvDraft');
  localStorage.removeItem('jobviet.candidateCvPhoto');
  window.dispatchEvent(new Event('auth-session-changed'));
};

apiClient.interceptors.request.use((config) => {
  const session = getAuthSession();
  if (session?.token) {
    config.headers['Authorization'] = `Bearer ${session.token}`;
  }
  if (session?.id && !config.headers['X-User-Id']) {
    config.headers['X-User-Id'] = session.id;
  }
  return config;
});

export const isProtectedPath = (pathname) => {
  if (!pathname) return false;

  // 1. Các trang riêng tư của Ứng viên
  if (
    pathname.startsWith('/ung-vien') ||
    pathname.startsWith('/candidate') ||
    pathname === '/lich-su-ung-tuyen' ||
    pathname === '/viec-lam-da-luu' ||
    pathname.includes('/ung-tuyen')
  ) {
    return true;
  }

  // 2. Khu vực Admin
  if (pathname.startsWith('/admin')) {
    return true;
  }

  // 3. Khu vực Nhà tuyển dụng: CHỈ các route quản trị
  // Các trang công khai: /employer (landing), /employer/login, /employer/register, /employer/pricing
  if (pathname.startsWith('/employer')) {
    const publicEmployerPaths = ['/employer', '/employer/', '/employer/login', '/employer/register', '/employer/pricing'];
    if (publicEmployerPaths.includes(pathname)) return false;
    return true;
  }

  // 4. Thanh toán
  if (pathname.startsWith('/thanh-toan')) {
    return true;
  }

  return false;
};

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const currentPath = window.location.pathname;

      // Xóa phiên đăng nhập không hợp lệ hoặc đã hết hạn
      clearAuthSession();

      // Chỉ chuyển hướng nếu đang ở các khu vực yêu cầu đăng nhập (bảo vệ)
      if (isProtectedPath(currentPath)) {
        const isEmployerArea = currentPath.startsWith('/employer');
        const loginUrl = isEmployerArea ? '/employer/login' : '/dang-nhap';
        const redirectParam = encodeURIComponent(currentPath + window.location.search);
        window.location.replace(`${loginUrl}?redirect=${redirectParam}`);
      }
    }
    return Promise.reject(error);
  }
);

export const asUser = (userId) => ({
  headers: { 'X-User-Id': getAuthSession()?.id ?? userId },
});

/** Lấy thông báo lỗi tiếng Việt từ backend ({ message, errors }). */
export const getErrorMessage = (error) => {
  const data = error?.response?.data;
  if (data?.errors) return Object.values(data.errors).join('. ');
  if (data?.message) return data.message;
  if (data?.detail) return data.detail;
  if (!error?.response) return 'Không kết nối được máy chủ. Hãy kiểm tra backend đã chạy chưa.';
  return 'Đã có lỗi xảy ra, vui lòng thử lại.';
};

/** Bỏ các tham số rỗng để không gửi `status=` lên backend. */
export const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined));

/**
 * Mở hoặc tải tài liệu được bảo vệ (CV, giấy phép kinh doanh) có kèm JWT Bearer token.
 * Tránh lỗi 401 khi mở trực tiếp thẻ <a href="/uploads/documents/..."> trên tab mới.
 */
export const openProtectedDocument = async (url, { download = false, fileName } = {}) => {
  if (!url) return;

  // URL bên ngoài hoặc không thuộc /uploads/documents/ -> mở trực tiếp
  if (!url.includes('/uploads/documents/')) {
    if (download) {
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || url.split('/').pop() || 'document';
      a.target = '_blank';
      a.rel = 'noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
    return;
  }

  let response;
  try {
    response = await apiClient.get(url, {
      baseURL: '',
      responseType: 'blob',
    });
  } catch (err) {
    if (err?.response?.data instanceof Blob) {
      try {
        const text = await err.response.data.text();
        err.response.data = JSON.parse(text);
      } catch {
        // ignore parse error
      }
    }
    throw err;
  }
  const blob = response.data instanceof Blob
    ? response.data
    : new Blob([response.data], { type: response.headers?.['content-type'] || 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);

  if (download) {
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = fileName || url.split('/').pop() || 'document.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
  } else {
    const opened = window.open(blobUrl, '_blank', 'noopener,noreferrer');
    if (!opened) {
      const a = document.createElement('a');
      a.href = blobUrl;
      a.target = '_blank';
      a.rel = 'noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  }
};
