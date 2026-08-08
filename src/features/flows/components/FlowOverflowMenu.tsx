import { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, ExternalLink, Copy, Edit2, Trash2 } from 'lucide-react';
import { cn } from '@/utils/cn';

interface FlowOverflowMenuProps {
  onOpen: () => void;
  onDuplicate: () => void;
  onRename: () => void;
  onDelete: () => void;
}

export function FlowOverflowMenu({
  onOpen,
  onDuplicate,
  onRename,
  onDelete,
}: FlowOverflowMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div ref={menuRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="overflowMenuBtn"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        aria-label="Flow actions menu"
        aria-expanded={isOpen}
      >
        <MoreHorizontal size={16} />
      </button>

      {isOpen && (
        <div className="overflowDropdown" role="menu">
          <button
            type="button"
            className="overflowItem"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
              onOpen();
            }}
          >
            <ExternalLink size={14} />
            <span>Open</span>
          </button>

          <button
            type="button"
            className="overflowItem"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
              onDuplicate();
            }}
          >
            <Copy size={14} />
            <span>Duplicate</span>
          </button>

          <button
            type="button"
            className="overflowItem"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
              onRename();
            }}
          >
            <Edit2 size={14} />
            <span>Rename</span>
          </button>

          <button
            type="button"
            className={cn('overflowItem', 'overflowItemDanger')}
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
              onDelete();
            }}
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}
