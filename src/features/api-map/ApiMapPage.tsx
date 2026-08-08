import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  type NodeMouseHandler,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { Badge, Button } from '@/components/ui';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { buildGraphOptions, type MapViewMode, type MapLayoutDirection } from './utils/buildGraph';
import { getLayoutedElements } from './utils/layoutGraph';
import { DomainNode } from './nodes/DomainNode';
import { EndpointNode } from './nodes/EndpointNode';
import { SchemaNode } from './nodes/SchemaNode';
import { ApiMapToolbar } from './components/ApiMapToolbar';
import { GraphLegend } from './components/GraphLegend';
import { NodeInspector } from './inspectors/NodeInspector';
import './ApiMap.css';

const nodeTypes = {
  domain: DomainNode,
  endpoint: EndpointNode,
  schema: SchemaNode,
};

function ApiMapCanvas() {
  const { projectId } = useParams<{ projectId: string }>();
  const activeProjectId = projectId || 'sample-project';
  const { fitView } = useReactFlow();

  const getProject = useProjectStore((state) => state.getProject);
  const project = getProject(activeProjectId);

  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasWidth, setCanvasWidth] = useState<number>(1200);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setCanvasWidth(entry.contentRect.width);
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const [viewMode, setViewMode] = useState<MapViewMode>('domains');
  const [layoutDirection, setLayoutDirection] = useState<MapLayoutDirection>('horizontal');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedDomainNames, setExpandedDomainNames] = useState<Set<string>>(new Set());
  const [expandedEndpointIds, setExpandedEndpointIds] = useState<Set<string>>(new Set());
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const handleToggleDomainExpand = useCallback((domainName: string) => {
    setExpandedDomainNames((prev) => {
      const next = new Set(prev);
      if (next.has(domainName)) next.delete(domainName);
      else next.add(domainName);
      return next;
    });
  }, []);

  const handleToggleEndpointExpand = useCallback((endpointId: string) => {
    setExpandedEndpointIds((prev) => {
      const next = new Set(prev);
      if (next.has(endpointId)) next.delete(endpointId);
      else next.add(endpointId);
      return next;
    });
  }, []);

  const { rawNodes, rawEdges } = useMemo(() => {
    if (!project) return { rawNodes: [], rawEdges: [] };
    const res = buildGraphOptions({
      project,
      viewMode,
      expandedDomainNames,
      expandedEndpointIds,
      searchQuery,
      onToggleDomainExpand: handleToggleDomainExpand,
      onToggleEndpointExpand: handleToggleEndpointExpand,
    });
    return { rawNodes: res.nodes, rawEdges: res.edges };
  }, [
    project,
    viewMode,
    expandedDomainNames,
    expandedEndpointIds,
    searchQuery,
    handleToggleDomainExpand,
    handleToggleEndpointExpand,
  ]);

  const isDomainOverview = viewMode === 'domains' && expandedDomainNames.size === 0;

  const { layoutedNodes, layoutedEdges } = useMemo(() => {
    const res = getLayoutedElements(rawNodes, rawEdges, layoutDirection, canvasWidth, isDomainOverview);
    return { layoutedNodes: res.nodes, layoutedEdges: res.edges };
  }, [rawNodes, rawEdges, layoutDirection, canvasWidth, isDomainOverview]);

  const [nodes, setNodes, onNodesChange] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutedEdges);

  useEffect(() => {
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
  }, [layoutedNodes, layoutedEdges, setNodes, setEdges]);

  const handleNodeClick: NodeMouseHandler = useCallback((_, node) => {
    setSelectedNodeId(node.id);
  }, []);

  const handleNodeDoubleClick: NodeMouseHandler = useCallback(
    (_, node) => {
      if (node.type === 'domain') {
        const domainName = (node.data as { name: string }).name;
        handleToggleDomainExpand(domainName);
      } else if (node.type === 'endpoint') {
        const epId = (node.data as { id: string }).id;
        handleToggleEndpointExpand(epId);
      }
    },
    [handleToggleDomainExpand, handleToggleEndpointExpand]
  );

  const handleCollapseAll = useCallback(() => {
    setExpandedDomainNames(new Set());
    setExpandedEndpointIds(new Set());
    setTimeout(() => {
      fitView({ padding: 0.15, minZoom: 0.8, maxZoom: 1.0, duration: 300 });
    }, 50);
  }, [fitView]);

  const handleResetView = useCallback(() => {
    setSearchQuery('');
    setViewMode('domains');
    setLayoutDirection('horizontal');
    setSelectedNodeId(null);
    setExpandedDomainNames(new Set());
    setExpandedEndpointIds(new Set());
    setTimeout(() => {
      fitView({ padding: 0.15, minZoom: 0.8, maxZoom: 1.0, duration: 400 });
    }, 50);
  }, [fitView]);

  const handleFitViewAction = useCallback(() => {
    fitView({ padding: 0.15, duration: 400 });
  }, [fitView]);

  if (!project) {
    return (
      <div className="mapPageContainer" style={{ textAlign: 'center', paddingTop: '60px' }}>
        <div
          style={{
            maxWidth: '440px',
            margin: '0 auto',
            padding: '36px 28px',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
          }}
        >
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
            Project not found
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px', lineHeight: 1.5 }}>
            This project is not available in this browser session. You can import an OpenAPI specification or return home.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Button to="/import" variant="primary" size="sm">
              Import OpenAPI
            </Button>
            <Button to="/" variant="secondary" size="sm">
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const hasExpansions = expandedDomainNames.size > 0 || expandedEndpointIds.size > 0;
  const isSearchActive = searchQuery.trim() !== '';
  const searchHasNoMatches = isSearchActive && nodes.length === 0;
  const isGraphEmpty = !isSearchActive && nodes.length === 0;

  return (
    <div className="mapPageContainer">
      <header className="mapHeader">
        <div>
          <div className="mapEyebrow">API Map</div>
          <div className="mapTitleRow">
            <h1 className="mapTitle">API Map</h1>
            <Badge variant="accent" size="sm">
              {project.statistics.domains} domains
            </Badge>
          </div>
          <p className="mapDescription">
            Explore relationships between domains, endpoints, and schemas.
          </p>
        </div>
      </header>

      <ApiMapToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        viewMode={viewMode}
        onViewModeChange={(m) => {
          setViewMode(m);
          setTimeout(() => fitView({ padding: 0.15, minZoom: 0.8, maxZoom: 1.0, duration: 300 }), 50);
        }}
        layoutDirection={layoutDirection}
        onLayoutDirectionChange={setLayoutDirection}
        hasExpansions={hasExpansions}
        onCollapseAll={handleCollapseAll}
        onResetView={handleResetView}
        onFitView={handleFitViewAction}
      />

      <div className="mapCanvasContainer" ref={containerRef}>
        {searchHasNoMatches && (
          <div className="canvasOverlayEmpty">
            <span>No matching API elements found</span>
            <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')}>
              Clear search
            </Button>
          </div>
        )}

        {isGraphEmpty && (
          <div className="canvasOverlayEmpty">
            <span>No graph elements available for this project.</span>
          </div>
        )}

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          onNodeDoubleClick={handleNodeDoubleClick}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.15, minZoom: 0.8, maxZoom: 1.0 }}
          minZoom={0.2}
          maxZoom={1.8}
        >
          <Background color="#CBD5E1" gap={24} size={1} />
          <Controls showInteractive={false} style={{ bottom: 16, right: 16 }} />
          <MiniMap
            zoomable
            pannable
            nodeColor={(n) => {
              if (n.type === 'domain') return '#2563EB';
              if (n.type === 'endpoint') return '#059669';
              return '#D97706';
            }}
            style={{ bottom: 16, right: 100, width: 140, height: 90 }}
          />
        </ReactFlow>

        <GraphLegend />

        <NodeInspector
          selectedNodeId={selectedNodeId}
          projectId={activeProjectId}
          project={project}
          onClose={() => setSelectedNodeId(null)}
        />
      </div>
    </div>
  );
}

export function ApiMapPage() {
  return (
    <ReactFlowProvider>
      <ApiMapCanvas />
    </ReactFlowProvider>
  );
}
