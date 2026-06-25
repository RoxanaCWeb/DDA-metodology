---
id: HU-1.0.2-PRAM-activacion-siniestro-existente-cambia-a-mortal
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.2-PRAM — Activación de PRAM sobre siniestro existente que evoluciona a mortal

## Narrativa Principal

**Como** sistema de sincronización con SAS,
**quiero** detectar cuando un siniestro existente cambia su patología trazadora a "Muerte",
**para** activar el PRAM, recalcular todos los plazos normativos desde la Fecha 0 correcta y conservar el historial previo del caso.

## Contexto de Dominio

- Un siniestro puede ingresar a SIMP como grave (ATE) y evolucionar posteriormente a mortal al actualizar SAS el campo `patologia_trazadora` a `"Muerte"`.
- En ese caso, el PRAM debe activarse usando `fecha_0 = fecha_ocurrencia` original del siniestro — no la fecha en que se detectó el cambio.
- El historial de la investigación ATE previa debe conservarse y quedar disponible como referencia.
- Ver CTX-002 en ENGRAM.

## Criterios de Aceptación

### Happy Path

#### Escenario: Siniestro existente cambia a mortal — se activa PRAM y se recalculan plazos
**Dado que** el proceso de sync se ejecuta
Y el siniestro `siniestro_id: "SAS-2026-00789"` existía en SIMP con `patologia_trazadora: "Grave"` y `fecha_ocurrencia: "2026-06-14"`
Y en SAS el siniestro `"SAS-2026-00789"` ahora tiene `patologia_trazadora: "Muerte"`,
**Cuando** el sync detecta el cambio de patología,
**Entonces** SIMP activa un PRAM para `"SAS-2026-00789"` con `estado: "activado"`
Y registra `fecha_0 = "2026-06-14"` (fecha de ocurrencia original, no la fecha del cambio)
Y calcula los plazos normativos del PRAM desde `"2026-06-14"`
Y el sistema calcula `dias_transcurridos: 6` (fórmula: `fecha_deteccion_cambio - fecha_0` = "2026-06-20" - "2026-06-14")
Y la alerta al BO dice: `"⚠️ PRAM activado por evolución a mortal — SAS-2026-00789. Antigüedad: 6 días desde la ocurrencia (2026-06-14)."`
Y el historial previo del caso ATE queda preservado y visible como referencia

---

### Escenarios de Error / Edge Cases

#### Escenario: Siniestro excluido cambia a mortal — no activa PRAM
**Dado que** el proceso de sync se ejecuta
Y el siniestro `siniestro_id: "SAS-2026-00790"` tiene `tipo: "in_itinere"` y cambia `patologia_trazadora: "Muerte"`,
**Cuando** el sync evalúa el cambio,
**Entonces** SIMP no activa un PRAM
Y registra en log: `"Siniestro excluido de PRAM — tipo: in_itinere — siniestro_id: SAS-2026-00790"`

#### Escenario: PRAM ya existe para este siniestro — cambio ignorado
**Dado que** el siniestro `siniestro_id: "SAS-2026-00789"` ya tiene un PRAM en SIMP con `estado: "en_investigacion"`,
**Cuando** el sync detecta nuevamente `patologia_trazadora: "Muerte"` en ese siniestro,
**Entonces** SIMP no crea un segundo PRAM
Y registra en log: `"PRAM duplicado ignorado — siniestro_id: SAS-2026-00789 ya tiene PRAM activo con estado: en_investigacion"`

#### Escenario: Plazo de investigación ya vencido al activar el PRAM
**Dado que** el siniestro `siniestro_id: "SAS-2026-00789"` tiene `fecha_ocurrencia: "2026-06-05"`
Y la detección del cambio ocurre el `"2026-06-20"` (15 días después),
**Cuando** SIMP activa el PRAM y calcula los plazos,
**Entonces** el plazo de investigación ya figura como vencido
Y el semáforo del PRAM muestra color rojo desde el momento de activación
> 💡 [SUGERENCIA] — Confirmar con el BO si se debe generar una alerta especial cuando el PRAM nace con plazos ya vencidos, para priorizar intervención inmediata.

---

### Checklist de escenarios implícitos

- [x] Siniestro excluido → cubierto por escenario de exclusión
- [x] PRAM duplicado → cubierto por escenario de duplicado
- [x] Fecha 0 incorrecta → cubierto en happy path (usa fecha_ocurrencia, no fecha del cambio)
- [ ] Historial ATE preservado correctamente → ⚠️ Validar que la migración de datos no sobrescriba registros previos del caso ATE. Confirmar con arquitectura.

## Datos y Reglas de Negocio

- **RN-01**: `fecha_0` = `fecha_ocurrencia` original del siniestro. No es la fecha de detección del cambio.
- `dias_transcurridos` = `fecha_deteccion_cambio - fecha_0`. Entero positivo. Calculado por el sistema al momento del sync.
- **CTX-002**: Un siniestro grave puede evolucionar a mortal. El sistema no puede perder datos al cambiar de programa.
- El historial de ATE previo es de solo lectura una vez que el PRAM está activo.

## Lo que NO cubre esta HU

- Creación de PRAM por siniestro mortal nuevo (no preexistente) → HU-1.0.1
- Exclusión de siniestros in itinere y robo/asalto con armas → HU-1.0.3
- Inicio de la investigación por el BO → HU-1.0.4
- Alertas de vencimiento de plazos → HU-1.0.31

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.1-PRAM-activacion-automatica-desde-sas
    tipo: bloqueante
    motivo: Comparte la lógica de detección desde SAS y la regla de PRAM duplicado. HU-1.0.2 es una variante del mismo proceso de sync definido en HU-1.0.1.
```

## Acceptance Checklist

- [ ] Confirmar con arquitectura: ¿el historial ATE queda preservado y no es sobreescrito al activar el PRAM?
- [ ] Confirmar: ¿se debe generar alerta especial cuando el PRAM nace con plazos ya vencidos? (ver [SUGERENCIA])
- [ ] Confirmar el comportamiento esperado cuando siniestro tiene PRAM previo en estado `"egreso"` (alineado con PD pendiente de HU-1.0.1)
