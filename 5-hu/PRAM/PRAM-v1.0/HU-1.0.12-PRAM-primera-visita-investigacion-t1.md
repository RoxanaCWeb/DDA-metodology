---
id: HU-1.0.12-PRAM-primera-visita-investigacion-t1
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.12-PRAM — Registro de primera visita de investigación (T1) con fecha límite por región

## Narrativa Principal

**Como** Preventor,
**quiero** ver la fecha límite calculada automáticamente para la primera visita de investigación y registrar su resultado con la documentación requerida,
**para** completar la visita T1 dentro del plazo normativo correspondiente a la región del siniestro.

## Contexto de Dominio

- **Visita T1**: Primera visita de investigación. Fecha límite calculada desde Fecha 0 según la región del siniestro:
  - CABA/GBA (≤100km del km0): Fecha 0 + 72 horas
  - Resto del país: Fecha 0 + 7 días
- **PD-04**: El campo en SAS que determina la región del siniestro (CABA/GBA vs resto) aún no está confirmado con el equipo de integración.
- Documentos requeridos para T1: Informe de Investigación, Evaluación de riesgos del puesto/sector, Medidas de control y fechas límite, Relevamiento de localizaciones similares, Acta de instauración de PRAM (firmante: Empleador), Declaración jurada establecimientos similares (firmante: Empleador + resp. H&S), Acta/constancia de visita (firmante: Rep. trabajadores), Fotos/anexos.
- **RN-10**: Las fechas de visita se calculan automáticamente y son parametrizables.

## Criterios de Aceptación

### Happy Path

#### Escenario: Preventor completa T1 — siniestro en CABA/GBA
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"` y `fecha_0: "2026-06-18T09:30"`
Y el siniestro está ubicado en CABA/GBA (≤100km del km0)
Y el sistema calculó `fecha_limite_t1: "2026-06-19T09:30"` (Fecha 0 + 72hs),
**Cuando** el Preventor `"Ana García"` accede a la visita T1 de `"PRAM-2026-0045"` el `"2026-06-19T08:00"`
Y completa:
- `fecha_visita: "2026-06-19T08:00"`
- `observaciones: "Se realizó la investigación inicial del accidente. Se identificaron 3 factores causales. El empleador fue notificado de la instauración del PRAM."`
Y sube los documentos: "acta-visita-T1-PRAM-2026-0045.pdf" (tipo: Acta/constancia de visita), "informe-investigacion-inicial.pdf" (tipo: Informe de Investigación), "fotos-lugar-accidente.pdf" (tipo: Fotos/anexos)
Y confirma la visita,
**Entonces** el sistema marca la visita T1 como `estado: "completada"` con `fecha_completada: "2026-06-19T08:00"`
Y registra en historial: `"Visita T1 completada por Ana García el 2026-06-19T08:00. 3 documentos subidos."`

---

### Escenarios de Error / Edge Cases

#### Escenario: Preventor intenta completar T1 sin subir el Acta de instauración de PRAM
**Dado que** el Preventor `"Ana García"` intenta confirmar la visita T1 de `"PRAM-2026-0045"`
Y no subió el documento "Acta de instauración de PRAM" (firmado por el Empleador),
**Cuando** el Preventor intenta marcar T1 como completada,
**Entonces** el sistema muestra advertencia: `"Documento pendiente: 'Acta de instauración de PRAM' (requiere firma del Empleador). Podés completar la visita sin este documento pero quedará marcada como incompleta hasta que se suba."` Y permite confirmar de todos modos.

> 💡 [SUGERENCIA] — Confirmar con el cliente si el sistema debe bloquear la completud de T1 cuando faltan documentos obligatorios o solo advertir. Actualmente: advertencia sin bloqueo.

#### Escenario: PRAM en estado "activado" — visita T1 no disponible
**Dado que** existe el PRAM `"PRAM-2026-0048"` con `estado: "activado"`,
**Cuando** el Preventor intenta acceder a la visita T1,
**Entonces** el sistema no muestra la visita disponible
Y muestra: `"La visita T1 estará disponible una vez que el BO inicie la investigación del PRAM."`

#### Escenario: Región del siniestro no determinada (PD-04 pendiente)
**Dado que** el campo de región en SAS no está definido para el siniestro del PRAM `"PRAM-2026-0049"`,
**Cuando** el sistema intenta calcular la fecha límite de T1,
**Entonces** el sistema aplica el plazo más conservador: 7 días (resto del país)
Y muestra advertencia al BO: `"⚠️ La región del siniestro no pudo determinarse automáticamente (PD-04 pendiente). Se aplicó el plazo de 7 días por defecto. Verificar y ajustar manualmente si el siniestro es de CABA/GBA."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: visita T1 no disponible si PRAM no está en investigación
- [x] Campo requerido nulo o vacío → advertencia (no bloqueo) por documentos faltantes — confirmar
- [x] Acción en estado inválido → cubierto: PRAM en "activado" bloquea acceso a T1
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos usuarios completando la misma visita simultáneamente

## Datos y Reglas de Negocio

- **RN-10**: Fecha límite de T1 calculada automáticamente. Parametrizable.
- La región se determina desde el campo SAS — **PD-04** pendiente de confirmación con el equipo de integración.
- Si la región no puede determinarse, el sistema aplica el plazo más conservador (7 días).
- Los documentos requeridos para T1 están definidos en la tabla de la sección 9 del PRD.

## Lo que NO cubre esta HU

- Visitas adicionales de investigación (T2) → HU-1.0.13
- Registro de medidas correctivas durante la visita → HU-1.0.9
- Establecimientos similares → HU-1.0.18
- Carga de documentos (detalle técnico) → HU-1.0.23

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.4-PRAM-inicio-investigacion-asignacion-preventor
    tipo: bloqueante
    motivo: >
      El PRAM debe estar en "en_investigacion" para que la visita T1
      esté disponible. HU-1.0.4 produce ese estado.
  - id: HU-1.0.23-PRAM-carga-documentacion-pdfs-por-tipo-visita
    tipo: referencial
    motivo: >
      La carga de PDFs es parte del flujo de completado de T1.
      HU-1.0.23 cubre el mecanismo técnico de subida y clasificación.
```

## Acceptance Checklist

- [ ] **Resolver PD-04**: confirmar con el equipo de integración el campo SAS que identifica la región del siniestro. Bloqueante para el cálculo automático del plazo.
- [ ] Confirmar si el sistema debe bloquear el completado de T1 cuando faltan documentos obligatorios o solo advertir (actualmente: advertencia).
- [ ] Confirmar el comportamiento cuando la visita T1 se realiza después del vencimiento del plazo — ¿se permite? ¿se registra el vencimiento?
