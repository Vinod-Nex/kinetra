import { useState, type ReactElement } from 'react';
import { USER_ROLES, type UserRole } from '../../lib/authTypes';

interface StatusChipProps {
  status: 'balanced' | 'elevated' | 'high' | 'processing' | 'completed' | 'pending' | 'failed';
  size?: 'sm' | 'md';
}

export function StatusChip({ status, size = 'md' }: StatusChipProps): ReactElement {
  const configs = {
    balanced: { bg: 'bg-blue-soft', text: 'text-primary', border: 'border-primary/30', label: 'Balanced', icon: '✓' },
    elevated: { bg: 'bg-accent-purple-soft', text: 'text-accent-purple', border: 'border-accent-purple/35', label: 'Elevated', icon: '!' },
    high: { bg: 'bg-surface-dark', text: 'text-on-dark', border: 'border-surface-overlay', label: 'High load', icon: '▲' },
    processing: { bg: 'bg-blue-soft', text: 'text-primary', border: 'border-primary/30', label: 'Processing', icon: '↻' },
    completed: { bg: 'bg-blue-soft', text: 'text-primary', border: 'border-primary/30', label: 'Completed', icon: '✓' },
    pending: { bg: 'bg-canvas-soft', text: 'text-ink', border: 'border-hairline', label: 'Pending', icon: '•' },
    failed: { bg: 'bg-accent-purple-soft', text: 'text-accent-purple', border: 'border-accent-purple/35', label: 'Failed', icon: '×' },
  }[status];

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-ds-sm py-ds-xxs text-caption';

  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full ${configs.bg} ${configs.text} border ${configs.border} font-mono font-semibold uppercase tracking-wider leading-none ${sizeClasses}`}>
      <span aria-hidden="true">{configs.icon}</span>
      {configs.label}
    </span>
  );
}

interface RoleSwitcherProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  isDemo: boolean;
}

export function RoleSwitcher({ currentRole, onRoleChange, isDemo }: RoleSwitcherProps): ReactElement | null {
  const [open, setOpen] = useState(false);
  if (!isDemo) return null;

  return (
    <div className="relative" role="group" aria-label="Switch demo role">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-ds-xs min-h-[40px] rounded-full border border-hairline bg-canvas px-ds-md py-ds-xs font-mono text-caption font-semibold text-ink hover:bg-canvas-soft cursor-pointer"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Switch role (current: ${currentRole})`}
      >
        <span className="capitalize">{currentRole.toLowerCase()}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
      </button>
      {open && (
        <ul className="absolute right-0 mt-1 min-w-[160px] rounded-md border border-hairline bg-canvas shadow-card z-20 p-1 list-none m-0" role="listbox" aria-label="Choose role">
          {USER_ROLES.map(role => (
            <li key={role} role="option" aria-selected={role === currentRole}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onRoleChange(role);
                }}
                className={`w-full rounded-sm px-ds-md py-ds-sm text-left font-mono text-caption font-semibold transition-colors cursor-pointer ${
                  role === currentRole
                    ? 'bg-blue-soft text-primary'
                    : 'text-ink hover:bg-canvas-soft'
                }`}
              >
                {role}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface SkeletonProps {
  variant?: 'text' | 'card' | 'table-row' | 'stat' | 'chart';
  lines?: number;
  className?: string;
}

export function Skeleton({ variant = 'text', lines = 3, className = '' }: SkeletonProps): ReactElement {
  const baseClass = 'animate-pulse bg-canvas-soft rounded';

  switch (variant) {
    case 'stat':
      return (
        <div className={`rounded-sm border border-hairline bg-canvas p-ds-xl ${className}`}>
          <div className={`${baseClass} h-3 w-1/4 mb-2`} />
          <div className={`${baseClass} h-8 w-1/2`} />
          <div className={`${baseClass} h-3 w-1/3 mt-2`} />
        </div>
      );
    case 'card':
      return (
        <div className={`rounded-sm border border-hairline bg-canvas p-ds-lg ${className}`}>
          <div className={`${baseClass} h-4 w-1/3 mb-3`} />
          <div className={`${baseClass} h-3 w-full mb-2`} />
          <div className={`${baseClass} h-3 w-2/3 mb-2`} />
          <div className={`${baseClass} h-3 w-1/2`} />
        </div>
      );
    case 'table-row':
      return (
        <div className={`grid grid-cols-7 gap-ds-md px-ds-md py-ds-sm ${className}`}>
          <div className={`${baseClass} h-4 w-full`} />
          <div className={`${baseClass} h-4 w-full`} />
          <div className={`${baseClass} h-4 w-full`} />
          <div className={`${baseClass} h-4 w-full`} />
          <div className={`${baseClass} h-4 w-full`} />
          <div className={`${baseClass} h-4 w-full`} />
          <div className={`${baseClass} h-4 w-full`} />
        </div>
      );
    case 'chart':
      return (
        <div className={`rounded-sm border border-hairline bg-canvas p-ds-sm ${className}`}>
          <div className={`${baseClass} h-4 w-1/4 mb-2`} />
          <div className={`${baseClass} h-24 w-full`} />
        </div>
      );
    default:
      return (
        <div className={className}>
          {Array.from({ length: lines }).map((_, i) => (
            <div key={i} className={`${baseClass} h-4 w-full ${i === lines - 1 ? 'w-3/4' : ''} mb-2`} />
          ))}
        </div>
      );
  }
}

interface EmptyStateProps {
  icon?: ReactElement;
  title: string;
  description: string;
  action?: { label: string; href: string; variant?: 'primary' | 'secondary' };
  className?: string;
}

export function EmptyState({ icon, title, description, action, className = '' }: EmptyStateProps): ReactElement {
  return (
    <div className={`flex flex-col items-center justify-center gap-ds-md rounded-lg border border-hairline bg-canvas-soft p-ds-xl text-center ${className}`}>
      {icon && <div className="text-muted">{icon}</div>}
      <h3 className="m-0 font-display text-heading-sm text-ink">{title}</h3>
      <p className="m-0 max-w-sm text-body text-muted">{description}</p>
      {action && (
        <a href={action.href} className={`inline-flex min-h-[44px] items-center justify-center rounded-full px-ds-xl py-ds-sm font-semibold transition-colors ${
          action.variant === 'primary'
            ? 'bg-primary text-on-primary hover:bg-primary-hover'
            : 'border border-hairline bg-canvas text-ink shadow-pill hover:bg-canvas-soft'
        }`}>
          {action.label}
        </a>
      )}
    </div>
  );
}

interface DataTableProps<T> {
  columns: Array<{
    key: string;
    header: string;
    render: (row: T) => ReactElement;
    sortable?: boolean;
    className?: string;
  }>;
  data: T[];
  keyExtractor: (row: T) => string;
  onRowClick?: (row: T) => void;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  loading?: boolean;
  emptyState?: EmptyStateProps;
  mobileCardRender?: (row: T) => ReactElement;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  onRowClick,
  sortBy,
  sortDir,
  onSort,
  loading = false,
  emptyState,
  mobileCardRender,
  className = '',
}: DataTableProps<T>): ReactElement {
  if (loading) {
    return (
      <div className={className} role="status" aria-busy="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} variant="table-row" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return emptyState ? <EmptyState {...emptyState} /> : null;
  }

  return (
    <div className={`overflow-x-auto rounded-lg border border-hairline ${className}`}>
      <table className="w-full border-collapse" role="grid">
        <thead>
          <tr className="border-b border-hairline bg-canvas-soft">
            {columns.map(col => (
              <th
                key={col.key}
                scope="col"
                className={`px-ds-md py-ds-sm text-left font-mono text-caption font-bold uppercase tracking-wider text-muted ${col.sortable ? 'cursor-pointer select-none hover:bg-canvas' : ''}`}
                onClick={col.sortable && onSort ? () => onSort(col.key) : undefined}
                aria-sort={sortBy === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <div className="flex items-center gap-ds-xs">
                  {col.header}
                  {col.sortable && onSort && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      {sortBy === col.key ? (
                        sortDir === 'asc' ? <path d="M18 15l-6-6-6 6" /> : <path d="M6 9l6 6 6-6" />
                      ) : (
                        <path d="M6 9l6 6 6-6" strokeOpacity="0.4" />
                      )}
                    </svg>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map(row => (
            <tr
              key={keyExtractor(row)}
              className={`border-b border-hairline/50 ${onRowClick ? 'cursor-pointer hover:bg-canvas-soft' : ''} transition-colors`}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              onKeyDown={onRowClick ? (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onRowClick(row); } } : undefined}
            >
              {columns.map(col => (
                <td key={col.key} className={`px-ds-md py-ds-sm ${col.className || ''}`}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {/* Mobile cards */}
      {mobileCardRender && (
        <div className="hidden lg:block" aria-hidden="true" />
      )}
      <div className="lg:hidden space-y-ds-sm p-ds-md">
        {data.map(row => (
          <div key={keyExtractor(row)} className="rounded-sm border border-hairline bg-canvas p-ds-md">
            {mobileCardRender(row)}
          </div>
        ))}
      </div>
    </div>
  );
}

interface CardGridProps<T> {
  items: T[];
  renderItem: (item: T) => ReactElement;
  columns?: { base?: number; sm?: number; md?: number; lg?: number; xl?: number };
  gap?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function CardGrid<T>({
  items,
  renderItem,
  columns = { base: 1, sm: 2, lg: 3, xl: 4 },
  gap = 'md',
  className = '',
}: CardGridProps<T>): ReactElement {
  const gapClasses = {
    sm: 'gap-ds-sm',
    md: 'gap-ds-md',
    lg: 'gap-ds-lg',
    xl: 'gap-ds-xl',
  }[gap];

  const colClasses = `
    grid-cols-${columns.base ?? 1}
    sm:grid-cols-${columns.sm ?? columns.base ?? 1}
    md:grid-cols-${columns.md ?? columns.sm ?? columns.base ?? 1}
    lg:grid-cols-${columns.lg ?? columns.md ?? columns.sm ?? columns.base ?? 1}
    xl:grid-cols-${columns.xl ?? columns.lg ?? columns.md ?? columns.sm ?? columns.base ?? 1}
  `.trim();

  return (
    <div className={`grid ${colClasses} ${gapClasses} ${className}`}>
      {items.map((item, i) => (
        <div key={i}>{renderItem(item)}</div>
      ))}
    </div>
  );
}