---
id: HU-2.0.2-PRAM-activacion-automatica-desde-sas
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.2-PRAM — Activación automática del PRAM desde SAS

## Narrativa Principal

**Como** sistema,
**quiero** detectar automáticamente en el sync SAS los siniestros con patología trazadora "Muerte" y activar el PRAM correspondiente,
**para** que el BO pueda gestionar el programa desde el primer momento sin intervención manual y sin riesgo de omisión normativa.

## Contexto de Dominio

- **SAS:** Sistema de Administración de Siniestros. Sistema externo. SIMP sincroniza cada 4 horas.
- **Patología trazadora:** Campo en SAS. El valor "Muerte" dispara la activación del PRAM.
- **Fecha 0:** Fecha de ocurrencia del accidente en SAS. Es el punto de referencia de todos los plazos PRAM. Nunca es la fecha de denuncia.
- **Exclusiones:** Siniestros in itinere y por robo/asalto con armas no activan PRAM aunque tengan resultado mortal.
- **RN-02:** Un siniestro solo puede tener un PRAM activo a la vez.

## Criterios de Aceptación

### Happy Path

#### Escenario A: Sync detecta siniestro nuevo mortal y crea PRAM
**Dado que** el sync SAS de las 08:00 detecta un siniestro nuevo con:
- `sas_id: "SAS-2026-00310"`
- `patologia_trazadora: "Muerte"`
- `fecha_ocurrencia: "2026-06-25"`
- `fecha_denuncia: "2026-06-26"`
- `in_itinere: false`
- `robo_asalto: false`
**Cuando** el sync procesa el siniestro,
**Entonces** el sistema crea un PRAM con:
- `pram_id: "PRAM-2026-XXXX"` (ID generado)
- `sas_id: "SAS-2026-00310"`
- `estado: "Pendiente"`
- `fecha_0: "2026-06-25"` (fecha de ocurrencia, no de denuncia — RN-01)
Y copia los datos de cabecera como readonly desde SAS: nombre del trabajador, CUIL, organismo, contrato, establecimiento, sector, puesto, RAR, SVCC
Y genera una notificación interna al BO: `"Nuevo PRAM activado: SAS-2026-00310 — Fecha 0: 2026-06-25"`
Y el PRAM aparece en la grilla en el tab PRAM con estado `Pendiente`

#### Escenario B: Siniestro existente evoluciona a mortal
**Dado que** existe en SIMP el siniestro `SAS-2026-00200` con PRAM inexistente
Y el sync SAS de las 12:00 detecta que ese siniestro actualizó su campo `patologia_trazadora` a `"Muerte"` (antes era `"Lesión grave"`)
Y `fecha_ocurrencia: "2026-06-10"`,
**Cuando** el sync procesa el cambio,
**Entonces** el sistema activa un PRAM sobre el siniestro existente con:
- `sas_id: "SAS-2026-00200"`
- `estado: "Pendiente"`
- `fecha_0: "2026-06-10"` (fecha de ocurrencia original del siniestro)
Y los plazos de todas las visitas futuras se calculan desde `fecha_0: "2026-06-10"`
Y el BO recibe notificación: `"PRAM activado sobre siniestro existente SAS-2026-00200 — Fecha 0: 2026-06-10"`

#### Escenario C: fecha_denuncia ≠ fecha_ocurrencia — usa fecha_ocurrencia
**Dado que** el sync detecta siniestro `SAS-2026-00315` con:
- `fecha_ocurrencia: "2026-06-20"`
- `fecha_denuncia: "2026-06-23"` (denuncia tardía)
- `patologia_trazadora: "Muerte"`
**Cuando** el sistema crea el PRAM,
**Entonces** `fecha_0` del PRAM es `"2026-06-20"` (fecha de ocurrencia)
Y `fecha_denuncia` no se usa para ningún cálculo de plazo PRAM

---

### Escenarios de Error / Edge Cases

#### Escenario: Siniestro mortal in itinere — no activa PRAM
**Dado que** el sync detecta siniestro `SAS-2026-00320` con:
- `patologia_trazadora: "Muerte"`
- `in_itinere: true`
**Cuando** el sync procesa el siniestro,
**Entonces** el sistema NO crea PRAM para `SAS-2026-00320`
Y registra en el log interno: `"Siniestro SAS-2026-00320 excluido del PRAM: in itinere."`
Y el siniestro queda sin PRAM asociado en la grilla

