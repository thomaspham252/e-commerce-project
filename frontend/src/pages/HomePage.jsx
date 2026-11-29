import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HeroHomeSection } from '../components/home/HeroHomeSection';
import { FeaturedCompaniesHome } from '../components/home/FeaturedCompaniesHome';
import { FeaturedJobsHome } from '../components/home/FeaturedJobsHome';
import { HighlightCategoriesHome } from '../components/home/HighlightCategoriesHome';
import { CandidateToolsHome } from '../components/home/CandidateToolsHome';
import { CareerBlogHome } from '../components/home/CareerBlogHome';
import { EmployerCtaHome } from '../components/home/EmployerCtaHome';
import './HomePage.css';

/**
 * Trang chủ JobViet (Modern Redesign)
 * Bố cục chuẩn mực theo yêu cầu:
 * 1. Hero Section (Bố cục 2 cột, tương phản cao, tìm kiếm, từ khóa, live stats + Danh mục & Career Boost)
 * 2. Doanh nghiệp tiêu biểu (Top Employers 4 cột, lọc ngành)
 * 3. Việc làm mới đăng / nổi bật (3 cột, chuyển đổi sắp xếp, lưu việc làm)
 * 4. Ngành nghề nổi bật (Lưới 4x2 với hiệu ứng hover nâng nhẹ)
 * 5. Công cụ đắc lực cho ứng viên (4 cột hành trang nghề nghiệp)
 * 6. Cẩm nang nghề nghiệp (3 bài viết cẩm nang 16:9)
 * 7. Banner Dành cho Nhà tuyển dụng (Khối rounded-3xl gradient xanh đậm 2 cột)
 */
export const HomePage = () => {
  const navigate = useNavigate();

  const handleHeroSearch = (keyword, location) => {
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (location) params.set('location', location);
    navigate(`/viec-lam${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="home-candidate-page">
      {/* 1. Hero Section & Danh mục nhanh / Career Boost */}
      <HeroHomeSection onSearch={handleHeroSearch} />

      {/* 2. Doanh nghiệp tiêu biểu (Top Employers) */}
      <FeaturedCompaniesHome />

      {/* 3. Việc làm mới đăng / Việc làm nổi bật */}
      <FeaturedJobsHome />

      {/* 4. Ngành nghề nổi bật */}
      <HighlightCategoriesHome />

      {/* 5. Công cụ đắc lực cho ứng viên */}
      <CandidateToolsHome />

      {/* 6. Cẩm nang nghề nghiệp */}
      <CareerBlogHome />

      {/* 7. Banner Dành cho Nhà tuyển dụng */}
      <EmployerCtaHome />
    </div>
  );
};
