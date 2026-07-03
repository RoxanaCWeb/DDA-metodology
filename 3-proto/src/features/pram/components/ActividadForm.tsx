import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DetailPageTemplate,
  SectionContainer,
  StatusBadge,
  AlertBanner,
  Button,
  Spinner,
  FormSelect,
  FormTextarea,
  FormInput,
  type BadgeStatus,
} from 'ds-mpre-2026';
import { ArrowLeft, CheckCircle2, AlertTriangle, FileText, Upload, Trash2 } from 'lucide-react';
import { useActividad, useSiniestro } from '../hooks/usePram';
import { FormularioSRT } from './FormularioSRT';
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

function SignaturePad({ label, required = false }: { label: string; required?: boolean }) {
  const [cleared, setCleared] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <div className="h-28 rounded-md border border-border bg-background-subtle relative select-none">
        {!cleared && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs text-text-tertiary italic">Área de firma</span>
          </div>
        )}
        <div className="absolute bottom-1 left-2 right-2 border-t border-border" />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-text-secondary">
          {label}{required && ' *'}
        </span>
        <button
          type="button"
          onClick={() => setCleared(true)}
          className="text-xs text-text-tertiary hover:text-text-primary border border-border rounded px-2 py-0.5 transition-colors"
        >
          Limpiar
        </button>
      </div>
    </div>
  );
}

