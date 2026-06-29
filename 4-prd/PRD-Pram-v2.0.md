---
epic: PRAM
roles: BO, Preventor
status: draft
---

# PRD: PRAM v2.0 — Gestión de Programas Preventivos (handler PRAM)

**Versión:** 2.0  
**Módulo:** Gestión de Programas Preventivos — handler PRAM  
**Normativa:** Resolución SRT 1392/2005  
**Fecha:** 2026-06-26  
**Origen:** PRD-Pram-v1.0.md + análisis de capturas UI ROAM (sesión 2026-06-26)

---

## Changelog v1.0 → v2.0

| Área | Cambio |
|------|--------|
| Arquitectura | Grilla única con tabs por tipo de siniestro grave (AT / EP / PRAM / futuros) en lugar de módulo aislado |
| Estructura de pantalla | 4 tabs por siniestro: Información del Siniestro · Investigación · Visitas · Seguimiento |
| Formulario SRT | Secciones 01-08, sección 10 y cancelación ya existen en ROAM — solo se documentan deltas PRAM |
| Árbol de causas | Nueva sección en Tab Investigación (no existía en ROAM) |
| Establecimientos similares | Opción simple: DJ del empleador + replicación automática de medidas + visita T4 |
| PD-02 resuelto | Egreso anticipado = visita T6 adelantada cuando Tipo de establecimiento (sección 04) = Obra/tarea temporal/estacional |
| Cancelación | Ya existe en ROAM con mismos 3 motivos — no requiere desarrollo |
| HUs | De 33 a 16 HUs por fusión y eliminación de funcionalidades existentes |

---

## 1. Visión General

### 1.1 Problema

El módulo ROAM existente gestiona siniestros graves pero presenta las siguientes brechas frente al cumplimiento PRAM:

1. No diferencia tipos de siniestro (AT, EP, PRAM) — todo convive sin segmentación visual ni de flujo.
2. Las visitas PRAM se crean manualmente; no existe cálculo automático de fechas desde Fecha 0.
3. No existe árbol de causas estructurado — la investigación no sigue la metodología normativa.
4. La sección 09 de medidas no tiene presets de 30/60/90 días requeridos por el proceso PRAM.
5. No existe gestión de establecimientos similares.
6. No hay ciclo de egreso formal con notificación a SRT.
7. No hay semáforo de completitud ni alertas de vencimiento.
8. No hay generación de reportes PDF para SRT.

### 1.2 Objetivo

Extender el módulo ROAM existente para cubrir el flujo PRAM completo:

- Grilla unificada con tabs por tipo de siniestro grave y filtro de estados
- Flujo de estados PRAM con transiciones controladas por el BO
- Árbol de causas y FPA como nueva sección dentro del formulario de investigación
- Creación automática de visitas T1-T6 con fechas calculadas desde Fecha 0
- Establecimientos similares (opción simple: DJ + replicación de medidas + T4)
- Ciclo de egreso normativo y anticipado con notificación a SRT
- Semáforo de completitud y alertas de vencimiento

### 1.3 Alcance

#### Incluido en v2.0

| ID | Feature | Descripción |
|----|---------|-------------|
| F-01 | Grilla unificada | Tabs AT / EP / PRAM con filtro de estados por tab |
| F-02 | Activación automática PRAM | Sync SAS cada 4 horas; exclusiones: in itinere, robo/asalto con armas |
| F-03 | Ciclo de vida PRAM | Estados Pendiente → En investigación → En seguimiento → Cerrado / Cancelado |
| F-04 | Árbol de causas y FPA | Nueva sección en Tab Investigación |
| F-05 | Presets sección 09 | 30/60/90 días desde Fecha 0; cálculo automático T3 y T4 |
| F-06 | Creación automática de visitas | T1 al iniciar investigación; T3-T6 al cerrar investigación |
| F-07 | Establecimientos similares | DJ + replicación automática + visita T4 por similar |
| F-08 | Ventanilla del preventor | Ver visitas asignadas y registrar resultado |
| F-09 | Gestión documental | Subida de PDFs con clasificación por tipo de documento y tipo de visita |
| F-10 | Semáforo de completitud | Semáforo por visita y por siniestro según documentos requeridos |
| F-11 | Reportes PDF a SRT | Incumplimiento, egreso y ausencia de firma |
| F-12 | Alertas de vencimiento | Alertas al BO y preventor por visitas próximas a vencer |
| F-13 | Egreso | Normativo (T6 + medidas permanentes) y anticipado (T6 adelantada en Obras) |

