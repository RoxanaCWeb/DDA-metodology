---
id: disc-pram-001
type: brief
modulo: pram
version: 1.0
status: aprobado
date: 2026-06-11
origin: input-inicial-2026-06-11.txt, Resolución 1392 2005.txt, datos_denuncia.png
---

# Brief: PRAM — Gestión del Programa para la Reducción de Accidentes Mortales

## 1. Contexto as-is

No existe flujo PRAM en SIMP. Los siniestros con causa "Muerte" llegan de SAS
pero no hay proceso que los identifique como casos PRAM, gestione su ciclo
regulatorio, controle los plazos obligatorios ni genere la documentación
requerida por la SRT. El módulo ROAM existente no cubre este flujo
y se descarta completamente.

La integración con SAS ya está desarrollada. Al activarse un caso PRAM,
los datos de la denuncia se pre-cargan automáticamente desde SAS con los
siguientes campos:

**Datos de la denuncia:** Número Provisorio, NRO ROAM, Patología Trazadora,
Empleador, NRO de Siniestro, Tipo de Denuncia, Fecha de Ocurrencia,
Fecha de Denuncia, Fecha de Recepción.

**Datos del paciente:** Documento, CUIL, Nombre, Fecha de Nacimiento,
Estado Civil, Dirección, Teléfonos.

**Datos del lugar de trabajo:** Lugar de Trabajo, Dirección, Localidad,
Provincia, Ocupación, Fecha de Ingreso, Horario Laboral.

**Datos médicos:** Estado Médico, CIE 10, Severidad Lesión,
Diagnóstico de Certeza, Relato.

## 2. Actores

| Actor | Rol | Relación con el módulo |
|-------|-----|------------------------|
| BO (Backoffice) | Operador interno de la ART | Gestiona el ciclo completo del caso PRAM: apertura, investigación, medidas correctivas, asignación de visitas, generación de PDF, exclusión |
| Preventor | Profesional de campo | Accede a su ventanilla para ver visitas asignadas y cargar resultados de cada medida |
| Sistema | Automatismo | Filtra siniestros de SAS con causa "Muerte", crea el caso PRAM y gestiona alertas de plazos regulatorios |
| Empleador | Empresa donde ocurrió el accidente | Objeto de las medidas y visitas — no opera el sistema |
| SRT | Organismo regulador externo | Receptor de notificaciones vía PDF generados por el sistema |
| SAS | Sistema fuente de siniestros | Provee datos de la denuncia — integración de entrada ya resuelta |

## 3. Pain Points

**PP-01: No existe flujo PRAM en SIMP**
- Frase original: "PRAM sería un flujo nuevo"
- Actor: BO
- Reformulación: No tengo en SIMP dónde gestionar un caso PRAM desde que
  llega el siniestro hasta que el empleador es excluido del programa.
- Impacto: Los casos PRAM se gestionan fuera del sistema o no se gestionan,
  generando incumplimientos normativos.
- Frecuencia / escala: Cada accidente marcado como "Muerte" recibido de SAS.

**PP-02: Sin control de plazos, la ART incumple sin saberlo**
- Frase original: "Los plazos regulatorios del PRAM no se controlan"
  (inferido del contexto normativo — Res. 1392/2005)
- Actor: BO
- Reformulación: No tengo visibilidad de cuándo vencen los hitos del PRAM
  — visita inicial, verificación 6 meses, verificación 12 meses.
- Impacto: Incumplimiento de plazos obligatorios con consecuencias
  normativas directas para la ART.
- Frecuencia / escala: Cada caso PRAM activo tiene 3 hitos con plazos fijos.

**PP-03: Los siniestros PRAM de SAS no se identifican automáticamente**
- Frase original: "El sistema debe identificar cuáles son los siniestros
  que aplican para este PRAM"
- Actor: Sistema / BO
- Reformulación: Los siniestros con causa "Muerte" llegan de SAS pero no
  hay lógica que los identifique como casos PRAM y los active en el flujo.
- Impacto: Casos PRAM que pueden perderse o activarse fuera de término.
- Frecuencia / escala: Cada siniestro con causa "Muerte" recibido de SAS.

