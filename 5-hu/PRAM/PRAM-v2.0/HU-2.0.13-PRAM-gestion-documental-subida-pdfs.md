---
id: HU-2.0.13-PRAM-gestion-documental-subida-pdfs
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.13-PRAM — Gestión documental: subida y clasificación de PDFs por BO y preventor

## Narrativa Principal

**Como** BO o preventor,
**quiero** subir PDFs de documentación del PRAM clasificados por tipo de documento y tipo de visita — y como BO también poder reclasificar y eliminar documentos ya subidos —,
**para** mantener la documentación organizada y completa por visita, habilitando la evaluación correcta del semáforo de completitud.

## Contexto de Dominio

- **Gestión documental PRAM:** Cada visita (T1-T6) tiene un conjunto de documentos requeridos según la tabla del PRD sección 8. Los documentos se clasifican por tipo (Acta de instauración, DJ establecimientos similares, Acta/constancia de visita, Fotos/anexos, Constancias de verificación, etc.) y por tipo de visita.
- **BO vs Preventor:** El BO puede subir documentos desde cualquier contexto del PRAM y en cualquier estado. El preventor solo puede subir documentos en el contexto de sus visitas asignadas. Solo el BO puede reclasificar y eliminar documentos.
- **Semáforo:** El semáforo de completitud (HU-2.0.14) se actualiza automáticamente cada vez que se sube, reclasifica o elimina un documento.

## Criterios de Aceptación

### Happy Path

#### Escenario A: BO sube el Acta de instauración de PRAM en visita T1
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"`
Y la visita T1 existe con `visita_id: "V-001"` y `tipo: "INVESTIGACIÓN PRAM"`,
**Cuando** el BO accede al Tab Visitas → selecciona la visita T1 → hace clic en "Subir documento"
Y carga el archivo `acta-instauracion-PRAM-2026-0045.pdf`
Y selecciona `tipo_documento: "Acta de instauración de PRAM"`,
**Entonces** el sistema registra el documento con:
  `{ pram_id: "PRAM-2026-0045", visita_id: "V-001", tipo_visita: "T1", tipo_documento: "Acta de instauración de PRAM", subido_por: "usuario_bo", fecha_subida: "2026-06-26T14:30:00" }`
Y el semáforo de la visita T1 se actualiza automáticamente
Y el historial registra: `"Documento 'Acta de instauración de PRAM' subido en visita T1 por {usuario_bo} el 2026-06-26."`

#### Escenario B: BO reclasifica un documento con tipo incorrecto
**Dado que** la visita T3 de `"PRAM-2026-0045"` tiene el documento `doc_id: "DOC-015"` clasificado como `tipo_documento: "Fotos/anexos"`
Y el documento es en realidad una `"Constancia verificación post-medidas"`,
**Cuando** el BO accede al documento → hace clic en "Reclasificar" → selecciona `tipo_documento: "Constancia verificación post-medidas"`,
**Entonces** el sistema actualiza el tipo del documento
Y el semáforo de T3 se reevalúa (ahora T3 tiene la constancia requerida)
Y el historial registra: `"Documento DOC-015 reclasificado por {usuario_bo}: 'Fotos/anexos' → 'Constancia verificación post-medidas'. 2026-06-26."`

#### Escenario C: Preventor sube documentos en su visita asignada
**Dado que** existe el preventor `preventor_id: "P-07"` con la visita `visita_id: "V-001"` (T1) asignada
Y el PRAM está en estado `"en_investigacion"`,
**Cuando** el preventor accede a Tab Visitas → ve la visita T1 → hace clic en "Subir documentos"
Y sube `"fotos-visita-T1-PRAM-2026-0045.pdf"`
Y selecciona `tipo_documento: "Fotos/anexos"`,
**Entonces** el sistema registra el documento con `subido_por: "P-07"`, `tipo_visita: "T1"`, `tipo_documento: "Fotos/anexos"`
Y el semáforo de T1 se actualiza

#### Escenario D: BO elimina un documento no requerido
**Dado que** la visita T1 de `"PRAM-2026-0045"` tiene el documento `doc_id: "DOC-003"` de `tipo_documento: "Fotos/anexos"` (hay 3 archivos de fotos subidos),
**Cuando** el BO hace clic en "Eliminar" sobre `DOC-003`,
**Entonces** el sistema elimina el documento sin advertencia (hay otros documentos del mismo tipo)
Y el historial registra: `"Documento DOC-003 ('Fotos/anexos') eliminado por {usuario_bo}. 2026-06-26."`

---

### Escenarios de Error / Edge Cases

#### Escenario: Archivo no PDF rechazado
**Dado que** el BO intenta subir el archivo `"acta-instauracion.jpg"` (formato imagen),
**Cuando** el BO intenta la subida,
**Entonces** el sistema rechaza el archivo y muestra: `"Solo se aceptan archivos PDF. El archivo 'acta-instauracion.jpg' no es válido."`
Y el documento no queda registrado

#### Escenario: Subida sin clasificar el tipo de documento
**Dado que** el BO sube `"documento-sin-tipo.pdf"` y no selecciona tipo_documento,
**Cuando** el BO intenta confirmar la subida,
**Entonces** el sistema muestra: `"Debe seleccionar el tipo de documento antes de subir."`
Y el documento no queda registrado

