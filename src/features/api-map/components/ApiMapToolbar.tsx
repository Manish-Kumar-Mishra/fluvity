import { Input, Button } from '@/components/ui';
import { Search, Maximize2, RotateCcw, Minimize2 } from 'lucide-react';
import type { MapViewMode, MapLayoutDirection } from '../utils/buildGraph';

interface ApiMapToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  viewMode: MapViewMode;
  onViewModeChange: (mode: MapViewMode) => void;
  layoutDirection: MapLayoutDirection;
  onLayoutDirectionChange: (dir: MapLayoutDirection) => void;
  hasExpansions: boolean;
  onCollapseAll: () => void;
  onResetView: () => void;
  onFitView: () => void;
}

export function ApiMapToolbar({
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  layoutDirection,
  onLayoutDirectionChange,
  hasExpansions,
  onCollapseAll,
  onResetView,
  onFitView,
}: ApiMapToolbarProps) {
  return (
    <div className="mapToolbar">
      <div className="mapToolbarLeft">
        <div className="mapSearchWrapper">
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search domains, endpoints, schemas..."
            leftIcon={<Search size={15} />}
            aria-label="Search map elements"
          />
        </div>

        {/* View Select */}
        <select
          value={viewMode}
          onChange={(e) => onViewModeChange(e.target.value as MapViewMode)}
          className="mapSelect"
          aria-label="Select map view level"
        >
          <option value="domains">View: Domains</option>
          <option value="endpoints">View: Endpoints</option>
          <option value="schemas">View: Schemas</option>
        </select>

        {/* Layout Select */}
        <select
          value={layoutDirection}
          onChange={(e) => onLayoutDirectionChange(e.target.value as MapLayoutDirection)}
          className="mapSelect"
          aria-label="Select graph direction"
        >
          <option value="horizontal">Layout: Horizontal</option>
          <option value="vertical">Layout: Vertical</option>
        </select>
      </div>

      <div className="mapToolbarRight">
        {hasExpansions && (
          <Button variant="ghost" size="sm" onClick={onCollapseAll} leftIcon={<Minimize2 size={14} />}>
            Collapse All
          </Button>
        )}

        <Button variant="secondary" size="sm" onClick={onResetView} leftIcon={<RotateCcw size={14} />}>
          Reset View
        </Button>

        <Button variant="secondary" size="sm" onClick={onFitView} leftIcon={<Maximize2 size={14} />}>
          Fit View
        </Button>
      </div>
    </div>
  );
}
