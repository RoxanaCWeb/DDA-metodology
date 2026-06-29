import { useQuery } from '@tanstack/react-query';
import type { SiniestroGrave, SiniestroConVisitas, ActividadPreventor } from '../types';

export function useSiniestros() {
  return useQuery<SiniestroGrave[]>({
    queryKey: ['pram', 'siniestros'],
    queryFn: async () => {
      const res = await fetch('/api/pram/siniestros');
      if (!res.ok) throw new Error('Error al cargar siniestros');
      return res.json() as Promise<SiniestroGrave[]>;
    },
  });
}

export function useSiniestro(id: string) {
  return useQuery<SiniestroConVisitas>({
    queryKey: ['pram', 'siniestros', id],
    queryFn: async () => {
      const res = await fetch(`/api/pram/siniestros/${id}`);
      if (!res.ok) throw new Error('Siniestro no encontrado');
      return res.json() as Promise<SiniestroConVisitas>;
    },
    enabled: !!id,
  });
}

export function useActividades() {
  return useQuery<ActividadPreventor[]>({
    queryKey: ['pram', 'actividades'],
    queryFn: async () => {
      const res = await fetch('/api/pram/actividades');
      if (!res.ok) throw new Error('Error al cargar actividades');
      return res.json() as Promise<ActividadPreventor[]>;
    },
  });
}

export function useActividad(id: string) {
  return useQuery<ActividadPreventor>({
    queryKey: ['pram', 'actividades', id],
    queryFn: async () => {
      const res = await fetch(`/api/pram/actividades/${id}`);
      if (!res.ok) throw new Error('Actividad no encontrada');
      return res.json() as Promise<ActividadPreventor>;
    },
    enabled: !!id,
  });
}
