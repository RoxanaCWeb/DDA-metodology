import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColumnDef } from '@tanstack/react-table';
import {
  ListPageTemplate,
  DataTable,
  StatusBadge,
  PageHeader,
  AlertBanner,
  type BadgeStatus,
} from 'ds-mpre-2026';
import { Search } from 'lucide-react';
import { useActividades } from '../hooks/usePram';
import type { ActividadPreventor, VisitaEstado } from '../types';

function visitaVariant(estado: VisitaEstado): BadgeStatus {
  const map: Record<VisitaEstado, BadgeStatus> = {
    pendiente: 'warning',
    completada: 'success',
    vencida: 'error',
    cancelada: 'neutral',
  };
  return map[estado];
}

const ESTADO_LABELS: Record<VisitaEstado, string> = {
  pendiente: 'Pendiente',
  completada: 'Completada',
  vencida: 'Vencida',
  cancelada: 'Cancelada',
};

function fmtDate(iso?: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

const COLUMNS: ColumnDef<ActividadPreventor>[] = [
  {
    accessorKey: 'pramId',
    header: 'PRAM ID',
    cell: ({ row }) => (
      <span className="font-mono text-xs font-semibold text-text-primary">
        {row.original.pramId}
      </span>
    ),
  },
  {
    accessorKey: 'tipoLabel',
    header: 'Tipo de visita',
    cell: ({ row }) => (
      <span className="text-sm text-text-primary">{row.original.tipoLabel}</span>
    ),
  },
  {
    accessorKey: 'trabajador',
    header: 'Trabajador',
    cell: ({ row }) => (
      <div>
        <div className="text-sm font-medium text-text-primary">{row.original.trabajador}</div>
        <div className="text-xs text-text-secondary">{row.original.empleador}</div>
      </div>
    ),
  },
  {
    accessorKey: 'fechaLimite',
    header: 'Fecha límite',
    cell: ({ row }) => (
      <span
        className={`text-sm whitespace-nowrap ${
          row.original.estado === 'vencida' ? 'text-status-error-text font-semibold' : 'text-text-primary'
        }`}
      >
        {fmtDate(row.original.fechaLimite)}
      </span>
    ),
  },
  {
    accessorKey: 'estado',
    header: 'Estado',
    cell: ({ row }) => (
      <StatusBadge variant={visitaVariant(row.original.estado)} size="sm">
        {ESTADO_LABELS[row.original.estado]}
      </StatusBadge>
    ),
  },
];

export function ActividadesList() {
  const navigate = useNavigate();
  const { data: actividades = [], isLoading, isError } = useActividades();
  const [search, setSearch] = useState('');
  const [estadoFilter, setEstadoFilter] = useState<VisitaEstado | 'todas'>('todas');

  const vencidas = actividades.filter((a) => a.estado === 'vencida').length;
  const pendientes = actividades.filter((a) => a.estado === 'pendiente').length;

  const filtered = useMemo(() => {
    let data = actividades;
    if (estadoFilter !== 'todas') {
      data = data.filter((a) => a.estado === estadoFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (a) =>
          a.trabajador.toLowerCase().includes(q) ||
          a.empleador.toLowerCase().includes(q) ||
          a.pramId.toLowerCase().includes(q)
      );
    }
    return data;
  }, [actividades, estadoFilter, search]);

  return (
    <ListPageTemplate
      header={
        <PageHeader
          title="Mis actividades"
          subtitle={`${pendientes} pendientes${vencidas > 0 ? ` · ${vencidas} vencidas` : ''}`}
        />
      }
    >
      {vencidas > 0 && (
        <AlertBanner
          variant="error"
          title={`Tenés ${vencidas} actividad${vencidas > 1 ? 'es' : ''} vencida${vencidas > 1 ? 's' : ''}`}
          description="Completalas o informá la situación lo antes posible."
          className="mb-4"
        />
      )}

      {isError && (
        <AlertBanner
          variant="error"
          title="Error al cargar actividades"
          className="mb-4"
        />
      )}

      <div className="flex gap-3 flex-wrap mb-2">
        <div className="relative flex-1 min-w-48">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
          />
          <input
            type="text"
            placeholder="Buscar por trabajador, empleador o ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-sm border border-border rounded-md bg-background text-text-primary focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <select
          value={estadoFilter}
          onChange={(e) => setEstadoFilter(e.target.value as VisitaEstado | 'todas')}
          className="px-3 py-2 text-sm border border-border rounded-md bg-background text-text-primary focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="todas">Todos los estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="vencida">Vencida</option>
          <option value="completada">Completada</option>
        </select>
      </div>

      <DataTable
        columns={COLUMNS}
        data={filtered}
        isLoading={isLoading}
        onRowClick={(row) => navigate(`/actividades/${row.id}`)}
        emptyMessage="No hay actividades que coincidan con los filtros."
      />
    </ListPageTemplate>
  );
}