#### Escenario: BO elimina el único documento de un tipo requerido
**Dado que** la visita T1 de `"PRAM-2026-0045"` tiene únicamente el documento `doc_id: "DOC-010"` de `tipo_documento: "Acta de instauración de PRAM"`
Y ese tipo es requerido para T1 según la tabla de documentos,
**Cuando** el BO hace clic en "Eliminar" sobre `DOC-010`,
**Entonces** el sistema muestra advertencia: `"Al eliminar este documento, la visita T1 quedará sin 'Acta de instauración de PRAM', que es un documento requerido. ¿Confirmar eliminación?"`
Y si el BO confirma: el documento se elimina y el semáforo de T1 retrocede a Amarillo o Rojo según plazo

#### Escenario: Preventor intenta reclasificar un documento del BO
**Dado que** el preventor `"P-07"` ve en su visita T1 el documento `DOC-010` subido por el BO,
**Cuando** el preventor intenta acceder a la opción "Reclasificar",
**Entonces** la opción no está disponible para el preventor
Y el sistema muestra: `"Solo el BO puede reclasificar documentos."`

#### Escenario: Preventor intenta subir en visita de otro preventor
**Dado que** la visita `visita_id: "V-002"` (T3) está asignada al preventor `"P-08"`
Y el preventor `"P-07"` intenta acceder a esa visita,
**Cuando** el preventor `"P-07"` intenta subir un documento en V-002,
**Entonces** el sistema no muestra la opción de subir documentos en esa visita (no es de su portafolio)

#### Escenario: BO sube documento en PRAM cancelado
**Dado que** el PRAM `"PRAM-2026-0048"` está en estado `"cancelado"`,
**Cuando** el BO intenta subir un documento,
**Entonces** el sistema permite la subida (el BO puede subir en cualquier estado, incluyendo cancelado, para mantener registro histórico)

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: preventor no puede subir en visitas de otros
- [x] Campo requerido nulo o vacío → cubierto: tipo_documento vacío → error de validación
- [x] Acción en estado inválido → ~~no aplica para subida~~ — el BO puede subir en cualquier estado
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos usuarios subiendo en la misma visita simultáneamente — confirmar comportamiento

## Datos y Reglas de Negocio

- Solo se aceptan archivos PDF. Otros formatos son rechazados.
- **Tamaño máximo por archivo:** [POR DEFINIR — sugerido: 50MB]
- El BO puede subir documentos en cualquier estado del PRAM (incluyendo Cerrado y Cancelado — para archivos históricos).
- El preventor solo puede subir documentos en visitas asignadas a su usuario.
- Solo el BO puede reclasificar documentos. La reclasificación dispara reevaluación del semáforo.
- Solo el BO puede eliminar documentos. Eliminar el último documento de un tipo requerido dispara advertencia.
- Cada acción (subida, reclasificación, eliminación) queda registrada en el historial con usuario y timestamp.
- El semáforo de completitud se actualiza automáticamente después de cada operación documental.
- Los tipos de documento disponibles en el selector están determinados por el tipo de visita (ej: en T2 no se ofrece "Acta de instauración").

## Lo que NO cubre esta HU

- Evaluación del semáforo de completitud y lógica de colores → HU-2.0.14
- Generación de reportes PDF a SRT (incumplimiento, egreso, firma) → HU-2.0.15 [los PDFs de esta HU son documentos de campo, no reportes normativos]
- Firma electrónica de documentos → fuera de scope v2.0
- Subida de documentos en formato distinto a PDF → excluido en v2.0

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.8-PRAM-visitas-investigacion-t1-t2
    tipo: referencial
    motivo: >
      Los documentos se asocian a visitas específicas. Las visitas T1/T2
      deben existir para que la subida tenga contexto.
  - id: HU-2.0.14-PRAM-completitud-semaforo
    tipo: referencial
    motivo: >
      La subida y reclasificación de documentos alimenta el semáforo
      de completitud. Ambas HUs pueden desarrollarse en paralelo
      pero la evaluación del semáforo depende de los metadatos de documentos.
  - id: HU-1.0.23-PRAM-carga-documentacion-pdfs-por-tipo-visita
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza HU-1.0.23 (preventor) y HU-1.0.24 (BO) de v1.0,
      fusionando ambas en una sola HU con roles diferenciados.
  - id: HU-1.0.24-PRAM-subida-clasificacion-pdfs-bo
    tipo: reemplaza
    motivo: >
      Ver HU-1.0.23.
```

## Acceptance Checklist

- [ ] Confirmar tamaño máximo de archivo aceptado (sugerido: 50MB — pendiente confirmación cliente)
- [ ] Confirmar si el BO puede subir documentos después del egreso (estado "Cerrado") — actualmente se asume que sí
- [ ] Confirmar si el preventor puede eliminar sus propios documentos (actualmente: solo el BO puede eliminar)
- [ ] Confirmar si la subida de un documento en PRAM cancelado debe disparar alguna notificación o alerta
- [ ] Confirmar si los tipos de documento en el selector se filtran por tipo de visita (ej: al subir en T3, no se ofrece "Acta de instauración") — actualmente se asume que sí