## 4. Features solicitadas

| Feature | Vinculada a | Notas |
|---------|-------------|-------|
| Identificación automática de siniestros "Muerte" para activar PRAM | PP-03 | Lógica de filtrado sobre siniestros recibidos de SAS |
| Apertura de caso PRAM con datos pre-cargados desde SAS | PP-01 | Solo lectura — todos los campos de datos_denuncia |
| Registro de investigación del accidente | PP-01 | |
| Carga de medidas correctivas con plazos | PP-01 | Texto libre + catálogo base parametrizable — solo en apertura del caso |
| Asignación de visita a un preventor por hito | PP-01 | Cardinalidad 1:1 visita–preventor |
| Ventanilla del preventor: visitas asignadas + carga de resultado por medida | PP-01 | Campos: cumplimiento, fecha de cumplimiento, evidencia, seguimiento por medida |
| Control automático de plazos regulatorios con alertas en el sistema | PP-02 | Usa el sistema de notificaciones ya desarrollado en SIMP |
| Generación de PDF por visita con seguimiento completo | PP-01 | Un PDF por visita realizada |
| Registro de incumplimiento del empleador con generación de PDF para SRT/ATL | PP-01 | Decisión del BO — aplica cuando el empleador no cumple en visita de 12 meses |
| Exclusión del empleador del PRAM con cierre del caso | PP-01 | Último hito — requiere visita de 12 meses con medidas permanentes confirmadas |

## 5. Inferencias

- [x] El preventor tiene una vista propia (ventanilla) separada del BO — confirmado
- [x] Un solo preventor por visita — confirmado
- [x] Las medidas tienen catálogo base parametrizable más carga libre — confirmado
- [x] Las alertas usan el sistema de notificaciones ya desarrollado en SIMP — confirmado
- [x] El PDF se genera por visita (no por caso) — confirmado
- [x] Los datos de la denuncia pre-cargados de SAS son de solo lectura — el BO no puede modificarlos — confirmado
- [x] Las medidas correctivas se cargan únicamente en la apertura del caso — no se agregan en visitas de verificación — confirmado
- [x] El NRO ROAM de SAS es el identificador del caso PRAM en el módulo — confirmado

## 6. Dudas para el cliente

Sin dudas pendientes al cierre del brief.

## 7. Restricciones conocidas

- Plazos regulatorios fijos por Res. SRT 1392/2005 — no son configurables:
  - Visita inicial: dentro de los 3 días de vencido el plazo de las medidas
  - Primera verificación: 6 meses desde el accidente (±15 días)
  - Segunda verificación: 12 meses desde el accidente (±15 días)
  - Notificación de exclusión a SRT: dentro de las 72 hs de la visita final
- Los datos de la denuncia pre-cargados de SAS son de solo lectura — el BO no puede modificarlos
- Las medidas correctivas se definen únicamente en la apertura del caso — no se agregan en visitas de verificación posteriores
- El NRO ROAM de SAS es el identificador del caso PRAM en el módulo
- Un solo preventor por visita
- Sistema de notificaciones ya desarrollado en SIMP — no hay que construir infraestructura nueva
- El PDF se genera por visita, no como documento único del caso
- La integración con SAS es solo de entrada — no hay escritura de vuelta a SAS

## 8. Resumen para el PRD

**Problemas priorizados:**
1. No existe flujo PRAM → el ciclo completo del programa no se puede
   gestionar en SIMP
2. Sin control de plazos regulatorios → riesgo normativo directo para la ART
3. Sin identificación automática desde SAS → casos PRAM pueden perderse
   o activarse tarde

**Criterio de éxito en una frase:**
El BO puede abrir, gestionar y cerrar un caso PRAM en SIMP desde el
siniestro hasta la exclusión del empleador, con todos los plazos regulatorios
controlados automáticamente y el PDF de cada visita generado sin
herramientas externas.

**Fuera de alcance (v1):**
- PESE y otros programas preventivos
- Gestión del empresario principal/contratista (Res. 1392 Art. 1)
- Integración directa con sistemas de la SRT
- Módulo ROAM existente (descartado)
