import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { FormInput } from 'ds-mpre-2026';
import { FormSelect } from 'ds-mpre-2026';
import { FormTextarea } from 'ds-mpre-2026';
import type { SiniestroGrave } from '../types';

interface Props {
  siniestro: SiniestroGrave;
}

// ─── Section wrapper ────────────────────────────────────────────────────────

interface SectionPanelProps {
  num: string;
  title: string;
  complete: boolean;
  children: React.ReactNode;
}

function SectionPanel({ num, title, complete, children }: SectionPanelProps) {
  const [open, setOpen] = useState(num === '01');
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-background-subtle hover:bg-background-muted transition-colors text-left"
      >
        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-semibold flex items-center justify-center">
          {num}
        </span>
        <span className="flex-1 text-sm font-medium text-text-primary">{title}</span>
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded border ${
            complete
              ? 'bg-status-success-bg text-status-success-text border-status-success-border'
              : 'bg-status-warning-bg text-status-warning-text border-status-warning-border'
          }`}
        >
          {complete ? 'Completa' : 'Incompleta'}
        </span>
        {open ? <ChevronUp size={16} className="text-text-secondary" /> : <ChevronDown size={16} className="text-text-secondary" />}
      </button>
      {open && <div className="p-4 space-y-4 border-t border-border">{children}</div>}
    </div>
  );
}

// ─── Dynamic list helpers ────────────────────────────────────────────────────

function Row({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <div className="flex gap-2 items-end">
      <div className="flex-1 grid grid-cols-2 gap-3 sm:grid-cols-4">{children}</div>
      <button type="button" onClick={onRemove} className="text-status-error-text hover:opacity-75 mb-1">
        <Trash2 size={16} />
      </button>
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 text-sm text-brand-primary hover:opacity-75 transition-opacity"
    >
      <Plus size={14} /> {label}
    </button>
  );
}

// ─── Initial form state ──────────────────────────────────────────────────────

type Testigo = { apellido: string; cuil: string; cargo: string; fecha: string };
type OtroAccidentado = { apellido: string; cuil: string; tipoLesion: string; nroDenuncia: string };
type Medida = { medida: string; hecho: string; fechaEjecucion: string; fechaVerificacion: string };
type Seguimiento = { medidaIdx: number; fechaPrevista: string; fechaVerificacion: string; resultado: string };
type Responsable = { apellido: string; nombres: string; titulo: string; tipoRegistro: string };
type Entrevistado = { apellido: string; nombres: string; cargo: string };

interface FormState {
  // S01
  s01_sexo: string;
  s01_telefono: string;
  s01_domicilio: string;
  // S02
  s02_actividadEconomica: string;
  s02_cbu: string;
  // S03
  s03_art: string;
  s03_nroPoliza: string;
  s03_vigenciaDesde: string;
  s03_vigenciaHasta: string;
  // S04
  s04_domicilio: string;
  s04_centroTrabajo: string;
  s04_tipoEstablecimiento: string;
  s04_tipoLugar: string;
  // S05
  s05_zonaCuerpo: string;
  s05_naturalezaLesion: string;
  s05_formaAccidente: string;
  s05_agenteCausante: string;
  // S06
  s06_fecha: string;
  s06_hora: string;
  s06_turnoRotativo: string;
  s06_horasExtras: string;
  s06_tareasHabituales: string;
  s06_tareasAlMomento: string;
  s06_descripcion: string;
  // S11
  s11_observaciones: string;
  // S12 — firmante
  s12_apellido: string;
  s12_nombres: string;
  s12_titulo: string;
  s12_tipoRegistro: string;
}

function buildInitialState(s: SiniestroGrave): FormState {
  return {
    s01_sexo: '',
    s01_telefono: '',
    s01_domicilio: `${s.localidad}, ${s.provincia}`,
    s02_actividadEconomica: '',
    s02_cbu: '',
    s03_art: '',
    s03_nroPoliza: s.nroSiniestroART ?? '',
    s03_vigenciaDesde: '',
    s03_vigenciaHasta: '',
    s04_domicilio: '',
    s04_centroTrabajo: s.establecimiento ?? '',
    s04_tipoEstablecimiento: '',
    s04_tipoLugar: '',
    s05_zonaCuerpo: '',
    s05_naturalezaLesion: '',
    s05_formaAccidente: '',
    s05_agenteCausante: '',
    s06_fecha: s.fecha0,
    s06_hora: '',
    s06_turnoRotativo: '',
    s06_horasExtras: '',
    s06_tareasHabituales: s.puesto ?? '',
    s06_tareasAlMomento: '',
    s06_descripcion: s.relato ?? '',
    s11_observaciones: '',
    s12_apellido: '',
    s12_nombres: '',
    s12_titulo: '',
    s12_tipoRegistro: '',
  };
}

// ─── Section completeness helpers ────────────────────────────────────────────

function isComplete(values: string[]): boolean {
  return values.every((v) => v.trim() !== '');
}

// ─── Main component ──────────────────────────────────────────────────────────

export function FormularioSRT({ siniestro }: Props) {
  const [form, setForm] = useState<FormState>(() => buildInitialState(siniestro));
  const [testigos, setTestigos] = useState<Testigo[]>([]);
  const [otrosAccidentados, setOtrosAccidentados] = useState<OtroAccidentado[]>([]);
  const [medidas, setMedidas] = useState<Medida[]>([]);
  const [seguimientos, setSeguimientos] = useState<Seguimiento[]>([]);
  const [responsables] = useState<Responsable[]>([]);
  const [entrevistados, setEntrevistados] = useState<Entrevistado[]>([]);

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const setVal = (key: keyof FormState) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  // Section completeness
  const c01 = isComplete([form.s01_sexo, form.s01_domicilio]);
  const c02 = isComplete([form.s02_actividadEconomica]);
  const c03 = isComplete([form.s03_art, form.s03_nroPoliza, form.s03_vigenciaDesde, form.s03_vigenciaHasta]);
  const c04 = isComplete([form.s04_domicilio, form.s04_centroTrabajo, form.s04_tipoEstablecimiento, form.s04_tipoLugar]);
  const c05 = isComplete([form.s05_zonaCuerpo, form.s05_naturalezaLesion, form.s05_formaAccidente, form.s05_agenteCausante]);
  const c06 = isComplete([form.s06_fecha, form.s06_hora, form.s06_descripcion]);
  const c07 = testigos.length > 0;
  const c08 = otrosAccidentados.length > 0;
  const c09 = medidas.length > 0;
  const c10 = seguimientos.length > 0;
  const c11 = isComplete([form.s11_observaciones]);
  const c12 = isComplete([form.s12_apellido, form.s12_nombres, form.s12_titulo]);

  // Dynamic list helpers
  function addTestigo() {
    setTestigos((t) => [...t, { apellido: '', cuil: '', cargo: '', fecha: '' }]);
  }
  function updateTestigo(i: number, key: keyof Testigo, val: string) {
    setTestigos((t) => t.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  }
  function removeTestigo(i: number) {
    setTestigos((t) => t.filter((_, idx) => idx !== i));
  }

  function addOtroAccidentado() {
    setOtrosAccidentados((t) => [...t, { apellido: '', cuil: '', tipoLesion: '', nroDenuncia: '' }]);
  }
  function updateOtroAccidentado(i: number, key: keyof OtroAccidentado, val: string) {
    setOtrosAccidentados((t) => t.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  }
  function removeOtroAccidentado(i: number) {
    setOtrosAccidentados((t) => t.filter((_, idx) => idx !== i));
  }

  function addMedida() {
    setMedidas((t) => [...t, { medida: '', hecho: '', fechaEjecucion: '', fechaVerificacion: '' }]);
  }
  function updateMedida(i: number, key: keyof Medida, val: string) {
    setMedidas((t) => t.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  }
  function removeMedida(i: number) {
    setMedidas((t) => t.filter((_, idx) => idx !== i));
  }

  function addSeguimiento() {
    setSeguimientos((t) => [...t, { medidaIdx: 0, fechaPrevista: '', fechaVerificacion: '', resultado: '' }]);
  }
  function updateSeguimiento(i: number, key: keyof Seguimiento, val: string | number) {
    setSeguimientos((t) => t.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  }
  function removeSeguimiento(i: number) {
    setSeguimientos((t) => t.filter((_, idx) => idx !== i));
  }

  function addEntrevistado() {
    setEntrevistados((t) => [...t, { apellido: '', nombres: '', cargo: '' }]);
  }
  function updateEntrevistado(i: number, key: keyof Entrevistado, val: string) {
    setEntrevistados((t) => t.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  }
  function removeEntrevistado(i: number) {
    setEntrevistados((t) => t.filter((_, idx) => idx !== i));
  }

  const sexoOpts = [
    { value: 'M', label: 'Masculino' },
    { value: 'F', label: 'Femenino' },
    { value: 'X', label: 'No binario' },
  ];

  const tipoEstablecimientoOpts = [
    { value: 'establecimiento', label: 'Establecimiento' },
    { value: 'obra', label: 'Obra' },
  ];

  const tipoLugarOpts = [
    { value: 'planta', label: 'Planta de producción' },
    { value: 'oficina', label: 'Oficina' },
    { value: 'deposito', label: 'Depósito' },
    { value: 'obra_civil', label: 'Obra civil' },
    { value: 'exterior', label: 'Vía pública / exterior' },
    { value: 'otro', label: 'Otro' },
  ];

  const zonaCuerpoOpts = [
    { value: 'cabeza', label: 'Cabeza' },
    { value: 'cuello', label: 'Cuello' },
    { value: 'tronco', label: 'Tronco' },
    { value: 'miembro_sup_der', label: 'Miembro superior derecho' },
    { value: 'miembro_sup_izq', label: 'Miembro superior izquierdo' },
    { value: 'miembro_inf_der', label: 'Miembro inferior derecho' },
    { value: 'miembro_inf_izq', label: 'Miembro inferior izquierdo' },
    { value: 'multiple', label: 'Múltiples zonas' },
  ];

  const naturalezaLesionOpts = [
    { value: 'fractura', label: 'Fractura' },
    { value: 'luxacion', label: 'Luxación' },
    { value: 'esguince', label: 'Esguince / desgarro' },
    { value: 'herida', label: 'Herida' },
    { value: 'amputacion', label: 'Amputación' },
    { value: 'quemadura', label: 'Quemadura' },
    { value: 'intoxicacion', label: 'Intoxicación' },
    { value: 'tce', label: 'Traumatismo craneoencefálico' },
    { value: 'otro', label: 'Otro' },
  ];

  const formaAccidenteOpts = [
    { value: 'caida_mismo_nivel', label: 'Caída al mismo nivel' },
    { value: 'caida_altura', label: 'Caída en altura' },
    { value: 'golpe_objeto', label: 'Golpe por objeto' },
    { value: 'atrapamiento', label: 'Atrapamiento por maquinaria' },
    { value: 'contacto_electrico', label: 'Contacto eléctrico' },
    { value: 'contacto_quimico', label: 'Contacto con sustancia química' },
    { value: 'sobreesfuerzo', label: 'Sobreesfuerzo' },
    { value: 'accidente_transito', label: 'Accidente de tránsito' },
    { value: 'otro', label: 'Otro' },
  ];

  const agenteCausanteOpts = [
    { value: 'maquina', label: 'Máquina / equipo' },
    { value: 'herramienta', label: 'Herramienta' },
    { value: 'sustancia', label: 'Sustancia química' },
    { value: 'superficie', label: 'Superficie / suelo' },
    { value: 'vehiculo', label: 'Vehículo' },
    { value: 'andamio', label: 'Andamio / escalera' },
    { value: 'animal', label: 'Animal' },
    { value: 'otro', label: 'Otro' },
  ];

  const turnoOpts = [
    { value: 'si', label: 'Sí' },
    { value: 'no', label: 'No' },
  ];

  const tipoRegistroOpts = [
    { value: 'matricula', label: 'N° matrícula' },
    { value: 'leg', label: 'N° legajo' },
  ];

  const medidaIdxOpts = medidas.map((m, i) => ({
    value: String(i),
    label: `Medida ${i + 1}${m.medida ? ': ' + m.medida.substring(0, 30) : ''}`,
  }));

  return (
    <div className="space-y-3">
      {/* S01 — Datos del trabajador */}
      <SectionPanel num="01" title="Datos del trabajador" complete={c01}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <FormInput id="s01_trabajador" label="Apellido y nombre" value={siniestro.trabajador} disabled />
          <FormInput id="s01_cuil" label="CUIL" value={siniestro.cuil} disabled />
          <FormSelect
            id="s01_sexo"
            label="Sexo"
            options={sexoOpts}
            value={form.s01_sexo}
            onChange={setVal('s01_sexo')}
            placeholder="Seleccionar"
          />
          <FormInput id="s01_telefono" label="Teléfono" value={form.s01_telefono} onChange={set('s01_telefono')} placeholder="+54 11 ..." />
          <FormInput id="s01_domicilio" label="Domicilio" value={form.s01_domicilio} onChange={set('s01_domicilio')} className="col-span-2" />
          <FormInput id="s01_fechaIngreso" label="Fecha de ingreso" value={siniestro.fechaIngreso ?? ''} disabled />
          <FormInput id="s01_sector" label="Sector" value={siniestro.sector ?? ''} disabled />
          <FormInput id="s01_puesto" label="Puesto" value={siniestro.puesto ?? ''} disabled />
        </div>
      </SectionPanel>

      {/* S02 — Datos del empleador */}
      <SectionPanel num="02" title="Datos del empleador" complete={c02}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <FormInput id="s02_razonSocial" label="Razón social" value={siniestro.empleador} disabled className="col-span-2" />
          <FormInput id="s02_cuit" label="CUIT" value={siniestro.cuit} disabled />
          <FormInput id="s02_provincia" label="Provincia" value={siniestro.provincia} disabled />
          <FormInput id="s02_localidad" label="Localidad" value={siniestro.localidad} disabled />
          <FormInput
            id="s02_actividadEconomica"
            label="Actividad económica"
            value={form.s02_actividadEconomica}
            onChange={set('s02_actividadEconomica')}
            placeholder="CIIU / descripción"
          />
          <FormInput id="s02_cbu" label="CBU empleador" value={form.s02_cbu} onChange={set('s02_cbu')} placeholder="Opcional" />
        </div>
      </SectionPanel>

      {/* S03 — ART / Autoasegurado */}
      <SectionPanel num="03" title="ART / Empleador autoasegurado" complete={c03}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <FormInput id="s03_art" label="ART / Autoasegurador" value={form.s03_art} onChange={set('s03_art')} placeholder="Nombre de la ART" />
          <FormInput id="s03_nroPoliza" label="N° póliza / siniestro ART" value={form.s03_nroPoliza} onChange={set('s03_nroPoliza')} />
          <FormInput id="s03_nroDenuncia" label="N° denuncia" value={siniestro.nroDenuncia ?? ''} disabled />
          <FormInput id="s03_vigenciaDesde" label="Vigencia desde" type="date" value={form.s03_vigenciaDesde} onChange={set('s03_vigenciaDesde')} />
          <FormInput id="s03_vigenciaHasta" label="Vigencia hasta" type="date" value={form.s03_vigenciaHasta} onChange={set('s03_vigenciaHasta')} />
        </div>
      </SectionPanel>

      {/* S04 — Lugar del accidente */}
      <SectionPanel num="04" title="Lugar del accidente" complete={c04}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <FormInput
            id="s04_domicilio"
            label="Domicilio del lugar"
            value={form.s04_domicilio}
            onChange={set('s04_domicilio')}
            placeholder="Calle, N°, localidad"
            className="col-span-2"
          />
          <FormInput
            id="s04_centroTrabajo"
            label="Centro de trabajo"
            value={form.s04_centroTrabajo}
            onChange={set('s04_centroTrabajo')}
            className="col-span-2"
          />
          <FormSelect
            id="s04_tipoEstablecimiento"
            label="Tipo de establecimiento"
            options={tipoEstablecimientoOpts}
            value={form.s04_tipoEstablecimiento}
            onChange={setVal('s04_tipoEstablecimiento')}
            placeholder="Seleccionar"
          />
          <FormSelect
            id="s04_tipoLugar"
            label="Tipo de lugar"
            options={tipoLugarOpts}
            value={form.s04_tipoLugar}
            onChange={setVal('s04_tipoLugar')}
            placeholder="Seleccionar"
          />
        </div>
      </SectionPanel>

      {/* S05 — Codificación del accidente */}
      <SectionPanel num="05" title="Codificación del accidente" complete={c05}>
        <div className="grid grid-cols-2 gap-3">
          <FormSelect
            id="s05_zonaCuerpo"
            label="Zona del cuerpo"
            options={zonaCuerpoOpts}
            value={form.s05_zonaCuerpo}
            onChange={setVal('s05_zonaCuerpo')}
            placeholder="Seleccionar"
          />
          <FormSelect
            id="s05_naturalezaLesion"
            label="Naturaleza de la lesión"
            options={naturalezaLesionOpts}
            value={form.s05_naturalezaLesion}
            onChange={setVal('s05_naturalezaLesion')}
            placeholder="Seleccionar"
          />
          <FormSelect
            id="s05_formaAccidente"
            label="Forma del accidente"
            options={formaAccidenteOpts}
            value={form.s05_formaAccidente}
            onChange={setVal('s05_formaAccidente')}
            placeholder="Seleccionar"
          />
          <FormSelect
            id="s05_agenteCausante"
            label="Agente causante"
            options={agenteCausanteOpts}
            value={form.s05_agenteCausante}
            onChange={setVal('s05_agenteCausante')}
            placeholder="Seleccionar"
          />
        </div>
      </SectionPanel>

      {/* S06 — Datos del accidente */}
      <SectionPanel num="06" title="Datos del accidente" complete={c06}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <FormInput id="s06_fecha" label="Fecha del accidente" type="date" value={form.s06_fecha} onChange={set('s06_fecha')} />
          <FormInput id="s06_hora" label="Hora del accidente" type="time" value={form.s06_hora} onChange={set('s06_hora')} />
          <FormSelect
            id="s06_turnoRotativo"
            label="Turno rotativo"
            options={turnoOpts}
            value={form.s06_turnoRotativo}
            onChange={setVal('s06_turnoRotativo')}
            placeholder="Seleccionar"
          />
          <FormSelect
            id="s06_horasExtras"
            label="Realizaba horas extras"
            options={turnoOpts}
            value={form.s06_horasExtras}
            onChange={setVal('s06_horasExtras')}
            placeholder="Seleccionar"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FormInput
            id="s06_tareasHabituales"
            label="Tareas habituales"
            value={form.s06_tareasHabituales}
            onChange={set('s06_tareasHabituales')}
          />
          <FormInput
            id="s06_tareasAlMomento"
            label="Tareas al momento del accidente"
            value={form.s06_tareasAlMomento}
            onChange={set('s06_tareasAlMomento')}
          />
        </div>
        <FormTextarea
          id="s06_descripcion"
          label="Descripción del accidente"
          value={form.s06_descripcion}
          onChange={set('s06_descripcion')}
          rows={4}
          placeholder="Descripción detallada de los hechos..."
        />
      </SectionPanel>

      {/* S07 — Testigos */}
      <SectionPanel num="07" title="Testigos" complete={c07}>
        <div className="space-y-3">
          {testigos.map((t, i) => (
            <Row key={i} onRemove={() => removeTestigo(i)}>
              <FormInput
                id={`s07_apellido_${i}`}
                label="Apellido y nombre"
                value={t.apellido}
                onChange={(e) => updateTestigo(i, 'apellido', e.target.value)}
              />
              <FormInput
                id={`s07_cuil_${i}`}
                label="CUIL"
                value={t.cuil}
                onChange={(e) => updateTestigo(i, 'cuil', e.target.value)}
              />
              <FormInput
                id={`s07_cargo_${i}`}
                label="Cargo"
                value={t.cargo}
                onChange={(e) => updateTestigo(i, 'cargo', e.target.value)}
              />
              <FormInput
                id={`s07_fecha_${i}`}
                label="Fecha declaración"
                type="date"
                value={t.fecha}
                onChange={(e) => updateTestigo(i, 'fecha', e.target.value)}
              />
            </Row>
          ))}
          {testigos.length === 0 && (
            <p className="text-sm text-text-secondary">No se registraron testigos.</p>
          )}
          <AddButton label="Agregar testigo" onClick={addTestigo} />
        </div>
      </SectionPanel>

      {/* S08 — Otros accidentados */}
      <SectionPanel num="08" title="Otros accidentados" complete={c08}>
        <div className="space-y-3">
          {otrosAccidentados.map((o, i) => (
            <Row key={i} onRemove={() => removeOtroAccidentado(i)}>
              <FormInput
                id={`s08_apellido_${i}`}
                label="Apellido y nombre"
                value={o.apellido}
                onChange={(e) => updateOtroAccidentado(i, 'apellido', e.target.value)}
              />
              <FormInput
                id={`s08_cuil_${i}`}
                label="CUIL"
                value={o.cuil}
                onChange={(e) => updateOtroAccidentado(i, 'cuil', e.target.value)}
              />
              <FormInput
                id={`s08_tipoLesion_${i}`}
                label="Tipo de lesión"
                value={o.tipoLesion}
                onChange={(e) => updateOtroAccidentado(i, 'tipoLesion', e.target.value)}
              />
              <FormInput
                id={`s08_nroDenuncia_${i}`}
                label="N° denuncia"
                value={o.nroDenuncia}
                onChange={(e) => updateOtroAccidentado(i, 'nroDenuncia', e.target.value)}
              />
            </Row>
          ))}
          {otrosAccidentados.length === 0 && (
            <p className="text-sm text-text-secondary">No se registraron otros accidentados.</p>
          )}
          <AddButton label="Agregar accidentado" onClick={addOtroAccidentado} />
        </div>
      </SectionPanel>

      {/* S09 — Medidas correctivas */}
      <SectionPanel num="09" title="Medidas correctivas" complete={c09}>
        <div className="space-y-3">
          {medidas.map((m, i) => (
            <div key={i} className="border border-border rounded-md p-3 space-y-2 relative">
              <button
                type="button"
                onClick={() => removeMedida(i)}
                className="absolute top-2 right-2 text-status-error-text hover:opacity-75"
              >
                <Trash2 size={14} />
              </button>
              <p className="text-xs font-semibold text-text-secondary">Medida {i + 1}</p>
              <FormInput
                id={`s09_medida_${i}`}
                label="Medida correctiva"
                value={m.medida}
                onChange={(e) => updateMedida(i, 'medida', e.target.value)}
              />
              <div className="grid grid-cols-3 gap-3">
                <FormInput
                  id={`s09_hecho_${i}`}
                  label="Hecho / descripción"
                  value={m.hecho}
                  onChange={(e) => updateMedida(i, 'hecho', e.target.value)}
                />
                <FormInput
                  id={`s09_fechaEjecucion_${i}`}
                  label="Fecha ejecución prevista"
                  type="date"
                  value={m.fechaEjecucion}
                  onChange={(e) => updateMedida(i, 'fechaEjecucion', e.target.value)}
                />
                <FormInput
                  id={`s09_fechaVerificacion_${i}`}
                  label="Fecha verificación"
                  type="date"
                  value={m.fechaVerificacion}
                  onChange={(e) => updateMedida(i, 'fechaVerificacion', e.target.value)}
                />
              </div>
            </div>
          ))}
          {medidas.length === 0 && (
            <p className="text-sm text-text-secondary">No se registraron medidas correctivas.</p>
          )}
          <AddButton label="Agregar medida" onClick={addMedida} />
        </div>
      </SectionPanel>

      {/* S10 — Seguimiento de implementación */}
      <SectionPanel num="10" title="Seguimiento de la implementación" complete={c10}>
        {medidas.length === 0 ? (
          <p className="text-sm text-text-secondary">Primero agregue medidas correctivas en la sección 09.</p>
        ) : (
          <div className="space-y-3">
            {seguimientos.map((sg, i) => (
              <Row key={i} onRemove={() => removeSeguimiento(i)}>
                <FormSelect
                  id={`s10_medida_${i}`}
                  label="Medida de referencia"
                  options={medidaIdxOpts}
                  value={String(sg.medidaIdx)}
                  onChange={(val) => updateSeguimiento(i, 'medidaIdx', Number(val))}
                  placeholder="Seleccionar medida"
                />
                <FormInput
                  id={`s10_fechaPrevista_${i}`}
                  label="Fecha prevista"
                  type="date"
                  value={sg.fechaPrevista}
                  onChange={(e) => updateSeguimiento(i, 'fechaPrevista', e.target.value)}
                />
                <FormInput
                  id={`s10_fechaVerificacion_${i}`}
                  label="Fecha verificación"
                  type="date"
                  value={sg.fechaVerificacion}
                  onChange={(e) => updateSeguimiento(i, 'fechaVerificacion', e.target.value)}
                />
                <FormInput
                  id={`s10_resultado_${i}`}
                  label="Resultado"
                  value={sg.resultado}
                  onChange={(e) => updateSeguimiento(i, 'resultado', e.target.value)}
                />
              </Row>
            ))}
            {seguimientos.length === 0 && (
              <p className="text-sm text-text-secondary">No se registraron seguimientos.</p>
            )}
            <AddButton label="Agregar seguimiento" onClick={addSeguimiento} />
          </div>
        )}
      </SectionPanel>

      {/* S11 — Observaciones */}
      <SectionPanel num="11" title="Observaciones" complete={c11}>
        <FormTextarea
          id="s11_observaciones"
          label="Observaciones generales"
          value={form.s11_observaciones}
          onChange={set('s11_observaciones')}
          rows={5}
          placeholder="Observaciones adicionales del investigador..."
        />
      </SectionPanel>

      {/* S12 — Responsables */}
      <SectionPanel num="12" title="Responsables del informe" complete={c12}>
        <div className="space-y-4">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Firmante principal</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <FormInput
              id="s12_apellido"
              label="Apellido"
              value={form.s12_apellido}
              onChange={set('s12_apellido')}
            />
            <FormInput
              id="s12_nombres"
              label="Nombres"
              value={form.s12_nombres}
              onChange={set('s12_nombres')}
            />
            <FormInput
              id="s12_titulo"
              label="Título / cargo"
              value={form.s12_titulo}
              onChange={set('s12_titulo')}
            />
            <FormSelect
              id="s12_tipoRegistro"
              label="Tipo de registro"
              options={tipoRegistroOpts}
              value={form.s12_tipoRegistro}
              onChange={setVal('s12_tipoRegistro')}
              placeholder="Seleccionar"
            />
          </div>

          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide pt-2">Entrevistados</p>
          <div className="space-y-3">
            {entrevistados.map((e, i) => (
              <Row key={i} onRemove={() => removeEntrevistado(i)}>
                <FormInput
                  id={`s12_ent_apellido_${i}`}
                  label="Apellido y nombre"
                  value={e.apellido}
                  onChange={(ev) => updateEntrevistado(i, 'apellido', ev.target.value)}
                />
                <FormInput
                  id={`s12_ent_nombres_${i}`}
                  label="Nombres"
                  value={e.nombres}
                  onChange={(ev) => updateEntrevistado(i, 'nombres', ev.target.value)}
                />
                <FormInput
                  id={`s12_ent_cargo_${i}`}
                  label="Cargo / rol"
                  value={e.cargo}
                  onChange={(ev) => updateEntrevistado(i, 'cargo', ev.target.value)}
                />
              </Row>
            ))}
            {entrevistados.length === 0 && (
              <p className="text-sm text-text-secondary">No se registraron entrevistados.</p>
            )}
            <AddButton label="Agregar entrevistado" onClick={addEntrevistado} />
          </div>
        </div>
      </SectionPanel>

      {/* Footer */}
      <div className="flex justify-end gap-3 pt-2 border-t border-border">
        <button
          type="button"
          onClick={() => {
            setForm(buildInitialState(siniestro));
            setTestigos([]);
            setOtrosAccidentados([]);
            setMedidas([]);
            setSeguimientos([]);
            setEntrevistados([]);
          }}
          className="px-4 py-2 text-sm text-text-secondary border border-border rounded-lg hover:bg-background-subtle transition-colors"
        >
          Descartar cambios
        </button>
        <button
          type="button"
          onClick={() => alert('Progreso guardado (simulado)')}
          className="px-4 py-2 text-sm font-medium text-white bg-brand-primary rounded-lg hover:bg-brand-primary/90 transition-colors"
        >
          Guardar progreso
        </button>
      </div>
    </div>
  );
}
