import { X } from 'lucide-react';
import { DomainInspector } from './DomainInspector';
import { EndpointInspector } from './EndpointInspector';
import { SchemaInspector } from './SchemaInspector';
import type { FluvityProject } from '@/domain/openapi/types';
import './Inspectors.css';

interface NodeInspectorProps {
  selectedNodeId: string | null;
  projectId: string;
  project: FluvityProject;
  onClose: () => void;
}

export function NodeInspector({ selectedNodeId, projectId, project, onClose }: NodeInspectorProps) {
  if (!selectedNodeId) return null;

  let nodeType: 'domain' | 'endpoint' | 'schema' | null = null;
  let rawId = selectedNodeId;

  if (selectedNodeId.startsWith('domain-')) {
    nodeType = 'domain';
    rawId = selectedNodeId.replace('domain-', '');
  } else if (selectedNodeId.startsWith('endpoint-')) {
    nodeType = 'endpoint';
    rawId = selectedNodeId.replace('endpoint-', '');
  } else if (selectedNodeId.startsWith('schema-')) {
    nodeType = 'schema';
    rawId = selectedNodeId.replace('schema-', '');
  }

  if (!nodeType) return null;

  return (
    <div className="inspectorCard">
      <div className="inspectorCardHeader">
        <span className="inspectorCardLabel">{nodeType.toUpperCase()} DETAILS</span>
        <button
          type="button"
          className="inspectorCloseBtn"
          onClick={onClose}
          aria-label="Close inspector"
        >
          <X size={15} />
        </button>
      </div>

      <div className="inspectorCardBody">
        {nodeType === 'domain' && (
          <DomainInspector domainName={rawId} projectId={projectId} project={project} />
        )}
        {nodeType === 'endpoint' && (
          <EndpointInspector endpointId={rawId} projectId={projectId} project={project} />
        )}
        {nodeType === 'schema' && (
          <SchemaInspector schemaId={rawId} projectId={projectId} project={project} />
        )}
      </div>
    </div>
  );
}
