import { Link } from 'react-router-dom';
import { Upload, Play, CheckCircle2, Sparkles } from 'lucide-react';
import heroIllustration from '@/assets/hero-illustration.png';
import './HomePage.css';

export function HomePage() {
  return (
    <section className="hero-section">
      {/* Background Decorative Layer */}
      <div className="hero-bg-decor" aria-hidden="true">
        <div className="hero-blur-circle blur-1" />
        <div className="hero-blur-circle blur-2" />
        <div className="hero-blur-circle blur-3" />
        <div className="hero-grid-pattern" />
        <div className="hero-wave-pattern" />
      </div>

      {/* Hero Container */}
      <div className="hero-container">
        {/* Left Column (45%) */}
        <div className="hero-left">
          {/* Badge */}
          <div className="hero-badge">
            <Sparkles className="hero-badge-icon" size={14} />
            <span>VISUAL API EXPLORATION</span>
          </div>

          {/* Heading */}
          <h1 className="hero-title">
            Understand your APIs <span className="hero-title-gradient">visually.</span>
          </h1>

          {/* Description */}
          <p className="hero-description">
            Import an OpenAPI specification to explore endpoints, inspect contracts, understand schemas, visualize API structure, and build developer-defined API flows.
          </p>

          {/* Action Buttons */}
          <div className="hero-actions">
            <Link to="/import" className="hero-btn hero-btn-primary">
              <Upload size={18} />
              <span>Import OpenAPI</span>
            </Link>
            <Link to="/project/sample-project" className="hero-btn hero-btn-secondary">
              <Play size={18} />
              <span>Try Sample Project</span>
            </Link>
          </div>

          {/* Feature List */}
          <div className="hero-features">
            <div className="hero-feature-item">
              <CheckCircle2 className="hero-check-icon" size={16} />
              <span>Local-first</span>
            </div>
            <div className="hero-feature-item">
              <CheckCircle2 className="hero-check-icon" size={16} />
              <span>Nothing uploaded</span>
            </div>
            <div className="hero-feature-item">
              <CheckCircle2 className="hero-check-icon" size={16} />
              <span>Works entirely in browser</span>
            </div>
          </div>
        </div>

        {/* Right Column (55%) */}
        <div className="hero-right">
          <img
            src={heroIllustration}
            alt="Fluvity dashboard illustration"
          />
        </div>
      </div>
    </section>
  );
}
