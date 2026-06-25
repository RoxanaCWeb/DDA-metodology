---
id: disc-pram-001
type: brief
modulo: pram
version: 1.3
status: aprobado
date: 2026-06-17
origin: normativa-srt-1392-2005, pedido-cliente-2026-06-11, reunion-cliente-2026-06-16, sistema-actual-roam, guia-cliente-plazos-docs-2026-06-17
---

# Brief: PRAM — Gestión del Programa para la Reducción de Accidentes Mortales

## 1. Contexto as-is

El sistema SIMP tiene un módulo llamado "Siniestros ROAM" que no implementa
el flujo PRAM. El BO gestiona los programas preventivos de forma manual o
con herramientas paralelas al sistema, sin trazabilidad normativa.

El módulo ROAM existente tiene:
- Grilla de siniestros con filtros y tabs de estado básicos
- Cabecera con datos del trabajador importados de SIMP
- Formulario SRT de 12 secciones (secciones 01 a 09, 11 y 12 operativas;
  sección 10 "Seguimiento de implementación" deshabilitada)
- Generación de TXT para SRT (para otros procesos, no PRAM)

Lo que no existe en ROAM:
- Activación automática del PRAM desde siniestros mortales en SAS
- Tipos de visita predefinidos con fechas calculadas según normativa
- Gestión de establecimientos similares (obligatoria por Art. 4.3 Res. 1392/2005)
- Indicador de completitud por siniestro
- Gestión documental por tipo de documento
- Ventanilla diferenciada para el preventor

Los siniestros llegan desde SAS. La integración está resuelta.
Un proceso de sincronización consulta la base de SAS cada 4 horas y trae los
siniestros que califican como PRAM (patología trazadora = "Muerte"). Este mismo
proceso detecta si un siniestro existente cambió su patología trazadora a "Muerte"
para activar el PRAM sobre él.

Exclusiones del PRAM (no activan el programa):
- Accidentes in itinere
- Accidentes resultantes de robos o asaltos con armas

---

## 2. Actores

| Actor | Rol | Relación con el módulo |
|-------|-----|------------------------|
| BO (Backoffice) | Gestor del ciclo completo | Activa el PRAM, asigna preventores, supervisa documentación, gestiona el estado del siniestro, genera reportes PDF para SRT, cierra el programa al egreso |
| Preventor | Ejecutor de visitas en terreno | Ve sus visitas asignadas, carga resultados y sube PDFs de documentación requerida |
| Empleador | Actor externo | Implementa las medidas correctivas en los plazos acordados; firma la declaración jurada de establecimientos similares |
| Trabajador / delegado gremial | Actor externo | Firma el formulario de investigación o la constancia de visita |
| SRT | Organismo regulador externo | Recibe notificaciones de incumplimiento, egreso y ausencia de firma de trabajadores, todas como reportes PDF generados por SIMP |

> Nota normativa: la SRT puede derivar internamente a la ATL (Área Técnica Legal)
> cuando recibe notificaciones de incumplimiento. Este flujo es interno a la SRT
> y no tiene interfaz con SIMP.

---

## 3. Pain Points

**PP-01: El ciclo PRAM no existe en el sistema — el BO opera fuera del sistema sin trazabilidad**
- Frase original: "No hay tipos de visita predefinidos para PRAM" / "No hay cálculo automático de fecha límite según tipo de visita" (05-sistema-actual-roam.md)
- Actor: BO
- Reformulación: No puedo gestionar el programa PRAM dentro del sistema. Los plazos normativos no se calculan automáticamente, por lo que debo controlarlos manualmente con herramientas externas.
- Impacto: Riesgo de vencimiento de plazos normativos sin alerta. Sin trazabilidad auditada del proceso.
- Frecuencia / escala: Afecta cada siniestro mortal que ingresa al PRAM. Proceso recurrente con plazos críticos (72hs investigación CABA/GBA, 7 días resto del país, 6 y 12 meses seguimientos).

