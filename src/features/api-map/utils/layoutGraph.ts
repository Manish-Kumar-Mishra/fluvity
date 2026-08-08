import type { Node, Edge } from '@xyflow/react';
import type { MapLayoutDirection } from './buildGraph';

const NODE_DIMENSIONS: Record<string, { width: number; height: number }> = {
  domain: { width: 240, height: 125 },
  endpoint: { width: 280, height: 96 },
  schema: { width: 240, height: 96 },
};

/**
 * 1. Dedicated Domain Overview Grid Layout
 * Arranges peer domain nodes into a clean 3x3 (or 2-col / 1-col) grid.
 */

export function layoutDomainOverview(nodes: Node[], canvasWidth = 1200): Node[] {
  const nodeWidth = NODE_DIMENSIONS.domain.width;
  const nodeHeight = NODE_DIMENSIONS.domain.height;

  let columnCount = 3;
  if (canvasWidth < 700) {
    columnCount = 1;
  } else if (canvasWidth < 1100) {
    columnCount = 2;
  }

  const horizontalGap = 80;
  const verticalGap = 50;

  const totalGridWidth = columnCount * nodeWidth + (columnCount - 1) * horizontalGap;
  const totalRows = Math.ceil(nodes.length / columnCount);
  const totalGridHeight = totalRows * nodeHeight + (totalRows - 1) * verticalGap;
  const startX = -totalGridWidth / 2;
  const startY = -totalGridHeight / 2;

  return nodes.map((node, index) => {
    const col = index % columnCount;
    const row = Math.floor(index / columnCount);

    const x = startX + col * (nodeWidth + horizontalGap);
    const y = startY + row * (nodeHeight + verticalGap);

    return {
      ...node,
      position: { x, y },
    };
  });
}

export function layoutExpandedHorizontal(nodes: Node[], edges: Edge[]): Node[] {
  const domains = nodes.filter((n) => n.type === 'domain');
  const endpoints = nodes.filter((n) => n.type === 'endpoint');
  const schemas = nodes.filter((n) => n.type === 'schema');

  const xDomain = 0;
  const xEndpoint = 360;
  const xSchema = 760;

  const ySpacing = 30;

  let currentY = 0;
  const nodePositionMap = new Map<string, { x: number; y: number }>();

  domains.forEach((domNode) => {
    const domName = domNode.data.name as string;
    const childEndpoints = endpoints.filter((ep) => ep.data.domain === domName);

    if (childEndpoints.length === 0) {
      nodePositionMap.set(domNode.id, { x: xDomain, y: currentY });
      currentY += NODE_DIMENSIONS.domain.height + ySpacing;
    } else {
      let epY = currentY;
      let domainChildrenHeight = 0;

      childEndpoints.forEach((epNode) => {
        const epId = epNode.data.id as string;
        const connectedEdgeTargets = edges
          .filter((e) => e.source === `endpoint-${epId}`)
          .map((e) => e.target);

        const childSchemas = schemas.filter((s) => connectedEdgeTargets.includes(s.id));

        if (childSchemas.length === 0) {
          nodePositionMap.set(epNode.id, { x: xEndpoint, y: epY });
          epY += NODE_DIMENSIONS.endpoint.height + ySpacing;
          domainChildrenHeight += NODE_DIMENSIONS.endpoint.height + ySpacing;
        } else {
          let schY = epY;
          childSchemas.forEach((schNode) => {
            if (!nodePositionMap.has(schNode.id)) {
              nodePositionMap.set(schNode.id, { x: xSchema, y: schY });
              schY += NODE_DIMENSIONS.schema.height + ySpacing;
            }
          });

          const totalSchHeight = schY - epY;
          const epMidY = epY + (totalSchHeight - NODE_DIMENSIONS.endpoint.height) / 2;
          nodePositionMap.set(epNode.id, { x: xEndpoint, y: Math.max(epY, epMidY) });

          const nodeBlockHeight = Math.max(totalSchHeight, NODE_DIMENSIONS.endpoint.height + ySpacing);
          epY += nodeBlockHeight;
          domainChildrenHeight += nodeBlockHeight;
        }
      });

      const domainMidY = currentY + (domainChildrenHeight - NODE_DIMENSIONS.domain.height) / 2;
      nodePositionMap.set(domNode.id, { x: xDomain, y: Math.max(currentY, domainMidY) });
      currentY += Math.max(domainChildrenHeight, NODE_DIMENSIONS.domain.height + ySpacing);
    }
  });

  schemas.forEach((schNode) => {
    if (!nodePositionMap.has(schNode.id)) {
      nodePositionMap.set(schNode.id, { x: xSchema, y: currentY });
      currentY += NODE_DIMENSIONS.schema.height + ySpacing;
    }
  });

  return nodes.map((node) => {
    const pos = nodePositionMap.get(node.id) || { x: 0, y: 0 };
    return {
      ...node,
      position: pos,
    };
  });
}


