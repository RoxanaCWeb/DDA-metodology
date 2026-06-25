---
id: HU-1.0.19-PRAM-replicacion-medidas-establecimientos-similares
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.19-PRAM — Replicación de medidas correctivas en establecimientos similares

## Narrativa Principal

**Como** sistema,
**quiero** replicar automáticamente las medidas correctivas de la sección 09 en cada establecimiento similar registrado, manteniendo el mismo plazo que el establecimiento principal,
**para** dar cumplimiento al Art. 4.3 de la Res. SRT 1392/2005 que exige la adopción de las mismas medidas en todos los establecimientos con condiciones similares.

## Contexto de Dominio

- **Replicación automática**: Al registrar establecimientos similares con "hay similares", el sistema crea automáticamente una copia de cada medida de la sección 09 para cada establecimiento.
- **Mismo plazo**: Las medidas replicadas tienen el mismo `fecha_limite` que las del establecimiento principal (RN-08).
- **FPA (Factor Potencial de Accidente)**: La replicación se basa en el FPA — la disfunción sistémica identificada que puede estar presente en los establecimientos similares.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO registra establecimientos similares — el sistema replica medidas automáticamente
**Dado que** el PRAM `pram_id: "PRAM-2026-0045"` tiene en sección 09:
- `medida_1: { id: "M-001", descripcion: "Instalar protector en prensa PH-04", fecha_limite: "2026-08-17" }`
- `medida_2: { id: "M-002", descripcion: "Capacitar operarios en procedimiento de retiro de piezas", fecha_limite: "2026-08-17" }`
**Cuando** el BO registra 2 establecimientos similares: "Planta Quilmes" y "Planta La Plata" (HU-1.0.18),
**Entonces** el sistema crea automáticamente:
- Para "Planta Quilmes": `medida_Q-001: { descripcion: "Instalar protector en prensa PH-04", fecha_limite: "2026-08-17", origen: "M-001", establecimiento: "Planta Quilmes" }` y `medida_Q-002: { descripcion: "Capacitar operarios en procedimiento de retiro de piezas", fecha_limite: "2026-08-17", origen: "M-002", establecimiento: "Planta Quilmes" }`
- Para "Planta La Plata": ídem, con `establecimiento: "Planta La Plata"`
Y el BO puede ver las medidas replicadas en la vista de cada establecimiento
Y registra en historial: `"Medidas replicadas automáticamente en 2 establecimientos similares: Planta Quilmes, Planta La Plata."`

#### Escenario: BO registra establecimientos similares cuando no hay medidas en sección 09
**Dado que** el PRAM `"PRAM-2026-0046"` tiene en sección 09 `medidas: []` y `sin_medidas: true`,
**Cuando** el BO registra 1 establecimiento similar "Planta Norte",
**Entonces** el sistema registra el establecimiento pero crea `medidas_replicadas: []` para "Planta Norte"
Y muestra advertencia: `"El establecimiento similar 'Planta Norte' fue registrado. No hay medidas en sección 09 para replicar. Si se agregan medidas más adelante, la replicación deberá hacerse manualmente."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO agrega medidas a sección 09 DESPUÉS de registrar establecimientos similares
**Dado que** el PRAM `"PRAM-2026-0045"` ya tiene registrados "Planta Quilmes" y "Planta La Plata"
Y el BO agrega una medida nueva `M-003: "Instalar señalización de seguridad en toda la planta"` a sección 09,
**Cuando** el BO guarda la medida M-003,
**Entonces** el sistema muestra alerta: `"Se agrega la medida 'M-003' a establecimientos similares. ¿Replicar en Planta Quilmes y Planta La Plata? [Confirmar / Cancelar]"`
Y si el BO confirma, replica M-003 en ambos establecimientos
Y registra: `"Medida M-003 replicada en establecimientos similares."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: replicación sin medidas muestra advertencia
- [x] Campo requerido nulo o vacío → ~~no aplica — la replicación es automática~~
- [x] Acción en estado inválido → ~~la replicación es un evento del sistema, no acción del BO~~
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO agrega medida mientras otro BO modifica establecimientos similares

## Datos y Reglas de Negocio

- **RN-08**: Las medidas replicadas son **copia textual exacta** de las del establecimiento principal, con el mismo plazo. La descripción no se adapta automáticamente por establecimiento. Si el BO necesita ajustar la descripción para un establecimiento específico, lo hace manualmente post-creación (fuera del alcance de esta HU).
- La replicación es automática al registrar establecimientos similares con `aplica: true`.
- Si se agregan medidas después de registrar establecimientos, el sistema debe alertar y ofrecer replicar.

## Lo que NO cubre esta HU

- La declaración jurada de establecimientos similares → HU-1.0.18
- La verificación de medidas en establecimientos similares (visita T4) → HU-1.0.15 (bloqueada)
- La verificación de permanencia de medidas en T5/T6 por establecimiento → HU-1.0.16, HU-1.0.17

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.18-PRAM-declaracion-jurada-establecimientos-similares
    tipo: bloqueante
    motivo: >
      Los establecimientos similares deben estar registrados para poder
      replicar las medidas.
  - id: HU-1.0.9-PRAM-medidas-correctivas-seccion-09
    tipo: bloqueante
    motivo: >
      Las medidas de sección 09 son la fuente de la replicación.
```

## Acceptance Checklist

- [ ] Confirmar si el BO puede modificar individualmente las medidas replicadas en un establecimiento similar (cambiar descripción, plazo) o quedan bloqueadas para siempre iguales al principal.
- [ ] Confirmar el comportamiento cuando se eliminan medidas del establecimiento principal después de replicar — ¿se eliminan también de los similares?
- [ ] Confirmar si la replicación de medidas agregadas después de registrar los establecimientos es automática o requiere confirmación del BO (actualmente: confirmación del BO).
