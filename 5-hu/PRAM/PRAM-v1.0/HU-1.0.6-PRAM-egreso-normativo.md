---
id: HU-1.0.6-PRAM-egreso-normativo
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.6-PRAM — Egreso normativo del PRAM

## Narrativa Principal

**Como** BO,
**quiero** cerrar formalmente el PRAM tras la visita final de 12 meses con medidas permanentes,
**para** comunicar el egreso a la SRT dentro de las 72hs y cumplir el proceso normativo de cierre.

## Contexto de Dominio

- **Egreso**: Estado terminal del PRAM. Solo se puede alcanzar desde "en seguimiento", después de la visita T6, con medidas permanentes confirmadas y cumplido el año mínimo de permanencia.
- **Año mínimo**: Ningún empleador puede egresar antes de cumplido 1 año desde la incorporación al PRAM.
- **Plazo de comunicación a SRT**: 72hs desde la visita final.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO genera PDF de egreso y cierra el PRAM
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_seguimiento"`
Y la visita T6 está completada con `medidas_permanentes: true`
Y han transcurrido al menos 12 meses desde la `fecha_0` (`fecha_0: "2025-06-01"`, hoy `"2026-06-19"`)
Y el sistema habilita la acción de egreso,
**Cuando** el BO genera el PDF de egreso y confirma el cierre,
**Entonces** el sistema genera el reporte PDF de egreso con los datos del PRAM y la fecha de la visita final
Y el PRAM pasa a `estado: "egreso"`
Y registra `fecha_egreso: fecha_actual` y `fecha_comunicacion_srt: fecha_actual`
Y el PRAM queda en historial como estado terminal — no puede reabrirse
Y el sistema activa alerta interna: `"PDF de egreso generado. Plazo para enviar a SRT: 72hs (antes del {fecha_actual + 72hs})."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta egresar sin visita T6 completada
**Dado que** existe el PRAM `"PRAM-2026-0045"` con `estado: "en_seguimiento"`
Y la visita T6 tiene `estado: "pendiente"`,
**Cuando** el BO intenta generar el PDF de egreso,
**Entonces** el sistema no habilita la acción de egreso
Y muestra: `"No es posible egresar. La visita de seguimiento 12 meses (T6) no ha sido completada."`

#### Escenario: BO intenta egresar sin cumplir 1 año mínimo
**Dado que** existe el PRAM `"PRAM-2026-0046"` con `estado: "en_seguimiento"`
Y la visita T6 está completada con `medidas_permanentes: true`
Y la `fecha_0: "2026-01-15"` (solo 5 meses transcurridos),
**Cuando** el BO intenta generar el PDF de egreso,
**Entonces** el sistema no habilita la acción
Y muestra: `"No es posible egresar. El empleador debe permanecer en el PRAM al menos 1 año desde su incorporación (fecha_0: 2026-01-15). Fecha mínima de egreso: 2027-01-15)."`

#### Escenario: Visita T6 completada con medidas NO permanentes — no habilita egreso
**Dado que** la visita T6 de `"PRAM-2026-0047"` fue completada con `medidas_permanentes: false`,
**Cuando** el BO accede al PRAM,
**Entonces** el sistema no habilita la acción de egreso
Y muestra alerta: `"Las medidas no son permanentes. Se requiere notificar a la SRT dentro de 24hs (ver HU-1.0.28)."`
Y el PRAM continúa en estado `"en_seguimiento"` — [POR DEFINIR — PD-02 qué sucede a continuación]

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto por "T6 no completada" y "1 año mínimo"
- [x] Campo requerido nulo o vacío → cubierto por "medidas no permanentes"
- [x] Acción en estado inválido → ⚠️ Escenario pendiente: ¿puede el BO intentar egresar desde estado "activado" o "en investigación"? Confirmar si se requiere validación explícita.
- [x] Registro modificado concurrentemente → ~~no aplica — el egreso es una acción puntual del BO sobre un PRAM específico~~

## Datos y Reglas de Negocio

- El egreso requiere: (1) visita T6 completada, (2) medidas permanentes confirmadas, (3) al menos 1 año desde `fecha_0`.
- El PDF de egreso debe generarse y enviarse a la SRT dentro de 72hs de la visita final (plazo parametrizable).
- El estado "egreso" es terminal — el PRAM no puede reabrirse.

## Lo que NO cubre esta HU

- El egreso anticipado (tareas temporales/estacionales/obras) → HU-1.0.7 (bloqueada por PD-02)
- La generación del PDF de egreso como documento → HU-1.0.29
- La alerta de vencimiento del plazo de 72hs para enviar el PDF → HU-1.0.32
- El flujo cuando medidas no son permanentes en T6 → PD-02 sin definir

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.17-PRAM-seguimiento-12-meses-visita-final
    tipo: bloqueante
    motivo: >
      La visita T6 completada con medidas_permanentes: true es el prerrequisito
      directo para habilitar el egreso normativo.
  - id: HU-1.0.29-PRAM-pdf-egreso-srt
    tipo: referencial
    motivo: >
      La generación del PDF de egreso es parte del flujo de esta HU,
      pero el detalle del documento está en HU-1.0.29.
```

## Acceptance Checklist

- [ ] Confirmar qué sucede cuando medidas no son permanentes en T6 (PD-02).
- [ ] Confirmar si el BO puede intentar egresar desde estados distintos a "en seguimiento" y qué mensaje se muestra.
