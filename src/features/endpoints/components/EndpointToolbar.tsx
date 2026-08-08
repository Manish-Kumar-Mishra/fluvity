import { Input, Button } from '@/components/ui';
import { Search, X } from 'lucide-react';

interface EndpointToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedMethod: string;
  onMethodChange: (method: string) => void;
  availableMethods?: string[];
  selectedDomain: string;
  onDomainChange: (domain: string) => void;
  availableDomains: string[];
  selectedAuth: string;
  onAuthChange: (auth: string) => void;
  selectedDeprecated: string;
  onDeprecatedChange: (dep: string) => void;
  onClearFilters: () => void;
  isFiltered: boolean;
}

export function EndpointToolbar({
  searchQuery,
  onSearchChange,
  selectedMethod,
  onMethodChange,
  availableMethods,
  selectedDomain,
  onDomainChange,
  availableDomains,
  selectedAuth,
  onAuthChange,
  selectedDeprecated,
  onDeprecatedChange,
  onClearFilters,
  isFiltered,
}: EndpointToolbarProps) {
  return (
    <div className="explorerToolbar">
      <div className="explorerSearchWrapper">
        <Input
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search path, summary, operation ID..."
          leftIcon={<Search size={15} />}
          aria-label="Search endpoints"
        />
      </div>

      {/* Method filter */}
      <select
        value={selectedMethod}
        onChange={(e) => onMethodChange(e.target.value)}
        className="explorerSelect"
        aria-label="Filter by HTTP method"
      >
        <option value="ALL">All methods</option>
        {availableMethods && availableMethods.length > 0 ? (
          availableMethods.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))
        ) : (
          <>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
          </>
        )}
      </select>

      {/* Domain filter */}
      <select
        value={selectedDomain}
        onChange={(e) => onDomainChange(e.target.value)}
        className="explorerSelect"
        aria-label="Filter by domain tag"
      >
        <option value="ALL">All domains</option>
        {availableDomains.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>

      {/* Auth filter */}
      <select
        value={selectedAuth}
        onChange={(e) => onAuthChange(e.target.value)}
        className="explorerSelect"
        aria-label="Filter by authentication"
      >
        <option value="ALL">All auth</option>
        <option value="AUTHENTICATED">Authenticated</option>
        <option value="PUBLIC">Public</option>
      </select>

      {/* Deprecated filter */}
      <select
        value={selectedDeprecated}
        onChange={(e) => onDeprecatedChange(e.target.value)}
        className="explorerSelect"
        aria-label="Filter by deprecation status"
      >
        <option value="ALL">All status</option>
        <option value="ACTIVE">Active</option>
        <option value="DEPRECATED">Deprecated</option>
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
