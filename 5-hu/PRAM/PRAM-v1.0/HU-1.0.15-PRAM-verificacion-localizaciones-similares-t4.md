---
id: HU-1.0.15-PRAM-verificacion-localizaciones-similares-t4
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: blocked
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.15-PRAM — Verificación de localizaciones similares (T4)

## ⚠️ HU BLOQUEADA

Esta HU no puede escribirse completamente hasta resolver:

**PD-01: D-03 — ¿Los 7 días de plazo para la visita SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4) son hábiles o corridos?**

### Información necesaria para desbloquear

- ¿La fecha límite SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4) = `fin_plazo_acordado_medidas + 7 días HÁBILES` o `+ 7 días CORRIDOS`?
- La diferencia puede ser de hasta 2-4 días en el vencimiento real. Impacta directamente el cumplimiento normativo.

### Lo que SÍ se conoce hasta ahora

- **Tipo de visita en sistema:** SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO
- La visita SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4) aplica SOLO si hay establecimientos similares registrados (HU-1.0.18).
- La fecha límite base es: `fin_plazo_acordado_medidas + 7 días [POR DEFINIR — PD-01]`.
- Si hay incumplimiento en SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4) → el BO genera reporte PDF a SRT dentro de 24hs (RN-12, discrepancia: Res. 1392/2005 dice 72hs; prevalece cliente con 24hs).
- Documentos requeridos para SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4): Constancia verificación loc. similares, Acta/constancia de visita (firmante: Rep. trabajadores), Fotos/anexos.
- Una visita SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4) por cada establecimiento similar registrado.
- El preventor completa el resultado (cumplimiento o incumplimiento) por establecimiento.

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.18-PRAM-declaracion-jurada-establecimientos-similares
    tipo: bloqueante
    motivo: >
      La visita T4 solo existe si hay establecimientos similares registrados.
  - id: HU-1.0.28-PRAM-reporte-pdf-incumplimiento-srt
    tipo: referencial
    motivo: >
      Incumplimiento en T4 activa el flujo de generación del PDF de
      notificación a SRT (HU-1.0.28).
```

## Acceptance Checklist

- [ ] **Resolver PD-01**: confirmar con el cliente si los 7 días de plazo para SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4) son hábiles o corridos. Bloqueante total para esta HU.
