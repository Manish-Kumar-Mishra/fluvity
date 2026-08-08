import { useEffect } from 'react';

interface BuilderShortcutsOptions {
  onSave: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onDeleteSelected: () => void;
  onDuplicateSelected?: () => void;
  onOpenAddStepModal?: () => void;
}

export function useBuilderShortcuts({
  onSave,
  onUndo,
  onRedo,
  onDeleteSelected,
  onDuplicateSelected,
  onOpenAddStepModal,
}: BuilderShortcutsOptions) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const isInput =
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement ||
        (document.activeElement as HTMLElement)?.isContentEditable;

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      if (cmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        onOpenAddStepModal?.();
        return;
      }

      if (cmdOrCtrl && e.key.toLowerCase() === 's') {
        e.preventDefault();
        onSave();
        return;
      }

      if (cmdOrCtrl && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        onDuplicateSelected?.();
        return;
      }

      if (cmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        onRedo();
        return;
      }

      if (cmdOrCtrl && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        onUndo();
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && !isInput) {
        onDeleteSelected();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSave, onUndo, onRedo, onDeleteSelected, onDuplicateSelected, onOpenAddStepModal]);
}


