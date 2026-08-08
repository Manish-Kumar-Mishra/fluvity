import { Tag, Code2, Database } from 'lucide-react';
import './Legend.css';

export function GraphLegend() {
  return (
    <div className="graphLegend">
      <div className="legendGroup">
        <span className="legendItem">
          <Tag size={12} style={{ color: 'var(--accent)' }} />
          <span>Domain</span>
        </span>
        <span className="legendItem">
          <Code2 size={12} style={{ color: 'var(--text-primary)' }} />
          <span>Endpoint</span>
        </span>
        <span className="legendItem">
          <Database size={12} style={{ color: 'var(--success)' }} />
          <span>Schema</span>
        </span>
      </div>

      <div className="legendDivider" />

      <div className="legendGroup">
        <span className="legendEdge">contains</span>
        <span className="legendEdge">request</span>
        <span className="legendEdge">response</span>
        <span className="legendEdge">references</span>
      </div>
    </div>
  );
}
