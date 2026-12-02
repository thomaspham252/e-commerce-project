import React from 'react';
import { FiCheck, FiArrowRight } from 'react-icons/fi';
import './EmployerPackageCard.css';

/**
 * Thẻ hiển thị gói dịch vụ Nhà tuyển dụng.
 * Hiển thị: tên, giá, thời hạn, danh sách quyền lợi từ dữ liệu (không lặp) và 1 nút hành động theo trạng thái gói.
 */
export const EmployerPackageCard = ({
  pkg,
  isCurrentPackage = false,
  actionLabel = 'Mua gói',
  actionVariant = 'primary',
  onSelectPackage,
  loading = false,
}) => {
  const isRecommended = Boolean(pkg.isPopular);

  return (
    <div
      className={`employer-package-card ${
        isCurrentPackage ? 'employer-package-card--current' : ''
      } ${!isCurrentPackage && isRecommended ? 'employer-package-card--popular' : ''}`}
      id={`emp-package-${pkg.id}`}
    >
      {/* Nhãn trạng thái: Đang sử dụng hoặc Đề xuất (cho Pro) */}
      {isCurrentPackage ? (
        <div className="emp-pkg-badge emp-pkg-badge--current">
          Đang sử dụng
        </div>
      ) : isRecommended ? (
        <div className="emp-pkg-badge emp-pkg-badge--popular">
          Đề xuất
        </div>
      ) : null}

      <div className="emp-pkg-card-top">
        <h3 className="emp-pkg-name">{pkg.name}</h3>
      </div>

      <div className="emp-pkg-price-row">
        <div className="emp-pkg-price">
          <span className="emp-pkg-price-number">
            {pkg.priceVND.toLocaleString('vi-VN')}
          </span>
          <span className="emp-pkg-currency">₫</span>
        </div>
        <span className="emp-pkg-period">/ {pkg.durationDays} ngày</span>
      </div>

      <div className="emp-pkg-features-list">
        <span className="emp-features-title">Quyền lợi gói:</span>
        <ul>
          {pkg.features?.map((feature, idx) => (
            <li key={idx} className="emp-feature-item">
              <FiCheck className="feature-check-icon" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="emp-pkg-card-footer">
        <button
          type="button"
          className={`emp-pkg-btn-action emp-pkg-btn-action--${actionVariant}`}
          onClick={() => onSelectPackage?.(pkg)}
          disabled={loading}
          id={`btn-buy-pkg-${pkg.id}`}
        >
          <span>{actionLabel}</span>
          <FiArrowRight />
        </button>
      </div>
    </div>
  );
};