#### Excluido de v2.0

| Item excluido | Motivo |
|---------------|--------|
| Indicadores y métricas PRAM | Defer a v3 |
| Generación TXT para SRT | Formato PRAM no definido — pendiente con Horizonte |
| Integración directa API SRT | Sin API SRT disponible |
| Asignación automática de preventores | Manual en v2; asignación por Cristian |
| PESE y otros programas | Solo PRAM en v2 |
| Flujos específicos AT / EP | Grilla unificada para navegación; flujos AT/EP fuera de scope |

### 1.4 Lo que ya existe en ROAM (no requiere desarrollo nuevo)

| Capacidad existente | Observado en | Notas para v2.0 |
|---------------------|--------------|-----------------|
| Formulario SRT secciones 01-08 | Capturas 06-09 | Sin cambios. Se usa tal cual. |
| Sección 09 — Medidas correctivas | Captura 10 | **Delta:** agregar presets 30/60/90 días |
| Sección 10 — Seguimiento de la implementación | Captura 11 | Existe. Se habilita cuando hay medidas en sección 09. Documentar solo el comportamiento PRAM. |
| Sección 11 — Observaciones | Captura 10 | Sin cambios |
| Sección 12 — Responsables del informe | Captura 10 | Sin cambios |
| Cancelación de siniestro | Captura cancela_siniestro | 3 motivos idénticos a los requeridos por PRAM. No requiere desarrollo. |
| Tipos de visita PRAM en dropdown | Captura tipos_visitas | Existen: INVESTIGACIÓN PRAM (T1), SEGUIMIENTO PRAM (T3), SEGUIMIENTO PRAM 6 MESES (T5), SEGUIMIENTO PRAM 12 MESES (T6), SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR (STRO) (T4). **Falta: INVESTIGACIÓN PRAM adicional (T2).** |
| Cabecera del siniestro (readonly desde SAS) | Captura 02 | Nombre, CUIL, organismo, contrato, establecimiento, sector, puesto, RAR, SVCC |
| Botón + Nueva Visita | Captura 04 | Sin cambios estructurales |
| Tab SRT con formulario | Captura 05 | Se reorganiza: Investigación + Seguimiento |

### 1.5 Supuestos

1. La integración SAS está resuelta. El sync de 4 horas ya existe en SIMP para otros módulos.
2. Los campos de la cabecera del siniestro (datos del trabajador, empleador, RAR, SVCC) llegan readonly desde SAS y no son modificables desde SIMP.
3. Las exclusiones del PRAM (in itinere, robo/asalto con armas) se determinan desde campos del siniestro en SAS. La lista exacta de campos debe confirmarse con el equipo de integración.
4. La sección 10 ya existe en ROAM y se activa automáticamente cuando hay medidas en sección 09. No requiere desarrollo nuevo — solo documentar el comportamiento en contexto PRAM.
5. La asignación de preventores es manual. El BO elige el preventor en cada visita.
6. Las notificaciones a la SRT se generan como reportes PDF. No hay integración directa.
7. Todos los plazos normativos son parametrizables; los valores por defecto son los de la Res. SRT 1392/2005.
8. El módulo está diseñado como motor genérico de programas preventivos. PRAM es el primer handler; AT y EP se integrarán en versiones futuras.
9. El egreso anticipado requiere que la visita T6 esté completada en el sistema (T6 adelantada). El BO puede generar T6 antes de los 12 meses cuando Tipo de establecimiento = Obra/tarea temporal/estacional.
10. El tipo de visita INVESTIGACIÓN PRAM adicional (T2) debe agregarse al dropdown de tipos de visita. Los demás tipos ya existen.

### 1.6 Criterios de Éxito

