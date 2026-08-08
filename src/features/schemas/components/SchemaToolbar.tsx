import { Input, Button } from '@/components/ui';
import { Search, X } from 'lucide-react';

interface SchemaToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedType: string;
  onTypeChange: (type: string) => void;
  selectedUsage: string;
  onUsageChange: (usage: string) => void;
  onClearFilters: () => void;
  isFiltered: boolean;
}

export function SchemaToolbar({
  searchQuery,
  onSearchChange,
  selectedType,
  onTypeChange,
  selectedUsage,
  onUsageChange,
  onClearFilters,
  isFiltered,
}: SchemaToolbarProps) {
  return (
    <div className="schemaToolbar">
      <div className="schemaSearchWrapper">
        <Input
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search schemas or properties..."
          leftIcon={<Search size={15} />}
          aria-label="Search schemas or properties"
        />
      </div>

      {/* Type filter */}
      <select
        value={selectedType}
        onChange={(e) => onTypeChange(e.target.value)}
        className="schemaSelect"
        aria-label="Filter by schema type"
      >
        <option value="ALL">All types</option>
        <option value="object">Objects</option>
        <option value="array">Arrays</option>
        <option value="enum">Enums</option>
        <option value="primitive">Primitive</option>
      </select>

      {/* Usage filter */}
      <select
        value={selectedUsage}
        onChange={(e) => onUsageChange(e.target.value)}
        className="schemaSelect"
        aria-label="Filter by usage"
      >
        <option value="ALL">All usage</option>
        <option value="request">Request Models</option>
        <option value="response">Response Models</option>
        <option value="both">Request & Response</option>
        <option value="unused">Unused</option>
      </select>

      {/* Reset filters */}
      {isFiltered && (
        <Button variant="ghost" size="sm" onClick={onClearFilters} leftIcon={<X size={14} />}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
