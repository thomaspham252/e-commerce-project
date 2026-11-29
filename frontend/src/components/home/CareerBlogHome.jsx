import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, ArrowRight, Calendar } from 'lucide-react';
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
              <BookOpen size={14} strokeWidth={2} />
              <span>Cẩm nang nghề nghiệp</span>
            </div>
            <h2 className="blog-main-title">Kiến thức & Kinh nghiệm tuyển dụng</h2>
            <p className="blog-subtitle">
              Cập nhật bí quyết ứng tuyển, định hướng lộ trình thăng tiến và kỹ năng phỏng vấn thực tế từ các chuyên gia nhân sự
            </p>
          </div>

          <Link to="/viec-lam" className="blog-view-all-link">
            <span>Khám phá cẩm nang</span>
            <ArrowRight size={15} strokeWidth={2} />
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
                    <Calendar size={13} strokeWidth={1.8} />
                    <span>{article.publishedAt}</span>
                  </div>
                  <span className="meta-dot" />
                  <div className="meta-item">
                    <Clock size={13} strokeWidth={1.8} />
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
                    <ArrowRight size={14} strokeWidth={2} />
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
