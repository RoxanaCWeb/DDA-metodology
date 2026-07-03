import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DetailPageTemplate,
  PageHeader,
  TabBar,
  StatusBadge,
  InfoField,
  SectionContainer,
  AlertBanner,
  ConfirmModal,
  Button,
  Spinner,
  StateTransition,
  DataTable,
  Drawer,
  FormSelect,
  FormInput,
  type TabItem,
  type BadgeStatus,
} from 'ds-mpre-2026';
import type { ColumnDef } from '@tanstack/react-table';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Clock,
  XCircle,
  Plus,
  FileText,
  User,
  Building2,
  Trash2,
} from 'lucide-react';
import { useSiniestro } from '../hooks/usePram';
import { FormularioSRT } from './FormularioSRT';
import type { PramEstado, VisitaEstado, TipoVisita, Visita } from '../types';

// ─── Constantes de documentos requeridos por tipo de visita ──────────────────

const DOCS_REQUERIDOS: Record<TipoVisita, string[]> = {
  T1: ['Acta de instauración de PRAM', 'Informe de investigación', 'Acta/constancia de visita', 'Fotos/anexos', 'Evaluación de riesgos', 'Medidas de control y fechas', 'Relevamiento de similares'],
  T2: ['Informe de investigación', 'Acta/constancia de visita', 'Fotos/anexos'],
  T3: ['Acta/constancia de visita', 'Constancia verificación post-medidas', 'Fotos/anexos'],
  T4: ['Acta/constancia de visita', 'Constancia verificación similares', 'Fotos/anexos'],
  T5: ['Acta/constancia de visita', 'Constancia verificación 6 meses', 'Fotos/anexos'],
  T6: ['Acta/constancia de visita', 'Constancia verificación final', 'Fotos/anexos'],
};

