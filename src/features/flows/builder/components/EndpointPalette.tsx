import { useState, useMemo } from 'react';
import { Input, Button } from '@/components/ui';
import { Search, Plus } from 'lucide-react';
import type { EndpointDetail } from '@/domain/api/types';
import type { DomainSummary } from '@/domain/project/types';
import { EndpointPaletteItem } from './EndpointPaletteItem';

interface EndpointPaletteProps {
  availableEndpoints?: EndpointDetail[];
  availableDomains?: DomainSummary[];
  onAddEndpoint: (endpointId: string) => void;
  onOpenAddStepModal?: () => void;
}

export function EndpointPalette({
  availableEndpoints = [],
  availableDomains = [],
  onAddEndpoint,
  onOpenAddStepModal,
}: EndpointPaletteProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [domainFilter, setDomainFilter] = useState('ALL');

  const endpointsList = availableEndpoints;

  const domainOptions = useMemo(() => {
    return availableDomains.map((d) => d.name);
  }, [availableDomains]);

  const filteredEndpoints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return endpointsList.filter((ep) => {
      if (query) {
        const matchPath = ep.path.toLowerCase().includes(query);
        const matchSummary = (ep.summary || '').toLowerCase().includes(query);
        const matchOp = ep.operationId?.toLowerCase().includes(query) ?? false;
        const matchTag = ep.tags?.some((t) => t.toLowerCase().includes(query));
        if (!matchPath && !matchSummary && !matchOp && !matchTag) return false;
      }

      if (methodFilter !== 'ALL' && ep.method.toUpperCase() !== methodFilter) return false;

      if (domainFilter !== 'ALL') {
        const epTags = ep.tags && ep.tags.length > 0 ? ep.tags : ['Uncategorized'];
        if (!epTags.includes(domainFilter)) return false;
      }

      return true;
    });
  }, [endpointsList, searchQuery, methodFilter, domainFilter]);

  const groupedEndpoints = useMemo(() => {
    const map = new Map<string, typeof filteredEndpoints>();
    filteredEndpoints.forEach((ep) => {
      const tag = ep.tags?.[0] || 'Uncategorized';
      const list = map.get(tag) || [];
      list.push(ep);
      map.set(tag, list);
    });
    return map;
  }, [filteredEndpoints]);

  return (
    <aside className="endpointPalette">
      <div className="paletteHeader">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <span className="paletteTitle">ENDPOINTS ({filteredEndpoints.length})</span>
          {onOpenAddStepModal && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onOpenAddStepModal}
              title="Add step via keyboard picker"
            >
              <Plus size={12} style={{ marginRight: '4px' }} /> Add Step
            </Button>
          )}
        </div>
      </div>

      <div className="paletteSearch">
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search endpoints..."
          leftIcon={<Search size={14} />}
          aria-label="Search available endpoints"
        />

        <div className="paletteFilterRow">
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="paletteSelect"
            aria-label="Filter palette by method"
          >
            <option value="ALL">All methods</option>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
          </select>

          {domainOptions.length > 0 && (
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="paletteSelect"
              aria-label="Filter palette by domain"
            >
              <option value="ALL">All domains</option>
              {domainOptions.map((domName) => (
                <option key={domName} value={domName}>
                  {domName}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="paletteContent">
        {groupedEndpoints.size === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text-muted)', fontSize: '13px' }}>
            {endpointsList.length === 0
              ? 'This project has no endpoints to add.'
              : 'No matching endpoints'}
          </div>
        ) : (
          Array.from(groupedEndpoints.entries()).map(([domainName, endpoints]) => (
            <div key={domainName} className="paletteDomainGroup">
              <div className="paletteDomainHeader">{domainName}</div>
              {endpoints.map((ep) => (
                <EndpointPaletteItem key={ep.id} endpoint={ep} onAdd={onAddEndpoint} />
              ))}
            </div>
          ))
        )}
      </div>
    </aside>
  );
}

