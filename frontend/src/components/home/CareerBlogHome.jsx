import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../Icon';
import { CAREER_ARTICLES } from '../../data/homeConstants';
import './CareerBlogHome.css';

export const CareerBlogHome = () => {
  return (
    <section className="career-blog-section" id="career-blog-section">
      <div className="container">
        {/* Section Header */}
        <div className="blog-section-header">
          <div className="header-left-col">
            <div className="blog-eyebrow-pill">
              <Icon name="handbook-book" size={14} />
              <span>Cẩm nang nghề nghiệp</span>
            </div>
            <h2 className="blog-main-title">Kiến thức & Kinh nghiệm tuyển dụng</h2>
            <p className="blog-subtitle">
              Cập nhật bí quyết ứng tuyển, định hướng lộ trình thăng tiến và kỹ năng phỏng vấn thực tế từ các chuyên gia nhân sự
            </p>
          </div>

          <Link to="/viec-lam" className="blog-view-all-link">
            <span>Khám phá cẩm nang</span>
            <Icon name="arrow-right" size={15} />
          </Link>
        </div>

        {/* Lưới 3 bài viết nổi bật */}
        <div className="career-blog-grid">
          {CAREER_ARTICLES.map((article) => (
            <article key={article.id} className="blog-post-card">
              <div className="blog-card-media">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="blog-card-thumbnail"
                  loading="lazy"
                />
                <span className="blog-category-tag">{article.category}</span>
              </div>

              <div className="blog-card-body">
                <div className="blog-card-meta">
                  <div className="meta-item">
                    <Icon name="interview-schedule" size={13} />
                    <span>{article.publishedAt}</span>
                  </div>
                  <span className="meta-dot" />
                  <div className="meta-item">
                    <Icon name="work-hours" size={13} />
                    <span>{article.readTime}</span>
                  </div>
                </div>

                <h3 className="blog-card-title" title={article.title}>
                  {article.title}
                </h3>

                <p className="blog-card-excerpt">
                  {article.excerpt}
                </p>

                <div className="blog-card-foot">
                  <Link to={article.link} className="blog-read-more-link">
                    <span>Đọc bài viết</span>
                    <Icon name="arrow-right" size={14} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
