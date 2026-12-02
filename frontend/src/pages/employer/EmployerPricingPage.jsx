import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiShield,
  FiZap,
  FiCheckCircle,
  FiAlertCircle,
  FiInfo,
  FiArrowRight,
} from 'react-icons/fi';

import { useEmployerPackage } from '../../context/EmployerPackageContext.jsx';
import { createPaymentOrder } from '../../services/paymentService.js';
import { getAuthSession } from '../../services/apiClient.js';
import { EmployerPackageCard } from '../../components/employer/EmployerPackageCard.jsx';

import './EmployerPricingPage.css';

const formatShortDate = (isoStr) => {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

const resolveCurrentPackagePrice = (subscription, packages) => {
  if (!subscription || subscription.status !== 'ACTIVE') return null;
  const matched = packages.find((p) => p.id === subscription.packageId);
  if (matched) return matched.priceVND;

  const name = String(subscription.packageName || '').toLowerCase();
  if (name.includes('enterprise') || name.includes('doanh nghiệp')) return 4000000;
  if (name.includes('pro') || name.includes('chuyên nghiệp')) return 1500000;
  if (name.includes('basic') || name.includes('khởi nghiệp')) return 500000;
  return 0;
};

/**
 * Trang Bảng giá Gói Dịch vụ Nhà tuyển dụng (/employer/pricing).
 * Hiển thị các gói đăng tin, quyền lợi chi tiết và kết nối thanh toán VietQR SePay.
 */
export const EmployerPricingPage = () => {
  const navigate = useNavigate();
  const { subscription, packages, loading: contextLoading } = useEmployerPackage();

  const [loadingOrder, setLoadingOrder] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 4500);
  };

  const hasActiveSub = subscription?.status === 'ACTIVE';
  const currentPkgPrice = resolveCurrentPackagePrice(subscription, packages);
  const nextStartDate = formatShortDate(subscription?.queuedSubscription?.endDate || subscription?.endDate);

  const getPackageAction = (pkg) => {
    if (!hasActiveSub) {
      return { label: 'Mua gói', orderActionName: 'Đăng ký', variant: 'primary' };
    }
    if (subscription.packageId === pkg.id) {
      return { label: 'Gia hạn', orderActionName: 'Gia hạn', variant: 'primary' };
    }
    if (currentPkgPrice != null && pkg.priceVND > currentPkgPrice) {
      return { label: 'Nâng cấp ngay', orderActionName: 'Nâng cấp', variant: 'primary' };
    }
    return {
      label: nextStartDate ? `Mua gói tiếp theo (từ ${nextStartDate})` : 'Mua gói tiếp theo',
      orderActionName: 'Mua tiếp theo',
      variant: 'secondary',
    };
  };

  const handleSelectPackage = async (pkg) => {
    const session = getAuthSession();
    if (!session || session.role !== 'EMPLOYER') {
      navigate(`/employer/login?redirect=${encodeURIComponent('/employer/pricing')}`);
      return;
    }

    try {
      setLoadingOrder(true);
      const { orderActionName } = getPackageAction(pkg);

      const order = await createPaymentOrder({
        orderType: 'SUBSCRIPTION',
        packageId: pkg.id,
        serviceName: `${orderActionName} ${pkg.name} (${pkg.durationDays} ngày)`,
        amount: pkg.priceVND,
        userId: session?.id,
        userName: subscription?.companyName || session?.email,
        userEmail: session?.email,
        userRole: 'employer',
      });

      showToast(`Đã tạo đơn ${order.orderId}. Đang chuyển sang trang quét mã VietQR...`, 'success');
      setTimeout(() => {
        navigate(`/thanh-toan/${order.orderId}`);
      }, 700);
    } catch (err) {
      console.error('Lỗi khi tạo đơn mua gói tuyển dụng:', err);
      showToast('Có lỗi xảy ra khi tạo đơn hàng. Vui lòng thử lại.', 'error');
      setLoadingOrder(false);
    }
  };

  return (
    <div className="employer-pricing-page">
      {toastMessage && (
        <div className={`emp-toast-banner emp-toast-banner--${toastMessage.type}`}>
          {toastMessage.type === 'success' ? (
            <FiCheckCircle className="toast-icon" />
          ) : (
            <FiAlertCircle className="toast-icon" />
          )}
          <span>{toastMessage.message}</span>
        </div>
      )}

      <div className="employer-pricing-container">
        {/* Tiêu đề trang canh trái, không badge */}
        <div className="employer-pricing-header">
          <h1 className="employer-pricing-title">Bảng Giá Gói Dịch Vụ Tuyển Dụng</h1>
          <p className="employer-pricing-subtitle">
            Lựa chọn gói dịch vụ phù hợp để mở rộng hạn mức đăng tin, tìm kiếm hồ sơ ứng viên và tối ưu hiệu quả tuyển dụng.
          </p>
        </div>

        {/* Thông báo tình trạng gói hiện tại của công ty */}
        {subscription && (
          <div className="emp-current-plan-banner">
            <div className="emp-current-plan-info">
              <FiShield className="plan-banner-icon" />
              <div>
                <span className="plan-banner-label">
                  {subscription.status === 'ACTIVE'
                    ? 'Gói dịch vụ đang kích hoạt:'
                    : subscription.status === 'EXPIRED'
                      ? 'Gói đã hết hạn:'
                      : 'Bạn đang dùng:'}
                </span>
                <strong className="plan-banner-name"> {subscription.packageName}</strong>
                <span className="plan-banner-details">
                  {subscription.status === 'ACTIVE' && (
                    <>{' '}• Còn <strong>{subscription.remainingDays} ngày</strong> sử dụng</>
                  )}
                  {' '}• Đã đăng{' '}
                  <strong>
                    {subscription.usedJobPosts}/{subscription.maxJobPosts ?? '∞'} tin
                  </strong>
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn-view-subscription"
              onClick={() => navigate('/employer/subscription')}
            >
              <span>Chi tiết gói</span>
              <FiArrowRight />
            </button>
          </div>
        )}

        {/* Lưới các gói dịch vụ */}
        <div className="employer-packages-grid">
          {packages.map((pkg) => {
            const isCurrent = hasActiveSub && subscription?.packageId === pkg.id;
            const action = getPackageAction(pkg);
            return (
              <EmployerPackageCard
                key={pkg.id}
                pkg={pkg}
                isCurrentPackage={isCurrent}
                actionLabel={action.label}
                actionVariant={action.variant}
                onSelectPackage={handleSelectPackage}
                loading={loadingOrder || contextLoading}
              />
            );
          })}
        </div>

        {/* Chính sách gia hạn và nâng cấp */}
        <div className="emp-pricing-policy-section">
          <div className="policy-box">
            <FiZap className="policy-box-icon text-amber" />
            <div>
              <h4>Kích Hoạt Tự Động Tức Thì</h4>
              <p>Hệ thống tự động kích hoạt gói và cập nhật quyền lợi ngay sau khi bạn thanh toán VietQR SePay thành công.</p>
            </div>
          </div>

          <div className="policy-box">
            <FiInfo className="policy-box-icon text-blue" />
            <div>
              <h4>Quy Tắc Gia Hạn &amp; Nâng Cấp</h4>
              <p>
                Nâng cấp lên gói cao hơn: kích hoạt ngay và cộng dồn số tin đăng, lượt xem CV còn dư.
                Mua cùng gói hoặc gói thấp hơn: tự động nối tiếp sau khi gói hiện tại kết thúc.
                Chưa mua gói được đăng miễn phí 1 tin.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
