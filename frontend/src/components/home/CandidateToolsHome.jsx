import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../Icon';
import { CANDIDATE_TOOLS } from '../../data/homeConstants';
import './CandidateToolsHome.css';

const TOOL_ICON_MAP = {
  FileText: 'resume-cv',
  Sparkles: 'ai-sparkle',
  Building2: 'company-building',
  Calculator: 'tool-salary-calc',
};

export const CandidateToolsHome = () => {
  return (
    <section className="candidate-tools-section" id="candidate-tools-section">
      <div className="container">
        {/* Section Header */}
        <div className="tools-section-head">
          <div className="tools-eyebrow-pill">
            <Icon name="wrench" size={14} />
            <span>Hành trang nghề nghiệp</span>
          </div>
          <h2 className="tools-section-title">Công cụ đắc lực cho ứng viên</h2>
          <p className="tools-section-desc">
            Trang bị giải pháp hỗ trợ toàn diện giúp bạn nâng tầm hồ sơ, tiếp cận việc làm phù hợp và phát triển sự nghiệp vững chắc
          </p>
        </div>

        {/* Lưới 4 cột công cụ */}
        <div className="candidate-tools-grid">
          {CANDIDATE_TOOLS.map((tool) => {
            const iconName = TOOL_ICON_MAP[tool.iconName] || 'resume-cv';
            return (
              <div key={tool.id} className="candidate-tool-card">
                <div className="tool-card-icon-box">
                  <Icon name={iconName} size={24} />
                </div>

                <div className="tool-card-body">
                  <h3 className="tool-card-title">{tool.title}</h3>
                  <p className="tool-card-desc">{tool.description}</p>
                </div>

                <div className="tool-card-footer">
                  <Link to={tool.link} className="tool-action-link">
                    <span>{tool.actionText}</span>
                    <Icon name="arrow-right" size={15} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
