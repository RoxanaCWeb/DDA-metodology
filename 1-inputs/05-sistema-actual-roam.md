---
tipo: relevamiento_sistema_actual
fuente: Capturas de pantalla SIMP — módulo ROAM
fecha_relevamiento: 2026-06-17
modulo: Siniestros ROAM (a reformular como Gestión de Programas Preventivos)
capturas: 10 imágenes
---

# Sistema actual — Módulo ROAM (SIMP)

## Nomenclatura actual

El módulo se llama "Siniestros ROAM". En el nuevo módulo pasará a llamarse
"Gestión de Programas Preventivos". PRAM reemplaza a ROAM como primer programa.

---

## Pantalla 1 — Grilla principal (Siniestros ROAM)

### Lo que existe
- Título: "Siniestros ROAM"
- Botón global: "Generar TXT"
- Filtros: Nro Siniestro, Cliente (dropdown), Empleado, Contrato (dropdown)
- Filtros adicionales: "+ Ver más filtros"
- Tabs de estado: Todos / Pendiente / Abierto / Finalizado / Cancelado
- Columnas de la grilla:
  - Checkbox de selección
  - Nro Siniestro
  - Empleado (nombre + CUIL)
  - Tipo (Accidente de Trabajo / Accidente In Itinere)
  - Preventor Principal
  - Visitas ROAM (chips con fecha, ej: "30/04", "+2")
  - Acciones (ver, documento, más opciones)

### Reutilizable
- Estructura de grilla con columnas y filtros
- Tabs de estado
- Chips de visitas con fecha
- Acciones por fila

### Gaps para PRAM
- No hay columna ni filtro por tipo de programa
- No hay indicador de completitud (semáforo) por siniestro
- No hay columna de documentos faltantes
- No hay distinción visual entre siniestros activos en PRAM vs otros

---

## Pantalla 2 — Detalle del siniestro (cabecera)

### Lo que existe
- Título: "Siniestro ROAM #[N]"
- Subtítulo: tipo de accidente + badge de estado (ej: PENDIENTE)
- Botón: "Cancelar siniestro"
- Bloque "Información SIMP": Nombre, CUIL, Fecha de ingreso, Organismo, Contrato, Establecimiento, Sector, Puesto, RAR, SVCC
- Tabs: Información del Siniestro / Visitas / SRT

### Reutilizable
- Cabecera con datos del trabajador desde SIMP
- Estructura de tabs
- Campos RAR y SVCC ya presentes

### Gaps para PRAM
- El título dice "ROAM" — debe cambiar a nombre dinámico por programa
- No hay indicador del programa activo (PRAM)
- No hay fecha de activación del programa ni contador de días

---

## Pantalla 3 — Pestaña "Información del Siniestro"

### Lo que existe
Datos de la denuncia (readonly desde SAS):
- Número provisorio, Nro ROAM, Patología trazadora
- Empleador, Nro de siniestro, Tipo de denuncia
- Fecha de ocurrencia, Fecha de denuncia, Fecha de recepción
- Datos del paciente: documento, CUIL, nombre, fecha nac., estado civil, dirección, teléfonos
- Datos del lugar de trabajo: nombre, dirección, localidad, ocupación, provincia, fecha ingreso, horario laboral
- Datos médicos: estado médico, CIE 10, severidad lesión, diagnóstico certeza
- Relato del accidente (texto libre)

### Reutilizable
- Campo "Patología trazadora" ya existe — clave para PRAM
- Todos los datos de la denuncia vienen de SAS
- Estructura readonly + secciones

### Gaps para PRAM
- La patología trazadora está visible pero no conectada al flujo de activación
- No hay campo "Causa de muerte" ni indicador de siniestro mortal
- No hay fecha de activación del PRAM calculada desde fecha de ocurrencia

---

## Pantalla 4 — Pestaña "Visitas"

### Lo que existe
- Grilla con columnas: ID, Preventor, Estado, Tipo de visita, Fecha límite, Acciones
- Estado vacío: "No hay visitas asociadas a este siniestro"
- Botón: "+ Nueva Visita"

### Reutilizable
- Estructura de grilla de visitas
- Columnas Preventor, Estado, Tipo de visita, Fecha límite

### Gaps para PRAM
- No hay tipos de visita predefinidos para PRAM:
  - Investigación inicial
  - Visitas adicionales de investigación
  - Verificación post-medidas (3 días de vencido el plazo)
  - Seguimiento 6 meses (±15 días)
  - Seguimiento 12 meses / visita final (±15 días)
- No hay cálculo automático de fecha límite según tipo de visita
- No hay indicador de visitas obligatorias cumplidas vs pendientes
- No hay alerta de vencimiento próximo

---

## Pantallas 5 a 10 — Pestaña "SRT" (Formulario de investigación)

### Estructura del formulario (12 secciones numeradas)

Cada sección tiene indicador: Completa (verde) / Incompleta (naranja) / sin estado.

