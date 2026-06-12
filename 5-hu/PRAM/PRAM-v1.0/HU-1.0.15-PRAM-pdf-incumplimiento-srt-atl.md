---
id: HU-1.0.15-PRAM-pdf-incumplimiento-srt-atl
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.15-PRAM — Generación del PDF de incumplimiento para SRT/ATL

## Narrativa Principal

**Como** BO,
**quiero** generar el PDF de incumplimiento para notificar a la SRT/ATL cuando el empleador no cumple con las medidas correctivas,
**para** cumplir con la obligación normativa de denuncia de incumplimientos ante la SRT (Res. SRT 700/00 y 552/02).

## Contexto de Dominio

- **PDF de incumplimiento**: documento formal distinto del PDF del caso — está dirigido a la SRT/ATL para denunciar el incumplimiento del empleador.
- **SRT**: Superintendencia de Riesgos del Trabajo — receptor del PDF de incumplimiento.
- **ATL**: Aseguradora de Trabajo Local — también receptor del documento en algunos casos.
- Solo disponible cuando el caso está en estado **Incumplimiento**.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO genera el PDF de incumplimiento desde un caso en estado Incumplimiento
**Dado que** el caso PRAM con NRO ROAM = "1355490/0" está en estado Incumplimiento,
**Cuando** el BO selecciona la acción "Generar PDF de incumplimiento",
**Entonces**:
- Se genera el PDF con los datos del caso y el detalle de las medidas incumplidas
- El PDF queda disponible para descarga desde el detalle del caso
> 💡 [SUGERENCIA] — Contenido propuesto del PDF de incumplimiento: datos del siniestro (pre-cargados de SAS), medidas correctivas con Cumplimiento = No y sus fechas de ejecución vencidas, fecha de la visita con incumplimiento detectado, datos del Preventor actuante. Confirmar o ajustar el contenido.

#### Escenario: BO descarga el PDF de incumplimiento
**Dado que** el PDF de incumplimiento fue generado para el caso NRO ROAM = "1355490/0",
**Cuando** el BO hace clic en "Descargar PDF de incumplimiento",
**Entonces** el archivo se descarga al equipo del BO para su envío manual a SRT/ATL.

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta generar el PDF de incumplimiento desde un caso que no está en Incumplimiento
**Dado que** el caso NRO ROAM = "1355490/0" está en estado Activo,
**Cuando** el BO busca la opción "Generar PDF de incumplimiento",
**Entonces** la opción no está disponible — solo se habilita cuando el caso está en estado Incumplimiento.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: caso no en Incumplimiento → opción no disponible
- [x] Campo requerido nulo o vacío → ~~no aplica — el PDF usa datos ya guardados en el caso~~
- [x] Acción en estado inválido → cubierto: estado != Incumplimiento → acción no disponible
- [x] Registro modificado concurrentemente → ~~no aplica — el PDF se genera en base a datos ya confirmados~~

## Datos y Reglas de Negocio

- La acción de generar el PDF de incumplimiento solo está disponible desde estado **Incumplimiento**.
- El envío del PDF a SRT/ATL es **manual** — el sistema solo genera el documento para descarga (no hay integración directa con SRT en v1).
- El PDF de incumplimiento es distinto del PDF del caso general (HU-1.0.14) en contenido y destinatario.
- Normativa de denuncia de incumplimientos: Res. SRT 700/00 y 552/02.

> 💡 [SUGERENCIA] — Contenido del PDF de incumplimiento: datos del siniestro, medidas con Cumplimiento = No (N° causa, descripción, fecha de ejecución comprometida vs. no cumplida), fecha de la visita de verificación, datos del Preventor actuante. Confirmar con el cliente.

## Lo que NO cubre esta HU

- El PDF general del caso con toda la historia (→ HU-1.0.14-PRAM-generacion-pdf-caso)
- El envío automático a SRT (fuera de alcance v1)
- La reactivación del caso después de generar el PDF (→ HU-1.0.12) — son acciones independientes que el BO puede hacer en cualquier orden

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.10-PRAM-transicion-automatica-incumplimiento
    tipo: bloqueante
    motivo: >
      El PDF de incumplimiento solo está disponible cuando el caso
      está en estado Incumplimiento. Sin la transición automática
      de HU-1.0.10 no existe ese estado desde el cual generar el PDF.
```

## Acceptance Checklist

- [ ] Verificar que la opción "Generar PDF de incumplimiento" solo aparece en estado Incumplimiento
- [ ] Verificar que el PDF generado es descargable
- [ ] Resolver [SUGERENCIA]: confirmar el contenido exacto del PDF de incumplimiento con el cliente
- [ ] Verificar que generar el PDF de incumplimiento y reactivar el caso son acciones independientes (pueden hacerse en cualquier orden)