1. El BO puede gestionar el ciclo PRAM completo (desde la activación hasta el egreso) dentro del sistema sin salir a herramientas externas.
2. Las fechas límite de todas las visitas se calculan automáticamente desde la Fecha 0.
3. El semáforo de completitud permite identificar siniestros con documentos o visitas pendientes en menos de 30 segundos.
4. Los reportes PDF de notificación a SRT se generan desde el sistema con los datos del PRAM.
5. El sistema provee trazabilidad suficiente para demostrar cumplimiento normativo ante una auditoría SRT.

---

## 2. Conceptos Clave

| Término | Definición |
|---------|------------|
| PRAM | Programa para la Reducción de Accidentes Mortales. Regulado por Res. SRT 1392/2005 (modifica Res. 1721/2004). Se activa ante siniestros con resultado mortal. |
| Fecha 0 | Fecha de ocurrencia del accidente. Es el punto de referencia de todos los plazos PRAM. Nunca es la fecha de denuncia. |
| Patología trazadora | Campo en SAS que dispara la activación del PRAM. Valor: "Muerte". |
| Árbol de Causas | Metodología de investigación obligatoria del PRAM. Enfoque multicausal. Prohíbe normativamente "distracción del trabajador" o "acto inseguro" como causas raíz. |
| FPA | Factor Potencial de Accidente. Disfunción sistémica que trasciende el accidente individual. Se evalúa para replicación en establecimientos similares. |
| Establecimientos similares | Establecimientos con condiciones iguales o similares a las que causaron el accidente. Declarados por el empleador en DJ. |
| Sección 10 | Seguimiento de implementación de medidas. Ya existe en ROAM. Se habilita automáticamente cuando hay medidas registradas en sección 09. |
| Egreso normativo | Cierre del PRAM tras completar visita T6 con medidas permanentes y un año mínimo desde Fecha 0. |
| Egreso anticipado | Cierre del PRAM antes del año cuando Tipo de establecimiento = Obra/tarea temporal/estacional. Requiere visita T6 completada (T6 adelantada). |
| T6 adelantada | Visita T6 (SEGUIMIENTO PRAM 12 MESES) generada antes de los 12 meses cuando aplica egreso anticipado. Mismo tipo de visita, distinto momento. |

---

## 3. Roles de Usuario

| Rol | Acciones permitidas en este módulo |
|-----|-----------------------------------|
| BO (Backoffice) | Gestión completa: activar, transicionar estados, asignar preventores a visitas, completar formulario SRT + árbol de causas, registrar medidas y establecimientos similares, subir y reclasificar PDFs, generar reportes PDF a SRT, cerrar programa |
| Preventor | Ver visitas propias asignadas, registrar resultado de visita, subir PDFs clasificados a su visita |
| Empleador | Actor externo (sin login) — firma DJ de establecimientos similares y acta de instauración |
| Trabajador / Delegado | Actor externo (sin login) — firma formulario de investigación y constancias de visita |
| SRT | Actor externo (sin login) — recibe reportes PDF generados por SIMP |

---

## 4. Estructura de Pantallas

### 4.1 Grilla de siniestros graves (nueva)

**Tabs horizontales por tipo:**

`Accidente de Trabajo | Enfermedad Profesional | PRAM | [futuros]`

Cada tab tiene su propio filtro de estados:

`Todos | Pendiente | En investigación | En seguimiento | Cerrado | Cancelado`

**Columnas de la grilla por tab PRAM:**

| Columna | Descripción |
|---------|-------------|
| Nro Siniestro | ID del siniestro en SAS |
| Empleado | Nombre + CUIL |
| Preventor principal | Preventor asignado a la última visita activa |
| Visitas | Conteo de visitas completadas / totales |
| Estado | Badge de estado actual |
| Fecha 0 | Fecha de ocurrencia |
| Alerta | Indicador de visita próxima a vencer o vencida |
| Acciones | Ver detalle |

### 4.2 Detalle del siniestro — 4 tabs

