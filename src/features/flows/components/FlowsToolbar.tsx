import { Input } from '@/components/ui';
import { Search, LayoutGrid, List } from 'lucide-react';
import { cn } from '@/utils/cn';

export type FlowSortOption = 'updated' | 'name' | 'steps';

interface FlowsToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  sortOption: FlowSortOption;
  onSortOptionChange: (sort: FlowSortOption) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (view: 'grid' | 'list') => void;
}

export function FlowsToolbar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortOption,
  onSortOptionChange,
  viewMode,
  onViewModeChange,
}: FlowsToolbarProps) {
  return (
    <div className="flowsToolbar">
      <div className="flowsToolbarLeft">
        <div className="flowsSearchWrapper">
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search flows..."
            leftIcon={<Search size={15} />}
            aria-label="Search flows"
          />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          className="flowsSelect"
          aria-label="Filter by flow status"
        >
          <option value="ALL">All flows</option>
          <option value="draft">Draft</option>
          <option value="complete">Complete</option>
        </select>

        {/* Sort Select */}
        <select
          value={sortOption}
          onChange={(e) => onSortOptionChange(e.target.value as FlowSortOption)}
          className="flowsSelect"
          aria-label="Sort flows list"
        >
          <option value="updated">Recently updated</option>
          <option value="name">Name</option>
          <option value="steps">Most steps</option>
        </select>
      </div>

      <div className="viewToggleGroup">
        <button
          type="button"
          className={cn('viewToggleBtn', viewMode === 'grid' && 'viewToggleBtnActive')}
          onClick={() => onViewModeChange('grid')}
          aria-label="Grid view"
          title="Grid view"
        >
          <LayoutGrid size={15} />
        </button>
        <button
          type="button"
          className={cn('viewToggleBtn', viewMode === 'list' && 'viewToggleBtnActive')}
          onClick={() => onViewModeChange('list')}
          aria-label="List view"
          title="List view"
        >
          <List size={15} />
        </button>
      </div>
    </div>
  );
}
