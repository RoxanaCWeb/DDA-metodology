---
epic: PRAM
roles: BO, Preventor
status: aprobado
---

# PRD — Gestión de Programas Preventivos: PRAM
## Programa para la Reducción de Accidentes Mortales
### Versión 1.0 — Res. SRT 1392/2005

---

## 1. Visión General

### 1.1 Problema

No existe en SIMP un flujo estructurado para gestionar el PRAM. Los siniestros
con Patología Trazadora "Muerte" llegan de SAS pero no hay proceso que los
identifique como casos PRAM, gestione su ciclo regulatorio, controle los plazos
obligatorios ni genere la documentación requerida por la SRT.

### 1.2 Objetivo

Implementar en SIMP el flujo completo del PRAM para que el BO pueda gestionar
cada caso desde la identificación automática del siniestro hasta el cierre, con
plazos calculados automáticamente, visitas asignadas a preventores y reportes
PDF generados en cada hito.

### 1.3 Alcance

**Incluido en v1:**
- Identificación automática de siniestros con Patología Trazadora "Muerte" desde SAS
- Apertura de caso PRAM con datos pre-cargados de SAS (solo lectura)
- Registro de investigación del accidente basado en Árbol de Causas (Res. 1392/2005)
- Carga de medidas correctivas (texto libre + catálogo parametrizable)
- Generación automática de 3 visitas de verificación con fechas calculadas
  desde la fecha del accidente
- Asignación de visitas a preventores (1 preventor por visita)
- Ventanilla del preventor con acceso completo al caso y carga de resultados
  por medida
- Control automático de plazos regulatorios con alertas (sistema ya disponible en SIMP)
- Generación de PDF por visita realizada
- Cierre del caso por BO (estado Cerrado) cuando hay cumplimiento confirmado
- Registro de incumplimiento con PDF para SRT/ATL
- Reactivación de casos en estado Incumplimiento
- Desestimación de casos con justificación obligatoria

**Excluido de v1:**

| Item excluido | Motivo | Origen |
|---------------|--------|--------|
| PESE y otros programas preventivos | Fuera de scope v1 — arquitectura preparada para escalar | Cliente — "la idea es escalarlo a todos los tipos de programas" |
| Módulo ROAM existente | Se descarta completamente | Cliente — "vamos a armar el módulo desde cero" |
| Gestión del empresario principal / contratista | Fuera de v1 (Res. 1392 Art. 1) | Decisión del equipo |
| Integración directa con SRT | Reemplazada por generación de PDF | Cliente — "vamos a generar reportes en PDF" |
| Escritura de vuelta a SAS | Solo integración de entrada | [POR DEFINIR] — no se discutió |

### 1.4 Supuestos

- La integración con SAS ya está desarrollada — este módulo agrega solo la
  lógica de filtrado por Patología Trazadora "Muerte"
- El sistema de notificaciones de SIMP ya está desarrollado — se parametrizan
  las nuevas alertas
- Los datos de la denuncia pre-cargados de SAS son de solo lectura en todo momento
- El NRO ROAM de SAS es el identificador del caso PRAM en el módulo
- Las medidas correctivas se definen únicamente en la apertura del caso —
  no se agregan en visitas posteriores
- Un único preventor por visita

### 1.5 Criterios de Éxito

El BO puede abrir, gestionar y cerrar un caso PRAM en SIMP desde el siniestro
hasta el cierre, con todos los plazos regulatorios calculados automáticamente
y el PDF de cada visita generado sin herramientas externas.

---

## 2. Roles de Usuario

| Rol | Descripción | Permisos en este módulo |
|-----|-------------|------------------------|
| BO (Backoffice) | Operador interno de la ART | Acceso completo: ver todos los casos, abrir, desestimar, cargar investigación y medidas, asignar visitas, cerrar, reactivar desde Incumplimiento, generar PDF |
| Preventor | Profesional de campo | Solo su ventanilla: ver información completa de los casos con visitas asignadas, cargar resultado de visita por medida |

---

## 3. Conceptos Clave