| Tab | Contenido | Estado en v2.0 |
|-----|-----------|----------------|
| **Información del Siniestro** | Datos readonly de la denuncia, datos del trabajador, datos del empleador, datos médicos, relato. Sincronizados desde SAS. | Sin cambios respecto a ROAM |
| **Investigación** | Formulario SRT: secciones 01-08 (existentes) + Árbol de causas y FPA (nuevo) + Sección 09 con presets (delta) + Sección 11 observaciones + Sección 12 responsables | Nuevo: árbol de causas, presets s09 |
| **Visitas** | Grilla de visitas: ID, Preventor, Estado, Tipo, Fecha límite, Acciones. Botón "+ Nueva Visita". | Sin cambios estructurales |
| **Seguimiento** | Sección 10 — seguimiento de implementación (existente, habilitada con medidas) + Establecimientos similares (nuevo: DJ + lista + replicación) + Semáforo de completitud (nuevo) | Nuevo: establecimientos similares, semáforo |

---

## 5. Estados del PRAM

| Estado | Descripción | Transición entrante | Transición saliente |
|--------|-------------|---------------------|---------------------|
| `Pendiente` | PRAM creado automáticamente desde SAS. El BO no inició la gestión. | — (creación automática) | → `En investigación` |
| `En investigación` | BO gestiona la investigación. Formulario SRT, árbol de causas, medidas, establecimientos similares. | `Pendiente` | → `En seguimiento` |
| `En seguimiento` | Investigación cerrada. Se ejecutan visitas de verificación y seguimiento (T3-T6). | `En investigación` | → `Cerrado` |
| `Cerrado` | Programa cerrado formalmente. ART comunicó egreso a SRT. Estado terminal. | `En seguimiento` | — |
| `Cancelado` | PRAM cancelado. Funcionalidad existente en ROAM. 3 motivos: Siniestro duplicado / Error en carga / No corresponde a ART. | Cualquier estado no terminal | — |

**Regla:** Solo el BO puede cambiar estados. El preventor no tiene permiso de transición de estados.

---

## 6. Tipos de Visita

| Código | Nombre en dropdown | Momento | Fecha límite | Quién crea |
|--------|--------------------|---------|--------------|------------|
| T1 | INVESTIGACIÓN PRAM | Primera visita al iniciar investigación | Fecha 0 + 72hs (CABA/GBA) / Fecha 0 + 7 días (resto) | Automático al iniciar investigación |
| T2 | INVESTIGACIÓN PRAM adicional | Investigación complementaria | Manual | Manual por BO |
| T3 | SEGUIMIENTO PRAM | Verificación post-medidas | Fecha límite medidas + 3 días hábiles | Automático al cerrar investigación |
| T4 | SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR (STRO) | Verificación en establecimientos similares | Fecha límite medidas + 7 días | Automático al registrar similares |
| T5 | SEGUIMIENTO PRAM 6 MESES | Seguimiento a los 6 meses | Fecha 0 + 6 meses (ventana ±15 días) | Automático al cerrar investigación |
| T6 | SEGUIMIENTO PRAM 12 MESES | Seguimiento final / egreso | Fecha 0 + 12 meses (ventana ±15 días) / adelantada para Obras | Automático al cerrar investigación |

**Nota:** T1, T3, T4, T5, T6 ya existen en el dropdown de ROAM. T2 debe agregarse.

---

## 7. Flujos del Sistema

### Flujo 1: Activación automática del PRAM (F-02)

```
1. Sync SAS (cada 4 horas) detecta siniestro con patología_trazadora = "Muerte"
   Exclusiones — el PRAM NO se activa si:
   - El siniestro es in itinere
   - El siniestro es por robo/asalto con armas
   [Los campos exactos de SAS que determinan estas exclusiones deben confirmarse con el equipo de integración]

2. Por cada siniestro nuevo calificado:
   a. Sistema crea PRAM con estado = "Pendiente"
   b. Registra fecha_0 = fecha_ocurrencia del siniestro en SAS (RN-01)
   c. Copia datos de cabecera como readonly desde SAS
   d. Notifica al BO mediante alerta interna

3. Siniestro existente que evoluciona a mortal:
   a. Sync detecta patología_trazadora = "Muerte" en siniestro que antes no la tenía
   b. Sistema activa PRAM sobre el siniestro existente
   c. Recalcula plazos desde la Fecha 0 original del siniestro
```

