export type PramEstado =
  | 'pendiente'
  | 'en_investigacion'
  | 'en_seguimiento'
  | 'cerrado'
  | 'cancelado';

export type TipoSiniestro = 'AT' | 'EP';

export type TipoVisita = 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6';

export type VisitaEstado = 'pendiente' | 'completada' | 'vencida' | 'cancelada';

export type VisitaResultado =
  | 'Medidas implementadas'
  | 'Medidas no implementadas'
  | 'Medidas permanentes implementadas'
  | 'Sin novedad';

export interface VisitaResumida {
  tipo: TipoVisita;
  fecha: string;
  estado: VisitaEstado;
}

export interface SiniestroGrave {
  id: string;
  tipo: TipoSiniestro;
  pramId: string;
  trabajador: string;
  cuil: string;
  empleador: string;
  cuit: string;
  fecha0: string;
  provincia: string;
  localidad: string;
  estado: PramEstado;
  preventor?: string;
  preventorId?: string;
  fechaActivacion?: string;
  alertas: number;
  // datos SIMP
  nroSiniestroART?: string;
  nroDenuncia?: string;
  patologiaTrazadora?: string;
  fechaDenuncia?: string;
  fechaIngreso?: string;
  organismo?: string;
  contrato?: string;
  establecimiento?: string;
  sector?: string;
  puesto?: string;
  rar?: string;
  svcc?: string;
  // médicos
  estadoMedico?: string;
  cie10?: string;
  severidadLesion?: string;
  diagCerteza?: string;
  relato?: string;
  // visitas resumidas para grilla
  visitasResumidas?: VisitaResumida[];
  visitasExtra?: number;
}

export interface Visita {
  id: string;
  siniestroId: string;
  tipo: TipoVisita;
  label: string;
  fechaLimite: string;
  fechaRealizada?: string;
  estado: VisitaEstado;
  resultado?: VisitaResultado;
  preventor: string;
}

export interface SiniestroConVisitas extends SiniestroGrave {
  visitas: Visita[];
}

export interface ActividadPreventor {
  id: string;
  siniestroId: string;
  pramId: string;
  tipo: TipoVisita;
  tipoLabel: string;
  trabajador: string;
  empleador: string;
  fechaLimite: string;
  estado: VisitaEstado;
  resultado?: VisitaResultado;
}