| Término | Definición |
|---------|-----------|
| PRAM | Programa para la Reducción de Accidentes Mortales — obligatorio para ART ante accidente mortal (Res. SRT 1392/2005) |
| Patología Trazadora "Muerte" | Clasificación en SAS que identifica un siniestro como accidente mortal y dispara la creación automática del caso PRAM |
| NRO ROAM | Identificador del caso en el módulo — proviene de SAS |
| Hito | Punto de control con plazo regulatorio dentro del ciclo PRAM |
| Medida correctiva | Acción que la ART indica al empleador para evitar nuevos accidentes similares. Campos por medida: N° causa, Medida correctiva (texto libre o del catálogo parametrizable), Hecho, Fecha de ejecución, Fecha de verificación. Lista dinámica — se pueden agregar y eliminar medidas. |
| Árbol de Causas | Metodología de investigación de accidentes aprobada por SRT (Circular G.P. y C. Nº 001/2004) |

---

## 4. Capacidades Afectadas

**Nuevas capacidades:**
- Módulo Gestión de Programas Preventivos — PRAM (nuevo desde cero)
- Filtrado de siniestros SAS por Patología Trazadora "Muerte"
- Ventanilla del preventor

**Capacidades modificadas:**

| Módulo / Entidad | Qué cambia | Módulo origen | Riesgo |
|-----------------|-----------|---------------|--------|
| Sistema de notificaciones | Parametrización de nuevas alertas de plazos PRAM | SIMP (existente) | Sin riesgo — solo configuración |
| Integración SAS | Agregado de lógica de filtrado por Patología Trazadora "Muerte" | SIMP (existente) | Bajo — se agrega criterio de filtrado |

---

## 5. Flujos del Sistema

### Flujo 1 — Identificación e ingreso del caso PRAM

1. SAS envía siniestros a SIMP mediante la integración existente
2. El sistema evalúa la Patología Trazadora de cada siniestro recibido
3. Si Patología Trazadora = "Muerte" → el sistema crea automáticamente
   un caso PRAM en estado **Pendiente** con todos los datos pre-cargados
   de SAS (solo lectura)
4. El caso aparece en la bandeja del BO

### Flujo 2 — Apertura del caso

1. El BO visualiza los casos **Pendiente** en su bandeja
2. El BO puede:
   - **Abrir** → estado **Activo**: completa la investigación (Árbol de Causas)
     y carga las medidas correctivas. Cada medida: N° causa, Medida correctiva
     (texto libre o del catálogo parametrizable), Hecho, Fecha de ejecución,
     Fecha de verificación. Lista dinámica (+ Agregar medida / eliminar).
     El sistema genera automáticamente las 3 visitas con sus fechas calculadas.
   - **Desestimar** → estado **Desestimado**: requiere ingresar motivo (obligatorio).
     Estado terminal — no puede reabrirse.

### Flujo 3 — Asignación y ejecución de visitas

1. El BO asigna una visita del caso **Activo** a un preventor
   → el caso pasa a **En proceso**
2. El preventor accede a su ventanilla, visualiza la visita con toda la
   información del caso y carga el resultado por medida correctiva:
   - Cumplimiento (Sí / No)
   - Fecha de cumplimiento efectiva
   - Evidencia (adjunto)
   - Seguimiento de cada medida
3. Según el resultado cargado:
   - **Cumplimiento = Sí** → el BO decide:
     - **Cerrar** → estado **Cerrado** (genera PDF de cierre)
     - **Continuar** → caso vuelve a **Activo** (espera siguiente visita programada)
   - **Cumplimiento = No** → el sistema cambia automáticamente a
     **Incumplimiento** y alerta al BO

### Flujo 4 — Gestión de incumplimiento

1. Caso en **Incumplimiento** aparece en la bandeja del BO con alerta
2. El BO genera el PDF de incumplimiento para notificar a SRT/ATL
3. El BO puede reactivar el caso → vuelve a **Activo**
   para asignar una nueva visita de verificación

### Flujo 5 — Cierre del caso

1. El BO confirma el cierre tras cumplimiento reportado por el preventor
2. El sistema genera el PDF de cierre con el seguimiento completo del caso
3. El caso pasa a **Cerrado** (estado terminal)

---

## 6. Estados y Transiciones

| Estado | Descripción | Activado por |
|--------|-------------|--------------|
| Pendiente | Caso creado desde SAS, no procesado por el BO | Sistema (automático) |
| Activo | Caso abierto con investigación y medidas cargadas | BO |
| En proceso | Visita asignada a preventor, esperando resultado | BO |
| Incumplimiento | Preventor reportó incumplimiento en la visita | Sistema (automático) |
| Cerrado | BO cerró el caso con cumplimiento confirmado | BO |
| Desestimado | BO descartó el caso con motivo obligatorio | BO |