**Reglas de negocio:**
- **RN-01:** fecha_0 = fecha de ocurrencia del accidente. Nunca la fecha de denuncia.
- **RN-02:** Un siniestro solo puede tener un PRAM activo a la vez. Si ya existe un PRAM activo para ese siniestro, no se crea uno nuevo.
- **RN-03:** Las exclusiones (in itinere, robo/asalto) se determinan desde campos del siniestro en SAS.

---

### Flujo 2: Inicio de investigación (F-03)

```
1. BO abre PRAM en estado "Pendiente"
2. BO asigna preventor responsable (selección manual del preventor)
3. BO cambia estado a "En investigación"
4. Sistema calcula fecha límite de la visita T1 (RN-04):
   - Sección 04 campo Provincia = "Buenos Aires (CABA)" o "Buenos Aires (GBA)" → Fecha 0 + 72 horas
   - Sección 04 campo Provincia = cualquier otra → Fecha 0 + 7 días
5. Sistema crea automáticamente visita T1 con la fecha límite calculada
6. BO completa Tab Investigación en cualquier orden:
   - Formulario SRT secciones 01-08 (ya existen en ROAM)
   - Árbol de causas y FPA (HU-2.0.5)
   - Sección 09: medidas correctivas con presets 30/60/90 días (HU-2.0.6)
   - Sección 11: observaciones
   - Sección 12: responsables
```

**Reglas de negocio:**
- **RN-04:** El plazo T1 depende del campo Provincia en sección 04 del formulario SRT. Este campo se completa durante la investigación. Mientras no está completado, el plazo se usa el más conservador (7 días).
- **RN-05:** Las medidas correctivas no son obligatorias. Si no hay medidas, el campo observaciones de sección 11 es obligatorio.
- **RN-06:** El formulario SRT admite guardado parcial. Los campos requeridos se validan al intentar cerrar la investigación.

---

### Flujo 3: Árbol de causas y FPA (F-04)

```
1. BO accede a la sección "Árbol de causas" en Tab Investigación
2. BO registra los hechos que precedieron al accidente (lista dinámica)
3. Para cada hecho, BO identifica el nivel causal:
   - Causa inmediata (la condición directa del accidente)
   - Causa básica (la condición sistémica que permitió la causa inmediata)
   - Causa raíz (la disfunción organizacional / sistémica de base)
4. Validación de causa raíz:
   Si causa raíz = "Distracción del trabajador" OR "Acto inseguro":
   → Sistema muestra advertencia (NO bloqueo):
     "Esta causa no es válida como causa raíz según la metodología del Árbol de Causas
      (Res. SRT 1392/2005). Las causas raíz deben ser disfunciones del sistema."
   → El BO puede confirmar y continuar
5. BO registra el FPA:
   - Descripción del FPA
   - Nro de trabajadores expuestos al mismo riesgo
   - Potencial de gravedad
   - ¿Replica en establecimientos similares? (Sí / No)
6. Si replica = Sí:
   → Se habilita la sección "Establecimientos similares" en Tab Seguimiento
   Si replica = No:
   → No se crean establecimientos similares ni visitas T4
```

---

### Flujo 4: Cierre de investigación — transición a En seguimiento (F-03)

```
1. BO completa formulario SRT + árbol de causas + medidas (o registra "sin medidas")
2. BO hace clic en "Cerrar investigación"
3. Sistema valida prerrequisitos de cierre:
   - Árbol de causas: al menos una causa raíz registrada
   - Sección 09: medidas registradas O campo observaciones completo
   - Sección 12: al menos un responsable del informe
4. Si validación OK:
   a. Estado cambia: "En investigación" → "En seguimiento"
   b. Sistema crea automáticamente las visitas de seguimiento:
      - T3: fecha_limite_medidas + 3 días hábiles
        [solo si hay medidas registradas en sección 09]
      - T4: fecha_limite_medidas + 7 días
        [solo si FPA.replica_en_similares = true — una visita T4 por cada establecimiento similar]
      - T5: Fecha 0 + 6 meses (ventana ±15 días, es decir: desde Fecha 0 + 165 días hasta Fecha 0 + 195 días)
        [si hay similares: N+1 visitas T5 — una por establecimiento principal, una por cada similar]
      - T6: Fecha 0 + 12 meses (ventana ±15 días)
        [si hay similares: N+1 visitas T6]
5. Si validación falla:
   → Sistema muestra lista de prerrequisitos incompletos. No permite cerrar.
```

