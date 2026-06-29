---
id: HU-2.0.5-PRAM-arbol-de-causas-y-fpa
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.5-PRAM — Árbol de causas y FPA

## Narrativa Principal

**Como** BO,
**quiero** registrar el árbol de causas del accidente y el Factor Potencial de Accidente (FPA) en el formulario de investigación,
**para** documentar la metodología de investigación multicausal requerida por la Res. SRT 1392/2005 y determinar si corresponde replicar medidas en establecimientos similares.

## Contexto de Dominio

- **Árbol de Causas:** Metodología obligatoria del PRAM. Parte de la filosofía multicausal — el accidente resulta de una cadena de causas, no de un acto aislado. Estructura: hechos → causas inmediatas → causas básicas → causas raíz. La norma prohíbe que "distracción del trabajador" o "acto inseguro" sean causas raíz.
- **Causa inmediata:** La condición o acción directamente responsable del accidente (ej: mano en zona de peligro de la prensa).
- **Causa básica:** La condición sistémica que permitió que existiera la causa inmediata (ej: ausencia de resguardo en la prensa).
- **Causa raíz:** La disfunción organizacional o sistémica de base (ej: sin programa de identificación de riesgos).
- **FPA (Factor Potencial de Accidente):** Disfunción sistémica que trasciende el accidente individual. Se evalúa para determinar si hay establecimientos con condiciones similares que requieren la misma intervención preventiva.
- **replica_en_similares:** Campo del FPA. Si = true, habilita la sección "Establecimientos similares" en Tab Seguimiento y genera visitas T4.

> **Nota:** Los datos del árbol de causas y FPA pueden venir parcialmente pre-cargados desde la actividad T1 completada por el preventor. El BO puede ver y editar esos datos en Tab Investigación.

## Criterios de Aceptación

### Happy Path

#### Escenario A: BO registra árbol completo con FPA que replica en similares
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"`
Y el BO accede a la sección "Árbol de causas" en Tab Investigación,
**Cuando** el BO registra:
- Hecho 1: `"Mano derecha del trabajador ingresa a zona activa de prensa PH-04 durante retiro de pieza"` → nivel: `causa_inmediata`
- Hecho 2: `"Prensa PH-04 sin resguardo fijo en zona de cierre"` → nivel: `causa_basica`
- Hecho 3: `"Sin procedimiento escrito para operación de retiro de piezas en prensas"` → nivel: `causa_basica`
- Hecho 4: `"Ausencia de programa de identificación y evaluación de riesgos en operaciones con prensas hidráulicas"` → nivel: `causa_raiz`

Y registra el FPA:
- `descripcion: "Riesgo de atrapamiento en prensas hidráulicas durante operación de retiro de piezas sin dispositivo de seguridad"`
- `trabajadores_expuestos: 12`
- `potencial_gravedad: "Severo — amputación de miembros superiores"`
- `replica_en_similares: true`

Y hace clic en "Guardar árbol de causas",
**Entonces** el sistema guarda el árbol con los 4 hechos clasificados
Y guarda el FPA con `replica_en_similares: true`
Y habilita la sección "Establecimientos similares" en Tab Seguimiento
Y registra en historial: `"Árbol de causas registrado por {usuario_bo} el 2026-06-26. FPA: replica en similares = sí."`

---

#### Escenario B: BO registra FPA con replica_en_similares = false
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0046"` con `estado: "en_investigacion"`
Y el BO registra el árbol de causas completo,
**Cuando** el BO registra el FPA con `replica_en_similares: false`
Y guarda,
**Entonces** el sistema guarda el FPA con `replica_en_similares: false`
Y la sección "Establecimientos similares" en Tab Seguimiento permanece deshabilitada
Y no se programan visitas T4

---

#### Escenario C: BO guarda el árbol parcialmente (sin FPA)
**Dado que** el BO está completando el árbol de causas en el PRAM `"PRAM-2026-0045"`,
**Cuando** el BO registra 2 hechos (causa inmediata y causa básica) sin completar causa raíz ni FPA
Y hace clic en "Guardar progreso",
**Entonces** el sistema guarda el estado parcial del árbol
Y no muestra error (el guardado parcial es válido)
Y el árbol queda con `estado_arbol: "en_progreso"`
Y la investigación puede continuar — el árbol se completará antes del cierre

---