export function ActividadForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: actividad, isLoading: actLoading, isError } = useActividad(id!);

  const esInvestigacionFlag = actividad ? isInvestigacion(actividad.tipo) : false;
  const { data: siniestroData, isLoading: sinLoading } = useSiniestro(
    actividad?.siniestroId ?? ''
  );

  const isLoading = actLoading || (esInvestigacionFlag && sinLoading);

  // Acta de Visita
  const [fallo, setFallo] = useState(false);
  const [dotacion, setDotacion] = useState('');
  const [administrativos, setAdministrativos] = useState('0');
  const [personalProd, setPersonalProd] = useState('0');
  const [srvHig, setSrvHig] = useState('');
  const [profesional, setProfesional] = useState('');
  const [matricula, setMatricula] = useState('');
  const [observacionActa, setObservacionActa] = useState('');

  // Datos entrevistado
  const [entrevistadoNombre, setEntrevistadoNombre] = useState('');
  const [entrevistadoDni, setEntrevistadoDni] = useState('');
  const [entrevistadoCaracter, setEntrevistadoCaracter] = useState('');
  const [entrevistadoTel, setEntrevistadoTel] = useState('');
  const [entrevistadoEmail, setEntrevistadoEmail] = useState('');

  // Firmas (datos textuales)
  const [firmaPreventorAcl, setFirmaPreventorAcl] = useState('');
  const [firmaPreventorDni, setFirmaPreventorDni] = useState('');
  const [firmaPreventorCargo, setFirmaPreventorCargo] = useState('');
  const [firmaEmpresaAcl, setFirmaEmpresaAcl] = useState('');
  const [firmaEmpresaDni, setFirmaEmpresaDni] = useState('');
  const [firmaEmpresaCargo, setFirmaEmpresaCargo] = useState('');

  // Actividad — campos comunes
  const [fechaRealizada, setFechaRealizada] = useState('');
  const [resultado, setResultado] = useState<VisitaResultado | ''>('');
  const [observaciones, setObservaciones] = useState('');

  // Documentación
  const [documentos, setDocumentos] = useState<string[]>([]);
  const [nuevoDoc, setNuevoDoc] = useState('');
  const [mostrarInputDoc, setMostrarInputDoc] = useState(false);

  const [guardado, setGuardado] = useState(false);
  const [guardadoParcial, setGuardadoParcial] = useState(false);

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

  const esInvestigacion = esInvestigacionFlag;
  const yaCompletada = actividad.estado === 'completada';
  const puedeCargar = !!fechaRealizada && !!resultado;

  function handleGuardarProgreso() {
    setGuardadoParcial(true);
    setTimeout(() => setGuardadoParcial(false), 2000);
  }

  function handleCargarVisita() {
    setGuardado(true);
    setTimeout(() => navigate('/actividades'), 1500);
  }

  function handleAgregarDoc() {
    const nombre = nuevoDoc.trim();
    if (!nombre) return;
    const conExtension = nombre.toLowerCase().endsWith('.pdf') ? nombre : `${nombre}.pdf`;
    setDocumentos((prev) => [...prev, conExtension]);
    setNuevoDoc('');
    setMostrarInputDoc(false);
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
            <div>
              <h1 className="text-lg font-semibold text-text-primary leading-snug">
                Detalle de la Visita : {actividad.empleador}
              </h1>
              <div className="mt-2 flex flex-wrap items-start gap-x-8 gap-y-2 text-xs">
                <div>
                  <p className="text-text-tertiary">Tipo de visita</p>
                  <p className="text-text-primary font-medium">{TIPO_LABEL[actividad.tipo]}</p>
                </div>
                <div>
                  <p className="text-text-tertiary">Fecha límite</p>
                  <p className="text-text-primary font-medium">{fmtDate(actividad.fechaLimite)}</p>
                </div>
                <div>
                  <p className="text-text-tertiary">Fecha de Visita</p>
                  <p className="text-text-primary font-medium">{fechaRealizada ? fmtDate(fechaRealizada) : '—'}</p>
                </div>
                <div>
                  <p className="text-text-tertiary">Preventor</p>
                  <p className="text-text-primary font-medium">Asignado</p>
                </div>
                <div>
                  <p className="text-text-tertiary">Observación / nota</p>
                  <p className="text-text-primary font-medium">—</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <StatusBadge variant={visitaVariant(actividad.estado)}>
                {ESTADO_LABELS[actividad.estado]}
              </StatusBadge>
              <button
                type="button"
                className="text-xs border border-border rounded-md px-3 py-1.5 bg-background text-text-primary hover:bg-background-subtle transition-colors"
              >
                Sobre el establecimiento
              </button>
            </div>
          </div>
        </div>
      }
      footer={
        guardado ? (
          <div className="flex items-center gap-2 text-sm text-status-success-text font-semibold">
            <CheckCircle2 size={16} />
            Visita cargada exitosamente
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate('/actividades')}>
              Volver
            </Button>
            {!yaCompletada && (
              <>
                <Button variant="outline" size="sm" onClick={handleGuardarProgreso}>
                  {guardadoParcial ? 'Guardado ✓' : 'Guardar progreso'}
                </Button>
                <Button size="sm" disabled={!puedeCargar} onClick={handleCargarVisita}>
                  Cargar visita
                </Button>
              </>
            )}
          </div>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {actividad.estado === 'vencida' && (
          <AlertBanner
            variant="error"
            title="Esta actividad está vencida"
            description={`Fecha límite: ${fmtDate(actividad.fechaLimite)}. Completá y justificá el motivo de demora en observaciones.`}
          />
        )}
        {yaCompletada && (
          <AlertBanner
            variant="success"
            title="Actividad completada"
            description="Esta visita fue registrada. Los datos están en modo solo lectura."
          />
        )}

        {/* ── Acta de Visita ──────────────────────────────────────── */}
        <SectionContainer
          title="Acta de Visita"
          action={
            <button
              type="button"
              className="text-xs border border-border rounded-md px-3 py-1.5 bg-background text-text-primary hover:bg-background-subtle transition-colors inline-flex items-center gap-1.5"
              onClick={() => alert('Descargando acta de visita...')}
            >
              <FileText size={12} />
              Descargar acta de visita
            </button>
          }
        >
          <div className="flex flex-col gap-5">
            <label className="flex items-center gap-2 cursor-pointer w-fit">
              <input
                type="checkbox"
                checked={fallo}
                onChange={(e) => setFallo(e.target.checked)}
                className="accent-brand-primary"
              />
              <span className="text-sm text-text-primary">¿Falló la visita?</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormInput
                id="dotacion"
                label="Dotación total del personal"
                value={dotacion}
                onChange={(e) => setDotacion(e.target.value)}
                placeholder="0"
              />
              <FormInput
                id="administrativos"
                label="Administrativos"
                value={administrativos}
                onChange={(e) => setAdministrativos(e.target.value)}
                placeholder="0"
              />
              <FormInput
                id="personal_prod"
                label="Personal de Producción"
                value={personalProd}
                onChange={(e) => setPersonalProd(e.target.value)}
                placeholder="0"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormSelect
                id="srv_hig"
                label="Serv. Higiene y Seguridad"
                value={srvHig}
                onChange={(val) => setSrvHig(val)}
                options={[
                  { value: 'Si', label: 'Sí' },
                  { value: 'No', label: 'No' },
                ]}
                placeholder="Seleccionar..."
              />
              <FormInput
                id="profesional"
                label="Profesional"
                value={profesional}
                onChange={(e) => setProfesional(e.target.value)}
                placeholder="Nombre del profesional"
              />
              <FormInput
                id="matricula"
                label="Matrícula"
                value={matricula}
                onChange={(e) => setMatricula(e.target.value)}
                placeholder="N° matrícula"
              />
            </div>

            <FormTextarea
              id="observacion_acta"
              label="Observación"
              value={observacionActa}
              onChange={(e) => setObservacionActa(e.target.value)}
              rows={4}
            />

            {/* Datos entrevistado */}
            <div className="border-t border-border pt-4">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-3">
                Datos de la persona entrevistada / del establecimiento
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <FormInput
                    id="entrev_nombre"
                    label="Presente en el lugar, atendido por el/la Sr/a."
                    value={entrevistadoNombre}
                    onChange={(e) => setEntrevistadoNombre(e.target.value)}
                  />
                </div>
                <FormInput
                  id="entrev_dni"
                  label="D.N.I."
                  value={entrevistadoDni}
                  onChange={(e) => setEntrevistadoDni(e.target.value)}
                />
                <FormInput
                  id="entrev_caracter"
                  label="En su carácter de"
                  value={entrevistadoCaracter}
                  onChange={(e) => setEntrevistadoCaracter(e.target.value)}
                />
                <FormInput
                  id="entrev_tel"
                  label="Teléfono"
                  value={entrevistadoTel}
                  onChange={(e) => setEntrevistadoTel(e.target.value)}
                />
                <FormInput
                  id="entrev_email"
                  label="e-mail"
                  value={entrevistadoEmail}
                  onChange={(e) => setEntrevistadoEmail(e.target.value)}
                />
              </div>
            </div>

            {/* Firmas */}
            <div className="border-t border-border pt-4 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Firma Preventor */}
              <div className="flex flex-col gap-3">
                <SignaturePad label="Firma Preventor" required />
                <div className="grid grid-cols-1 gap-3">
                  <FormInput
                    id="firma_prev_acl"
                    label="Aclaración"
                    value={firmaPreventorAcl}
                    onChange={(e) => setFirmaPreventorAcl(e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <FormInput
                      id="firma_prev_dni"
                      label="DNI"
                      value={firmaPreventorDni}
                      onChange={(e) => setFirmaPreventorDni(e.target.value)}
                    />
                    <FormInput
                      id="firma_prev_cargo"
                      label="Cargo"
                      value={firmaPreventorCargo}
                      onChange={(e) => setFirmaPreventorCargo(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Firma Empresa */}
              <div className="flex flex-col gap-3">
                <SignaturePad label="Firma Responsable de la empresa" />
                <div className="grid grid-cols-1 gap-3">
                  <FormInput
                    id="firma_emp_acl"
                    label="Aclaración"
                    value={firmaEmpresaAcl}
                    onChange={(e) => setFirmaEmpresaAcl(e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <FormInput
                      id="firma_emp_dni"
                      label="DNI"
                      value={firmaEmpresaDni}
                      onChange={(e) => setFirmaEmpresaDni(e.target.value)}
                    />
                    <FormInput
                      id="firma_emp_cargo"
                      label="Cargo"
                      value={firmaEmpresaCargo}
                      onChange={(e) => setFirmaEmpresaCargo(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SectionContainer>

        {/* ── Actividades ─────────────────────────────────────────── */}
        <SectionContainer
          title="Actividades"
          icon={esInvestigacion ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
        >
          {esInvestigacion ? (
            /* T1 / T2 — Formulario de investigación completo (igual al Tab Investigación del BO) */
            siniestroData ? (
              <div className="flex flex-col gap-4">
                <div className="rounded-md bg-status-info-bg border border-status-info-border p-3">
                  <p className="text-xs font-semibold text-status-info-text">
                    Formulario de investigación — Secciones 01-10 del formulario SRT
                  </p>
                  <p className="text-xs text-status-info-text mt-0.5">
                    Completar con los datos relevados en la visita presencial al lugar del accidente.
                  </p>
                </div>
                <div>
                  <label className="text-xs font-medium text-text-primary block mb-1">
                    Fecha de realización *
                  </label>
                  <input
                    type="date"
                    value={fechaRealizada}
                    onChange={(e) => setFechaRealizada(e.target.value)}
                    className="text-sm border border-border rounded-md px-3 py-2 bg-background text-text-primary focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
                <FormularioSRT siniestro={siniestroData} />
                <div className="max-w-xs">
                  <FormSelect
                    id="resultado_investigacion"
                    label="Resultado *"
                    value={resultado}
                    onChange={(val) => setResultado(val as VisitaResultado)}
                    options={RESULTADOS_INVESTIGACION}
                    placeholder="Seleccioná un resultado..."
                  />
                </div>
              </div>
            ) : (
              <div className="flex justify-center py-8"><Spinner size="lg" /></div>
            )
          ) : (
            /* T3 / T4 / T5 / T6 — Formulario de seguimiento */
            <div className="flex flex-col gap-4">
              <div className="rounded-md bg-status-info-bg border border-status-info-border p-3">
                <p className="text-xs text-status-info-text">
                  Verificar el estado de implementación de las medidas correctivas definidas en la investigación.
                </p>
              </div>

              <div>
                <label className="text-xs font-medium text-text-primary block mb-1">
                  Fecha de realización *
                </label>
                <input
                  type="date"
                  value={fechaRealizada}
                  onChange={(e) => setFechaRealizada(e.target.value)}
                  className="text-sm border border-border rounded-md px-3 py-2 bg-background text-text-primary focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>

              <div className="max-w-xs">
                <FormSelect
                  id="resultado_seguimiento"
                  label="Resultado *"
                  value={resultado}
                  onChange={(val) => setResultado(val as VisitaResultado)}
                  options={RESULTADOS_SEGUIMIENTO}
                  placeholder="Seleccioná un resultado..."
                />
              </div>

              <FormTextarea
                id="observaciones"
                label="Observaciones"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                rows={4}
                placeholder="Describí lo observado durante la visita..."
              />
            </div>
          )}
        </SectionContainer>

        {/* ── Documentación adicional ─────────────────────────────── */}
        <SectionContainer
          title="Documentación adicional"
          action={
            !yaCompletada ? (
              <button
                type="button"
                className="text-xs border border-border rounded-md px-3 py-1.5 bg-background text-text-primary hover:bg-background-subtle transition-colors inline-flex items-center gap-1.5"
                onClick={() => setMostrarInputDoc(true)}
              >
                <Upload size={12} />
                Adjuntar documentación adicional
              </button>
            ) : null
          }
        >
          <div className="flex flex-col gap-3">
            {mostrarInputDoc && (
              <div className="flex items-center gap-2 p-3 border border-border rounded-md bg-background-subtle">
                <FormInput
                  id="nuevo_doc"
                  label=""
                  value={nuevoDoc}
                  onChange={(e) => setNuevoDoc(e.target.value)}
                  placeholder="nombre-archivo.pdf"
                />
                <div className="flex gap-2 mt-0 shrink-0">
                  <Button size="sm" onClick={handleAgregarDoc} disabled={!nuevoDoc.trim()}>
                    Adjuntar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => { setMostrarInputDoc(false); setNuevoDoc(''); }}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            )}

            {documentos.length === 0 && !mostrarInputDoc ? (
              <p className="text-sm text-text-tertiary">No hay documentos adjuntos.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {documentos.map((doc, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 py-2">
                    <div className="flex items-center gap-2">
                      <FileText size={14} className="text-text-tertiary shrink-0" />
                      <span className="text-sm text-text-primary">{doc}</span>
                    </div>
                    {!yaCompletada && (
                      <button
                        type="button"
                        onClick={() => setDocumentos((prev) => prev.filter((_, j) => j !== i))}
                        className="text-status-error-text hover:opacity-75 transition-opacity"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </SectionContainer>
      </div>
    </DetailPageTemplate>
  );
}
