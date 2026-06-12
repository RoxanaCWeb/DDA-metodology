---
id: HU-1.0.3-PRAM-apertura-investigacion-arbol-causas
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.3-PRAM — Apertura del caso: investigación del accidente (Árbol de Causas)

## Narrativa Principal

**Como** BO,
**quiero** registrar la investigación del accidente según la Circular G.P. y C. N° 001/04 al abrir un caso en estado Pendiente,
**para** documentar las causas del siniestro mortal de acuerdo con la metodología aprobada por SRT y habilitar la carga de medidas correctivas.

## Contexto de Dominio

- **Árbol de Causas**: metodología de investigación de accidentes aprobada por SRT (Circular G.P. y C. Nº 001/2004). Identifica causas primarias (que al eliminarse evitan el accidente) y causas secundarias (cuya eliminación no garantiza evitarlo).
- **Informe de Investigación**: documento estructurado definido en el Anexo I de la Circular G.P. y C. N° 001/04 y Res. 230/03 SRT.
- **Datos de la denuncia**: campos pre-cargados de SAS — son de solo lectura durante todo el ciclo PRAM.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO completa la sección de investigación correctamente
**Dado que** el caso PRAM con NRO ROAM = "1355490/0" está en estado Pendiente,
**Cuando** el BO accede al caso y completa los siguientes campos obligatorios de la sección de investigación:
- **Datos del accidente**: Fecha del accidente, Hora, Turno (habitual/rotativo, horario De/Hasta), Realizaba horas extras (Sí/No), Tareas habituales, Tareas al momento del accidente
- **Descripción del accidente** (campo 38): texto libre con relato pormenorizado
- **Hechos necesarios** (campo 39): al menos 1 hecho probado en lista numerada
- **Resumen de causas** (campo 40): al menos 1 causa en lista numerada
- **Responsable del informe** (campo 45): Apellido, Nombres, Título, N° RUTH o N° RUGU, N° Matrícula Profesional, Colegio/Consejo, Fecha de investigación

**Entonces** la sección de investigación queda guardada y el sistema habilita la sección de Medidas Correctivas para continuar con el flujo de apertura.

> 💡 [SUGERENCIA] — El estado del caso no transiciona a Activo hasta que el BO también guarda las medidas correctivas (HU-1.0.5). La investigación y las medidas son parte del mismo flujo de apertura. Confirmar si se guardan en pasos separados o en un único submit final.

#### Escenario: BO registra testigos del accidente
**Dado que** el BO está completando la sección de investigación,
**Cuando** carga los datos de hasta 2 testigos: Apellido, Nombres, DNI/CUIL, Cargo, Fecha de entrevista,
**Entonces** los testigos quedan asociados al caso.

#### Escenario: BO adjunta diagrama del Árbol de Causas
**Dado que** el BO está completando la descripción del accidente,
**Cuando** adjunta un archivo (foto, dibujo o diagrama) en el campo de descripción,
**Entonces** el adjunto queda vinculado al caso.

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta guardar la investigación sin campo obligatorio
**Dado que** el BO está completando la sección de investigación con Hechos necesarios = vacío,
**Cuando** intenta avanzar a la sección de Medidas Correctivas,
**Entonces** el sistema muestra un error indicando que el campo "Hechos necesarios" es obligatorio y no habilita el avance.

#### Escenario: BO intenta abrir un caso que no está en estado Pendiente
**Dado que** el caso PRAM con NRO ROAM = "1355490/0" está en estado Activo,
**Cuando** el BO intenta ejecutar la acción "Abrir",
**Entonces** el sistema no muestra la opción de apertura para ese caso (solo disponible desde Pendiente).

#### Escenario: BO intenta editar los datos de la denuncia pre-cargados de SAS
**Dado que** el BO está en el formulario de apertura,
**Cuando** intenta modificar cualquier campo de los datos de la denuncia (ej: Empleador, CUIL del trabajador),
**Entonces** el sistema no permite la edición — los campos están en modo solo lectura.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: caso no en estado Pendiente → acción no disponible
- [x] Campo requerido nulo o vacío → cubierto: guardar sin Hechos necesarios → error de validación
- [x] Acción en estado inválido → cubierto: caso no Pendiente → apertura no disponible
- [x] Registro modificado concurrentemente → ⚠️ pendiente: [SUGERENCIA] si dos BOs abren el mismo caso Pendiente simultáneamente, el segundo debería recibir un aviso de que el caso ya está siendo procesado.

## Datos y Reglas de Negocio

**Campos obligatorios de la sección de investigación:**
- Fecha del accidente, Hora
- Tareas habituales, Tareas al momento del accidente
- Descripción del accidente (campo 38) — texto libre, acepta adjuntos
- Hechos necesarios (campo 39) — lista numerada, mínimo 1 ítem
- Resumen de causas (campo 40) — lista numerada, mínimo 1 ítem
- Responsable del informe: Apellido, Nombres, Título, N° RUTH o RUGU, Matrícula, Colegio/Consejo, Fecha

**Campos opcionales:**
- Turno (habitual/rotativo, horario)
- Realizaba horas extras
- Testigos (hasta 2): Apellido, Nombres, DNI/CUIL, Cargo, Fecha entrevista
- Personas entrevistadas para el informe (hasta 2)
- Adjuntos al campo descripción (fotos, dibujos, diagrama)

**Nota sobre datos pre-cargados de SAS:**
La Fecha de Ocurrencia pre-cargada de SAS corresponde al campo Fecha del accidente (campo 31 del formulario Circular 001/04). El sistema puede pre-completar este campo como sugerencia, pero el BO debe confirmarlo. Los datos del trabajador (nombre, ocupación, domicilio) ya están disponibles en los datos de la denuncia (solo lectura).

## Lo que NO cubre esta HU

- La carga de medidas correctivas (→ HU-1.0.5-PRAM-carga-medidas-correctivas)
- La transición del caso a estado Activo (ocurre al guardar las medidas en HU-1.0.5)
- La generación automática de visitas (→ HU-1.0.6-PRAM-generacion-automatica-visitas)
- La desestimación del caso (→ HU-1.0.4-PRAM-desestimacion-caso)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.2-PRAM-bandeja-bo-visualizacion-casos
    tipo: bloqueante
    motivo: >
      El BO accede al formulario de apertura desde el detalle del caso
      en la bandeja. Sin la bandeja no hay punto de entrada a esta HU.
```

## Acceptance Checklist

- [ ] Verificar que los datos de la denuncia pre-cargados de SAS son de solo lectura en el formulario de apertura
- [ ] Verificar que el formulario no puede guardarse sin los campos obligatorios
- [ ] Confirmar si la investigación y las medidas se guardan en pasos separados o en un único submit
- [ ] Resolver [SUGERENCIA]: manejo de edición concurrente del mismo caso Pendiente por dos BOs