**PP-02: La sección 10 (Seguimiento de medidas) está deshabilitada — el corazón del PRAM no funciona**
- Frase original: "Sección 10 (Seguimiento de la implementación) — DESHABILITADA (no disponible en UI actual — crítica para PRAM)" (05-sistema-actual-roam.md)
- Actor: BO / Preventor
- Reformulación: No puedo registrar el seguimiento de la implementación de las medidas correctivas en el sistema. Esta sección es el núcleo del PRAM.
- Impacto: Sin seguimiento registrado, no se puede demostrar cumplimiento normativo en auditorías.
- Frecuencia / escala: Afecta cada siniestro PRAM. La verificación post-medidas y los dos seguimientos (6 y 12 meses) dependen de esta sección.

**PP-03: Sin indicador de completitud — el BO no sabe qué falta por siniestro**
- Frase original: "Ver qué documentos faltan por siniestro" / "Indicador de completitud: semáforo o porcentaje por siniestro" (04-reunion-2026-06-16.md)
- Actor: BO
- Reformulación: No puedo ver de un vistazo qué siniestros están completos y cuáles tienen documentos o visitas pendientes.
- Impacto: Riesgo de incumplimiento normativo por omisión. Alto costo operativo de seguimiento manual.
- Frecuencia / escala: Afecta la gestión diaria del BO sobre la totalidad de siniestros activos en PRAM.

**PP-04: Sin gestión de establecimientos similares — incumplimiento normativo latente**
- Frase original: "Requiere identificar establecimientos similares (lista provista por el empleador vía declaración jurada)" (04-reunion-2026-06-16.md)
- Actor: BO
- Reformulación: No puedo registrar ni hacer seguimiento de los establecimientos similares dentro del sistema.
- Impacto: Incumplimiento directo del Art. 4.3 Res. 1392/2005. Riesgo de sanciones ante auditoría SRT.
- Frecuencia / escala: Aplica a todos los siniestros PRAM con declaración jurada positiva.

**PP-05: Sin alertas de plazos — los vencimientos normativos críticos se pierden**
- Frase original: "El sistema debe aportar trazabilidad para demostrar cumplimiento en auditorías. Exigencia de auditabilidad: presencia de documentos y cumplimiento de fechas de seguimiento." (04-reunion-2026-06-16.md)
- Actor: BO / Preventor
- Reformulación: No recibo alertas cuando un plazo normativo está próximo a vencer.
- Impacto: Riesgo de incumplimiento en las notificaciones a SRT (24 horas de incumplimiento, 5 días hábiles de ausencia de firma).
- Frecuencia / escala: Afecta todos los siniestros PRAM activos simultáneamente.

---

## 4. Features solicitadas

| Feature | Prioridad | Vinculada a | Notas |
|---------|-----------|-------------|-------|
| F-01: Activación PRAM desde SAS | must | PP-01 | Sync cada 4 horas. Detecta siniestros nuevos con patología trazadora "Muerte" y siniestros existentes que cambiaron a "Muerte". Fecha de ocurrencia = punto 0 de todos los plazos. Excluye in itinere y robo/asalto con armas. |
| F-02: Gestión del ciclo PRAM (BO) | must | PP-01, PP-03 | Estados: activado → en investigación → en seguimiento → egreso. Las medidas correctivas son parte del estado "en investigación" (no es un estado separado). Egreso anticipado (tareas temporales/estacionales/obras): requiere auditoría final previa cargada como prerequisito [POR DEFINIR — PD-02]. |
| F-03: Formulario de investigación SRT | must | PP-02 | 12 secciones. Habilitar y completar sección 10. Medidas correctivas: campo no obligatorio + campo de observaciones libre. Sección 12 (responsables): si falta la firma del representante de trabajadores en la primera verificación, el sistema genera alerta al BO y reporte a SRT dentro de los 5 días hábiles. |
| F-04: Gestión de visitas PRAM | must | PP-01, PP-05 | 6 tipos predefinidos con fechas calculadas automáticamente desde fecha del accidente. El tipo "Seguimiento 6 meses" genera una visita para el establecimiento principal más una por cada establecimiento similar registrado en F-08 (acoplamiento F-04 ↔ F-08). |
| F-05: Ventanilla del preventor | must | PP-01 | Ver visitas asignadas + cargar resultados + subir PDFs |
| F-06: Gestión documental por siniestro | should | PP-03 | Subida de PDFs clasificados por tipo. Control de documentos faltantes |
| F-07: Vista BO de completitud | should | PP-03 | Semáforo global por siniestro. Devolver visita al preventor para completar |
| F-08: Establecimientos similares | must | PP-04 | Declaración jurada + replicar y verificar medidas en establecimientos con condiciones similares |
| F-09: Indicadores y métricas | could | PP-05 | Cumplimiento de plazos normativos, visitas realizadas vs requeridas, tiempo de carga |
| F-10: Alertas de vencimiento | should | PP-05 | Notificaciones proactivas al BO y preventor por vencimientos próximos. Sin esta feature, PP-05 queda sin resolver en v1. |
| F-11: Generación TXT para SRT | wont_v1 | — | Formato específico para PRAM no definido; dudas pendientes con Horizonte |