interface DocumentoMock {
  id: string;
  tipo: string;
  nombre: string;
  fechaSubida: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtDate(iso?: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

const ESTADO_LABELS: Record<PramEstado, string> = {
  pendiente: 'Pendiente',
  en_investigacion: 'En investigación',
  en_seguimiento: 'En seguimiento',
  cerrado: 'Cerrado',
  cancelado: 'Cancelado',
};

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

const VISITA_ESTADO_LABELS: Record<VisitaEstado, string> = {
  pendiente: 'Pendiente',
  completada: 'Completada',
  vencida: 'Vencida',
  cancelada: 'Cancelada',
};

function visitaVariant(estado: VisitaEstado): BadgeStatus {
  const map: Record<VisitaEstado, BadgeStatus> = {
    pendiente: 'warning',
    completada: 'success',
    vencida: 'error',
    cancelada: 'neutral',
  };
  return map[estado];
}

const TIPO_VISITA_LABEL: Record<TipoVisita, string> = {
  T1: 'T1 — Investigación PRAM',
  T2: 'T2 — Investigación adicional',
  T3: 'T3 — Seguimiento PRAM',
  T4: 'T4 — Establecimientos similares',
  T5: 'T5 — Seguimiento 6 meses',
  T6: 'T6 — Seguimiento 12 meses',
};

// ─── Tabs ─────────────────────────────────────────────────────────────────────

const TABS: TabItem[] = [
  { id: 'informacion', label: 'Información' },
  { id: 'investigacion', label: 'Investigación' },
  { id: 'visitas', label: 'Visitas' },
  { id: 'seguimiento', label: 'Seguimiento' },
];

type ActiveTab = 'informacion' | 'investigacion' | 'visitas' | 'seguimiento';

// ─── Tab: Información ─────────────────────────────────────────────────────────

function TabInformacion({ siniestro }: { siniestro: ReturnType<typeof useSiniestro>['data'] }) {
  if (!siniestro) return null;
  return (
    <div className="flex flex-col gap-4">
      <SectionContainer title="Datos del caso">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <InfoField label="PRAM ID" value={siniestro.pramId} />
          <InfoField label="Tipo" value={siniestro.tipo === 'AT' ? 'Accidente de trabajo' : 'Enfermedad profesional'} />
          <InfoField label="Estado" value={
            <StatusBadge variant={estadoVariant(siniestro.estado)} size="sm">
              {ESTADO_LABELS[siniestro.estado]}
            </StatusBadge>
          } />
          <InfoField label="Fecha 0" value={fmtDate(siniestro.fecha0)} />
          <InfoField label="Fecha activación" value={fmtDate(siniestro.fechaActivacion)} />
          <InfoField label="Preventor" value={siniestro.preventor ?? 'Sin asignar'} />
        </div>
      </SectionContainer>

      <SectionContainer title="Trabajador" icon={<User size={14} />}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <InfoField label="Nombre" value={siniestro.trabajador} />
          <InfoField label="CUIL" value={siniestro.cuil} />
          <InfoField label="Provincia" value={siniestro.provincia} />
          <InfoField label="Localidad" value={siniestro.localidad} />
        </div>
      </SectionContainer>

      <SectionContainer title="Empleador" icon={<Building2 size={14} />}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <InfoField label="Razón social" value={siniestro.empleador} />
          <InfoField label="CUIT" value={siniestro.cuit} />
        </div>
      </SectionContainer>

      <SectionContainer title="Datos de la denuncia">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <InfoField label="N° siniestro ART" value={siniestro.nroSiniestroART ?? '—'} />
          <InfoField label="N° denuncia" value={siniestro.nroDenuncia ?? '—'} />
          <InfoField label="Patología trazadora" value={siniestro.patologiaTrazadora ?? '—'} />
          <InfoField label="Fecha denuncia" value={fmtDate(siniestro.fechaDenuncia)} />
          <InfoField label="RAR" value={siniestro.rar ?? '—'} />
          <InfoField label="SVCC" value={siniestro.svcc ?? '—'} />
        </div>
      </SectionContainer>

      <SectionContainer title="Datos médicos">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <InfoField label="Estado médico" value={siniestro.estadoMedico ?? '—'} />
          <InfoField label="CIE-10" value={siniestro.cie10 ?? '—'} />
          <InfoField label="Severidad" value={siniestro.severidadLesion ?? '—'} />
          <InfoField label="Diagnóstico de certeza" value={siniestro.diagCerteza ?? '—'} className="col-span-2" />
          <InfoField label="Relato del accidente" value={siniestro.relato ?? '—'} className="col-span-full" />
        </div>
      </SectionContainer>
    </div>
  );
}

// ─── Tab: Investigación ───────────────────────────────────────────────────────

function TabInvestigacion({
  siniestro,
  onFpaChange,
}: {
  siniestro: ReturnType<typeof useSiniestro>['data'];
  onFpaChange: (v: 'si' | 'no' | '') => void;
}) {
  if (!siniestro) return null;
  return <FormularioSRT siniestro={siniestro} onFpaChange={onFpaChange} />;
}

// ─── Drawer: Registrar visita (resultado + documentos) ───────────────────────

const RESULTADO_OPTS = [
  { value: 'Medidas implementadas', label: 'Medidas implementadas' },
  { value: 'Medidas no implementadas', label: 'Medidas no implementadas' },
  { value: 'Medidas permanentes implementadas', label: 'Medidas permanentes implementadas' },
  { value: 'Sin novedad', label: 'Sin novedad' },
];

function VisitaRegistrarDrawer({
  visita,
  open,
  onClose,
  onGuardar,
}: {
  visita: Visita | null;
  open: boolean;
  onClose: () => void;
  onGuardar: (visitaId: string, resultado: string) => void;
}) {
  const [seccion, setSeccion] = useState<'resultado' | 'documentos'>('resultado');
  const [resultado, setResultado] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [documentos, setDocumentos] = useState<DocumentoMock[]>([]);
  const [tipoDoc, setTipoDoc] = useState('');
  const [docNombre, setDocNombre] = useState('');
  const [reclasificarId, setReclasificarId] = useState<string | null>(null);
  const [reclasificarTipo, setReclasificarTipo] = useState('');

  if (!visita) return null;

  const tiposDisponibles = DOCS_REQUERIDOS[visita.tipo] ?? [];
  const tipoOpts = tiposDisponibles.map((t) => ({ value: t, label: t }));

  function handleSimularSubida() {
    if (!tipoDoc || !docNombre) return;
    if (!docNombre.toLowerCase().endsWith('.pdf')) {
      alert('Solo se aceptan archivos PDF.');
      return;
    }
    const nuevo: DocumentoMock = {
      id: `DOC-${Date.now()}`,
      tipo: tipoDoc,
      nombre: docNombre,
      fechaSubida: new Date().toISOString().split('T')[0],
    };
    setDocumentos((d) => [...d, nuevo]);
    setTipoDoc('');
    setDocNombre('');
  }

  function handleEliminar(id: string) {
    const doc = documentos.find((d) => d.id === id);
    const esUnicoDelTipo = documentos.filter((d) => d.tipo === doc?.tipo).length === 1;
    const esRequerido = tiposDisponibles.includes(doc?.tipo ?? '');
    if (esUnicoDelTipo && esRequerido) {
      if (!confirm(`Al eliminar este documento la visita quedará sin "${doc?.tipo}", que es requerido. ¿Confirmar eliminación?`)) return;
    }
    setDocumentos((d) => d.filter((doc) => doc.id !== id));
  }

  function handleReclasificar() {
    if (!reclasificarId || !reclasificarTipo) return;
    setDocumentos((d) =>
      d.map((doc) => (doc.id === reclasificarId ? { ...doc, tipo: reclasificarTipo } : doc))
    );
    setReclasificarId(null);
    setReclasificarTipo('');
  }

  const docsSubidos = new Set(documentos.map((d) => d.tipo));
  const docsFaltantes = tiposDisponibles.filter((t) => !docsSubidos.has(t));

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={`Registrar — ${TIPO_VISITA_LABEL[visita.tipo]}`}
      subtitle={`Preventor: ${visita.preventor} · Límite: ${fmtDate(visita.fechaLimite)}`}
      size="md"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button>
          <Button
            size="sm"
            disabled={seccion === 'resultado' && !resultado}
            onClick={() => {
              if (seccion === 'resultado' && resultado) {
                onGuardar(visita.id, resultado);
                onClose();
              }
            }}
          >
            {seccion === 'resultado' ? 'Guardar resultado' : 'Cerrar'}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col h-full">
        {/* Tab toggle */}
        <div className="flex gap-1 p-4 border-b border-border">
          {(['resultado', 'documentos'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSeccion(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize ${
                seccion === s
                  ? 'bg-brand-primary text-white'
                  : 'text-text-secondary hover:bg-background-subtle'
              }`}
            >
              {s === 'resultado' ? 'Resultado' : `Documentos ${documentos.length > 0 ? `(${documentos.length})` : ''}`}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {seccion === 'resultado' && (
            <>
              {visita.estado === 'vencida' && (
                <div className="p-3 bg-status-error-bg border border-status-error-border rounded text-xs text-status-error-text">
                  Esta visita está vencida. Registrá el resultado y justificá la demora en observaciones.
                </div>
              )}
              <FormSelect
                id="reg_resultado"
                label="Resultado de la visita *"
                options={RESULTADO_OPTS}
                value={resultado}
                onChange={setResultado}
                placeholder="Seleccionar resultado"
              />
              <FormTextarea
                id="reg_observaciones"
                label="Observaciones"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                rows={4}
                placeholder="Describí lo observado durante la visita..."
              />
            </>
          )}

          {seccion === 'documentos' && (
            <>
              {/* Semáforo documental */}
              {docsFaltantes.length === 0 ? (
                <div className="p-3 bg-status-success-bg border border-status-success-border rounded text-xs text-status-success-text">
                  ● Documentación completa — todos los documentos requeridos están subidos.
                </div>
              ) : (
                <div className="p-3 bg-status-warning-bg border border-status-warning-border rounded text-xs text-status-warning-text space-y-1">
                  <p className="font-semibold">Documentos faltantes:</p>
                  <ul className="list-disc list-inside">
                    {docsFaltantes.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </div>
              )}

              {/* Subir documento */}
              <div className="border border-border rounded-md p-3 space-y-3">
                <p className="text-xs font-semibold text-text-secondary">Subir documento (solo PDF)</p>
                <FormSelect
                  id="doc_tipo"
                  label="Tipo de documento *"
                  options={tipoOpts}
                  value={tipoDoc}
                  onChange={setTipoDoc}
                  placeholder="Seleccionar tipo"
                />
                <FormInput
                  id="doc_nombre"
                  label="Nombre del archivo (simulado)"
                  value={docNombre}
                  onChange={(e) => setDocNombre(e.target.value)}
                  placeholder="Ej: acta-visita-T1.pdf"
                />
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!tipoDoc || !docNombre}
                  onClick={handleSimularSubida}
                >
                  + Registrar documento
                </Button>
              </div>

              {/* Lista de documentos subidos */}
              {documentos.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-text-secondary">Documentos registrados</p>
                  {documentos.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between gap-3 p-2 border border-border rounded text-xs">
                      <div>
                        <p className="font-medium text-text-primary">{doc.nombre}</p>
                        <p className="text-text-secondary">{doc.tipo} · {doc.fechaSubida}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {reclasificarId === doc.id ? (
                          <>
                            <select
                              value={reclasificarTipo}
                              onChange={(e) => setReclasificarTipo(e.target.value)}
                              className="text-xs border border-border rounded px-2 py-1 bg-background text-text-primary focus:outline-none"
                            >
                              <option value="">Seleccionar tipo</option>
                              {tiposDisponibles.map((t) => <option key={t} value={t}>{t}</option>)}
                            </select>
                            <button type="button" onClick={handleReclasificar} className="text-brand-primary font-semibold hover:underline">OK</button>
                            <button type="button" onClick={() => setReclasificarId(null)} className="text-text-secondary hover:underline">✕</button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => { setReclasificarId(doc.id); setReclasificarTipo(doc.tipo); }}
                              className="text-brand-primary hover:underline"
                            >
                              Reclasificar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEliminar(doc.id)}
                              className="text-status-error-text hover:underline"
                            >
                              Eliminar
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Drawer>
  );
}

// ─── Tab: Visitas — DataTable + Drawer ───────────────────────────────────────

const PREVENTOR_OPTS = [
  { value: 'PREV-001', label: 'Pérez, Laura' },
  { value: 'PREV-002', label: 'Torres, Pablo' },
  { value: 'PREV-003', label: 'Sánchez, Miguel' },
  { value: 'PREV-004', label: 'González, Ricardo' },
];

const TIPO_VISITA_OPTS = [
  { value: 'T1', label: 'T1 — Investigación PRAM' },
  { value: 'T2', label: 'T2 — Investigación adicional' },
  { value: 'T3', label: 'T3 — Seguimiento PRAM' },
  { value: 'T4', label: 'T4 — Establecimientos similares' },
  { value: 'T5', label: 'T5 — Seguimiento 6 meses' },
  { value: 'T6', label: 'T6 — Seguimiento 12 meses' },
];

function TabVisitas({
  visitas,
  estado,
  onResultadoRegistrado,
}: {
  visitas: Visita[];
  estado: PramEstado;
  onResultadoRegistrado?: (visitaId: string, resultado: string) => void;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [nuevaTipo, setNuevaTipo] = useState('');
  const [nuevaFecha, setNuevaFecha] = useState('');
  const [nuevaPreventor, setNuevaPreventor] = useState('');
  const [visitaSeleccionada, setVisitaSeleccionada] = useState<Visita | null>(null);
  const [registrarOpen, setRegistrarOpen] = useState(false);
  const [visitasLocales, setVisitasLocales] = useState<Visita[]>(visitas);

  const visitaColumns: ColumnDef<Visita>[] = [
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ row }) => (
        <span className="font-mono text-xs text-text-secondary">{row.original.id}</span>
      ),
    },
    {
      accessorKey: 'tipo',
      header: 'Tipo',
      cell: ({ row }) => (
        <span className="text-sm text-text-primary">{TIPO_VISITA_LABEL[row.original.tipo]}</span>
      ),
    },
    {
      accessorKey: 'estado',
      header: 'Estado',
      cell: ({ row }) => (
        <StatusBadge variant={visitaVariant(row.original.estado)} size="sm">
          {VISITA_ESTADO_LABELS[row.original.estado]}
        </StatusBadge>
      ),
    },
    {
      accessorKey: 'fechaLimite',
      header: 'Fecha límite',
      cell: ({ row }) => (
        <span className="text-sm text-text-primary whitespace-nowrap">
          {fmtDate(row.original.fechaLimite)}
        </span>
      ),
    },
    {
      accessorKey: 'fechaRealizada',
      header: 'Fecha realizada',
      cell: ({ row }) => (
        <span className="text-sm text-text-secondary">
          {row.original.fechaRealizada ? fmtDate(row.original.fechaRealizada) : '—'}
        </span>
      ),
    },
    {
      accessorKey: 'preventor',
      header: 'Preventor',
      cell: ({ row }) => (
        <span className="text-sm text-text-primary">{row.original.preventor}</span>
      ),
    },
    {
      id: 'acciones',
      header: '',
      enableSorting: false,
      cell: ({ row }) =>
        row.original.estado === 'pendiente' || row.original.estado === 'vencida' ? (
          <button
            className="text-xs text-brand-primary hover:underline font-medium"
            onClick={() => { setVisitaSeleccionada(row.original); setRegistrarOpen(true); }}
          >
            Registrar
          </button>
        ) : (
          <button
            className="text-xs text-text-tertiary hover:underline"
            onClick={() => { setVisitaSeleccionada(row.original); setRegistrarOpen(true); }}
          >
            Ver docs
          </button>
        ),
    },
  ];

  const vencidas = visitasLocales.filter((v) => v.estado === 'vencida');

  function handleGuardarResultado(visitaId: string, resultado: string) {
    setVisitasLocales((prev) =>
      prev.map((v) =>
        v.id === visitaId ? { ...v, estado: 'completada' as const, resultado: resultado as Visita['resultado'] } : v
      )
    );
    onResultadoRegistrado?.(visitaId, resultado);
  }

  return (
    <div className="flex flex-col gap-4">
      {vencidas.length > 0 && (
        <AlertBanner
          variant="error"
          title={`${vencidas.length} visita${vencidas.length > 1 ? 's' : ''} vencida${vencidas.length > 1 ? 's' : ''}`}
          description={vencidas.map((v) => TIPO_VISITA_LABEL[v.tipo]).join(', ')}
        />
      )}

      <SectionContainer
        title="Visitas programadas"
        action={
          estado === 'en_investigacion' ? (
            <button
              onClick={() => setDrawerOpen(true)}
              className="text-xs text-brand-primary font-semibold hover:underline inline-flex items-center gap-1"
            >
              <Plus size={12} />
              Nueva visita
            </button>
          ) : null
        }
      >
        {visitasLocales.length === 0 ? (
          <div className="text-sm text-text-secondary text-center py-8">
            Sin visitas programadas.
          </div>
        ) : (
          <DataTable
            columns={visitaColumns}
            data={visitasLocales}
            isLoading={false}
            emptyMessage="Sin visitas."
          />
        )}
      </SectionContainer>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Nueva visita"
        subtitle="Programar visita adicional al caso"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setDrawerOpen(false)}>
              Cancelar
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setDrawerOpen(false);
                setNuevaTipo('');
                setNuevaFecha('');
                setNuevaPreventor('');
              }}
            >
              Programar visita
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4 p-4">
          <FormSelect
            id="nueva_tipo"
            label="Tipo de visita"
            options={TIPO_VISITA_OPTS}
            value={nuevaTipo}
            onChange={setNuevaTipo}
            placeholder="Seleccionar tipo"
          />
          <FormInput
            id="nueva_fecha"
            label="Fecha límite"
            type="date"
            value={nuevaFecha}
            onChange={(e) => setNuevaFecha(e.target.value)}
          />
          <FormSelect
            id="nueva_preventor"
            label="Preventor asignado"
            options={PREVENTOR_OPTS}
            value={nuevaPreventor}
            onChange={setNuevaPreventor}
            placeholder="Seleccionar preventor"
          />
        </div>
      </Drawer>

      <VisitaRegistrarDrawer
        visita={visitaSeleccionada}
        open={registrarOpen}
        onClose={() => setRegistrarOpen(false)}
        onGuardar={handleGuardarResultado}
      />
    </div>
  );
}

// ─── Tab: Seguimiento ─────────────────────────────────────────────────────────

interface SeguimientoMedida {
  medidaIdx: number;
  medidaDesc: string;
  fechaPrevista: string;
  fechaVerificacion: string;
  resultado: string;
}

interface EstablecimientoSimilarLocal {
  id: string;
  razonSocial: string;
  cuit: string;
  seguimientos: SeguimientoMedida[];
}

const MEDIDAS_S09_PLACEHOLDER = [
  'Señalización de zonas de riesgo mediante pictogramas normalizados',
  'Capacitación en uso correcto de equipos de protección individual (EPP)',
  'Mantenimiento preventivo de maquinaria conforme al plan establecido',
];

// ─── Semáforo helpers ──────────────────────────────────────────────────────────

type SemaforoNivel = 'verde' | 'amarillo' | 'rojo';

function getSemaforoVisita(v: Visita): SemaforoNivel {
  if (v.estado === 'vencida') return 'rojo';
  if (v.estado === 'completada') return 'verde';
  return 'amarillo';
}

function getSemaforoGeneral(visitas: Visita[]): SemaforoNivel {
  if (visitas.length === 0) return 'verde';
  if (visitas.some((v) => v.estado === 'vencida')) return 'rojo';
  if (visitas.some((v) => v.estado === 'pendiente')) return 'amarillo';
  return 'verde';
}

function SemaforoBadge({ nivel, label }: { nivel: SemaforoNivel; label?: string }) {
  const cls = {
    verde: 'bg-status-success-bg text-status-success-text border-status-success-border',
    amarillo: 'bg-status-warning-bg text-status-warning-text border-status-warning-border',
    rojo: 'bg-status-error-bg text-status-error-text border-status-error-border',
  }[nivel];
  const dot = { verde: '●', amarillo: '●', rojo: '●' }[nivel];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border ${cls}`}>
      {dot} {label ?? nivel.charAt(0).toUpperCase() + nivel.slice(1)}
    </span>
  );
}

// ─── Tab: Seguimiento ─────────────────────────────────────────────────────────

function TabSeguimiento({
  replicaEnSimilares,
  visitas,
  resultadosVisitas,
  pdfEgresoGenerado,
  onGenerarPdfEgreso,
  fecha0,
}: {
  replicaEnSimilares: 'si' | 'no' | '';
  visitas: Visita[];
  resultadosVisitas: Record<string, string>;
  pdfEgresoGenerado: boolean;
  onGenerarPdfEgreso: () => void;
  fecha0: string;
}) {
  // Detectar visitas con incumplimiento (por mock estado o por resultado registrado)
  const visitasIncumplimiento = visitas.filter(
    (v) =>
      resultadosVisitas[v.id] === 'Medidas no implementadas' ||
      v.resultado === 'Medidas no implementadas'
  );
  const visitaT6 = visitas.find((v) => v.tipo === 'T6');
  const t6Completada =
    visitaT6?.estado === 'completada' ||
    resultadosVisitas[visitaT6?.id ?? ''] === 'Medidas permanentes implementadas';
  const hoy = new Date().toISOString().split('T')[0];
  const fechaMinEgreso = fecha0
    ? new Date(new Date(fecha0).setFullYear(new Date(fecha0).getFullYear() + 1))
        .toISOString()
        .split('T')[0]
    : '';
  const [djSimilares, setDjSimilares] = useState<'si' | 'no' | ''>(() =>
    replicaEnSimilares === 'si' ? 'si' : replicaEnSimilares === 'no' ? 'no' : ''
  );
  const [establecimientos, setEstablecimientos] = useState<EstablecimientoSimilarLocal[]>([]);
  const [drawerEstOpen, setDrawerEstOpen] = useState(false);
  const [newRazonSocial, setNewRazonSocial] = useState('');
  const [newCuit, setNewCuit] = useState('');

  function handleAddEstablecimiento() {
    if (!newRazonSocial.trim()) return;
    const nuevo: EstablecimientoSimilarLocal = {
      id: `EST-${establecimientos.length + 1}`,
      razonSocial: newRazonSocial.trim(),
      cuit: newCuit.trim(),
      seguimientos: MEDIDAS_S09_PLACEHOLDER.map((desc, idx) => ({
        medidaIdx: idx,
        medidaDesc: desc,
        fechaPrevista: '',
        fechaVerificacion: '',
        resultado: 'pendiente',
      })),
    };
    setEstablecimientos((prev) => [...prev, nuevo]);
    setNewRazonSocial('');
    setNewCuit('');
    setDrawerEstOpen(false);
  }

  function handleRemoveEst(id: string) {
    setEstablecimientos((prev) => prev.filter((e) => e.id !== id));
  }

  function handleUpdateSeg(
    estId: string,
    medidaIdx: number,
    field: 'fechaPrevista' | 'fechaVerificacion' | 'resultado',
    value: string
  ) {
    setEstablecimientos((prev) =>
      prev.map((e) =>
        e.id !== estId
          ? e
          : {
              ...e,
              seguimientos: e.seguimientos.map((s) =>
                s.medidaIdx !== medidaIdx ? s : { ...s, [field]: value }
              ),
            }
      )
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Semáforo de completitud */}
      <SectionContainer title="Completitud documental">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4 py-1">
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Estado general</span>
            <SemaforoBadge nivel={getSemaforoGeneral(visitas)} />
          </div>
          {visitas.length === 0 ? (
            <p className="text-sm text-text-secondary">Sin visitas programadas.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-xs font-semibold text-text-secondary py-2 pr-4">Visita</th>
                    <th className="text-left text-xs font-semibold text-text-secondary py-2 pr-4">Fecha límite</th>
                    <th className="text-left text-xs font-semibold text-text-secondary py-2 pr-4">Estado</th>
                    <th className="text-left text-xs font-semibold text-text-secondary py-2">Semáforo</th>
                  </tr>
                </thead>
                <tbody>
                  {visitas.map((v) => (
                    <tr key={v.id} className="border-b border-border last:border-0">
                      <td className="py-2 pr-4 text-xs font-medium text-text-primary">{TIPO_VISITA_LABEL[v.tipo]}</td>
                      <td className="py-2 pr-4 text-xs text-text-secondary whitespace-nowrap">{fmtDate(v.fechaLimite)}</td>
                      <td className="py-2 pr-4">
                        <StatusBadge variant={visitaVariant(v.estado)} size="sm">
                          {VISITA_ESTADO_LABELS[v.estado]}
                        </StatusBadge>
                      </td>
                      <td className="py-2">
                        <SemaforoBadge nivel={getSemaforoVisita(v)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </SectionContainer>

      <SectionContainer title="Medidas permanentes — seguimiento">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-semibold text-text-secondary py-2 pr-4">Medida</th>
                <th className="text-left text-xs font-semibold text-text-secondary py-2 pr-4">Fecha prevista</th>
                <th className="text-left text-xs font-semibold text-text-secondary py-2 pr-4">Fecha verificación</th>
                <th className="text-left text-xs font-semibold text-text-secondary py-2">Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={4} className="text-center text-text-tertiary py-8 text-sm">
                  Sin medidas registradas. Se completan desde la pestaña Investigación (Sección 09/10).
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </SectionContainer>

      <SectionContainer
        title="Declaración jurada — Establecimientos similares"
        action={
          djSimilares === 'si' ? (
            <button
              onClick={() => setDrawerEstOpen(true)}
              className="text-xs text-brand-primary font-semibold hover:underline inline-flex items-center gap-1"
            >
              <Plus size={12} />
              Agregar establecimiento
            </button>
          ) : null
        }
      >
        {replicaEnSimilares === '' && (
          <div className="p-3 bg-background-subtle border border-border rounded-md">
            <p className="text-xs text-text-secondary">
              Esta sección se habilita según el campo <strong>FPA — replica_en_similares</strong> del árbol de causas. Completá el FPA en la pestaña <strong>Investigación</strong> para activarla.
            </p>
          </div>
        )}
        {replicaEnSimilares === 'no' && (
          <div className="p-3 bg-background-subtle border border-border rounded-md">
            <p className="text-xs text-text-secondary">
              El FPA indica que el riesgo <strong>no se replica</strong> en establecimientos similares. No se requiere DJ de similares para este caso.
            </p>
          </div>
        )}
        {replicaEnSimilares === 'si' && (
        <div className="space-y-4">
          <p className="text-sm text-text-primary">
            ¿Se realizaron acciones preventivas en establecimientos con condiciones similares al del accidente?
          </p>
          <div className="flex gap-6">
            {(['si', 'no'] as const).map((opt) => (
              <label key={opt} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="dj_similares"
                  value={opt}
                  checked={djSimilares === opt}
                  onChange={() => setDjSimilares(opt)}
                  className="accent-brand-primary"
                />
                <span className="text-sm text-text-primary">{opt === 'si' ? 'Sí' : 'No'}</span>
              </label>
            ))}
          </div>

          {djSimilares === 'no' && (
            <div className="p-3 bg-background-subtle border border-border rounded-md">
              <p className="text-xs text-text-secondary">
                Se registra la declaración jurada de no aplicabilidad para este caso.
              </p>
            </div>
          )}

          {djSimilares === 'si' && establecimientos.length === 0 && (
            <div className="p-3 bg-status-info-bg border border-status-info-border rounded-md">
              <p className="text-xs text-status-info-text">
                Declaró que existen establecimientos similares. Agregue al menos uno usando el botón superior.
              </p>
            </div>
          )}

          {djSimilares === 'si' && establecimientos.length > 0 && (
            <div className="flex flex-col gap-4">
              {establecimientos.map((est) => (
                <div key={est.id} className="border border-border rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between gap-4 px-4 py-3 bg-background-subtle border-b border-border">
                    <div>
                      <p className="text-sm font-medium text-text-primary">{est.razonSocial}</p>
                      <p className="text-xs text-text-secondary">CUIT: {est.cuit || '—'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveEst(est.id)}
                      className="text-status-error-text hover:opacity-75 transition-opacity"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="p-4 overflow-x-auto">
                    <p className="text-xs text-text-tertiary mb-3">
                      Seguimiento de aplicación de medidas correctivas (Sección 09 del formulario SRT):
                    </p>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left text-xs font-semibold text-text-secondary py-2 pr-3 min-w-52">Medida</th>
                          <th className="text-left text-xs font-semibold text-text-secondary py-2 pr-3">Fecha prevista</th>
                          <th className="text-left text-xs font-semibold text-text-secondary py-2 pr-3">Fecha verificación</th>
                          <th className="text-left text-xs font-semibold text-text-secondary py-2">Resultado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {est.seguimientos.map((seg) => (
                          <tr key={seg.medidaIdx} className="border-b border-border last:border-0">
                            <td className="py-2 pr-3 text-xs text-text-primary align-top">{seg.medidaDesc}</td>
                            <td className="py-2 pr-3 align-top">
                              <input
                                type="date"
                                value={seg.fechaPrevista}
                                onChange={(e) => handleUpdateSeg(est.id, seg.medidaIdx, 'fechaPrevista', e.target.value)}
                                className="text-xs border border-border rounded px-2 py-1 bg-background text-text-primary focus:outline-none focus:ring-1 focus:ring-ring"
                              />
                            </td>
                            <td className="py-2 pr-3 align-top">
                              <input
                                type="date"
                                value={seg.fechaVerificacion}
                                onChange={(e) => handleUpdateSeg(est.id, seg.medidaIdx, 'fechaVerificacion', e.target.value)}
                                className="text-xs border border-border rounded px-2 py-1 bg-background text-text-primary focus:outline-none focus:ring-1 focus:ring-ring"
                              />
                            </td>
                            <td className="py-2 align-top">
                              <select
                                value={seg.resultado}
                                onChange={(e) => handleUpdateSeg(est.id, seg.medidaIdx, 'resultado', e.target.value)}
                                className="text-xs border border-border rounded px-2 py-1 bg-background text-text-primary focus:outline-none focus:ring-1 focus:ring-ring"
                              >
                                <option value="pendiente">Pendiente</option>
                                <option value="en_proceso">En proceso</option>
                                <option value="cumplida">Cumplida</option>
                                <option value="no_cumplida">No cumplida</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        )}
      </SectionContainer>

      <SectionContainer title="Notificaciones SRT">
        <div className="flex flex-col gap-3">
          {/* PDF de incumplimiento */}
          <div
            className={`rounded-lg border p-4 flex items-start justify-between gap-4 ${
              visitasIncumplimiento.length > 0
                ? 'border-status-error-border bg-status-error-bg'
                : 'border-border bg-background-subtle opacity-60'
            }`}
          >
            <div>
              <p className="text-sm font-semibold text-text-primary">PDF de incumplimiento (24 hs)</p>
              <p className="text-xs text-text-secondary mt-1">
                Se genera cuando una visita registra "Medidas no implementadas". Plazo normativo: 24 hs desde la visita.
              </p>
              {visitasIncumplimiento.length > 0 && (
                <p className="text-xs font-medium text-status-error-text mt-1">
                  {visitasIncumplimiento.length} visita{visitasIncumplimiento.length > 1 ? 's' : ''} con incumplimiento detectado
                </p>
              )}
            </div>
            <Button
              size="sm"
              variant="outline"
              disabled={visitasIncumplimiento.length === 0}
              onClick={() => alert('Generando PDF de incumplimiento SRT...')}
            >
              Generar PDF
            </Button>
          </div>

          {/* PDF de egreso */}
          <div
            className={`rounded-lg border p-4 flex items-start justify-between gap-4 ${
              t6Completada && hoy >= fechaMinEgreso
                ? 'border-status-success-border bg-status-success-bg'
                : 'border-border bg-background-subtle opacity-60'
            }`}
          >
            <div>
              <p className="text-sm font-semibold text-text-primary">PDF de egreso (72 hs — habilita cierre del PRAM)</p>
              <p className="text-xs text-text-secondary mt-1">
                Disponible cuando T6 está completada con "Medidas permanentes implementadas" y se superaron 12 meses desde la Fecha 0.
                {fechaMinEgreso && (
                  <span className="block mt-0.5">Habilitado a partir del: {fmtDate(fechaMinEgreso)}</span>
                )}
              </p>
              {pdfEgresoGenerado && (
                <p className="text-xs font-medium text-status-success-text mt-1">PDF generado — el PRAM puede cerrarse</p>
              )}
            </div>
            <Button
              size="sm"
              variant={pdfEgresoGenerado ? 'outline' : 'primary'}
              disabled={!(t6Completada && hoy >= fechaMinEgreso) || pdfEgresoGenerado}
              onClick={onGenerarPdfEgreso}
            >
              {pdfEgresoGenerado ? 'Generado ✓' : 'Generar PDF'}
            </Button>
          </div>

          {/* PDF de ausencia de firma */}
          <div className="rounded-lg border border-border bg-background-subtle p-4">
            <p className="text-sm font-semibold text-text-primary">PDF de ausencia de firma — representante trabajadores (5 días hábiles)</p>
            <p className="text-xs text-text-secondary mt-1">
              Se gestiona desde la sección <strong>RT</strong> en la pestaña <strong>Investigación</strong>. El botón de generación aparece automáticamente cuando venció el plazo de 7 días sin firma.
            </p>
          </div>
        </div>
      </SectionContainer>

      <Drawer
        open={drawerEstOpen}
        onClose={() => setDrawerEstOpen(false)}
        title="Agregar establecimiento similar"
        subtitle="Declarar establecimiento con condiciones similares al accidente"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setDrawerEstOpen(false)}>
              Cancelar
            </Button>
            <Button size="sm" onClick={handleAddEstablecimiento} disabled={!newRazonSocial.trim()}>
              Agregar
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4 p-4">
          <FormInput
            id="new_razon_social"
            label="Razón social"
            value={newRazonSocial}
            onChange={(e) => setNewRazonSocial(e.target.value)}
            placeholder="Nombre del empleador"
          />
          <FormInput
            id="new_cuit"
            label="CUIT"
            value={newCuit}
            onChange={(e) => setNewCuit(e.target.value)}
            placeholder="XX-XXXXXXXX-X"
          />
        </div>
      </Drawer>
    </div>
  );
}

// ─── Modal de cancelación con motivo ─────────────────────────────────────────

const MOTIVO_CANCELACION_OPTS = [
  { value: 'duplicado', label: 'Siniestro duplicado' },
  { value: 'error_carga', label: 'Error en la carga de datos' },
  { value: 'no_corresponde', label: 'No corresponde a ART' },
];

function ModalCancelar({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [motivo, setMotivo] = useState('');

  function handleClose() {
    setMotivo('');
    onClose();
  }

  const motivoLabel = MOTIVO_CANCELACION_OPTS.find((o) => o.value === motivo)?.label;

  return (
    <>
      {/* Step 1: select motivo in a drawer */}
      <Drawer
        open={open}
        onClose={handleClose}
        title="Cancelar PRAM"
        subtitle="Seleccioná el motivo de cancelación"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={handleClose}>
              Volver
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (motivo) {
                  onConfirm();
                  handleClose();
                }
              }}
              className="bg-status-error-text hover:bg-status-error-text/90 text-white border-0"
            >
              Confirmar cancelación
            </Button>
          </div>
        }
      >
        <div className="p-4 space-y-4">
          <AlertBanner
            variant="error"
            title="Esta acción es irreversible"
            description="El caso quedará cancelado y no podrá reactivarse."
          />
          <FormSelect
            id="motivo_cancelacion"
            label="Motivo de cancelación"
            options={MOTIVO_CANCELACION_OPTS}
            value={motivo}
            onChange={setMotivo}
            placeholder="Seleccionar motivo"
          />
          {motivoLabel && (
            <p className="text-xs text-text-secondary">
              Motivo seleccionado: <strong>{motivoLabel}</strong>
            </p>
          )}
        </div>
      </Drawer>
    </>
  );
}

// ─── Modal de confirmación de transición ─────────────────────────────────────

type TransitionModal = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  variant: 'warning' | 'danger' | 'info';
  onConfirm: () => void;
};

// ─── Footer de acciones ───────────────────────────────────────────────────────

function FooterAcciones({
  estado,
  pdfGenerado,
  onIniciarInvestigacion,
  onIniciarSeguimiento,
  onCerrarPram,
  onCancelar,
}: {
  estado: PramEstado;
  pdfGenerado: boolean;
  onIniciarInvestigacion: () => void;
  onIniciarSeguimiento: () => void;
  onCerrarPram: () => void;
  onCancelar: () => void;
}) {
  if (estado === 'cerrado' || estado === 'cancelado') return null;

  return (
    <div className="flex items-center gap-3">
      {estado === 'pendiente' && (
        <>
          <Button variant="outline" size="sm" onClick={onCancelar}>
            Cancelar PRAM
          </Button>
          <Button size="sm" onClick={onIniciarInvestigacion}>
            Iniciar investigación
          </Button>
        </>
      )}
      {estado === 'en_investigacion' && (
        <>
          <Button variant="outline" size="sm" onClick={onCancelar}>
            Cancelar PRAM
          </Button>
          <Button size="sm" onClick={onIniciarSeguimiento}>
            Iniciar seguimiento
          </Button>
        </>
      )}
      {estado === 'en_seguimiento' && (
        <>
          <div className="flex items-center gap-2 text-xs text-text-secondary mr-2">
            <FileText size={14} />
            {pdfGenerado
              ? 'PDF de egreso generado'
              : 'Generar PDF de egreso para habilitar cierre'}
          </div>
          {!pdfGenerado && (
            <Button variant="outline" size="sm" onClick={() => {}}>
              Generar PDF egreso
            </Button>
          )}
          <Button size="sm" disabled={!pdfGenerado} onClick={onCerrarPram}>
            Cerrar PRAM
          </Button>
        </>
      )}
    </div>
  );
}

// ─── Bloque SIMP fijo ─────────────────────────────────────────────────────────

function SimpInfoBar({ siniestro }: { siniestro: ReturnType<typeof useSiniestro>['data'] }) {
  if (!siniestro) return null;
  return (
    <div className="bg-background-subtle border border-border rounded-lg px-4 py-3 grid grid-cols-3 gap-x-6 gap-y-1 sm:grid-cols-5 text-xs">
      <div>
        <span className="text-text-tertiary uppercase tracking-wide">Nombre</span>
        <p className="text-text-primary font-medium mt-0.5">{siniestro.trabajador}</p>
      </div>
      <div>
        <span className="text-text-tertiary uppercase tracking-wide">CUIL</span>
        <p className="text-text-primary font-medium mt-0.5">{siniestro.cuil}</p>
      </div>
      <div>
        <span className="text-text-tertiary uppercase tracking-wide">Fecha ingreso</span>
        <p className="text-text-primary font-medium mt-0.5">{fmtDate(siniestro.fechaIngreso)}</p>
      </div>
      <div>
        <span className="text-text-tertiary uppercase tracking-wide">Organismo</span>
        <p className="text-text-primary font-medium mt-0.5">{siniestro.organismo ?? '—'}</p>
      </div>
      <div>
        <span className="text-text-tertiary uppercase tracking-wide">Contrato</span>
        <p className="text-text-primary font-medium mt-0.5">{siniestro.contrato ?? '—'}</p>
      </div>
      <div>
        <span className="text-text-tertiary uppercase tracking-wide">Establecimiento</span>
        <p className="text-text-primary font-medium mt-0.5">{siniestro.establecimiento ?? '—'}</p>
      </div>
      <div>
        <span className="text-text-tertiary uppercase tracking-wide">Sector</span>
        <p className="text-text-primary font-medium mt-0.5">{siniestro.sector ?? '—'}</p>
      </div>
      <div>
        <span className="text-text-tertiary uppercase tracking-wide">Puesto</span>
        <p className="text-text-primary font-medium mt-0.5">{siniestro.puesto ?? '—'}</p>
      </div>
      <div>
        <span className="text-text-tertiary uppercase tracking-wide">RAR</span>
        <p className="text-text-primary font-medium mt-0.5">{siniestro.rar ?? '—'}</p>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function SiniestroDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: siniestro, isLoading, isError } = useSiniestro(id!);

  const [activeTab, setActiveTab] = useState<ActiveTab>('informacion');
  const [modal, setModal] = useState<TransitionModal | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [iniciarDrawerOpen, setIniciarDrawerOpen] = useState(false);
  const [preventorSeleccionado, setPreventorSeleccionado] = useState('');
  const [estado, setEstado] = useState<PramEstado | null>(null);
  const [pdfGenerado, setPdfGenerado] = useState(false);
  const [resultadosVisitas, setResultadosVisitas] = useState<Record<string, string>>({});
  const [replicaEnSimilares, setReplicaEnSimilares] = useState<'si' | 'no' | ''>('');

  const currentEstado = estado ?? siniestro?.estado ?? 'pendiente';

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !siniestro) {
    return (
      <AlertBanner
        variant="error"
        title="No se pudo cargar el siniestro"
        description="Verificá la conexión y volvé a intentar."
      />
    );
  }

  const tabsWithCount: TabItem[] = TABS.map((t) => {
    if (t.id === 'visitas') return { ...t, count: siniestro.visitas.length };
    return t;
  });

  function handleIniciarInvestigacion() {
    setPreventorSeleccionado('');
    setIniciarDrawerOpen(true);
  }

  function handleConfirmarInicio() {
    if (!preventorSeleccionado) return;
    setEstado('en_investigacion');
    setIniciarDrawerOpen(false);
  }

  function handleIniciarSeguimiento() {
    setModal({
      open: true,
      title: '¿Iniciar seguimiento?',
      description: 'Se cerrará la fase de investigación y se crearán las visitas de seguimiento (T3, T5, T6).',
      confirmLabel: 'Iniciar seguimiento',
      variant: 'info',
      onConfirm: () => {
        setEstado('en_seguimiento');
        setModal(null);
      },
    });
  }

  function handleCerrarPram() {
    setModal({
      open: true,
      title: '¿Cerrar PRAM?',
      description: 'Esta acción es irreversible. El caso quedará cerrado definitivamente.',
      confirmLabel: 'Cerrar PRAM',
      variant: 'warning',
      onConfirm: () => {
        setEstado('cerrado');
        setModal(null);
      },
    });
  }

  return (
    <>
      <DetailPageTemplate
        header={
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate('/siniestros')}
              className="self-start inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary transition-colors"
            >
              <ArrowLeft size={14} />
              Volver a siniestros
            </button>
            <div className="flex items-start justify-between gap-4">
              <PageHeader
                title={siniestro.trabajador}
                subtitle={`${siniestro.pramId} · ${siniestro.empleador}`}
              />
              <div className="flex items-center gap-3 shrink-0 mt-1">
                {siniestro.alertas > 0 && (() => {
                  const vencidas = siniestro.visitas.filter((v) => v.estado === 'vencida');
                  const pendientesCercanas = siniestro.visitas.filter((v) => v.estado === 'pendiente');
                  const variant = vencidas.length > 0 ? 'error' : 'warning';
                  const title = vencidas.length > 0
                    ? `${vencidas.length} visita${vencidas.length > 1 ? 's' : ''} vencida${vencidas.length > 1 ? 's' : ''}: ${vencidas.map((v) => TIPO_VISITA_LABEL[v.tipo]).join(', ')}`
                    : `${pendientesCercanas.length} visita${pendientesCercanas.length > 1 ? 's' : ''} próxima${pendientesCercanas.length > 1 ? 's' : ''} a vencer`;
                  return (
                    <AlertBanner
                      variant={variant}
                      title={title}
                      className="py-2 text-xs"
                    />
                  );
                })()}
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge variant={estadoVariant(currentEstado)}>
                    {ESTADO_LABELS[currentEstado]}
                  </StatusBadge>
                  <StateTransition
                    from={ESTADO_LABELS[siniestro.estado]}
                    to={ESTADO_LABELS[currentEstado]}
                  />
                </div>
              </div>
            </div>
            <SimpInfoBar siniestro={{ ...siniestro, estado: currentEstado }} />
            <TabBar
              items={tabsWithCount}
              activeTab={activeTab}
              onTabChange={(id) => setActiveTab(id as ActiveTab)}
            />
          </div>
        }
        footer={
          <FooterAcciones
            estado={currentEstado}
            pdfGenerado={pdfGenerado}
            onIniciarInvestigacion={handleIniciarInvestigacion}
            onIniciarSeguimiento={handleIniciarSeguimiento}
            onCerrarPram={handleCerrarPram}
            onCancelar={() => setCancelModalOpen(true)}
          />
        }
      >
        {activeTab === 'informacion' && (
          <TabInformacion siniestro={{ ...siniestro, estado: currentEstado }} />
        )}
        {activeTab === 'investigacion' && (
          <TabInvestigacion
            siniestro={{ ...siniestro, estado: currentEstado }}
            onFpaChange={setReplicaEnSimilares}
          />
        )}
        {activeTab === 'visitas' && (
          <TabVisitas
            visitas={siniestro.visitas}
            estado={currentEstado}
            onResultadoRegistrado={(id, res) =>
              setResultadosVisitas((prev) => ({ ...prev, [id]: res }))
            }
          />
        )}
        {activeTab === 'seguimiento' && (
          <TabSeguimiento
            replicaEnSimilares={replicaEnSimilares}
            visitas={siniestro.visitas}
            resultadosVisitas={resultadosVisitas}
            pdfEgresoGenerado={pdfGenerado}
            onGenerarPdfEgreso={() => setPdfGenerado(true)}
            fecha0={siniestro.fecha0}
          />
        )}
      </DetailPageTemplate>

      {modal && (
        <ConfirmModal
          open={modal.open}
          onClose={() => setModal(null)}
          onConfirm={modal.onConfirm}
          title={modal.title}
          description={modal.description}
          confirmLabel={modal.confirmLabel}
          variant={modal.variant}
        />
      )}

      <ModalCancelar
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={() => {
          setEstado('cancelado');
          setCancelModalOpen(false);
        }}
      />

      {/* Drawer: Iniciar investigación con preventor */}
      <Drawer
        open={iniciarDrawerOpen}
        onClose={() => setIniciarDrawerOpen(false)}
        title="Iniciar investigación"
        subtitle="Asigná el preventor para crear la visita T1 automáticamente"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setIniciarDrawerOpen(false)}>
              Cancelar
            </Button>
            <Button
              size="sm"
              disabled={!preventorSeleccionado}
              onClick={handleConfirmarInicio}
            >
              Iniciar investigación
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4 p-4">
          <AlertBanner
            variant="info"
            title="Se creará la visita T1 automáticamente"
            description="El plazo depende de la provincia: CABA/GBA = 72hs, resto del país = 7 días desde Fecha 0."
          />
          <FormSelect
            id="iniciar_preventor"
            label="Preventor asignado *"
            options={PREVENTOR_OPTS}
            value={preventorSeleccionado}
            onChange={setPreventorSeleccionado}
            placeholder="Seleccionar preventor"
          />
          {!preventorSeleccionado && (
            <p className="text-xs text-status-error-text">Debe asignar un preventor para iniciar la investigación.</p>
          )}
        </div>
      </Drawer>
    </>
  );
}
