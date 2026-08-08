import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  useReactFlow,
  SelectionMode,
  type Node,
  type Edge,
  type Connection,
  type NodeMouseHandler,
  type OnSelectionChangeParams,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { FlowStepNode } from './FlowStepNode';
import { EmptyFlowState } from './EmptyFlowState';
import { CanvasContextMenu, type ContextMenuPosition, type ContextMenuTarget } from './CanvasContextMenu';
import { Plus } from 'lucide-react';

const nodeTypes = {
  flowStep: FlowStepNode,
};

interface FlowCanvasProps {
  nodes: Node[];
  edges: Edge[];
  orientation?: string;
  onNodeClick: (stepId: string) => void;
  onSelectionChange?: (selectedIds: string[]) => void;
  onDropEndpoint: (endpointId: string, position: { x: number; y: number }) => void;
  onNodeDragStop?: (nodeId: string, position: { x: number; y: number }) => void;
  onConnectEdges?: (connection: Connection) => void;
  onOpenAddStepModal?: () => void;
  onRenameNode?: (stepId: string) => void;
  onDuplicateNode?: (stepId: string) => void;
  onDeleteNode?: (stepId: string) => void;
  onMoveUp?: (stepId: string) => void;
  onMoveDown?: (stepId: string) => void;
  onAutoLayout?: () => void;
}

export function FlowCanvas({
  nodes: inputNodes,
  edges: inputEdges,
  orientation,
  onNodeClick,
  onSelectionChange,
  onDropEndpoint,
  onNodeDragStop,
  onConnectEdges,
  onOpenAddStepModal,
  onRenameNode,
  onDuplicateNode,
  onDeleteNode,
  onMoveUp,
  onMoveDown,
  onAutoLayout,
}: FlowCanvasProps) {
  const { screenToFlowPosition, fitView } = useReactFlow();

  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const [contextMenuPos, setContextMenuPos] = useState<ContextMenuPosition | null>(null);
  const [contextMenuTarget, setContextMenuTarget] = useState<ContextMenuTarget | null>(null);

  const prevSelectedRef = useRef<string>('');

  const hasInitialFit = useRef(false);
  useEffect(() => {
    if (inputNodes.length > 0 && !hasInitialFit.current) {
      hasInitialFit.current = true;
      const timer = setTimeout(() => {
        fitView({ padding: 0.08, minZoom: 0.4, maxZoom: 1.0, duration: 300 });
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [inputNodes.length, orientation, fitView]);

  const handleNodeClick: NodeMouseHandler = useCallback(
    (_, node) => {
      const stepId = (node.data as { stepId: string }).stepId;
      onNodeClick(stepId);
    },
    [onNodeClick]
  );

  const handleSelectionChange = useCallback(
    (params: OnSelectionChangeParams) => {
      const selectedIds = params.nodes.map((n) => n.id).sort();
      const key = selectedIds.join(',');
      if (prevSelectedRef.current !== key) {
        prevSelectedRef.current = key;
        onSelectionChange?.(selectedIds);
      }
    },
    [onSelectionChange]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDraggingOver) setIsDraggingOver(true);
  }, [isDraggingOver]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget as Element)) return;
    setIsDraggingOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDraggingOver(false);

      try {
        const dataStr = e.dataTransfer.getData('application/json');
        if (!dataStr) return;
        const data = JSON.parse(dataStr);
        if (!data.endpointId) return;

        const position = screenToFlowPosition({
          x: e.clientX,
          y: e.clientY,
        });

        onDropEndpoint(data.endpointId, position);
      } catch (err) {
        console.error('Failed to parse dropped endpoint data', err);
      }
    },
    [screenToFlowPosition, onDropEndpoint]
  );

  const handleNodeDragStop = useCallback(
    (_: unknown, node: Node) => {
      onNodeDragStop?.(node.id, node.position);
    },
    [onNodeDragStop]
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      onConnectEdges?.(connection);
    },
    [onConnectEdges]
  );

  const handleNodeContextMenu: NodeMouseHandler = useCallback((e, node) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenuPos({ x: e.clientX, y: e.clientY });
    setContextMenuTarget({ type: 'node', stepId: node.id });
  }, []);

  const handlePaneContextMenu = useCallback((e: any) => {
    e.preventDefault();
    setContextMenuPos({ x: e.clientX, y: e.clientY });
    setContextMenuTarget({ type: 'canvas' });
  }, []);

  const targetNodeData = contextMenuTarget?.stepId
    ? inputNodes.find((n) => n.id === contextMenuTarget.stepId)?.data as { isFirst?: boolean; isLast?: boolean } | undefined
    : undefined;

  return (
    <div
      className={`flowCanvasContainer ${isDraggingOver ? 'flowCanvasDraggingOver' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDraggingOver && (
        <div className="canvasDropIndicator">
          <Plus size={18} style={{ marginRight: '6px' }} /> Drop Endpoint to Add Step
        </div>
      )}

      {inputNodes.length === 0 && <EmptyFlowState onAddStep={onOpenAddStepModal} />}

      <ReactFlow
        nodes={inputNodes}
        edges={inputEdges}
        onNodeClick={handleNodeClick}
        onSelectionChange={handleSelectionChange}
        onNodeDragStop={handleNodeDragStop}
        onConnect={handleConnect}
        onNodeContextMenu={handleNodeContextMenu}
        onPaneContextMenu={handlePaneContextMenu}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.08, minZoom: 0.4, maxZoom: 1.0 }}
        minZoom={0.2}
        maxZoom={1.5}
        selectionMode={SelectionMode.Partial}
        panOnScroll
        selectionOnDrag
      >
        <Background color="#CBD5E1" gap={24} size={1} />
        <Controls showInteractive={false} style={{ bottom: 16, right: 16 }} />
      </ReactFlow>

      <CanvasContextMenu
        position={contextMenuPos}
        target={contextMenuTarget}
        isFirstStep={targetNodeData?.isFirst}
        isLastStep={targetNodeData?.isLast}
        onClose={() => {
          setContextMenuPos(null);
          setContextMenuTarget(null);
        }}
        onAddStep={onOpenAddStepModal}
        onRenameNode={onRenameNode}
        onDuplicateNode={onDuplicateNode}
        onDeleteNode={onDeleteNode}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onFitView={() => fitView({ padding: 0.08, minZoom: 0.4, maxZoom: 1.0, duration: 400 })}
        onAutoLayout={onAutoLayout}
      />
    </div>
  );
}


