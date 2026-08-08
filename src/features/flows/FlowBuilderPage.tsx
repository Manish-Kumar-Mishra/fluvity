import { useState, useMemo, useCallback, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ReactFlowProvider, useReactFlow, type Connection } from '@xyflow/react';
import { Button } from '@/components/ui';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { useFlowsStore } from './store/useFlowsStore';
import { useFlowHistory } from './builder/hooks/useFlowHistory';
import { useBuilderShortcuts } from './builder/hooks/useBuilderShortcuts';
import { buildFlowGraph } from './builder/utils/buildFlowGraph';
import { getLayoutedFlowElements, type FlowOrientation } from './builder/utils/layoutFlow';
import type { ApiFlow, FlowStep, FlowEdge } from '@/domain/flow/types';

import { BuilderHeader } from './builder/components/BuilderHeader';
import { EndpointPalette } from './builder/components/EndpointPalette';
import { FlowCanvas } from './builder/components/FlowCanvas';
import { FlowCanvasToolbar } from './builder/components/FlowCanvasToolbar';
import { FlowInspector } from './builder/components/FlowInspector';
import { UnsavedChangesModal } from './builder/modals/UnsavedChangesModal';
import { EditFlowDetailsModal } from './builder/modals/EditFlowDetailsModal';
import { AddStepModal } from './builder/modals/AddStepModal';
import './builder/Builder.css';

