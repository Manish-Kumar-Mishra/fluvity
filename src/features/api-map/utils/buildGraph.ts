import type { Node, Edge } from '@xyflow/react';
import type { FluvityProject } from '@/domain/openapi/types';

export type MapViewMode = 'domains' | 'endpoints' | 'schemas';
export type MapLayoutDirection = 'horizontal' | 'vertical';

export interface BuildGraphOptions {
  project: FluvityProject;
  viewMode: MapViewMode;
  expandedDomainNames: Set<string>;
  expandedEndpointIds: Set<string>;
  searchQuery: string;
  onToggleDomainExpand: (domainName: string) => void;
  onToggleEndpointExpand: (endpointId: string) => void;
}

export function buildGraphOptions({
  project,
  viewMode,
  expandedDomainNames,
  expandedEndpointIds,
  searchQuery,
  onToggleDomainExpand,
  onToggleEndpointExpand,
}: BuildGraphOptions): { nodes: Node[]; edges: Edge[] } {
  const query = searchQuery.trim().toLowerCase();
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const projectEndpoints = project.endpoints || [];
  const projectSchemas = project.schemas || [];
  const projectDomains = project.domains || [];

  const isMatch = (text: string) => query !== '' && text.toLowerCase().includes(query);

  if (viewMode === 'domains') {
    projectDomains.forEach((dom) => {
      const isExpanded = expandedDomainNames.has(dom.name);
      const matchesSearch = query !== '' && isMatch(dom.name);

      nodes.push({
        id: `domain-${dom.name}`,
        type: 'domain',
        position: { x: 0, y: 0 },
        data: {
          id: dom.name,
          name: dom.name,
          endpointCount: dom.endpointCount,
          methodCounts: dom.methodCounts,
          isExpanded,
          isSearchMatch: matchesSearch,
          onToggleExpand: () => onToggleDomainExpand(dom.name),
        },
      });

      if (isExpanded) {
        const domainEndpoints = projectEndpoints.filter((ep) => {
          const tags = ep.tags && ep.tags.length > 0 ? ep.tags : ['Uncategorized'];
          return tags.includes(dom.name);
        });

        domainEndpoints.forEach((ep) => {
          const epExpanded = expandedEndpointIds.has(ep.id);
          const epMatches = query !== '' && (isMatch(ep.path) || isMatch(ep.summary || '') || isMatch(ep.operationId || ''));

          nodes.push({
            id: `endpoint-${ep.id}`,
            type: 'endpoint',
            position: { x: 0, y: 0 },
            data: {
              id: ep.id,
              method: ep.method,
              path: ep.path,
              summary: ep.summary || ep.path,
              domain: dom.name,
              requiresAuth: Boolean(ep.requiresAuth || ep.security?.required),
              deprecated: Boolean(ep.deprecated),
              isExpanded: epExpanded,
              isSearchMatch: epMatches,
              onToggleExpand: () => onToggleEndpointExpand(ep.id),
            },
          });

          edges.push({
            id: `edge-${dom.name}-${ep.id}`,
            source: `domain-${dom.name}`,
            target: `endpoint-${ep.id}`,
            label: 'contains',
            type: 'smoothstep',
            animated: isExpanded,
          });

          if (epExpanded) {
            const schemaNamesToRender = new Set<string>();
            if (ep.requestBody?.schemaName) {
              schemaNamesToRender.add(ep.requestBody.schemaName);
            }
            ep.responses.forEach((res) => {
              if (res.schemaName) schemaNamesToRender.add(res.schemaName);
            });

            schemaNamesToRender.forEach((sName) => {
              const schemaDetail = projectSchemas.find((s) => s.name === sName);
              if (schemaDetail) {
                const schemaNodeId = `schema-${schemaDetail.id}`;

                if (!nodes.some((n) => n.id === schemaNodeId)) {
                  nodes.push({
                    id: schemaNodeId,
                    type: 'schema',
                    position: { x: 0, y: 0 },
                    data: {
                      id: schemaDetail.id,
                      name: schemaDetail.name,
                      type: schemaDetail.type,
                      propertyCount: schemaDetail.properties.length,
                      requiredCount: schemaDetail.requiredCount,
                      usageType: schemaDetail.usageType,
                      isSearchMatch: query !== '' && isMatch(schemaDetail.name),
                    },
                  });
                }

                const isReq = ep.requestBody?.schemaName === sName;
                const edgeLabel = isReq ? 'request' : 'response';

                edges.push({
                  id: `edge-${ep.id}-${schemaDetail.id}`,
                  source: `endpoint-${ep.id}`,
                  target: schemaNodeId,
                  label: edgeLabel,
                  type: 'smoothstep',
                });
              }
            });
          }
        });
      }
    });
  } else if (viewMode === 'endpoints') {
    projectEndpoints.forEach((ep) => {
      const domainName = ep.tags?.[0] || 'Uncategorized';
      const epMatches = query !== '' && (isMatch(ep.path) || isMatch(ep.summary || '') || isMatch(ep.operationId || ''));

      nodes.push({
        id: `endpoint-${ep.id}`,
        type: 'endpoint',
        position: { x: 0, y: 0 },
        data: {
          id: ep.id,
          method: ep.method,
          path: ep.path,
          summary: ep.summary || ep.path,
          domain: domainName,
          requiresAuth: Boolean(ep.requiresAuth || ep.security?.required),
          deprecated: Boolean(ep.deprecated),
          isExpanded: true,
          isSearchMatch: epMatches,
          onToggleExpand: () => {},
        },
      });

      const resSchemaName = ep.responses.find((r) => r.schemaName)?.schemaName;
      if (resSchemaName) {
        const schemaDetail = projectSchemas.find((s) => s.name === resSchemaName);
        if (schemaDetail) {
          const schemaNodeId = `schema-${schemaDetail.id}`;
          if (!nodes.some((n) => n.id === schemaNodeId)) {
            nodes.push({
              id: schemaNodeId,
              type: 'schema',
              position: { x: 0, y: 0 },
              data: {
                id: schemaDetail.id,
                name: schemaDetail.name,
                type: schemaDetail.type,
                propertyCount: schemaDetail.properties.length,
                requiredCount: schemaDetail.requiredCount,
                usageType: schemaDetail.usageType,
                isSearchMatch: query !== '' && isMatch(schemaDetail.name),
              },
            });
          }

          edges.push({
            id: `edge-${ep.id}-${schemaDetail.id}`,
            source: `endpoint-${ep.id}`,
            target: schemaNodeId,
            label: 'response',
            type: 'smoothstep',
          });
        }
      }
    });
  } else if (viewMode === 'schemas') {
    projectSchemas.forEach((schema) => {
      const matchesSearch = query !== '' && isMatch(schema.name);

      nodes.push({
        id: `schema-${schema.id}`,
        type: 'schema',
        position: { x: 0, y: 0 },
        data: {
          id: schema.id,
          name: schema.name,
          type: schema.type,
          propertyCount: schema.properties.length,
          requiredCount: schema.requiredCount,
          usageType: schema.usageType,
          isSearchMatch: matchesSearch,
        },
      });

      schema.references.forEach((ref) => {
        const targetSchema = projectSchemas.find((s) => s.name === ref.schemaName);
        if (targetSchema) {
          edges.push({
            id: `edge-${schema.id}-${targetSchema.id}`,
            source: `schema-${schema.id}`,
            target: `schema-${targetSchema.id}`,
            label: 'references',
            type: 'smoothstep',
          });
        }
      });
    });
  }

  return { nodes, edges };
}
