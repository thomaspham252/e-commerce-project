import React from 'react';

/**
 * ErrorBoundary toàn cục cho JobViet.
 * Bắt tất cả lỗi JavaScript runtime trong cây Component để không bao giờ bị trắng màn hình.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Lỗi ứng dụng chưa được xử lý (ErrorBoundary):', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          backgroundColor: '#F6F7F9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          fontFamily: "'Be Vietnam Pro', -apple-system, sans-serif"
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E5EA',
            borderRadius: '12px',
            padding: '40px 32px',
            maxWidth: '520px',
            width: '100%',
            textAlign: 'center',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#FEF3F2',
              color: '#B42318',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px auto',
              fontSize: '28px',
              fontWeight: '700'
            }}>
              !
            </div>

            <h1 style={{
              fontSize: '22px',
              fontWeight: '700',
              color: '#17202E',
              marginBottom: '10px'
            }}>
              Đã có lỗi xảy ra
            </h1>

            <p style={{
              fontSize: '14px',
              color: '#556070',
              lineHeight: '1.6',
              marginBottom: '24px'
            }}>
              Hệ thống đã ghi nhận sự cố hiển thị. Vui lòng thử tải lại trang hoặc quay về trang chủ.
            </p>

            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}>
              <button
                type="button"
                onClick={this.handleReload}
                style={{
                  height: '40px',
                  padding: '0 20px',
                  backgroundColor: '#1F4FD8',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                Tải lại trang
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                style={{
                  height: '40px',
                  padding: '0 20px',
                  backgroundColor: '#FFFFFF',
                  color: '#17202E',
                  border: '1px solid #E2E5EA',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                Về trang chủ
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
