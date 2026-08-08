import { useState } from 'react';
import { Link, NavLink, Outlet, useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  Layers,
  LayoutDashboard,
  ListFilter,
  Database,
  Network,
  GitFork,
  Upload,
  Settings,
  Search,
  ChevronDown,
  Globe,
} from 'lucide-react';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { cn } from '@/utils/cn';
// import logoImg from '@/images/logo.png';
import logoImg from '@/assets/logo.png';
import './WorkspaceLayout.css';

import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { ProjectSwitcherPopover } from '@/features/projects/components/ProjectSwitcherPopover';

const navItems = [
  { label: 'Overview', path: '', end: true, icon: LayoutDashboard },
  { label: 'Endpoints', path: '/endpoints', icon: ListFilter },
  { label: 'Schemas', path: '/schemas', icon: Database },
  { label: 'API Map', path: '/map', icon: Network },
  { label: 'Flows', path: '/flows', icon: GitFork },
];

function getCurrentPageTitle(pathname: string, projectId: string): string {
  const base = `/project/${projectId}`;
  if (pathname === base || pathname === `${base}/`) return 'Overview';
  if (pathname.includes('/endpoints')) return 'Endpoints';
  if (pathname.includes('/schemas')) return 'Schemas';
  if (pathname.includes('/map')) return 'API Map';
  if (pathname.includes('/flows')) return 'Flows';
  if (pathname.includes('/settings')) return 'Settings';
  return 'Overview';
}

export function WorkspaceLayout() {
  const { projectId } = useParams<{ projectId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const currentProjectId = projectId || 'sample-project';
  const basePath = `/project/${currentProjectId}`;
  const currentPage = getCurrentPageTitle(location.pathname, currentProjectId);

  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);

  const getProject = useProjectStore((state) => state.getProject);
  const project = getProject(currentProjectId);

  const projectName = project?.name || currentProjectId;
  const projectVersion = project ? `v${project.apiVersion}` : 'v1.0.0';

  return (
    <div className="workspaceLayout">
      {/* Sidebar */}
      <aside className="wsSidebar">
        <Link to="/" className="wsSidebarBrand">
          <div className="wsBrandLogo">
            <img src={logoImg} alt="Fluvity Logo" className="wsBrandLogoImg" />
          </div>
          <span className="wsBrandName">Fluvity</span>
        </Link>

        {/* Project Switcher */}
        <div style={{ position: 'relative' }}>
          <div
            className="wsProjectSwitcher"
            onClick={() => setIsSwitcherOpen((prev) => !prev)}
            style={{ cursor: 'pointer', userSelect: 'none' }}
            role="button"
            tabIndex={0}
          >
            <div className="wsProjectInfo">
              <span className="wsProjectName" title={projectName}>{projectName}</span>
              <span className="wsProjectVersion">{projectVersion}</span>
            </div>
            <span className="wsProjectChevron">
              <ChevronDown size={14} />
            </span>
          </div>

          <ProjectSwitcherPopover
            currentProjectId={currentProjectId}
            isOpen={isSwitcherOpen}
            onClose={() => setIsSwitcherOpen(false)}
          />
        </div>

        {/* Navigation */}
        <nav className="wsNav" role="navigation" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const to = `${basePath}${item.path}`;
            return (
              <NavLink
                key={to}
                to={to}
                end={item.end}
                className={({ isActive }) => cn('wsNavLink', isActive && 'wsNavLinkActive')}
              >
                <span className="wsNavIcon"><Icon size={18} /></span>
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="wsSidebarFooter">
          <Link to="/import" className="wsSidebarFooterLink">
            <Upload size={16} />
            <span>Import API</span>
          </Link>
          <button
            type="button"
            className="wsSidebarFooterLink"
            aria-label="Settings"
            onClick={() => navigate(`${basePath}/settings`)}
          >
            <Settings size={16} />
            <span>Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="wsMain">
        <header className="wsTopbar">
          <div className="wsTopbarLeft">
            <span className="wsBreadcrumbProject">{projectName}</span>
            <span className="wsBreadcrumbSeparator">/</span>
            <span className="wsBreadcrumbCurrent">{currentPage}</span>
          </div>

          <div className="wsTopbarCenter">
            <button type="button" className="wsSearchTrigger" aria-label="Search endpoints, schemas...">
              <Search size={15} />
              <span className="wsSearchText">Search endpoints, schemas...</span>
              <kbd className="wsSearchShortcut">⌘K</kbd>
            </button>
          </div>

          <div className="wsTopbarRight">
            <ThemeToggle />
            <button type="button" className="themeToggleButton" aria-label="Repository" title="Repository">
              <Globe size={16} />
            </button>
            <div className="wsAvatar" aria-label="User avatar">MM</div>
          </div>
        </header>

        <div className="wsContent">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