| # | Sección | Estado observado | Campos principales |
|---|---|---|---|
| 01 | Datos del trabajador | Completa | N° Siniestro ART, N° Denuncia, Apellido, Nombres, CUIL, Fecha/Hora accidente, Descripción, Datos personales, Datos laborales (CIUO, antigüedad, tipo contrato, provincia, ciudad, CP) |
| 02 | Datos del empleador | Completa | Razón social, CUIT, Teléfono, Domicilio, Dotación actual, Grupo fiscalización, CIIU, Provincia, Ciudad, CP |
| 03 | ART / Empleador autoasegurado | Incompleta | Denominación ART o EA, Código ART/EA |
| 04 | Lugar del accidente | Incompleta | Domicilio, Centro de trabajo (razón social, CUIT, actividad, CIIU, ART/A, N° establecimiento/obra, tipo Establecimiento/Obra, dotación), Tipo de lugar |
| 05 | Codificación del accidente | Incompleta | Código zona del cuerpo, naturaleza lesión, forma accidente, agente causante |
| 06 | Datos del accidente | Completa | Fecha, Hora, Turno rotativo, Horas extra, Horario habitual, Tareas habituales, Tareas al momento, Descripción |
| 07 | Testigos | sin estado | Apellido y nombres, CUIL, Cargo, Fecha; + Agregar testigo |
| 08 | Otros accidentados | sin estado | Apellido y nombres, CUIL, Tipo de lesión, N° denuncia; + Agregar accidentado |
| 09 | Medidas correctivas a implementar | sin estado | N° ítem, Medida correctiva, Hecho, Fecha de ejecución, Fecha de verificación; + Agregar medida |
| 10 | Seguimiento de la implementación | DESHABILITADA | (no disponible en UI actual — crítica para PRAM) |
| 11 | Observaciones | Incompleta | Texto libre |
| 12 | Responsables del informe | Incompleta | Apellido, Nombres, Título, Tipo registro, Número, Colegio/Consejo, Fecha, ¿Firmador?; Entrevistado: Apellido y nombres, DNI/CUIL, Cargo, Fecha, ¿Firmó? |

Botones al pie: "Descartar cambios", "Guardar progreso"
Botón pestaña SRT: "Generar TXT"

### Reutilizable
- Las 12 secciones cubren casi completamente el formulario de investigación de la Res. 1392/2005
- El indicador Completa/Incompleta por sección es la base del semáforo de completitud
- Sección 09 tiene estructura correcta para medidas correctivas
- Sección 12 cubre firma del responsable de H&S y representante de trabajadores

### Gaps para PRAM
- Sección 10 (Seguimiento) está deshabilitada — es crítica para PRAM
- No hay sección para Declaración Jurada de establecimientos similares
- No hay sección para Acta de instauración de PRAM
- No hay alerta de firma faltante del representante de trabajadores (normativa exige notificar a SRT en 5 días)
- Medidas correctivas sin campo de plazo estándar (30/60/90 días)
- No hay subida de PDFs adjuntos por tipo de documento
- No hay indicador global de completitud del siniestro (semáforo/porcentaje total)

---

## Resumen: conservar vs reformular vs agregar

### Conservar (reutilizar sin cambios o ajustes menores)
- Grilla principal con filtros y tabs de estado
- Cabecera del siniestro con datos de SIMP
- Tabs: Información del Siniestro / Visitas / SRT
- Secciones 01 a 09 y 11 del formulario de investigación
- Sección 12 — agregar alerta de firma faltante
- Generación de TXT
- Chips de visitas en la grilla

### Reformular
- Título "ROAM" → nombre dinámico por tipo de programa
- Estados del siniestro → alinear con ciclo PRAM
- Sección 10 (Seguimiento) → habilitar y completar
- Visitas → agregar tipos predefinidos PRAM + fechas calculadas automáticamente
- Indicador de completitud → escalar de sección a siniestro completo (semáforo global)

### Agregar (nuevo para PRAM)
- Activación automática desde SAS por causa "Muerte"
- Programa activo en cabecera con fecha de activación
- Declaración Jurada de establecimientos similares
- Acta de instauración de PRAM
- Subida de PDFs por tipo de documento
- Vista de back office: documentos faltantes + devolver al preventor
- Ventanilla del preventor: mis visitas asignadas + carga de resultados
- Alertas de vencimiento (visitas próximas, plazos normativos)
- Registro de origen de carga (sistema vs teléfono)
- Indicador global de completitud por siniestro (semáforo/porcentaje)

---

## Hallazgo clave para estimación

La sección 10 (Seguimiento de implementación) ya existe en el sistema
pero está deshabilitada. Es el corazón del seguimiento de medidas en PRAM.
No hay que construirla desde cero — hay que habilitarla y completarla.
Esto reduce el esfuerzo de desarrollo del módulo más crítico.
