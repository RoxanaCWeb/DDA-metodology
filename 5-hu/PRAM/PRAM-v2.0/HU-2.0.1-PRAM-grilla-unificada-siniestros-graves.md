---
id: HU-2.0.1-PRAM-grilla-unificada-siniestros-graves
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.1-PRAM — Grilla unificada AT/EP/PRAM con tabs por tipo y filtro de estados

## Narrativa Principal

**Como** BO,
**quiero** ver todos los siniestros graves en una grilla unificada con tabs por tipo (AT / EP / PRAM) y filtro de estados por tab,
**para** gestionar el universo de siniestros graves desde una única pantalla con visión segmentada por tipo y estado.

## Contexto de Dominio

- **Siniestros graves:** Accidentes de Trabajo (AT), Enfermedades Profesionales (EP) y siniestros alcanzados por el PRAM. Todos se gestionan en el módulo ROAM extendido.
- **PRAM:** Programa para la Reducción de Accidentes Mortales. Siniestros con resultado mortal que caen bajo la Res. SRT 1392/2005.
- **Estado Pendiente:** PRAM creado automáticamente desde SAS, aún no gestionado por el BO.
- **Preventor principal:** Preventor asignado a la última visita activa del PRAM.

## Criterios de Aceptación

### Happy Path

#### Escenario A: BO accede a la grilla y ve el tab PRAM por defecto
**Dado que** el BO tiene sesión activa en SIMP,
**Cuando** el BO navega al módulo de Siniestros Graves,
**Entonces** el sistema muestra la grilla con el tab `PRAM` activo por defecto
Y el filtro de estados está en `Todos`
Y la grilla muestra todos los PRAMs existentes independientemente del estado
Y las columnas visibles son: Nro Siniestro, Empleado, Preventor principal, Visitas, Estado, Fecha 0, Alerta, Acciones

#### Escenario B: BO cambia de tab y el filtro se resetea
**Dado que** el BO está en el tab `PRAM` con filtro `En investigación` aplicado,
**Cuando** el BO hace clic en el tab `Accidente de Trabajo`,
**Entonces** el sistema muestra la grilla del tab `Accidente de Trabajo`
Y el filtro de estados se resetea a `Todos`
Y los registros mostrados corresponden únicamente a siniestros de tipo AT

#### Escenario C: BO filtra por estado dentro del tab PRAM
**Dado que** el BO está en el tab `PRAM` con filtro `Todos` y hay PRAMs en distintos estados,
**Cuando** el BO selecciona el filtro `En investigación`,
**Entonces** la grilla muestra únicamente los PRAMs con `estado: "En investigación"`
Y los PRAMs con estado `Pendiente`, `En seguimiento`, `Cerrado` o `Cancelado` no aparecen en el listado

#### Escenario D: BO abre el detalle de un PRAM
**Dado que** el BO ve la grilla con tab `PRAM` y hay un PRAM con `nro_siniestro: "SAS-2026-00245"`,
**Cuando** el BO hace clic en el botón Acciones → "Ver detalle" de ese PRAM,
**Entonces** el sistema navega al detalle del siniestro mostrando 4 tabs:
`Información del Siniestro | Investigación | Visitas | Seguimiento`
Y el tab `Información del Siniestro` queda activo por defecto

#### Escenario E: Badge de alerta visible para visita vencida
**Dado que** existe un PRAM con una visita T1 cuya fecha límite ya venció y no fue completada,
**Cuando** el BO ve la grilla en el tab `PRAM`,
**Entonces** la columna `Alerta` de ese PRAM muestra un badge rojo indicando visita vencida
Y el PRAM con visita próxima a vencer (dentro del umbral parametrizable, default 3 días) muestra un badge amarillo

---

### Escenarios de Error / Edge Cases

#### Escenario: Tab sin siniestros muestra estado vacío
**Dado que** no existen siniestros de tipo `Enfermedad Profesional` en el sistema,
**Cuando** el BO hace clic en el tab `Enfermedad Profesional`,
**Entonces** la grilla muestra el estado vacío con mensaje: `"No hay siniestros de este tipo registrados."`
Y el filtro de estados permanece habilitado

#### Escenario: Filtro activo sin resultados
**Dado que** el BO está en el tab `PRAM` y aplica el filtro `Cerrado`,
**Cuando** no hay PRAMs en estado `Cerrado`,
**Entonces** la grilla muestra: `"No hay PRAMs con el estado seleccionado."`
Y el filtro permanece activo hasta que el BO lo cambie

#### Escenario: Preventor intenta acceder a la grilla completa
**Dado que** un Preventor tiene sesión activa en SIMP,
**Cuando** el Preventor intenta navegar al módulo de Siniestros Graves,
**Entonces** el sistema redirige al Preventor a su ventanilla (HU-2.0.12)
Y no muestra la grilla unificada

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: Preventor redirigido a ventanilla
- [x] Campo requerido nulo o vacío → ~~no aplica — la grilla es solo lectura~~
- [x] Acción en estado inválido → ~~no aplica — la grilla no tiene transiciones de estado~~
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos BO actualizan el mismo PRAM simultáneamente, confirmar si la grilla se refresca en tiempo real o requiere recarga manual

## Datos y Reglas de Negocio

- **F-01:** Tabs horizontales por tipo: Accidente de Trabajo / Enfermedad Profesional / PRAM / [futuros]
- **Filtros por tab:** Todos / Pendiente / En investigación / En seguimiento / Cerrado / Cancelado
- **RN-20:** Umbral de alerta temprana parametrizable. Default: 3 días antes del vencimiento → badge amarillo. Vencida sin completar → badge rojo.
- **Columnas:** Nro Siniestro, Empleado (Nombre + CUIL), Preventor principal, Visitas (completadas/totales), Estado, Fecha 0, Alerta, Acciones
- **RN-16:** El Preventor no accede a la grilla unificada. Su vista es la ventanilla (HU-2.0.12).

## Lo que NO cubre esta HU

- Detalle del siniestro (4 tabs) → HU-2.0.3, HU-2.0.5, HU-2.0.6, HU-2.0.8, HU-2.0.11
- Ventanilla del preventor → HU-2.0.12
- Configuración del umbral de alertas → HU-2.0.16
- Flujos AT y EP (tabs visibles pero flujos fuera de scope v2.0)

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.2-PRAM-activacion-automatica-desde-sas
    tipo: referencial
    motivo: >
      Los PRAMs en estado "Pendiente" que aparecen en la grilla
      son creados por la activación automática desde SAS.
  - id: HU-2.0.16-PRAM-alertas-vencimiento-notificaciones-srt
    tipo: referencial
    motivo: >
      Los badges de alerta en la columna Alerta son generados
      por la lógica de alertas de HU-2.0.16.
  - id: HU-1.0.33-PRAM-grilla-activos-filtros-navegacion
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza la grilla v1.0 con una arquitectura
      unificada de tabs por tipo de siniestro grave.
```

## Acceptance Checklist

- [ ] Confirmar si el tab por defecto al ingresar es PRAM o si el sistema recuerda el último tab visitado por el usuario.
- [ ] Confirmar si los tabs AT y EP muestran datos reales del ROAM existente o están en modo "placeholder" hasta que se desarrollen sus flujos específicos.
- [ ] Confirmar el comportamiento de paginación de la grilla (tamaño de página, ordenamiento por defecto).
- [ ] Confirmar si el filtro de estados persiste entre sesiones del mismo usuario.