**Tipos de visita predefinidos para F-04:**
1. Primera visita-investigación
2. Visitas adicionales de investigación
3. Verificación post-medidas (3 días hábiles de vencido el plazo acordado)
4. Verificación localizaciones similares (7 días de vencido el plazo acordado) ← visita separada
5. Seguimiento 6 meses (±15 días desde fecha del accidente)
6. Seguimiento 12 meses / visita final (±15 días desde fecha del accidente)

**Documentos requeridos por siniestro:**

| Documento | Aplica a | Firmante |
|-----------|----------|---------|
| Informe de Investigación (Árbol de Causas) | Todos | — |
| Evaluación de riesgos del puesto/sector | Solo PRAM | — |
| Medidas de control y fechas límite | Todos | — |
| Acta de suscripción / constancia de visita | Todos | Representante de trabajadores |
| Fotos / anexos | Todos | — |
| Relevamiento de localizaciones similares | Solo PRAM | — |
| Acta de instauración de PRAM | Solo PRAM | Empleador |
| Declaración jurada de establecimientos similares | Solo PRAM | Empleador + resp. H&S |
| Constancia de verificación post-medidas (3 días) | Solo PRAM | — |
| Constancia de verificación localizaciones similares (7 días) | Solo PRAM | — |
| Constancia de verificación 6 meses | Solo PRAM | — |
| Constancia de verificación 12 meses / egreso | Solo PRAM | — |

---

## 5. Inferencias

- [x] F-08 (Establecimientos similares) es Must — Art. 4.3 Res. 1392/2005 lo obliga explícitamente durante la investigación
- [x] Sección 10 del formulario SRT es reformulación, no construcción nueva — ya existe en ROAM pero deshabilitada
- [x] Primera iteración documental con subida de PDFs — no formularios nativos en v1
- [x] Medidas correctivas como campo no obligatorio — hay accidentes administrativos/policiales sin recomendaciones
- [x] PESE fuera de scope v1 — descartado explícitamente por el cliente
- [x] Mismo preventor para los seguimientos cuando corresponda — regla de negocio confirmada en reunión
- [x] Registrar origen de carga (sistema vs teléfono) — métrica confirmada en reunión
- [x] Cambio grave → mortal: el sync SAS cada 4 horas detecta si un siniestro existente cambió su patología trazadora a "Muerte". Al detectarlo activa el PRAM, recalcula los plazos desde la fecha de ocurrencia original y conserva el histórico de la investigación anterior.
- [x] Empleador contratista (Art. 4° Res. 1392): descartado para v1. No se gestiona el ingreso automático del empresario principal al PRAM.
- [x] Plazo de investigación PRAM: 72 horas (CABA/GBA hasta 100km del km0) o 7 días (resto del país). Los 20 días corridos aplican solo a accidentes graves. Corrige inputs anteriores. (06-guia-cliente-plazos-docs.md)
- [x] Notificación de incumplimiento: 24 horas desde la visita. Prevalece criterio del cliente sobre Res. 1392/2005 que indica 72 horas. (06-guia-cliente-plazos-docs.md)
- [x] Exclusiones del PRAM: accidentes in itinere y por robo/asalto con armas NO activan el programa. (06-guia-cliente-plazos-docs.md)
- [x] Verificación en localizaciones similares es visita separada con plazo propio (7 días de vencido el plazo acordado). Agrega el 6° tipo de visita. (06-guia-cliente-plazos-docs.md)
- [x] D-01 resuelta: listado de documentos completo disponible en tabla de sección 4. (06-guia-cliente-plazos-docs.md)
- [x] D-02 resuelta por diseño: el campo "fecha de ejecución" de medidas correctivas ofrece selector de plazos estándar (30 / 60 / 90 días desde la fecha del accidente) que precalcula y precarga la fecha. El usuario puede modificarla libremente desde un datepicker si el plazo acordado con el empleador difiere de los estándares.