**Reglas de negocio:**
- **RN-07:** Las visitas T5 y T6 tienen una ventana de ±15 días. El preventor puede realizar la visita dentro de esa ventana.
- **RN-08:** Si hay N establecimientos similares, las visitas T5 y T6 generan N+1 instancias (N similares + 1 establecimiento principal).
- **RN-09:** T4 solo se genera si existen establecimientos similares confirmados (DJ cargada con lista de similares).

---

### Flujo 5: Establecimientos similares (F-07) — opción simple

```
1. BO accede a la sección "Establecimientos similares" en Tab Seguimiento
   [Solo visible si FPA.replica_en_similares = true]
2. BO registra la Declaración Jurada del empleador:
   Opción A — Hay establecimientos similares:
     a. BO ingresa lista de establecimientos (nombre, dirección, CUIT)
     b. BO sube PDF de la DJ firmada por el empleador y el responsable de H&S
     c. Sistema replica automáticamente las medidas de sección 09 en cada establecimiento
        (mismas medidas, mismo plazo que el establecimiento principal)
     d. Sistema crea visita T4 por cada establecimiento similar
   Opción B — No hay establecimientos similares:
     a. BO registra constancia "No aplica — declarado por empleador"
     b. BO sube PDF de DJ firmada (con declaración de no similares)
     c. No se crean T4 adicionales
3. El empleador puede declarar similares en cualquier momento antes del cierre de investigación.
   Si se agregan similares después de cerrar investigación → las T4, T5, T6 se crean retroactivamente.
```

**Reglas de negocio:**
- **RN-10:** La DJ es obligatoria para poder registrar el egreso. Puede ser "no aplica" pero debe existir el registro.
- **RN-11:** Las medidas replicadas en establecimientos similares son idénticas a las del establecimiento principal (misma descripción, mismo plazo).
- **RN-12:** No se realiza una investigación completa en los establecimientos similares. Solo se aplican las medidas del FPA y se verifica su implementación con una visita T4.

---

### Flujo 6: Egreso del PRAM (F-13)

```
Egreso normativo:
  Prerrequisito:
    - Estado = "En seguimiento"
    - Visita T6 completada con resultado = "Medidas permanentes implementadas"
    - Fecha actual ≥ Fecha 0 + 12 meses
  Proceso:
    1. BO genera PDF de comunicación de egreso a SRT (dentro de 72hs de la visita T6)
    2. BO cambia estado a "Cerrado"

Egreso anticipado (aplica para Obras/tareas temporales):
  Prerrequisito:
    - Estado = "En seguimiento"
    - Sección 04 campo "Tipo de establecimiento" = Obra / tarea temporal / estacional
    - Visita T6 adelantada completada con resultado = "Medidas permanentes implementadas"
    [No hay requisito de tiempo mínimo — la T6 puede realizarse en cualquier momento]
  Proceso:
    1. BO genera T6 adelantada desde Tab Visitas
    2. Preventor realiza y completa la visita T6 adelantada
    3. BO genera PDF de comunicación de egreso a SRT
    4. BO cambia estado a "Cerrado"
```

**Reglas de negocio:**
- **RN-13:** El PDF de egreso debe generarse dentro de las 72hs de la visita T6.
- **RN-14:** Solo el BO puede cambiar el estado a "Cerrado".

---

### Flujo 7: Alertas y vencimientos (F-12)

```
El sistema genera alertas internas al BO cuando:
  - Una visita vence en X días (X = parametrizable, default = 3 días)
  - Una visita venció sin ser completada
  - El plazo de notificación a SRT (24hs post-incumplimiento) está por vencer
  - El plazo de ausencia de firma del representante de trabajadores (5 días hábiles desde T1) vence

El sistema genera alertas al preventor cuando:
  - Una visita propia asignada vence en X días

Las alertas se muestran como notificaciones internas en el sistema.
```