#### Escenario D: BO edita el árbol después de guardar parcialmente
**Dado que** el árbol del PRAM `"PRAM-2026-0045"` tiene `estado_arbol: "en_progreso"` (guardado parcial),
**Cuando** el BO agrega `causa_raiz: "Ausencia de programa de identificación y evaluación de riesgos"`
Y hace clic en "Guardar árbol de causas",
**Entonces** el sistema actualiza el árbol con el nuevo hecho
Y registra en historial: `"Árbol de causas actualizado por {usuario_bo} el 2026-06-26."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO registra "Distracción del trabajador" como causa raíz — advertencia no bloqueante
**Dado que** el BO está completando el árbol del PRAM `"PRAM-2026-0047"`,
**Cuando** el BO registra hecho: `"El trabajador se distrajo durante la operación"` → nivel: `causa_raiz`
Y hace clic en "Guardar árbol de causas",
**Entonces** el sistema muestra advertencia: `"La causa 'El trabajador se distrajo durante la operación' tiene características de distracción o acto inseguro, que no son causas raíz válidas según la metodología del Árbol de Causas (Res. SRT 1392/2005). Las causas raíz deben ser disfunciones del sistema, no acciones del trabajador. ¿Deseas guardar de todos modos?"`
Y el BO puede confirmar para guardar, o cancelar para editar la causa
Y si el BO confirma, el sistema guarda con la advertencia registrada en el historial

---

#### Escenario: BO registra "Acto inseguro del trabajador" como causa raíz — misma advertencia
**Dado que** el BO registra `causa_raiz: "El trabajador realizó un acto inseguro al ingresar la mano al molde"`,
**Cuando** intenta guardar,
**Entonces** el sistema muestra la misma advertencia de causa raíz inválida (RN-18)
Y el BO puede confirmar o editar

---

#### Escenario: BO intenta cerrar investigación sin árbol de causas
**Dado que** el PRAM `"PRAM-2026-0048"` tiene `estado: "en_investigacion"` y el árbol de causas está vacío (ningún hecho registrado),
**Cuando** el BO hace clic en "Cerrar investigación",
**Entonces** el sistema NO permite cerrar
Y muestra: `"No se puede cerrar la investigación. Falta completar: Árbol de causas (al menos una causa raíz registrada)."`

---

#### Escenario: FPA sin descripción
**Dado que** el BO intenta guardar el árbol con el FPA donde `descripcion: ""`  (campo vacío),
**Cuando** el BO hace clic en "Guardar árbol de causas",
**Entonces** el sistema no guarda y muestra: `"La descripción del FPA es obligatoria."`

---

#### Escenario: FPA con nro_trabajadores_expuestos = 0
**Dado que** el BO registra el FPA con `trabajadores_expuestos: 0`,
**Cuando** hace clic en "Guardar",
**Entonces** el sistema muestra advertencia: `"El FPA indica 0 trabajadores expuestos al mismo riesgo. ¿Es correcto que ningún otro trabajador está expuesto a estas condiciones? ¿Confirmar?"`
Y si el BO confirma, el sistema guarda con ese valor

---

#### Escenario: BO intenta editar el árbol después de cerrar la investigación
**Dado que** el PRAM `"PRAM-2026-0045"` tiene `estado: "en_seguimiento"` (investigación cerrada),
**Cuando** el BO intenta editar el árbol de causas,
**Entonces** el sistema muestra el árbol en modo solo lectura
Y muestra: `"El árbol de causas está bloqueado. La investigación fue cerrada el {fecha}. Para modificaciones contactar al BO supervisor."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: BO en estado que no sea "en_investigacion" no puede editar (bloqueado como solo lectura)
- [x] Campo requerido nulo o vacío → cubierto: descripción FPA vacía → error de validación
- [x] Acción en estado inválido → cubierto: árbol bloqueado en estado "en_seguimiento" o posterior
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO y Preventor editando el árbol simultáneamente. Confirmar manejo.

## Datos y Reglas de Negocio

- **RN-18:** Advertencia (no bloqueo) ante causa raíz del tipo "Distracción del trabajador" o "Acto inseguro". El BO puede confirmar y continuar.
- El árbol de causas es requisito para cerrar la investigación: al menos un hecho con nivel `causa_raiz` debe estar registrado.
- El FPA con `replica_en_similares = true` habilita la sección "Establecimientos similares" y activa la creación de visitas T4 al confirmar similares.
- El árbol admite guardado parcial (sin causa raíz ni FPA). La validación de completitud solo ocurre al cerrar la investigación.
- Una vez cerrada la investigación, el árbol queda en modo solo lectura.
- El árbol puede tener múltiples hechos en cada nivel causal.

## Lo que NO cubre esta HU

- Cierre de la investigación (que valida la completitud del árbol) → HU-2.0.3
- Medidas correctivas (sección 09) y su relación con el árbol → HU-2.0.6
- Gestión de establecimientos similares (habilitada por replica_en_similares) → HU-2.0.11
- Visitas T4 en establecimientos similares → HU-2.0.9

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.3-PRAM-ciclo-inicio-cierre-investigacion
    tipo: referencial
    motivo: >
      HU-2.0.3 es la que cierra la investigación y valida que el árbol
      de causas esté completo (al menos una causa raíz registrada).
  - id: HU-2.0.11-PRAM-establecimientos-similares
    tipo: referencial
    motivo: >
      El campo FPA.replica_en_similares habilita la sección de
      establecimientos similares gestionada en HU-2.0.11.
```

## Acceptance Checklist

- [ ] Confirmar si el Preventor puede editar el árbol de causas o solo el BO.
- [ ] Confirmar si la advertencia de causa raíz inválida se registra en el historial con el contenido de la causa.
- [ ] Confirmar si el árbol puede seguir editándose en estado "en_seguimiento" por el BO supervisor, o es inmutable al cerrar investigación.
- [ ] Confirmar qué campos son obligatorios para el FPA: ¿es obligatorio `potencial_gravedad`?
