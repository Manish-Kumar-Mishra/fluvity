import type { Node, Edge } from '@xyflow/react';

export type FlowOrientation = 'horizontal' | 'vertical';

const NODE_WIDTH = 280;
const NODE_HEIGHT = 120;
const HORIZONTAL_GAP = 60;
const VERTICAL_GAP = 60;

export function getLayoutedFlowElements(
  nodes: Node[],
  edges: Edge[],
  orientation: FlowOrientation = 'horizontal',
  forceLayout = false
): { nodes: Node[]; edges: Edge[] } {
  const isHoriz = orientation === 'horizontal';
  const n = nodes.length;

  const totalWidth = isHoriz
    ? n * NODE_WIDTH + (n - 1) * HORIZONTAL_GAP
    : NODE_WIDTH;
  const totalHeight = !isHoriz
    ? n * NODE_HEIGHT + (n - 1) * VERTICAL_GAP
    : NODE_HEIGHT;

  const startX = isHoriz ? -totalWidth / 2 + NODE_WIDTH / 2 : 0;
  const startY = !isHoriz ? -totalHeight / 2 + NODE_HEIGHT / 2 : 0;

  const layoutedNodes = nodes.map((node, index) => {
    if (!forceLayout && node.position && (node.position.x !== 0 || node.position.y !== 0)) {
      return node;
    }

    let x = 0;
    let y = 0;

    if (isHoriz) {
      x = startX + index * (NODE_WIDTH + HORIZONTAL_GAP);
      y = 0;
    } else {
      x = 0;
      y = startY + index * (NODE_HEIGHT + VERTICAL_GAP);
    }

    return {
      ...node,
      position: { x, y },
    };
  });

  const layoutedEdges = edges.map((edge) => ({
    ...edge,
    sourceHandle: edge.sourceHandle || (isHoriz ? 'right' : 'bottom'),
    targetHandle: edge.targetHandle || (isHoriz ? 'left' : 'top'),
  }));

  return { nodes: layoutedNodes, edges: layoutedEdges };
}