---

### Flujo 8: Reportes PDF a SRT (F-11)

```
El BO genera PDFs en los siguientes momentos:

  1. Incumplimiento de medidas (T3 o T4 con resultado = "Medidas no implementadas"):
     → PDF de notificación de incumplimiento a SRT
     → Plazo: dentro de las 24hs del resultado de la visita (RN-15)

  2. Medidas no permanentes en T5 o T6:
     → PDF de notificación a SRT
     → Plazo: dentro de las 24hs del resultado de la visita

  3. Egreso (T6 con medidas permanentes):
     → PDF de comunicación de egreso a SRT
     → Plazo: dentro de las 72hs de la visita T6

  4. Ausencia de firma del representante de trabajadores:
     → PDF de notificación a SRT
     → Cuando el representante no firmó dentro de los 5 días hábiles desde T1

Cada PDF generado queda asociado al PRAM como documento de gestión.
```

**Reglas de negocio:**
- **RN-15:** Plazo de notificación de incumplimiento a SRT: 24hs (criterio cliente confirmado — prevalece sobre las 72hs del texto normativo). Parametrizable.

---

## 8. Documentación Requerida por Tipo de Visita

| Documento | T1 | T2 | T3 | T4 | T5 | T6 | Firmante externo |
|-----------|:--:|:--:|:--:|:--:|:--:|:--:|:----------------:|
| Informe de Investigación (con Árbol de Causas) | ✓ | ✓ | — | — | — | — | — |
| Evaluación de riesgos del puesto/sector | ✓ | — | — | — | — | — | — |
| Medidas de control y fechas límite | ✓ | — | — | — | — | — | — |
| Relevamiento de localizaciones similares | ✓ | — | — | — | — | — | — |
| Acta de instauración de PRAM | ✓ | — | — | — | — | — | Empleador |
| DJ establecimientos similares | ✓ | — | — | — | — | — | Empleador + resp. H&S |
| Acta / constancia de visita | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Rep. trabajadores |
| Fotos / anexos | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Constancia verificación post-medidas | — | — | ✓ | — | — | — | — |
| Constancia verificación similares | — | — | — | ✓ | — | — | — |
| Constancia de seguimiento 6 meses | — | — | — | — | ✓ | — | — |
| Constancia seguimiento 12 meses / egreso | — | — | — | — | — | ✓ | — |

El semáforo de completitud evalúa esta tabla para cada visita.

---

## 9. Reglas de Negocio Consolidadas

| # | Regla |
|---|-------|
| RN-01 | fecha_0 = fecha de ocurrencia del accidente. Nunca fecha de denuncia. |
| RN-02 | Un siniestro solo puede tener un PRAM activo a la vez. |
| RN-03 | Exclusiones del PRAM: in itinere, robo/asalto con armas. Determinadas desde campos SAS. |
| RN-04 | Plazo T1: Provincia CABA/GBA = 72hs desde Fecha 0; resto del país = 7 días desde Fecha 0. |
| RN-05 | Medidas correctivas no son obligatorias. Sin medidas → observaciones (sección 11) obligatorio. |
| RN-06 | Formulario SRT admite guardado parcial. Validación de campos requeridos solo al cerrar investigación. |
| RN-07 | Visitas T5 y T6 tienen ventana ±15 días (pueden realizarse dentro de ese rango). |
| RN-08 | Con N establecimientos similares → T5 y T6 generan N+1 instancias. |
| RN-09 | T4 solo se genera si existen establecimientos similares confirmados con DJ cargada. |
| RN-10 | DJ establecimientos similares obligatoria para registrar egreso. Puede ser "no aplica". |
| RN-11 | Medidas replicadas en similares = idénticas al establecimiento principal (descripción + plazo). |
| RN-12 | En establecimientos similares: solo aplican las medidas del FPA + verificación T4. No hay investigación. |
| RN-13 | PDF de egreso debe generarse dentro de las 72hs de la visita T6. |
| RN-14 | Solo el BO puede cambiar estado a "Cerrado". |
| RN-15 | Notificación de incumplimiento a SRT: 24hs (criterio cliente, prevalece sobre 72hs normativo). Parametrizable. |
| RN-16 | Preventor ve solo sus visitas asignadas. No puede ver las visitas de otros preventores. |
| RN-17 | Preventor no puede cambiar el estado del PRAM ni del siniestro. |
| RN-18 | Advertencia (no bloqueo) ante causa raíz "Distracción del trabajador" o "Acto inseguro". |
| RN-19 | Plazo ausencia de firma representante de trabajadores: 5 días hábiles desde T1. |
| RN-20 | Umbral de alerta temprana parametrizable (default: 3 días antes del vencimiento). |
| RN-21 | Semáforo: Verde = documentación completa; Amarillo = documentación incompleta dentro de plazo; Rojo = documentación vencida o incompleta fuera de plazo. Umbral amarillo parametrizable por tipo de visita. |

