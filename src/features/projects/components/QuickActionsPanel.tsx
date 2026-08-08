import { Link } from 'react-router-dom';
import { Braces, Network, Database, GitFork, ArrowRight } from 'lucide-react';

interface QuickActionsPanelProps {
  projectId: string;
}

export function QuickActionsPanel({ projectId }: QuickActionsPanelProps) {
  const actions = [
    {
      label: 'Explore Endpoints',
      to: `/project/${projectId}/endpoints`,
      icon: Braces,
    },
    {
      label: 'Open API Map',
      to: `/project/${projectId}/map`,
      icon: Network,
    },
    {
      label: 'Browse Schemas',
      to: `/project/${projectId}/schemas`,
      icon: Database,
    },
    {
      label: 'Create Flow',
      to: `/project/${projectId}/flows`,
      icon: GitFork,
    },
  ];

  return (
    <div className="panelCard" style={{ marginTop: '16px' }}>
      <div className="panelHeader">
        <h2 className="panelTitle">Quick Actions</h2>
      </div>
      <div className="quickActionsList">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link key={action.label} to={action.to} className="quickActionRow">
              <div className="quickActionLeft">
                <span className="quickActionIcon">
                  <Icon size={16} />
                </span>
                <span>{action.label}</span>
              </div>
              <span className="quickActionArrow">
                <ArrowRight size={14} />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
