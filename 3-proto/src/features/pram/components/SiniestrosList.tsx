import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColumnDef } from '@tanstack/react-table';
import {
  ListPageTemplate,
  TabBar,
  DataTable,
  StatusBadge,
  PageHeader,
  type TabItem,
  type BadgeStatus,
} from 'ds-mpre-2026';
import { AlertCircle, Search } from 'lucide-react';
import { useSiniestros } from '../hooks/usePram';
import type { SiniestroGrave, PramEstado } from '../types';

function estadoVariant(estado: PramEstado): BadgeStatus {
  const map: Record<PramEstado, BadgeStatus> = {
    pendiente: 'warning',
    en_investigacion: 'info',
    en_seguimiento: 'info',
    cerrado: 'success',
    cancelado: 'neutral',
  };
  return map[estado];
}

const ESTADO_LABELS: Record<PramEstado, string> = {
  pendiente: 'Pendiente',
  en_investigacion: 'En investigación',
  en_seguimiento: 'En seguimiento',
  cerrado: 'Cerrado',
  cancelado: 'Cancelado',
};

function formatDate(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

const TABS: TabItem[] = [
  { id: 'PRAM', label: 'PRAM' },
  { id: 'AT', label: 'AT' },
  { id: 'EP', label: 'EP' },
];

function VisitaBubble({ fecha, estado }: { fecha: string; estado: string }) {
  const [, m, d] = fecha.split('-');
  const label = `${d}/${m}`;
  const cls =
    estado === 'completada'
      ? 'bg-status-success-bg text-status-success-text border-status-success-border'
      : estado === 'vencida'
      ? 'bg-status-error-bg text-status-error-text border-status-error-border'
      : 'bg-background border-border text-text-secondary';
  return (
    <span className={`inline-flex items-center justify-center text-xs font-medium border rounded-full px-2 py-0.5 whitespace-nowrap ${cls}`}>
      {label}
    </span>
  );
}

const COLUMNS: ColumnDef<SiniestroGrave>[] = [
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
    accessorKey: 'trabajador',
    header: 'Trabajador',
    cell: ({ row }) => (
      <div>
        <div className="text-sm font-medium text-text-primary">
          {row.original.trabajador}
        </div>
        <div className="text-xs text-text-secondary">{row.original.cuil}</div>
      </div>
    ),
  },
  {
    accessorKey: 'empleador',
    header: 'Empleador',
    cell: ({ row }) => (
      <div>
        <div className="text-sm text-text-primary">{row.original.empleador}</div>
        <div className="text-xs text-text-secondary">{row.original.cuit}</div>
      </div>
    ),
  },
  {
    accessorKey: 'fecha0',
    header: 'Fecha 0',
    cell: ({ row }) => (
      <span className="text-sm text-text-primary whitespace-nowrap">
        {formatDate(row.original.fecha0)}
      </span>
    ),
  },
  {
    accessorKey: 'estado',
    header: 'Estado',
    cell: ({ row }) => (
      <StatusBadge variant={estadoVariant(row.original.estado)} size="sm">
        {ESTADO_LABELS[row.original.estado]}
      </StatusBadge>
    ),
  },
  {
    id: 'visitas_pram',
    header: 'Visitas PRAM',
    enableSorting: false,
    cell: ({ row }) => {
      const visitas = row.original.visitasResumidas ?? [];
      const extra = row.original.visitasExtra ?? 0;
      if (visitas.length === 0) return <span className="text-xs text-text-tertiary">—</span>;
      return (
        <div className="flex items-center gap-1 flex-wrap">
          {visitas.map((v, i) => (
            <VisitaBubble key={i} fecha={v.fecha} estado={v.estado} />
          ))}
          {extra > 0 && (
            <span className="text-xs text-text-tertiary">+{extra}</span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'preventor',
    header: 'Preventor',
    cell: ({ row }) =>
      row.original.preventor ? (
        <span className="text-sm text-text-primary">{row.original.preventor}</span>
      ) : (
        <span className="text-sm text-text-tertiary italic">Sin asignar</span>
      ),
  },
  {
    id: 'semaforo',
    header: 'Semáforo',
    enableSorting: false,
    cell: ({ row }) => {
      const { alertas, visitasResumidas = [] } = row.original;
      const hayVencida = visitasResumidas.some((v) => v.estado === 'vencida');
      if (alertas === 0 && !hayVencida) {
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-status-success-text bg-status-success-bg border border-status-success-border rounded-full px-2 py-0.5">
            ● Verde
          </span>
        );
      }
      if (hayVencida || alertas > 1) {
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-status-error-text bg-status-error-bg border border-status-error-border rounded-full px-2 py-0.5 whitespace-nowrap">
            <AlertCircle size={10} />
            Rojo — {alertas} alerta{alertas !== 1 ? 's' : ''}
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-status-warning-text bg-status-warning-bg border border-status-warning-border rounded-full px-2 py-0.5 whitespace-nowrap">
          ● Amarillo
        </span>
      );
    },
  },
];

type ActiveTab = 'PRAM' | 'AT' | 'EP';

export function SiniestrosList() {
  const navigate = useNavigate();
  const { data: siniestros = [], isLoading } = useSiniestros();
  const [activeTab, setActiveTab] = useState<ActiveTab>('PRAM');
  const [estadoFilter, setEstadoFilter] = useState<PramEstado | 'todos'>('todos');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let data =
      activeTab === 'PRAM'
        ? siniestros
        : siniestros.filter((s) => s.tipo === activeTab);
    if (estadoFilter !== 'todos') {
      data = data.filter((s) => s.estado === estadoFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (s) =>
          s.trabajador.toLowerCase().includes(q) ||
          s.empleador.toLowerCase().includes(q) ||
          s.pramId.toLowerCase().includes(q)
      );
    }
    return data;
  }, [siniestros, activeTab, estadoFilter, search]);

  const activos = siniestros.filter(
    (s) => s.estado !== 'cerrado' && s.estado !== 'cancelado'
  ).length;

  const tabsWithCount: TabItem[] = TABS.map((t) => ({
    ...t,
    count:
      t.id === 'PRAM'
        ? siniestros.length
        : siniestros.filter((s) => s.tipo === t.id).length,
  }));

  return (
    <ListPageTemplate
      header={
        <PageHeader
          title="Siniestros graves"
          subtitle={`Gestión de PRAM — ${activos} casos activos`}
        />
      }
      tabs={
        <TabBar
          items={tabsWithCount}
          activeTab={activeTab}
          onTabChange={(id) => setActiveTab(id as ActiveTab)}
        />
      }
    >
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
          onChange={(e) =>
            setEstadoFilter(e.target.value as PramEstado | 'todos')
          }
          className="px-3 py-2 text-sm border border-border rounded-md bg-background text-text-primary focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="todos">Todos los estados</option>
          {(Object.keys(ESTADO_LABELS) as PramEstado[]).map((e) => (
            <option key={e} value={e}>
              {ESTADO_LABELS[e]}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={COLUMNS}
        data={filtered}
        isLoading={isLoading}
        onRowClick={(row) => navigate(`/siniestros/${row.id}`)}
        emptyMessage="No hay siniestros que coincidan con los filtros."
      />
    </ListPageTemplate>
  );
}
