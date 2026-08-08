import { Link } from 'react-router-dom';
import { ArrowRight, Tag } from 'lucide-react';
import { MethodBadge } from '@/components/ui';
import type { DomainSummary } from '@/domain/project/types';
import type { HttpMethod } from '@/domain/api/types';

interface ApiStructurePanelProps {
  projectId: string;
  domains: DomainSummary[];
}

const METHOD_ORDER: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

export function ApiStructurePanel({ projectId, domains }: ApiStructurePanelProps) {
  return (
    <div className="panelCard">
      <div className="panelHeader">
        <div className="panelTitleGroup">
          <h2 className="panelTitle">API Structure</h2>
          <span className="panelSubtitle">Endpoints grouped by OpenAPI tags.</span>
        </div>
        <Link to={`/project/${projectId}/map`} className="panelLinkAction">
          <span>View API Map</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      <table className="structureTable">
        <thead>
          <tr>
            <th style={{ width: '35%' }}>Domain</th>
            <th style={{ width: '20%' }}>Endpoints</th>
            <th style={{ width: '45%' }}>Methods</th>
          </tr>
        </thead>
        <tbody>
          {domains.map((domain) => (
            <tr key={domain.name} className="structureRow">
              <td>
                <div className="domainCell">
                  <span className="domainIcon">
                    <Tag size={15} />
                  </span>
                  <span>{domain.name}</span>
                </div>
              </td>
              <td className="countCell">{domain.endpointCount}</td>
              <td>
                <div className="methodsCell">
                  {METHOD_ORDER.map((method) => {
                    const count = domain.methodCounts[method];
                    if (!count || count <= 0) return null;
                    return (
                      <MethodBadge
                        key={method}
                        method={method}
                        count={count}
                        size="sm"
                      />
                    );
                  })}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
