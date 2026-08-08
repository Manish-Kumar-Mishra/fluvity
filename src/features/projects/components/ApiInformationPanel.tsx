import type { ApiProjectDetails } from '@/domain/project/types';

interface ApiInformationPanelProps {
  project: ApiProjectDetails;
}

export function ApiInformationPanel({ project }: ApiInformationPanelProps) {
  const infoItems = [
    { key: 'OpenAPI', value: project.openApiVersion, mono: true },
    { key: 'API Version', value: project.version, mono: true },
    { key: 'Specification', value: project.format, mono: false },
    { key: 'Server', value: project.server, mono: true, truncate: true },
    { key: 'Security', value: project.security, mono: false },
  ];

  return (
    <div className="panelCard">
      <div className="panelHeader">
        <h2 className="panelTitle">API Information</h2>
      </div>
      <div className="infoList">
        {infoItems.map((item) => (
          <div key={item.key} className="infoRow">
            <span className="infoKey">{item.key}</span>
            <span
              className={item.mono ? 'infoValue infoValueMono' : 'infoValue'}
              title={item.truncate ? item.value : undefined}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