function FlowBuilderInner() {
  const { flowId, projectId } = useParams<{ flowId: string; projectId: string }>();
  const activeProjectId = projectId || 'sample-project';
  const navigate = useNavigate();
  const { fitView } = useReactFlow();

  const getProject = useProjectStore((state) => state.getProject);
  const project = getProject(activeProjectId);

  const getFlow = useFlowsStore((state) => state.getFlow);
  const updateFlowInStore = useFlowsStore((state) => state.updateFlow);

  const initialFlow = useMemo(() => {
    return getFlow(activeProjectId, flowId || '');
  }, [getFlow, activeProjectId, flowId]);

  const {
    present: currentFlow,
    pushState,
    undo,
    redo,
    resetHistory,
    canUndo,
    canRedo,
  } = useFlowHistory(
    initialFlow || {
      id: flowId || 'unknown',
      name: 'Flow Not Found',
      description: '',
      status: 'draft',
      steps: [],
      edges: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  );

  const [savedSnapshot, setSavedSnapshot] = useState<string>(JSON.stringify(initialFlow || currentFlow));
  const [isSavedJustNow, setIsSavedJustNow] = useState(false);

  useEffect(() => {
    if (initialFlow) {
      resetHistory(initialFlow);
      setSavedSnapshot(JSON.stringify(initialFlow));
    }
  }, [initialFlow, resetHistory]);

  const isDirty = useMemo(() => {
    return JSON.stringify(currentFlow) !== savedSnapshot;
  }, [currentFlow, savedSnapshot]);

  const [orientation, setOrientation] = useState<FlowOrientation>('horizontal');
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [selectedStepIds, setSelectedStepIds] = useState<string[]>([]);
  const [isUnsavedModalOpen, setIsUnsavedModalOpen] = useState(false);
  const [isEditDetailsOpen, setIsEditDetailsOpen] = useState(false);
  const [isAddStepModalOpen, setIsAddStepModalOpen] = useState(false);

  const handleAddEndpoint = useCallback(
    (endpointId: string, position?: { x: number; y: number }) => {
      const stepCount = currentFlow.steps.length;
      let pos = position;
      let newEdges = [...(currentFlow.edges || [])];

      if (!pos) {
        if (stepCount > 0) {
          const lastStep = currentFlow.steps[stepCount - 1];
          const lastPos = lastStep.position || { x: (stepCount - 1) * 340, y: 0 };
          pos = orientation === 'horizontal'
            ? { x: lastPos.x + 340, y: lastPos.y }
            : { x: lastPos.x, y: lastPos.y + 160 };
        } else {
          pos = { x: 0, y: 0 };
        }
      }

      const newStepId = `step-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      if (stepCount > 0) {
        const lastStep = currentFlow.steps[stepCount - 1];
        const newEdge: FlowEdge = {
          id: `flow-edge-${lastStep.id}-${newStepId}`,
          source: lastStep.id,
          target: newStepId,
          sourceHandle: orientation === 'horizontal' ? 'source-right' : 'source-bottom',
          targetHandle: orientation === 'horizontal' ? 'target-left' : 'target-top',
        };
        newEdges.push(newEdge);
      }

      const newStep: FlowStep = {
        id: newStepId,
        endpointId,
        order: stepCount + 1,
        position: pos,
      };

      const nextFlow: ApiFlow = {
        ...currentFlow,
        steps: [...currentFlow.steps, newStep],
        edges: newEdges,
      };

      pushState(nextFlow);
      setSelectedStepId(newStep.id);
      updateFlowInStore(activeProjectId, nextFlow);

      setTimeout(() => {
        try {
          fitView({ nodes: [{ id: newStep.id }], padding: 0.2, duration: 400 });
        } catch {
          fitView({ padding: 0.1, duration: 300 });
        }
      }, 100);
    },
    [currentFlow, orientation, activeProjectId, pushState, updateFlowInStore, fitView]
  );

  const handleDuplicateStep = useCallback(
    (stepId: string) => {
      const target = currentFlow.steps.find((s) => s.id === stepId);
      if (!target) return;

      const pos = target.position
        ? { x: target.position.x + 40, y: target.position.y + 40 }
        : { x: target.order * 340 + 40, y: 40 };

      const newStep: FlowStep = {
        id: `step-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        endpointId: target.endpointId,
        order: currentFlow.steps.length + 1,
        title: target.title ? `${target.title} (Copy)` : undefined,
        note: target.note,
        position: pos,
      };

      pushState({
        ...currentFlow,
        steps: [...currentFlow.steps, newStep],
      });
      setSelectedStepId(newStep.id);
    },
    [currentFlow, pushState]
  );

  const handleRenameStep = useCallback(
    (stepId: string, title: string) => {
      const updatedSteps = currentFlow.steps.map((s) =>
        s.id === stepId ? { ...s, title } : s
      );

      pushState({
        ...currentFlow,
        steps: updatedSteps,
      });
    },
    [currentFlow, pushState]
  );

  const handleMoveStepEarlier = useCallback(
    (stepId: string) => {
      const sorted = [...currentFlow.steps].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex((s) => s.id === stepId);
      if (index <= 0) return;

      const temp = sorted[index];
      sorted[index] = sorted[index - 1];
      sorted[index - 1] = temp;

      const renumbered = sorted.map((s, idx) => ({ ...s, order: idx + 1 }));

      pushState({
        ...currentFlow,
        steps: renumbered,
      });
    },
    [currentFlow, pushState]
  );

  const handleMoveStepLater = useCallback(
    (stepId: string) => {
      const sorted = [...currentFlow.steps].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex((s) => s.id === stepId);
      if (index < 0 || index >= sorted.length - 1) return;

      const temp = sorted[index];
      sorted[index] = sorted[index + 1];
      sorted[index + 1] = temp;

      const renumbered = sorted.map((s, idx) => ({ ...s, order: idx + 1 }));

      pushState({
        ...currentFlow,
        steps: renumbered,
      });
    },
    [currentFlow, pushState]
  );

  const handleRemoveStep = useCallback(
    (stepId: string) => {
      const filtered = currentFlow.steps.filter((s) => s.id !== stepId);
      const sorted = filtered.sort((a, b) => a.order - b.order);
      const renumbered = sorted.map((s, idx) => ({ ...s, order: idx + 1 }));

      const filteredEdges = (currentFlow.edges || []).filter(
        (e) => e.source !== stepId && e.target !== stepId
      );

      pushState({
        ...currentFlow,
        steps: renumbered,
        edges: filteredEdges,
      });

      if (selectedStepId === stepId) {
        setSelectedStepId(null);
      }
    },
    [currentFlow, selectedStepId, pushState]
  );

  const handleRemoveMultiSteps = useCallback(
    (stepIds: string[]) => {
      if (stepIds.length === 0) return;
      const set = new Set(stepIds);
      const filtered = currentFlow.steps.filter((s) => !set.has(s.id));
      const sorted = filtered.sort((a, b) => a.order - b.order);
      const renumbered = sorted.map((s, idx) => ({ ...s, order: idx + 1 }));

      const filteredEdges = (currentFlow.edges || []).filter(
        (e) => !set.has(e.source) && !set.has(e.target)
      );

      pushState({
        ...currentFlow,
        steps: renumbered,
        edges: filteredEdges,
      });

      setSelectedStepId(null);
      setSelectedStepIds([]);
    },
    [currentFlow, pushState]
  );

  const handleNodeDragStop = useCallback(
    (nodeId: string, position: { x: number; y: number }) => {
      const updatedSteps = currentFlow.steps.map((s) =>
        s.id === nodeId ? { ...s, position } : s
      );

      pushState({
        ...currentFlow,
        steps: updatedSteps,
      });
    },
    [currentFlow, pushState]
  );

  const handleConnectEdges = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      const newEdge: FlowEdge = {
        id: `flow-edge-${connection.source}-${connection.target}`,
        source: connection.source,
        target: connection.target,
        sourceHandle: connection.sourceHandle,
        targetHandle: connection.targetHandle,
      };

      const existingEdges = currentFlow.edges || [];
      const nextEdges = [
        ...existingEdges.filter((e) => e.id !== newEdge.id),
        newEdge,
      ];

      pushState({
        ...currentFlow,
        edges: nextEdges,
      });
    },
    [currentFlow, pushState]
  );

  const handleUpdateNote = useCallback(
    (stepId: string, note: string) => {
      const updatedSteps = currentFlow.steps.map((s) =>
        s.id === stepId ? { ...s, note } : s
      );

      pushState({
        ...currentFlow,
        steps: updatedSteps,
      });
    },
    [currentFlow, pushState]
  );

  const handleToggleStatus = useCallback(() => {
    const nextStatus = currentFlow.status === 'complete' ? 'draft' : 'complete';
    pushState({
      ...currentFlow,
      status: nextStatus,
    });
  }, [currentFlow, pushState]);

  const handleEditDetailsSubmit = useCallback(
    (name: string, description: string) => {
      pushState({
        ...currentFlow,
        name,
        description,
      });
    },
    [currentFlow, pushState]
  );

  const handleSave = useCallback(() => {
    updateFlowInStore(activeProjectId, currentFlow);
    setSavedSnapshot(JSON.stringify(currentFlow));
    setIsSavedJustNow(true);
    setTimeout(() => setIsSavedJustNow(false), 2000);
  }, [activeProjectId, currentFlow, updateFlowInStore]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedStepIds.length > 0) {
      handleRemoveMultiSteps(selectedStepIds);
    } else if (selectedStepId) {
      handleRemoveStep(selectedStepId);
    }
  }, [selectedStepId, selectedStepIds, handleRemoveStep, handleRemoveMultiSteps]);

  const handleDuplicateSelected = useCallback(() => {
    if (selectedStepId) {
      handleDuplicateStep(selectedStepId);
    }
  }, [selectedStepId, handleDuplicateStep]);

  useBuilderShortcuts({
    onSave: handleSave,
    onUndo: undo,
    onRedo: redo,
    onDeleteSelected: handleDeleteSelected,
    onDuplicateSelected: handleDuplicateSelected,
    onOpenAddStepModal: () => setIsAddStepModalOpen(true),
  });

  const availableEndpoints = useMemo(() => project?.endpoints || [], [project]);
  const availableDomains = useMemo(() => project?.domains || [], [project]);

  const { rawNodes, rawEdges } = useMemo(() => {
    const res = buildFlowGraph({
      steps: currentFlow.steps,
      savedEdges: currentFlow.edges,
      availableEndpoints,
      selectedStepId,
      selectedStepIds,
      onMoveStepEarlier: handleMoveStepEarlier,
      onMoveStepLater: handleMoveStepLater,
      onRemoveStep: handleRemoveStep,
      onRenameStep: handleRenameStep,
      onDuplicateStep: handleDuplicateStep,
    });
    return { rawNodes: res.nodes, rawEdges: res.edges };
  }, [
    currentFlow.steps,
    currentFlow.edges,
    availableEndpoints,
    selectedStepId,
    selectedStepIds,
    handleMoveStepEarlier,
    handleMoveStepLater,
    handleRemoveStep,
    handleRenameStep,
    handleDuplicateStep,
  ]);

  const { layoutedNodes, layoutedEdges } = useMemo(() => {
    const res = getLayoutedFlowElements(rawNodes, rawEdges, orientation, false);
    return { layoutedNodes: res.nodes, layoutedEdges: res.edges };
  }, [rawNodes, rawEdges, orientation]);

  const handleAutoLayout = useCallback(() => {
    const res = buildFlowGraph({
      steps: currentFlow.steps,
      savedEdges: currentFlow.edges,
      availableEndpoints,
      selectedStepId,
      selectedStepIds,
      onMoveStepEarlier: handleMoveStepEarlier,
      onMoveStepLater: handleMoveStepLater,
      onRemoveStep: handleRemoveStep,
      onRenameStep: handleRenameStep,
      onDuplicateStep: handleDuplicateStep,
    });
    const layouted = getLayoutedFlowElements(res.nodes, res.edges, orientation, true);

    const updatedSteps = currentFlow.steps.map((s) => {
      const node = layouted.nodes.find((n) => n.id === s.id);
      return node ? { ...s, position: node.position } : s;
    });

    pushState({
      ...currentFlow,
      steps: updatedSteps,
    });

    setTimeout(() => fitView({ padding: 0.08, minZoom: 0.4, maxZoom: 1.0, duration: 400 }), 50);
  }, [
    currentFlow,
    availableEndpoints,
    selectedStepId,
    selectedStepIds,
    orientation,
    pushState,
    fitView,
    handleMoveStepEarlier,
    handleMoveStepLater,
    handleRemoveStep,
    handleRenameStep,
    handleDuplicateStep,
  ]);


  const handleBackClick = (e: React.MouseEvent) => {
    if (isDirty) {
      e.preventDefault();
      setIsUnsavedModalOpen(true);
    }
  };

  if (!project) {
    return (
      <div className="builderContainer" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', maxWidth: '440px', padding: '36px 28px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>Project not found</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px', lineHeight: 1.5 }}>
            This project is not available in this browser session.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Button to="/import" variant="primary" size="sm">Import OpenAPI</Button>
            <Button to="/" variant="secondary" size="sm">Back to Home</Button>
          </div>
        </div>
      </div>
    );
  }

  if (!initialFlow) {
    return (
      <div className="builderContainer" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', maxWidth: '400px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Flow Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
            The requested flow "{flowId}" does not exist or was deleted.
          </p>
          <button
            type="button"
            className="builderBackLink"
            onClick={() => navigate(`/project/${activeProjectId}/flows`)}
            style={{ display: 'inline-flex' }}
          >
            Return to Flows List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="builderContainer">
      {/* Header */}
      <BuilderHeader
        flow={currentFlow}
        projectId={activeProjectId}
        isDirty={isDirty}
        isSavedJustNow={isSavedJustNow}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onSave={handleSave}
        onEditDetails={() => setIsEditDetailsOpen(true)}
        onBackClick={handleBackClick}
      />

      {/* Main 3-Column Body */}
      <div className="builderBody">
        {/* Left Palette */}
        <EndpointPalette
          availableEndpoints={availableEndpoints}
          availableDomains={availableDomains}
          onAddEndpoint={(epId) => handleAddEndpoint(epId)}
          onOpenAddStepModal={() => setIsAddStepModalOpen(true)}
        />

        {/* Center Canvas */}
        <div style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
          <FlowCanvasToolbar
            orientation={orientation}
            onOrientationChange={setOrientation}
            onAutoLayout={handleAutoLayout}
            onFitView={() => fitView({ padding: 0.08, minZoom: 0.4, maxZoom: 1.0, duration: 400 })}
            onOpenAddStepModal={() => setIsAddStepModalOpen(true)}
          />

          <FlowCanvas
            nodes={layoutedNodes}
            edges={layoutedEdges}
            orientation={orientation}
            onNodeClick={(stepId) => setSelectedStepId(stepId)}
            onSelectionChange={(ids) => setSelectedStepIds(ids)}
            onDropEndpoint={(endpointId, pos) => handleAddEndpoint(endpointId, pos)}
            onNodeDragStop={handleNodeDragStop}
            onConnectEdges={handleConnectEdges}
            onOpenAddStepModal={() => setIsAddStepModalOpen(true)}
            onRenameNode={(stepId) => {
              const currentTitle = currentFlow.steps.find((s) => s.id === stepId)?.title || '';
              const newTitle = prompt('Enter new step name:', currentTitle);
              if (newTitle !== null) {
                handleRenameStep(stepId, newTitle);
              }
            }}
            onDuplicateNode={handleDuplicateStep}
            onDeleteNode={handleRemoveStep}
            onMoveUp={handleMoveStepEarlier}
            onMoveDown={handleMoveStepLater}
            onAutoLayout={handleAutoLayout}
          />
        </div>

        {/* Right Inspector */}
        <FlowInspector
          flow={currentFlow}
          selectedStepId={selectedStepId}
          projectId={activeProjectId}
          availableEndpoints={availableEndpoints}
          onMoveEarlier={handleMoveStepEarlier}
          onMoveLater={handleMoveStepLater}
          onRemoveStep={handleRemoveStep}
          onUpdateNote={handleUpdateNote}
          onRenameStep={handleRenameStep}
          onDuplicateStep={handleDuplicateStep}
          onToggleStatus={handleToggleStatus}
          onEditDetails={() => setIsEditDetailsOpen(true)}
        />
      </div>

      {/* Modals */}
      <UnsavedChangesModal
        isOpen={isUnsavedModalOpen}
        onKeepEditing={() => setIsUnsavedModalOpen(false)}
        onDiscard={() => navigate(`/project/${activeProjectId}/flows`)}
      />

      <EditFlowDetailsModal
        isOpen={isEditDetailsOpen}
        initialName={currentFlow.name}
        initialDescription={currentFlow.description}
        onClose={() => setIsEditDetailsOpen(false)}
        onSubmit={handleEditDetailsSubmit}
      />

      <AddStepModal
        isOpen={isAddStepModalOpen}
        availableEndpoints={availableEndpoints}
        onClose={() => setIsAddStepModalOpen(false)}
        onSelectEndpoint={(epId) => handleAddEndpoint(epId)}
      />
    </div>
  );
}

export function FlowBuilderPage() {
  return (
    <ReactFlowProvider>
      <FlowBuilderInner />
    </ReactFlowProvider>
  );
}

