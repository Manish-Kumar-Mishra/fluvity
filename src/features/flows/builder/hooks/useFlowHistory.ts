import { useState, useCallback } from 'react';
import type { ApiFlow } from '@/domain/flow/types';

export function useFlowHistory(initialFlow: ApiFlow) {
  const [past, setPast] = useState<ApiFlow[]>([]);
  const [present, setPresent] = useState<ApiFlow>(initialFlow);
  const [future, setFuture] = useState<ApiFlow[]>([]);

  const pushState = useCallback((nextFlow: ApiFlow) => {
    setPast((prev) => [...prev, present]);
    setPresent(nextFlow);
    setFuture([]);
  }, [present]);

  const undo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);

    setPast(newPast);
    setFuture((prev) => [present, ...prev]);
    setPresent(previous);
  }, [past, present]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    const newFuture = future.slice(1);

    setPast((prev) => [...prev, present]);
    setPresent(next);
    setFuture(newFuture);
  }, [future, present]);

  const resetHistory = useCallback((newInitialFlow: ApiFlow) => {
    setPast([]);
    setPresent(newInitialFlow);
    setFuture([]);
  }, []);

  return {
    present,
    pushState,
    undo,
    redo,
    resetHistory,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}