---

## 10. Riesgos

| # | Riesgo | Impacto | Mitigación |
|---|--------|---------|-----------|
| R-01 | Campos SAS exactos para exclusiones (in itinere, robo/asalto) no confirmados | F-02 puede activar PRAMs incorrectos | Confirmar con equipo integración antes de HU-2.0.2 |
| R-02 | Valores del dropdown "Resultado" en sección 10 pueden no cubrir todos los casos PRAM (PD-03) | Riesgo en auditoría SRT | Validar con cliente antes de desarrollar HU-2.0.6 |
| R-03 | Siniestro que evoluciona a mortal tiene datos parciales en formulario | Posible pérdida de datos o inconsistencia | Definir estrategia de migración en HU-2.0.2 |
| R-04 | Discrepancia 24hs/72hs notificación a SRT | Default incorrecto si se revierte | Confirmado criterio 24hs con cliente. Parametrizable. |

---

## 11. Definiciones Pendientes

| # | Definición pendiente | HUs afectadas | Impacto si no se resuelve |
|---|---------------------|---------------|--------------------------|
| PD-03 | Valores exactos del dropdown "Resultado" en sección 10 (¿cubren: implementada, fecha verificación real, observaciones de la implementación?) | HU-2.0.6 | Si los campos son insuficientes, el seguimiento de implementación no cumple la norma |

> ⚠️ PD-03 no es bloqueante para la generación de HUs pero debe resolverse antes del desarrollo de HU-2.0.6.

---

## 12. Sugerencias de Historias de Usuario

| ID | Título |
|----|--------|
| HU-2.0.1 | Grilla unificada AT/EP/PRAM con tabs por tipo y filtro de estados |
| HU-2.0.2 | Activación PRAM desde SAS (nuevo siniestro mortal, evolución a mortal, exclusiones) |
| HU-2.0.3 | Ciclo PRAM: inicio de investigación y cierre a En seguimiento |
| HU-2.0.4 | Egreso del PRAM (normativo y anticipado vía T6 adelantada) |
| HU-2.0.5 | Árbol de causas y FPA |
| HU-2.0.6 | Medidas correctivas con presets (sección 09) y seguimiento de implementación (sección 10) |
| HU-2.0.7 | Ausencia de firma del representante de trabajadores |
| HU-2.0.8 | Visitas de investigación: T1 con fecha calculada + T2 adicionales manuales |
| HU-2.0.9 | Visitas de verificación post-medidas: T3 + T4 en localizaciones similares |
| HU-2.0.10 | Visitas de seguimiento: T5 (6 meses) + T6 (12 meses / adelantada para Obras) |
| HU-2.0.11 | Establecimientos similares: DJ + replicación automática de medidas |
| HU-2.0.12 | Ventanilla del preventor: ver visitas asignadas y registrar resultado |
| HU-2.0.13 | Gestión documental: subida y clasificación de PDFs por BO y preventor |
| HU-2.0.14 | Completitud y semáforo: evaluación de documentos faltantes por visita |
| HU-2.0.15 | Reportes PDF a SRT: incumplimiento, egreso y ausencia de firma |
| HU-2.0.16 | Alertas de vencimiento y notificaciones SRT pendientes |
