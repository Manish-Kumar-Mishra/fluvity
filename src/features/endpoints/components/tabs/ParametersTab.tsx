import { Badge } from '@/components/ui';
import type { EndpointDetail } from '@/domain/api/types';

interface ParametersTabProps {
  endpoint: EndpointDetail;
}

export function ParametersTab({ endpoint }: ParametersTabProps) {
  if (!endpoint.parameters || endpoint.parameters.length === 0) {
    return (
      <div className="emptyState">
        <div className="emptyTitle">No parameters</div>
        <div className="emptyText">This operation does not take path or query parameters.</div>
      </div>
    );
  }

  const pathParams = endpoint.parameters.filter((p) => p.in === 'path');
  const queryParams = endpoint.parameters.filter((p) => p.in === 'query');
  const otherParams = endpoint.parameters.filter((p) => p.in !== 'path' && p.in !== 'query');

  const renderParamTable = (params: typeof endpoint.parameters, title: string) => (
    <div className="tabSection">
      <div className="tabSectionTitle">{title} ({params.length})</div>
      <table className="paramTable">
        <thead>
          <tr>
            <th style={{ width: '25%' }}>Name</th>
            <th style={{ width: '15%' }}>In</th>
            <th style={{ width: '15%' }}>Type</th>
            <th style={{ width: '15%' }}>Required</th>
            <th style={{ width: '30%' }}>Description</th>
          </tr>
        </thead>
        <tbody>
          {params.map((param) => (
            <tr key={param.name}>
              <td className="paramName">{param.name}</td>
              <td className="paramIn">{param.in}</td>
              <td className="paramType">{param.type}</td>
              <td className="paramReq">
                {param.required ? (
                  <Badge variant="accent" size="sm">Yes</Badge>
                ) : (
                  <span style={{ color: 'var(--text-muted)' }}>No</span>
                )}
              </td>
              <td style={{ color: 'var(--text-secondary)' }}>{param.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div>
      {pathParams.length > 0 && renderParamTable(pathParams, 'Path Parameters')}
      {queryParams.length > 0 && renderParamTable(queryParams, 'Query Parameters')}
      {otherParams.length > 0 && renderParamTable(otherParams, 'Header & Cookie Parameters')}
    </div>
  );
}