---

## 6. Dudas para el cliente

| # | Pregunta | Impacto si no se responde |
|---|----------|--------------------------|
| D-03 | ¿Los 7 días de la visita de verificación de localizaciones similares son hábiles o corridos? | Sin esto: el cálculo de fecha límite en F-04 para este tipo de visita puede ser incorrecto. |

---

## 7. Restricciones conocidas

- **Normativa:** Resolución SRT 1392/2005 (modifica Res. 1721/2004). Todos los plazos son parametrizables pero con valores por defecto normados.
- **Exclusiones del PRAM:** accidentes in itinere y accidentes resultantes de robos o asaltos con armas no activan el programa.
- **Plazo de investigación PRAM:** 72 horas (CABA/GBA hasta 100km del km0) o 7 días (resto del país). Parametrizable.
- **Notificación de incumplimiento — DISCREPANCIA DOCUMENTADA:** La guía del cliente (06-guia-cliente-plazos-docs.md) indica **24 horas** desde la visita. La Res. 1392/2005 indica **72 horas**. El sistema debe parametrizar este valor con el default que confirme el cliente. El implementador debe validar cuál prevalece antes de configurar el default de producción.
- **Integración SAS:** solo lectura. Los datos de la denuncia llegan readonly desde SAS. No hay escritura de vuelta a SAS desde SIMP. Sync cada 4 horas.
- **Notificaciones a SRT:** exclusivamente como reportes PDF generados por SIMP. Sin integración directa a sistemas SRT en v1.
- **Asignación de preventores:** manual en v1. La automatización por zona geográfica es futura.
- **Documentación:** primera iteración con subida de PDFs. Los formularios nativos digitales son versiones futuras.
- **Plazos con tolerancia:** los seguimientos de 6 y 12 meses tienen ventana de ±15 días. El sistema debe calcularlo correctamente.
- **Firma de trabajadores:** si no firman en la primera verificación, la ART debe notificar a la SRT dentro de los 5 días. Trigger normativo que el sistema debe soportar.
- **Permanencia mínima en PRAM:** ningún empleador puede egresar del programa antes de cumplido 1 año desde su incorporación. El egreso anticipado solo aplica para tareas temporales/estacionales/obras con auditoría final previa.
- **Empleador contratista:** fuera de alcance en v1.
- **Generación TXT para PRAM:** fuera de alcance en v1. Formato pendiente de definir con Horizonte.

---

## 8. Resumen para el PRD

**Problemas priorizados** (de mayor a menor impacto):
1. PP-02 — La sección 10 (Seguimiento de medidas) está deshabilitada: es el componente más crítico del PRAM y no puede construirse como si no existiera — hay que habilitarla y completarla.
2. PP-01 — El ciclo PRAM no existe: no hay activación automática, ni tipos de visita, ni cálculo de plazos. Es el esqueleto funcional del módulo.
3. PP-04 — Sin establecimientos similares: incumplimiento normativo directo (Art. 4.3 Res. 1392/2005).
4. PP-03 — Sin completitud por siniestro: el BO opera a ciegas sobre el estado de cada programa.
5. PP-05 — Sin alertas de plazos: los vencimientos normativos críticos no están monitoreados.

**Criterio de éxito:**
Un BO puede activar un PRAM desde un siniestro mortal detectado en SAS, gestionar todas las visitas obligatorias con fechas calculadas automáticamente, registrar los documentos requeridos por la SRT, ver en todo momento qué falta por siniestro, y cerrar el programa normativa y auditablemente al egreso.

**Fuera de alcance v1:**
- Integración directa con SRT (solo PDF)
- Automatización de asignación de preventores
- PESE y otros programas preventivos
- Formularios nativos digitales
- Generación TXT para PRAM
- Gestión del empleador contratista