| Transición | Condición |
|-----------|-----------|
| Pendiente → Activo | BO abre el caso y carga investigación + medidas |
| Pendiente → Desestimado | BO descarta con motivo obligatorio |
| Activo → En proceso | BO asigna visita a un preventor |
| En proceso → Activo | Preventor carga cumplimiento = Sí y BO decide continuar |
| En proceso → Cerrado | Preventor carga cumplimiento = Sí y BO decide cerrar |
| En proceso → Incumplimiento | Preventor carga cumplimiento = No (automático) |
| Incumplimiento → Activo | BO reactiva el caso |

---

## 7. Alertas y Vencimientos

Plazos regulatorios fijos — Res. SRT 1392/2005.
Calculados automáticamente al abrir el caso. Usan el sistema de
notificaciones ya desarrollado en SIMP.

| Visita | Fecha de vencimiento | Tolerancia |
|--------|---------------------|-----------|
| Visita inicial | 3 días desde el vencimiento del plazo de las medidas correctivas | — |
| Verificación 6 meses | 6 meses desde la fecha del accidente | ±15 días |
| Verificación 12 meses | 12 meses desde la fecha del accidente | ±15 días |
| Notificación de cierre a SRT | 72 hs desde la visita de cierre | — |

Las alertas se disparan **15 días antes** del vencimiento de cada visita.

---

## 8. Definiciones Pendientes

| # | Definición pendiente | HUs afectadas | Impacto si no se resuelve |
|---|---------------------|---------------|--------------------------|
| ~~PD-01~~ | ~~Días de anticipación para alertas~~ | ~~HU-13~~ | **Resuelto:** 15 días antes del vencimiento de cada visita |

> ~~PD-02~~ **Resuelto:** El catálogo de medidas correctivas es un dropdown
> parametrizable sobre el campo "Medida correctiva" — sin ABM propio en el sistema.
> Estructura de medida: N° causa, Medida correctiva, Hecho, Fecha de ejecución,
> Fecha de verificación. Lista dinámica. Fuente: `medidas_correctivas.png`.

> ~~PD-03~~ **Resuelto:** El estado Desestimado es terminal — no puede reabrirse.

> ~~PD-04~~ **Resuelto:** El PDF contiene toda la información del caso:
> datos del siniestro (pre-cargados de SAS), medidas correctivas (N° causa,
> descripción, hecho, fechas), fechas de visitas programadas y resultados
> de cada visita (cumplimiento, fecha efectiva, evidencia, seguimiento por medida).

---

## Sugerencias de Historias de Usuario

### Identificación e ingreso
- **HU-01:** El sistema crea automáticamente un caso PRAM al recibir
  un siniestro con Patología Trazadora "Muerte" desde SAS

### Apertura del caso
- **HU-02:** El BO visualiza y gestiona los casos PRAM en estado
  Pendiente desde su bandeja
- **HU-03:** El BO abre un caso PRAM y registra la investigación
  del accidente basada en el Árbol de Causas
- **HU-04:** El BO desestima un caso PRAM con motivo obligatorio
- **HU-05:** El BO carga medidas correctivas al abrir el caso
  (texto libre + catálogo parametrizable)

### Visitas y verificaciones
- **HU-06:** El sistema genera automáticamente las 3 visitas de
  verificación con fechas calculadas al abrir el caso
- **HU-07:** El BO asigna una visita de verificación a un preventor
- **HU-08:** El preventor accede a su ventanilla y visualiza las
  visitas asignadas con toda la información del caso
- **HU-09:** El preventor carga el resultado de la visita con
  seguimiento por medida correctiva

### Estados y transiciones
- **HU-10:** El sistema cambia automáticamente un caso a
  Incumplimiento cuando el preventor reporta incumplimiento
- **HU-11:** El BO cierra un caso PRAM cuando el preventor
  confirma cumplimiento
- **HU-12:** El BO reactiva un caso desde el estado Incumplimiento

### Alertas
- **HU-13:** El sistema notifica al BO cuando se acerca el
  vencimiento de una visita de verificación

### Reportes PDF
- **HU-14:** El sistema genera el PDF de visita con datos del siniestro,
  medidas correctivas, fechas de visitas y resultados completos
- **HU-15:** El BO genera el PDF de incumplimiento para notificar a SRT/ATL
