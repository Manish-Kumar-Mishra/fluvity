import { Button } from '@/components/ui';
import { Layout, Maximize2, Plus } from 'lucide-react';
import type { FlowOrientation } from '../utils/layoutFlow';

interface FlowCanvasToolbarProps {
  orientation: FlowOrientation;
  onOrientationChange: (or: FlowOrientation) => void;
  onAutoLayout: () => void;
  onFitView: () => void;
  onOpenAddStepModal?: () => void;
}

export function FlowCanvasToolbar({
  orientation,
  onOrientationChange,
  onAutoLayout,
  onFitView,
  onOpenAddStepModal,
}: FlowCanvasToolbarProps) {
  return (
    <div className="canvasToolbar">
      {onOpenAddStepModal && (
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus size={14} />}
          onClick={onOpenAddStepModal}
        >
          Add Step
        </Button>
      )}

      <Button
        variant="ghost"
        size="sm"
        leftIcon={<Layout size={14} />}
        onClick={onAutoLayout}
      >
        Auto Layout
      </Button>

      <select
        value={orientation}
        onChange={(e) => onOrientationChange(e.target.value as FlowOrientation)}
        className="paletteSelect"
        style={{ height: '28px', fontSize: '11px' }}
        aria-label="Flow orientation"
      >
        <option value="horizontal">Horizontal</option>
        <option value="vertical">Vertical</option>
      </select>

      <Button
        variant="ghost"
        size="sm"
        leftIcon={<Maximize2 size={14} />}
        onClick={onFitView}
      >
        Fit View
      </Button>
    </div>
  );
}

