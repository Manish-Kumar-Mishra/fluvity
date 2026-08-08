import { Link } from 'react-router-dom';
import { ArrowLeft, Undo2, Redo2, Save, Check } from 'lucide-react';
import { Button, Badge } from '@/components/ui';
import type { ApiFlow } from '@/domain/flow/types';

interface BuilderHeaderProps {
  flow: ApiFlow;
  projectId: string;
  isDirty: boolean;
  isSavedJustNow: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onEditDetails: () => void;
  onBackClick: (e: React.MouseEvent) => void;
}

export function BuilderHeader({
  flow,
  projectId,
  isDirty,
  isSavedJustNow,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSave,
  onEditDetails,
  onBackClick,
}: BuilderHeaderProps) {
  return (
    <header className="builderHeader">
      <div className="builderHeaderLeft">
        <Link
          to={`/project/${projectId}/flows`}
          className="builderBackLink"
          onClick={onBackClick}
        >
          <ArrowLeft size={15} />
          <span>Flows</span>
        </Link>
        <span className="builderTitleDivider">/</span>
        <button
          type="button"
          onClick={onEditDetails}
          className="builderFlowTitle"
          style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
          title="Click to edit name/description"
        >
          {flow.name}
        </button>
      </div>

      <div className="builderHeaderCenter">
        {flow.status === 'complete' ? (
          <Badge variant="success" size="sm">Complete</Badge>
        ) : (
          <Badge variant="outline" size="sm">Draft</Badge>
        )}
        <Badge variant="accent" size="sm">
          {flow.steps.length} step{flow.steps.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      <div className="builderHeaderRight">
        <Button
          variant="ghost"
          size="sm"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo action"
          title="Undo (Cmd+Z)"
        >
          <Undo2 size={15} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo action"
          title="Redo (Cmd+Shift+Z)"
        >
          <Redo2 size={15} />
        </Button>

        <Button
          variant={isDirty ? 'primary' : 'secondary'}
          size="sm"
          leftIcon={isSavedJustNow ? <Check size={14} /> : <Save size={14} />}
          onClick={onSave}
          disabled={!isDirty && !isSavedJustNow}
        >
          {isSavedJustNow ? 'Saved' : isDirty ? 'Save Changes' : 'Saved'}
        </Button>
      </div>
    </header>
  );
}
