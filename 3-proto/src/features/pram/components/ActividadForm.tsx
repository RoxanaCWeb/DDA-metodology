import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DetailPageTemplate,
  PageHeader,
  SectionContainer,
  InfoField,
  StatusBadge,
  AlertBanner,
  Button,
  Spinner,
  FormSelect,
  FormTextarea,
  type BadgeStatus,
} from 'ds-mpre-2026';
import { ArrowLeft, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { useActividad } from '../hooks/usePram';
import type { VisitaEstado, VisitaResultado, TipoVisita } from '../types';

function fmtDate(iso?: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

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

const RESULTADOS_INVESTIGACION: { value: VisitaResultado; label: string }[] = [
  { value: 'Sin novedad', label: 'Sin novedad' },
  { value: 'Medidas implementadas', label: 'Medidas implementadas' },
  { value: 'Medidas no implementadas', label: 'Medidas no implementadas' },
];

const RESULTADOS_SEGUIMIENTO: { value: VisitaResultado; label: string }[] = [
  { value: 'Medidas permanentes implementadas', label: 'Medidas permanentes implementadas' },
  { value: 'Medidas no implementadas', label: 'Medidas no implementadas' },
  { value: 'Sin novedad', label: 'Sin novedad' },
];

const TIPO_LABEL: Record<TipoVisita, string> = {
  T1: 'T1 — Investigación PRAM',
  T2: 'T2 — Investigación adicional',
  T3: 'T3 — Seguimiento PRAM',
  T4: 'T4 — Establecimientos similares',
  T5: 'T5 — Seguimiento 6 meses',
  T6: 'T6 — Seguimiento 12 meses',
};

function isInvestigacion(tipo: TipoVisita) {
  return tipo === 'T1' || tipo === 'T2';
}

export function ActividadForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: actividad, isLoading, isError } = useActividad(id!);

  const [resultado, setResultado] = useState<VisitaResultado | ''>('');
  const [observaciones, setObservaciones] = useState('');
  const [guardado, setGuardado] = useState(false);

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !actividad) {
    return (
      <AlertBanner
        variant="error"
        title="No se pudo cargar la actividad"
        description="Verificá la conexión y volvé a intentar."
      />
    );
  }

  const esInvestigacion = isInvestigacion(actividad.tipo);
  const resultados = esInvestigacion ? RESULTADOS_INVESTIGACION : RESULTADOS_SEGUIMIENTO;

  function handleGuardar() {
    setGuardado(true);
    setTimeout(() => navigate('/actividades'), 1500);
  }

  return (
    <DetailPageTemplate
      header={
        <div className="flex flex-col gap-3">
          <button
            onClick={() => navigate('/actividades')}
            className="self-start inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary transition-colors"
          >
            <ArrowLeft size={14} />
            Volver a mis actividades
          </button>
          <div className="flex items-start justify-between gap-4">
            <PageHeader
              title={TIPO_LABEL[actividad.tipo]}
              subtitle={`${actividad.pramId} · ${actividad.trabajador}`}
            />
            <StatusBadge variant={visitaVariant(actividad.estado)} className="mt-1 shrink-0">
              {ESTADO_LABELS[actividad.estado]}
            </StatusBadge>
          </div>
        </div>
      }
      footer={
        guardado ? (
          <div className="flex items-center gap-2 text-sm text-status-success-text font-semibold">
            <CheckCircle2 size={16} />
            Actividad completada
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate('/actividades')}>
              Cancelar
            </Button>
            <Button
              size="sm"
              disabled={!resultado}
              onClick={handleGuardar}
            >
              Completar actividad
            </Button>
          </div>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {actividad.estado === 'vencida' && (
          <AlertBanner
            variant="error"
            title="Esta actividad está vencida"
            description={`Fecha límite: ${fmtDate(actividad.fechaLimite)}. Completala y justificá el motivo de la demora en observaciones.`}
          />
        )}

        <SectionContainer title="Datos de la visita" icon={<Clock size={14} />}>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            <InfoField label="PRAM" value={actividad.pramId} />
            <InfoField label="Trabajador" value={actividad.trabajador} />
            <InfoField label="Empleador" value={actividad.empleador} />
            <InfoField label="Fecha límite" value={fmtDate(actividad.fechaLimite)} />
            <InfoField label="Tipo" value={TIPO_LABEL[actividad.tipo]} />
          </div>
        </SectionContainer>

        <SectionContainer
          title={esInvestigacion ? 'Formulario de investigación' : 'Formulario de seguimiento'}
          icon={esInvestigacion ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
        >
          <div className="flex flex-col gap-4 max-w-lg">
            {esInvestigacion ? (
              <div className="rounded-md bg-status-info-bg border border-status-info-border p-4 text-sm text-status-info-text">
                Completar con los datos relevados en la visita de investigación (secciones 01-10 del formulario PRAM).
              </div>
            ) : (
              <div className="rounded-md bg-status-info-bg border border-status-info-border p-4 text-sm text-status-info-text">
                Verificar el estado de implementación de las medidas correctivas definidas en la investigación.
              </div>
            )}

            <FormSelect
              label="Resultado de la visita"
              value={resultado}
              onChange={(e) => setResultado(e.target.value as VisitaResultado)}
              options={[
                { value: '', label: 'Seleccioná un resultado...' },
                ...resultados,
              ]}
              required
            />

            <FormTextarea
              label="Observaciones"
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Describí lo observado durante la visita..."
              rows={4}
            />
          </div>
        </SectionContainer>
      </div>
    </DetailPageTemplate>
  );
}
