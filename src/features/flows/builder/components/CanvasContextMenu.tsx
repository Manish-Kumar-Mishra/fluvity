import { useEffect, useRef } from 'react';
import { Plus, Edit2, Copy, Trash2, ArrowUp, ArrowDown, Maximize2, LayoutGrid } from 'lucide-react';

export interface ContextMenuPosition {
  x: number;
  y: number;
}

export interface ContextMenuTarget {
  type: 'node' | 'canvas';
  stepId?: string;
}

interface CanvasContextMenuProps {
  position: ContextMenuPosition | null;
  target: ContextMenuTarget | null;
  isFirstStep?: boolean;
  isLastStep?: boolean;
  onClose: () => void;
  onAddStep?: () => void;
  onRenameNode?: (stepId: string) => void;
  onDuplicateNode?: (stepId: string) => void;
  onDeleteNode?: (stepId: string) => void;
  onMoveUp?: (stepId: string) => void;
  onMoveDown?: (stepId: string) => void;
  onFitView?: () => void;
  onAutoLayout?: () => void;
}

export function CanvasContextMenu({
  position,
  target,
  isFirstStep,
  isLastStep,
  onClose,
  onAddStep,
  onRenameNode,
  onDuplicateNode,
  onDeleteNode,
  onMoveUp,
  onMoveDown,
  onFitView,
  onAutoLayout,
}: CanvasContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!position || !target) return null;

  return (
    <div
      ref={menuRef}
      className="canvasContextMenu"
      style={{
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: 1000,
      }}
    >
      {target.type === 'node' && target.stepId && (
        <>
          <button
            type="button"
            className="contextMenuItem"
            onClick={() => {
              onRenameNode?.(target.stepId!);
              onClose();
            }}
          >
            <Edit2 size={14} /> Rename Node
          </button>
          <button
            type="button"
            className="contextMenuItem"
            onClick={() => {
              onDuplicateNode?.(target.stepId!);
              onClose();
            }}
          >
            <Copy size={14} /> Duplicate Node
          </button>
          {!isFirstStep && (
            <button
              type="button"
              className="contextMenuItem"
              onClick={() => {
                onMoveUp?.(target.stepId!);
                onClose();
              }}
            >
              <ArrowUp size={14} /> Move Step Earlier
            </button>
          )}
          {!isLastStep && (
            <button
              type="button"
              className="contextMenuItem"
              onClick={() => {
                onMoveDown?.(target.stepId!);
                onClose();
              }}
            >
              <ArrowDown size={14} /> Move Step Later
            </button>
          )}

          <div className="contextMenuDivider" />

          <button
            type="button"
            className="contextMenuItem contextMenuItemDanger"
            onClick={() => {
              onDeleteNode?.(target.stepId!);
              onClose();
            }}
          >
            <Trash2 size={14} /> Delete Node
          </button>
        </>
      )}

      {target.type === 'canvas' && (
        <>
          <button
            type="button"
            className="contextMenuItem"
            onClick={() => {
              onAddStep?.();
              onClose();
            }}
          >
            <Plus size={14} /> Add Step to Flow...
          </button>

          <div className="contextMenuDivider" />

          <button
            type="button"
            className="contextMenuItem"
            onClick={() => {
              onAutoLayout?.();
              onClose();
            }}
          >
            <LayoutGrid size={14} /> Auto Layout Nodes
          </button>

          <button
            type="button"
            className="contextMenuItem"
            onClick={() => {
              onFitView?.();
              onClose();
            }}
          >
            <Maximize2 size={14} /> Fit View
          </button>
        </>
      )}
    </div>
  );
}
