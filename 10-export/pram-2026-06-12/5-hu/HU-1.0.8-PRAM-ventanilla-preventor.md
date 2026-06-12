---
id: HU-1.0.8-PRAM-ventanilla-preventor
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.8-PRAM — Ventanilla del Preventor: visitas asignadas e información del caso

## Narrativa Principal

**Como** Preventor,
**quiero** acceder a mi ventanilla para ver las visitas de verificación que me fueron asignadas con la información completa de cada caso,
**para** prepararme antes de la visita de campo y tener todo el contexto necesario para evaluar el cumplimiento de las medidas.

## Contexto de Dominio

- **Ventanilla del Preventor**: vista separada de la bandeja del BO, accesible solo para el rol Preventor. Muestra exclusivamente las visitas asignadas al preventor autenticado.
- **Preventor**: profesional de campo que verifica in situ el cumplimiento de las medidas correctivas.

## Criterios de Aceptación

### Happy Path

#### Escenario: Preventor accede a su ventanilla y ve sus visitas asignadas
**Dado que** al Preventor "Juan García" le fueron asignadas 2 visitas en distintos casos PRAM,
**Cuando** Juan García accede a su ventanilla,
**Entonces** visualiza una lista con sus visitas asignadas con:
> 💡 [SUGERENCIA] — Columnas propuestas: NRO ROAM | Empleador | Tipo de visita | Fecha programada | Estado de la visita. Confirmar o ajustar.

#### Escenario: Preventor accede al detalle de un caso con visita asignada
**Dado que** el Preventor "Juan García" tiene la Visita inicial del caso NRO ROAM = "1355490/0" asignada,
**Cuando** hace clic en la visita,
**Entonces** puede ver la información completa del caso en modo solo lectura:
- **Datos de la denuncia** (pre-cargados de SAS): todos los campos del siniestro
- **Investigación del accidente**: datos del accidente, hechos, causas, responsables
- **Medidas correctivas**: listado completo con N° causa, descripción, hecho, fechas de ejecución y verificación
- **Calendario de visitas**: las 3 visitas con sus fechas y estados
> 💡 [SUGERENCIA] — El Preventor puede ver la investigación (Árbol de Causas) como contexto para entender las causas y las medidas derivadas. Confirmar si esto es correcto o si debe restringirse a datos de la denuncia + medidas solamente.

#### Escenario: Preventor accede al formulario de carga de resultado
**Dado que** el Preventor "Juan García" está viendo el detalle de la visita asignada,
**Cuando** hace clic en "Cargar resultado",
**Entonces** accede al formulario de carga de resultado por medida (→ HU-1.0.9).

---

### Escenarios de Error / Edge Cases

#### Escenario: Preventor no tiene visitas asignadas
**Dado que** al Preventor "Ana Pérez" no le han asignado ninguna visita,
**Cuando** Ana Pérez accede a su ventanilla,
**Entonces** la lista muestra un estado vacío con un mensaje indicando que no tiene visitas asignadas.

#### Escenario: Preventor intenta acceder a un caso que no tiene asignado
**Dado que** el Preventor "Juan García" intenta navegar directamente al detalle del caso NRO ROAM = "9999999/0" que no le fue asignado,
**Cuando** intenta acceder a ese caso,
**Entonces** el sistema deniega el acceso — el Preventor solo puede ver los casos de sus visitas asignadas.

#### Escenario: Preventor con rol BO intenta acceder a la ventanilla del Preventor
**Dado que** un usuario con rol BO intenta acceder a la ventanilla del Preventor,
**Cuando** intenta navegar a esa sección,
**Entonces** el sistema deniega el acceso — la ventanilla es exclusiva del rol Preventor.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: sin visitas asignadas → estado vacío
- [x] Campo requerido nulo o vacío → ~~no aplica — es una vista de lectura~~
- [x] Acción en estado inválido → cubierto: Preventor intenta ver caso no asignado → acceso denegado
- [x] Registro modificado concurrentemente → ~~no aplica — la ventanilla es de lectura~~

## Lo que NO cubre esta HU

- La carga del resultado de la visita (→ HU-1.0.9-PRAM-carga-resultado-visita)
- La asignación de visitas (esa acción la realiza el BO → HU-1.0.7)
- El acceso del BO al detalle completo del caso (→ HU-1.0.2, la bandeja del BO también da acceso al detalle)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.7-PRAM-asignacion-visita-preventor
    tipo: bloqueante
    motivo: >
      La ventanilla del Preventor solo muestra visitas que el BO
      previamente asignó. Sin asignación no hay contenido visible.
```

## Acceptance Checklist

- [ ] Verificar que el Preventor solo ve sus visitas asignadas (no las de otros preventores)
- [ ] Verificar que toda la información del caso es de solo lectura para el Preventor
- [ ] Confirmar qué secciones del caso puede ver el Preventor (investigación incluida o solo denuncia + medidas)
- [ ] Verificar que el BO no puede acceder a la ventanilla del Preventor
