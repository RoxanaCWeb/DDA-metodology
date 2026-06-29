import { http, HttpResponse, delay } from 'msw';
import { MOCK_SINIESTROS, MOCK_VISITAS } from './data';

export const pramHandlers = [
  http.get('/api/pram/siniestros', async () => {
    await delay(400);
    const siniestros = MOCK_SINIESTROS.map((s) => {
      const visitas = MOCK_VISITAS.filter((v) => v.siniestroId === s.id);
      return {
        ...s,
        visitasResumidas: visitas.slice(0, 3).map((v) => ({
          tipo: v.tipo,
          fecha: v.fechaLimite,
          estado: v.estado,
        })),
        visitasExtra: Math.max(0, visitas.length - 3),
      };
    });
    return HttpResponse.json(siniestros);
  }),

  http.get('/api/pram/siniestros/:id', async ({ params }) => {
    await delay(300);
    const siniestro = MOCK_SINIESTROS.find((s) => s.id === params.id);
    if (!siniestro) return new HttpResponse(null, { status: 404 });
    const visitas = MOCK_VISITAS.filter((v) => v.siniestroId === params.id);
    return HttpResponse.json({ ...siniestro, visitas });
  }),

  http.get('/api/pram/actividades', async () => {
    await delay(300);
    const TIPO_LABEL: Record<string, string> = {
      T1: 'T1 — Investigación PRAM',
      T2: 'T2 — Investigación adicional',
      T3: 'T3 — Seguimiento PRAM',
      T4: 'T4 — Establecimientos similares',
      T5: 'T5 — Seguimiento 6 meses',
      T6: 'T6 — Seguimiento 12 meses',
    };
    const actividades = MOCK_VISITAS
      .filter((v) => v.estado === 'pendiente' || v.estado === 'vencida')
      .map((v) => {
        const sin = MOCK_SINIESTROS.find((s) => s.id === v.siniestroId);
        return {
          id: v.id,
          siniestroId: v.siniestroId,
          pramId: sin?.pramId ?? v.siniestroId,
          tipo: v.tipo,
          tipoLabel: TIPO_LABEL[v.tipo] ?? v.tipo,
          trabajador: sin?.trabajador ?? '—',
          empleador: sin?.empleador ?? '—',
          fechaLimite: v.fechaLimite,
          estado: v.estado,
          resultado: v.resultado,
        };
      });
    return HttpResponse.json(actividades);
  }),

  http.get('/api/pram/actividades/:id', async ({ params }) => {
    await delay(200);
    const TIPO_LABEL: Record<string, string> = {
      T1: 'T1 — Investigación PRAM',
      T2: 'T2 — Investigación adicional',
      T3: 'T3 — Seguimiento PRAM',
      T4: 'T4 — Establecimientos similares',
      T5: 'T5 — Seguimiento 6 meses',
      T6: 'T6 — Seguimiento 12 meses',
    };
    const visita = MOCK_VISITAS.find((v) => v.id === params.id);
    if (!visita) return new HttpResponse(null, { status: 404 });
    const sin = MOCK_SINIESTROS.find((s) => s.id === visita.siniestroId);
    return HttpResponse.json({
      id: visita.id,
      siniestroId: visita.siniestroId,
      pramId: sin?.pramId ?? visita.siniestroId,
      tipo: visita.tipo,
      tipoLabel: TIPO_LABEL[visita.tipo] ?? visita.tipo,
      trabajador: sin?.trabajador ?? '—',
      empleador: sin?.empleador ?? '—',
      fechaLimite: visita.fechaLimite,
      estado: visita.estado,
      resultado: visita.resultado,
    });
  }),
];
