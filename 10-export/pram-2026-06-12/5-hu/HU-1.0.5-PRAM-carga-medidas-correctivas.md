---
id: HU-1.0.5-PRAM-carga-medidas-correctivas
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.5-PRAM — Carga de medidas correctivas al abrir el caso

## Narrativa Principal

**Como** BO,
**quiero** cargar una lista dinámica de medidas correctivas con sus fechas al completar la apertura del caso,
**para** establecer las acciones que el empleador debe implementar y habilitar la generación automática de visitas.

## Contexto de Dominio

- **Medida correctiva**: acción que la ART exige al empleador para evitar nuevos accidentes similares. Cada medida tiene: N° causa, Medida correctiva, Hecho, Fecha de ejecución, Fecha de verificación.
- **Catálogo parametrizable**: dropdown con medidas predefinidas sobre el campo "Medida correctiva" — sin ABM propio en el sistema.
- **Fecha de ejecución**: fecha límite para que el empleador implemente la medida.
- **Fecha de verificación**: fecha en que la ART verificará el cumplimiento de la medida.
- Las medidas se definen únicamente en la apertura del caso — **no se pueden agregar ni modificar en visitas posteriores**.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO carga medidas correctivas y confirma la apertura del caso
**Dado que** el BO completó la sección de investigación del caso con NRO ROAM = "1355490/0",
**Cuando** el BO agrega al menos 1 medida correctiva con los campos completos:
- N° causa = "1"
- Medida correctiva = "Capacitación en uso de EPP" (texto libre o seleccionado del catálogo)
- Hecho = "Trabajador no contaba con casco homologado al momento del accidente"
- Fecha de ejecución = "2026-09-01"
- Fecha de verificación = "2026-09-15"

y confirma la apertura del caso,
**Entonces**:
- El caso pasa al estado **Activo**
- Las medidas quedan guardadas y asociadas al caso
- El sistema genera automáticamente las 3 visitas de verificación (ver HU-1.0.6)

#### Escenario: BO agrega múltiples medidas con la lista dinámica
**Dado que** el BO está en la sección de medidas correctivas,
**Cuando** hace clic en "+ Agregar medida" e ingresa los datos de una segunda medida,
**Entonces** la lista muestra ambas medidas y el BO puede continuar agregando más.

#### Escenario: BO elimina una medida de la lista
**Dado que** el BO tiene 3 medidas cargadas,
**Cuando** hace clic en "Eliminar" en la medida N° 2,
**Entonces** la medida es removida de la lista y quedan 2 medidas.

#### Escenario: BO selecciona una medida del catálogo parametrizable
**Dado que** el BO está completando el campo "Medida correctiva",
**Cuando** despliega el catálogo y selecciona la opción "Señalización de zonas de riesgo",
**Entonces** el campo "Medida correctiva" se completa con ese texto y el BO puede ajustarlo.

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta confirmar la apertura sin ninguna medida
**Dado que** el BO completó la investigación pero no agregó ninguna medida correctiva,
**Cuando** intenta confirmar la apertura del caso,
**Entonces** el sistema muestra un error: se requiere al menos una medida correctiva para abrir el caso.

#### Escenario: BO intenta confirmar con una medida incompleta (Fecha de ejecución vacía)
**Dado que** el BO tiene una medida con Fecha de ejecución = null,
**Cuando** intenta confirmar la apertura,
**Entonces** el sistema muestra un error indicando que la Fecha de ejecución es obligatoria en la medida N° {n}.

#### Escenario: BO intenta agregar medidas a un caso ya en estado Activo
**Dado que** el caso con NRO ROAM = "1355490/0" ya está en estado Activo,
**Cuando** el BO intenta acceder a la sección de medidas para agregar una nueva,
**Entonces** el sistema no permite modificar las medidas — la sección es de solo lectura en estados posteriores a Pendiente.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: BO intenta abrir sin medidas → error de validación
- [x] Campo requerido nulo o vacío → cubierto: Fecha de ejecución nula → error por medida
- [x] Acción en estado inválido → cubierto: caso ya Activo → medidas en solo lectura
- [x] Registro modificado concurrentemente → ~~no aplica — las medidas se cargan en el mismo flujo de apertura, antes de que el caso esté Activo~~

## Datos y Reglas de Negocio

**Campos por medida:**
- N° causa (texto o número — identifica la causa del Resumen de Causas que origina esta medida)
- Medida correctiva (texto libre o seleccionado del catálogo parametrizable)
- Hecho (texto libre — descripción del hecho que origina la medida)
- Fecha de ejecución (fecha — límite para implementación por el empleador) — **obligatoria**
- Fecha de verificación (fecha — cuándo la ART verificará) — **obligatoria**

**Restricción crítica:** Las medidas solo pueden cargarse durante la apertura del caso (estado Pendiente → Activo). Una vez que el caso está Activo, las medidas son de solo lectura.

**Catálogo:** Dropdown parametrizable en el campo "Medida correctiva" — sin ABM propio en el sistema. El BO puede seleccionar del catálogo o escribir texto libre.

## Lo que NO cubre esta HU

- La generación automática de visitas al confirmar la apertura (→ HU-1.0.6-PRAM-generacion-automatica-visitas)
- La carga del resultado de las medidas durante las visitas (→ HU-1.0.9-PRAM-carga-resultado-visita)
- El ABM del catálogo de medidas (fuera de alcance v1)
- La modificación de medidas en visitas de verificación

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.3-PRAM-apertura-investigacion-arbol-causas
    tipo: bloqueante
    motivo: >
      La carga de medidas es el segundo paso del flujo de apertura.
      La sección de medidas solo se habilita después de completar
      la investigación del accidente.
```

## Acceptance Checklist

- [ ] Verificar que el caso transiciona a Activo solo cuando hay al menos una medida guardada
- [ ] Verificar que las medidas quedan en solo lectura una vez que el caso está Activo
- [ ] Verificar que el catálogo parametrizable está disponible en el campo "Medida correctiva"
- [ ] Confirmar si la investigación y las medidas tienen submit separado o uno único
