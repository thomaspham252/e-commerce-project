import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../Icon';
import { HIGHLIGHT_CATEGORIES } from '../../data/homeConstants';
import './HighlightCategoriesHome.css';

const CATEGORY_ICON_MAP = {
  Monitor: 'industry-it',
  Calculator: 'industry-finance',
  Megaphone: 'industry-marketing',
  ShoppingCart: 'industry-sales',
  Building2: 'company-building',
  Compass: 'industry-design',
  Briefcase: 'briefcase',
  Headphones: 'industry-support',
};

export const HighlightCategoriesHome = () => {
  const navigate = useNavigate();

  const handleCategoryClick = (cat) => {
    if (cat.id === 'cat-all') {
      navigate('/viec-lam');
    } else {
      navigate(`/viec-lam?keyword=${encodeURIComponent(cat.name)}`);
    }
  };

  return (
    <section className="highlight-categories-section" id="categories-section">
      <div className="container">
        {/* Section Header */}
        <div className="categories-section-head">
          <div className="categories-eyebrow-pill">
            <Icon name="industry-all" size={14} />
            <span>Thị trường lao động sôi động</span>
          </div>
          <h2 className="categories-section-title">Ngành nghề nổi bật</h2>
          <p className="categories-section-desc">
            Khám phá các lĩnh vực nghề nghiệp có số lượng vị trí tuyển dụng dồi dào và chế độ đãi ngộ hàng đầu hiện nay
          </p>
        </div>

        {/* Lưới 4 cột x 2 hàng (8 ngành nghề) */}
        <div className="highlight-categories-grid">
          {HIGHLIGHT_CATEGORIES.map((cat) => {
            return (
              <div
                key={cat.id}
                className="category-tile-card"
                onClick={() => handleCategoryClick(cat)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCategoryClick(cat);
                  }
                }}
              >
                <div className="category-tile-icon-box">
                  <Icon name={CATEGORY_ICON_MAP[cat.iconName] || 'briefcase'} size={24} />
                </div>
                <div className="category-tile-info">
                  <h3 className="category-tile-title">{cat.name}</h3>
                  <span className="category-tile-jobs">{cat.subtitle}</span>
                </div>
                <div className="category-tile-arrow">
                  <Icon name="arrow-right" size={15} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