export function layoutExpandedVertical(nodes: Node[], edges: Edge[]): Node[] {
  const domains = nodes.filter((n) => n.type === 'domain');
  const endpoints = nodes.filter((n) => n.type === 'endpoint');
  const schemas = nodes.filter((n) => n.type === 'schema');

  const yDomain = 0;
  const yEndpoint = 240;
  const ySchema = 480;

  const xSpacing = 40;
  const nodePositionMap = new Map<string, { x: number; y: number }>();

  let currentX = 0;

  domains.forEach((domNode) => {
    const domName = domNode.data.name as string;
    const childEndpoints = endpoints.filter((ep) => ep.data.domain === domName);

    if (childEndpoints.length === 0) {
      nodePositionMap.set(domNode.id, { x: currentX, y: yDomain });
      currentX += NODE_DIMENSIONS.domain.width + xSpacing;
    } else {
      let epX = currentX;

      childEndpoints.forEach((epNode) => {
        const epId = epNode.data.id as string;
        const connectedEdgeTargets = edges
          .filter((e) => e.source === `endpoint-${epId}`)
          .map((e) => e.target);

        const childSchemas = schemas.filter((s) => connectedEdgeTargets.includes(s.id));

        if (childSchemas.length === 0) {
          nodePositionMap.set(epNode.id, { x: epX, y: yEndpoint });
          epX += NODE_DIMENSIONS.endpoint.width + xSpacing;
        } else {
          let schX = epX;
          childSchemas.forEach((schNode) => {
            if (!nodePositionMap.has(schNode.id)) {
              nodePositionMap.set(schNode.id, { x: schX, y: ySchema });
              schX += NODE_DIMENSIONS.schema.width + xSpacing;
            }
          });

          const totalSchWidth = schX - epX;
          const epMidX = epX + (totalSchWidth - NODE_DIMENSIONS.endpoint.width) / 2;
          nodePositionMap.set(epNode.id, { x: Math.max(epX, epMidX), y: yEndpoint });

          epX += Math.max(totalSchWidth, NODE_DIMENSIONS.endpoint.width + xSpacing);
        }
      });

      const totalDomWidth = epX - currentX;
      const domMidX = currentX + (totalDomWidth - NODE_DIMENSIONS.domain.width) / 2;
      nodePositionMap.set(domNode.id, { x: Math.max(currentX, domMidX), y: yDomain });
      currentX += Math.max(totalDomWidth, NODE_DIMENSIONS.domain.width + xSpacing);
    }
  });

  schemas.forEach((schNode) => {
    if (!nodePositionMap.has(schNode.id)) {
      nodePositionMap.set(schNode.id, { x: currentX, y: ySchema });
      currentX += NODE_DIMENSIONS.schema.width + xSpacing;
    }
  });

  return nodes.map((node) => {
    const pos = nodePositionMap.get(node.id) || { x: 0, y: 0 };
    return {
      ...node,
      position: pos,
    };
  });
}


export function getLayoutedElements(
  nodes: Node[],
  edges: Edge[],
  direction: MapLayoutDirection = 'horizontal',
  canvasWidth = 1200,
  isDomainOverview = false
): { nodes: Node[]; edges: Edge[] } {
  if (isDomainOverview || (nodes.length > 0 && nodes.every((n) => n.type === 'domain'))) {
    const positionedNodes = layoutDomainOverview(nodes, canvasWidth);
    return { nodes: positionedNodes, edges };
  }

  if (direction === 'horizontal') {
    const positionedNodes = layoutExpandedHorizontal(nodes, edges);
    return { nodes: positionedNodes, edges };
  }

  const positionedNodes = layoutExpandedVertical(nodes, edges);
  return { nodes: positionedNodes, edges };
}
