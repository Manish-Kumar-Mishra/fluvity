import { useState, useRef, useEffect } from 'react';
import { Handle, Position } from '@xyflow/react';
import { MethodBadge } from '@/components/ui';
import { Lock, FileText, Copy, Trash2, Edit2, Check } from 'lucide-react';
import type { EndpointDetail } from '@/domain/api/types';
import { cn } from '@/utils/cn';
import '../Builder.css';

interface FlowStepNodeProps {
  data: {
    stepId: string;
    order: number;
    stepNumber: string;
    title?: string;
    endpoint?: EndpointDetail;
    note?: string;
    isFirst: boolean;
    isLast: boolean;
    onMoveEarlier: () => void;
    onMoveLater: () => void;
    onRemove: () => void;
    onRename?: (title: string) => void;
    onDuplicate?: () => void;
  };
  selected?: boolean;
}

export function FlowStepNode({ data, selected }: FlowStepNodeProps) {
  const { stepNumber, title, endpoint, note, onRename, onDuplicate, onRemove } = data;
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(title || '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTitleInput(title || '');
  }, [title]);

  useEffect(() => {
    if (isEditingTitle) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditingTitle]);

  const handleTitleSubmit = () => {
    setIsEditingTitle(false);
    if (onRename && titleInput.trim() !== (title || '')) {
      onRename(titleInput.trim());
    }
  };

  if (!endpoint) {
    return (
      <div className={cn('flowStepNodeCard', selected && 'flowStepNodeCardSelected')}>
        <div className="stepNodeHeader">
          <span className="stepNumberBadge">STEP {stepNumber}</span>
          <button
            type="button"
            className="nodeActionBtn"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            title="Delete step"
          >
            <Trash2 size={12} />
          </button>
        </div>
        <div className="stepNodeBody" style={{ color: 'var(--error)', fontSize: '12px' }}>
          Endpoint definition missing
        </div>
      </div>
    );
  }

  const domain = endpoint.tags?.[0] || 'General';
  const displayTitle = title || endpoint.summary || endpoint.path;

  return (
    <div className={cn('flowStepNodeCard', selected && 'flowStepNodeCardSelected')}>
      {/* Handles on 4 sides */}
      <Handle type="target" position={Position.Left} id="target-left" className="handleStyle" />
      <Handle type="target" position={Position.Top} id="target-top" className="handleStyle" />
      <Handle type="source" position={Position.Right} id="source-right" className="handleStyle" />
      <Handle type="source" position={Position.Bottom} id="source-bottom" className="handleStyle" />

      {/* Node Header */}
      <div className="stepNodeHeader">
        <span className="stepNumberBadge">STEP {stepNumber}</span>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{domain}</span>

        {/* Hover Quick Actions */}
        <div className="nodeHeaderActions">
          <button
            type="button"
            className="nodeActionBtn"
            onClick={(e) => {
              e.stopPropagation();
              setIsEditingTitle(true);
            }}
            title="Rename node"
          >
            <Edit2 size={11} />
          </button>
          {onDuplicate && (
            <button
              type="button"
              className="nodeActionBtn"
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate();
              }}
              title="Duplicate node"
            >
              <Copy size={11} />
            </button>
          )}
          <button
            type="button"
            className="nodeActionBtn nodeActionBtnDanger"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            title="Delete node"
          >
            <Trash2 size={11} />
          </button>
        </div>
      </div>

      {/* Node Body */}
      <div className="stepNodeBody">
        {/* Title Editing vs Display */}
        {isEditingTitle ? (
          <div className="stepNodeTitleEditRow" onClick={(e) => e.stopPropagation()}>
            <input
              ref={inputRef}
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTitleSubmit();
                if (e.key === 'Escape') setIsEditingTitle(false);
              }}
              className="stepNodeTitleInput"
            />
            <button type="button" className="nodeTitleSaveBtn" onClick={handleTitleSubmit}>
              <Check size={12} />
            </button>
          </div>
        ) : (
          <div
            className="stepNodeTitleText"
            onDoubleClick={(e) => {
              e.stopPropagation();
              setIsEditingTitle(true);
            }}
            title="Double-click to rename"
          >
            {displayTitle}
          </div>
        )}

        <div className="stepNodePathRow" style={{ marginTop: '4px' }}>
          <MethodBadge method={endpoint.method} size="sm" />
          <span className="stepNodePathText">{endpoint.path}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
          {endpoint.security?.required && (
            <span title="Auth Required" style={{ color: 'var(--accent)', display: 'flex', alignItems: 'center' }}>
              <Lock size={12} />
            </span>
          )}
          {note && (
            <div className="stepNodeNoteSnippet" title={note}>
              <FileText size={10} style={{ marginRight: '4px', display: 'inline-block' }} />
              {note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

