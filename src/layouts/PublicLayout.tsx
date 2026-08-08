import { Link, Outlet } from 'react-router-dom';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import logoImg from '@/assets/logo.png';
import './PublicLayout.css';

export function PublicLayout() {
  return (
    <div className="publicLayout">
      <header className="publicHeader">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <Link to="/" className="publicBrand">
            <div className="brandLogo">
              <img src={logoImg} alt="Fluvity Logo" className="brandLogoImg" />
            </div>
            <span className="brandTitle">Fluvity</span>
          </Link>
          <Link to="/projects" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textDecoration: 'none' }}>
            Projects
          </Link>
        </div>
        <ThemeToggle />
      </header>
      <main className="publicContent">
        <Outlet />
      </main>
      <footer className="publicFooter">
        Fluvity — Your API specifications stay in your browser.
      </footer>
    </div>
  );
}
