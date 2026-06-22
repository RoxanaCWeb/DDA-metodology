---
id: HU-1.0.1-PRAM-activacion-automatica-desde-sas
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.1-PRAM — Activación automática del PRAM desde siniestro mortal en SAS

## Narrativa Principal

**Como** sistema de sincronización con SAS,
**quiero** detectar siniestros mortales nuevos que califican para PRAM y crear el programa automáticamente,
**para** que el BO reciba una alerta y pueda iniciar la gestión del ciclo sin demora.

## Contexto de Dominio

- **PRAM**: Programa para la Reducción de Accidentes Mortales. Regulado por Res. SRT 1392/2005. Se activa ante accidentes mortales laborales.
- **SAS**: Sistema de origen de los siniestros. Integración ya resuelta. Causa "Fatal" en SAS = `patologia_trazadora: "Muerte"` = accidente mortal del PRAM.
- **Fecha 0**: Fecha de ocurrencia del accidente. Punto de referencia de todos los plazos del PRAM. No es la fecha de denuncia.
- **Patología trazadora**: Campo en SAS que identifica el tipo de siniestro. Para PRAM: valor `"Muerte"`.

## Criterios de Aceptación

### Happy Path

#### Escenario: Siniestro mortal nuevo califica para PRAM
**Dado que** el proceso de sync se ejecuta
Y existe en SAS el siniestro `siniestro_id: "SAS-2026-00123"` con `patologia_trazadora: "Muerte"` y tipo de siniestro no excluido
Y el siniestro `"SAS-2026-00123"` no tiene un PRAM activo en SIMP,
**Cuando** el sync procesa ese siniestro,
**Entonces** SIMP crea un registro PRAM con `estado: "activado"` asociado a `siniestro_id: "SAS-2026-00123"`
Y registra `fecha_0 = fecha_ocurrencia` del siniestro en SAS (no la `fecha_denuncia`)
Y copia los campos de cabecera del siniestro desde SAS en modo solo lectura (RAR, SVCC, datos del trabajador, datos del empleador)
Y genera una alerta interna al BO con los datos del nuevo PRAM

---

### Escenarios de Error / Edge Cases

#### Escenario: PRAM duplicado — siniestro ya tiene un PRAM activo (RN-02)
**Dado que** el proceso de sync se ejecuta
Y existe en SAS el siniestro `siniestro_id: "SAS-2026-00123"` con `patologia_trazadora: "Muerte"`
Y el siniestro `"SAS-2026-00123"` ya tiene un PRAM en SIMP con `estado: "en_investigacion"`,
**Cuando** el sync procesa ese siniestro,
**Entonces** SIMP no crea un segundo PRAM
Y registra en el log del sistema: `"PRAM duplicado ignorado — siniestro_id: SAS-2026-00123 ya tiene PRAM activo con estado: en_investigacion"`
Y no genera alerta al BO

#### Escenario: Fecha de ocurrencia distinta a fecha de denuncia — Fecha 0 es la de ocurrencia (RN-01)
**Dado que** se crea un PRAM para el siniestro `"SAS-2026-00123"`
Y la `fecha_ocurrencia: "2026-06-10"` y la `fecha_denuncia: "2026-06-15"`,
**Cuando** SIMP registra la Fecha 0,
**Entonces** `fecha_0 = "2026-06-10"`
Y todos los plazos normativos se calculan desde `"2026-06-10"`

#### Escenario: Siniestro con PRAM en estado "egreso" — nueva detección
**Dado que** el proceso de sync se ejecuta
Y existe en SAS el siniestro `siniestro_id: "SAS-2026-00456"` con `patologia_trazadora: "Muerte"`
Y el siniestro `"SAS-2026-00456"` tiene en SIMP un PRAM con `estado: "egreso"`,
**Cuando** el sync procesa ese siniestro,
**Entonces** ⚠️ Escenario pendiente: comportamiento no definido en PRD.
> 💡 [SUGERENCIA] — Si el PRAM anterior está en `egreso` (estado terminal), el sync debería ignorar el siniestro. Confirmar si el comportamiento esperado es ignorar o crear un nuevo PRAM.

#### Escenario: Siniestro excluido de PRAM — no genera programa
**Dado que** el proceso de sync se ejecuta
Y existe en SAS un siniestro con `patologia_trazadora: "Muerte"` y tipo de exclusión de PRAM,
**Cuando** el sync evalúa el siniestro,
**Entonces** SIMP no crea un PRAM
(cubierto en detalle por HU-1.0.3)

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto por escenario "siniestro excluido" (ref. HU-1.0.3)
- [ ] Campo requerido nulo o vacío → ⚠️ Escenario pendiente: ¿qué hace el sync si `patologia_trazadora` llega `null` desde SAS? Confirmar con equipo de integración (ligado a PD-04)
- [x] Acción en estado inválido → cubierto por escenario "PRAM duplicado"
- [x] Registro modificado concurrentemente → ~~no aplica — el sync es el único proceso que crea PRAMs; no hay escritura concurrente desde UI~~

## Datos y Reglas de Negocio

- **RN-01**: `fecha_0` = `fecha_ocurrencia` del siniestro en SAS. Nunca la `fecha_denuncia`.
- **RN-02**: Un siniestro puede tener solo un PRAM activo a la vez. Estado `"egreso"` = programa cerrado (ver [SUGERENCIA] sobre reapertura).
- **RN-03**: Las exclusiones se determinan desde campos del tipo de siniestro en SAS (detalle en HU-1.0.3).
- El sync corre cada 4 horas. Solo lectura desde SAS — no se escribe de vuelta a SAS.

## Lo que NO cubre esta HU

- Activación de PRAM sobre siniestro existente que evoluciona de grave a mortal → HU-1.0.2
- Exclusión de siniestros in itinere y robo/asalto con armas → HU-1.0.3
- Inicio de la investigación por el BO → HU-1.0.4
- Alertas de vencimiento de plazos → HU-1.0.31
- Cálculo de plazos específicos de investigación → HU-1.0.12

## Dependencias

```yaml
dependencias: []
```

## Acceptance Checklist

- [ ] Confirmar con equipo de integración: nombre exacto del campo y valor en SAS que representa `patologia_trazadora: "Muerte"` (PD-04 parcial)
- [ ] Confirmar comportamiento esperado cuando siniestro tiene PRAM en `estado: "egreso"` (ver [SUGERENCIA])
- [ ] Confirmar: ¿qué hace el sync si `patologia_trazadora` llega `null` desde SAS?
