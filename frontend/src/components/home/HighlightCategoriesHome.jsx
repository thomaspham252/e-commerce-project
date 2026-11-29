import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Monitor,
  Calculator,
  Megaphone,
  ShoppingCart,
  Building2,
  Compass,
  Briefcase,
  Headphones,
  LayoutGrid,
  ArrowRight
} from 'lucide-react';
import { HIGHLIGHT_CATEGORIES } from '../../data/homeConstants';
import './HighlightCategoriesHome.css';

const ICON_MAP = {
  Monitor,
  Calculator,
  Megaphone,
  ShoppingCart,
  Building2,
  Compass,
  Briefcase,
  Headphones,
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
            <LayoutGrid size={14} strokeWidth={2} />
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
            const IconComponent = ICON_MAP[cat.iconName] || Briefcase;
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
                  <IconComponent size={24} strokeWidth={2} />
                </div>
                <div className="category-tile-info">
                  <h3 className="category-tile-title">{cat.name}</h3>
                  <span className="category-tile-jobs">{cat.subtitle}</span>
                </div>
                <div className="category-tile-arrow">
                  <ArrowRight size={15} strokeWidth={2} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
