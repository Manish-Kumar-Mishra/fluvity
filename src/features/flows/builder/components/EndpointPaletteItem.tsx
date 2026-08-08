import { useState } from 'react';
import { MethodBadge } from '@/components/ui';
import { Plus } from 'lucide-react';
import type { EndpointDetail } from '@/domain/api/types';

interface EndpointPaletteItemProps {
  endpoint: EndpointDetail;
  onAdd: (endpointId: string) => void;
}

export function EndpointPaletteItem({ endpoint, onAdd }: EndpointPaletteItemProps) {
  const [contextMenuPos, setContextMenuPos] = useState<{ x: number; y: number } | null>(null);

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ endpointId: endpoint.id, path: endpoint.path, method: endpoint.method }));
    e.dataTransfer.effectAllowed = 'copy';

    const ghost = document.createElement('div');
    ghost.className = 'dragPreviewGhost';
    ghost.innerText = `${endpoint.method.toUpperCase()} ${endpoint.path}`;
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, 20, 20);
    setTimeout(() => document.body.removeChild(ghost), 0);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenuPos({ x: e.clientX, y: e.clientY });
  };

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        className="paletteItemCard"
        draggable
        onDragStart={handleDragStart}
        onClick={() => onAdd(endpoint.id)}
        onDoubleClick={() => onAdd(endpoint.id)}
        onContextMenu={handleContextMenu}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onAdd(endpoint.id);
          }
        }}
        title={`Click, double-click, or drag onto canvas: ${endpoint.path}`}
      >
        <MethodBadge method={endpoint.method} size="sm" />
        <span className="paletteItemPath">{endpoint.path}</span>
      </div>

      {contextMenuPos && (
        <div
          className="canvasContextMenu"
          style={{
            position: 'fixed',
            left: `${contextMenuPos.x}px`,
            top: `${contextMenuPos.y}px`,
            zIndex: 1100,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="contextMenuItem"
            onClick={() => {
              onAdd(endpoint.id);
              setContextMenuPos(null);
            }}
          >
            <Plus size={14} /> Add to Flow
          </button>
        </div>
      )}
    </>
  );
}