#### Escenario: Siniestro mortal por robo/asalto con armas — no activa PRAM
**Dado que** el sync detecta siniestro `SAS-2026-00325` con:
- `patologia_trazadora: "Muerte"`
- `robo_asalto: true`
**Cuando** el sync procesa el siniestro,
**Entonces** el sistema NO crea PRAM para `SAS-2026-00325`
Y registra en el log interno: `"Siniestro SAS-2026-00325 excluido del PRAM: robo/asalto con armas."`

#### Escenario: Siniestro ya tiene PRAM activo — no crea duplicado
**Dado que** existe `PRAM-2026-0100` activo para el siniestro `SAS-2026-00280` con `estado: "En investigación"`
Y el sync SAS de las 16:00 vuelve a detectar el mismo siniestro con `patologia_trazadora: "Muerte"`,
**Cuando** el sync procesa el siniestro,
**Entonces** el sistema NO crea un segundo PRAM para `SAS-2026-00280`
Y registra en el log: `"Siniestro SAS-2026-00280 ya tiene PRAM activo PRAM-2026-0100. No se crea duplicado."`
Y el PRAM existente permanece sin cambios (RN-02)

#### Escenario: Error de comunicación con SAS durante el sync
**Dado que** el sync de las 20:00 falla por error de conectividad con SAS,
**Cuando** el error ocurre,
**Entonces** el sistema registra el error en el log con timestamp y tipo de falla
Y el próximo sync automático (4 horas después) incluye el período no sincronizado
Y no se pierden siniestros por el error transitorio

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: exclusiones in itinere / robo bloquean creación
- [x] Campo requerido nulo o vacío → ⚠️ Escenario pendiente: qué ocurre si `fecha_ocurrencia` llega null desde SAS (confirmar manejo)
- [x] Acción en estado inválido → cubierto: siniestro con PRAM activo no genera duplicado (RN-02)
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos syncs simultáneos procesando el mismo siniestro

## Datos y Reglas de Negocio

- **RN-01:** `fecha_0` = `fecha_ocurrencia` del siniestro en SAS. Nunca `fecha_denuncia`.
- **RN-02:** Un siniestro solo puede tener un PRAM activo a la vez. Sync no crea duplicados.
- **RN-03:** Exclusiones determinadas desde campos del siniestro en SAS: `in_itinere: true` y `robo_asalto: true`.
- Sync cada 4 horas. El procesamiento es automático — no requiere intervención del BO.
- Los datos de cabecera (nombre, CUIL, empleador, RAR, SVCC) se copian como readonly. El BO no puede editarlos.

## Lo que NO cubre esta HU

- Inicio de la investigación por el BO → HU-2.0.3
- Cancelación del PRAM → ya existe en ROAM (funcionalidad existente)
- Gestión del ciclo de vida del PRAM (estados, transiciones) → HU-2.0.3
- Formulario de investigación SRT → existente en ROAM, delta en HU-2.0.5 y HU-2.0.6
- Alertas al BO por nuevo PRAM pendiente → HU-2.0.16

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.1-PRAM-grilla-unificada-siniestros-graves
    tipo: referencial
    motivo: >
      El PRAM creado aparece en la grilla de siniestros graves
      bajo el tab PRAM en estado "Pendiente".
  - id: HU-1.0.1-PRAM-activacion-automatica-desde-sas
    tipo: reemplaza
    motivo: >
      Esta HU fusiona HU-1.0.1 (activación nuevo siniestro),
      HU-1.0.2 (siniestro que evoluciona a mortal) y
      HU-1.0.3 (exclusiones) en una única HU.
```

## Acceptance Checklist

- [ ] **[POR DEFINIR]** Confirmar con el equipo de integración los nombres exactos de los campos SAS que determinan las exclusiones: ¿`in_itinere` es un campo booleano o un valor en un campo de tipo de siniestro? ¿`robo_asalto` es similar? Bloquea la implementación del filtro de exclusiones.
- [ ] Confirmar comportamiento cuando `fecha_ocurrencia` llega null desde SAS (¿rechazar el siniestro? ¿usar fecha actual?).
- [ ] Confirmar qué datos exactos de cabecera se copian readonly (la lista en PRD incluye: nombre, CUIL, organismo, contrato, establecimiento, sector, puesto, RAR, SVCC — validar si hay más).
- [ ] Confirmar si el BO puede activar un PRAM manualmente sobre un siniestro que no fue alcanzado por el sync automático (caso extremo: siniestro mortal sin patología trazadora actualizada en SAS).
- [ ] Definir la estrategia de migración de datos cuando un siniestro existente en ROAM evoluciona a mortal: ¿se conservan los datos del formulario SRT ya completados?
