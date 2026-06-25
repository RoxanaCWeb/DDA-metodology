---
id: HU-1.0.24-PRAM-subida-clasificacion-pdfs-bo
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.24-PRAM — Subida y clasificación de PDFs por tipo de documento y tipo de visita (BO)

## Narrativa Principal

**Como** BO,
**quiero** subir, clasificar y gestionar (reclasificar, eliminar) los PDFs de documentación del PRAM desde el detalle del siniestro,
**para** mantener la documentación del PRAM organizada y completa, complementando lo que el Preventor sube en cada visita.

## Contexto de Dominio

- El BO tiene capacidad de subir documentos de forma independiente a las visitas (ej: el acta de instauración firmada, la declaración jurada del empleador).
- A diferencia del Preventor (HU-1.0.23), el BO puede: subir en cualquier contexto del PRAM, reclasificar documentos ya subidos, eliminar documentos erróneos.
- El BO puede subir documentos desde el detalle del PRAM o desde una visita específica.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO sube el Acta de instauración de PRAM
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"`
Y el acta de instauración fue firmada físicamente por el empleador durante la visita T1,
**Cuando** el BO accede al PRAM, selecciona la sección "Documentación" y hace clic en "Subir documento"
Y sube "acta-instauracion-PRAM-2026-0045.pdf" seleccionando:
- `tipo_documento: "Acta de instauración de PRAM"`
- `tipo_visita: "T1"`
**Entonces** el sistema registra el documento con `firmante: "Empleador"`, `tipo_documento: "Acta de instauración de PRAM"`, `visita: "T1"`, `pram_id: "PRAM-2026-0045"`, `subido_por: "usuario_bo"`
Y el semáforo de completitud actualiza el estado de T1

#### Escenario: BO reclasifica un documento subido con tipo incorrecto
**Dado que** el Preventor subió "constancia-verificacion.pdf" clasificado incorrectamente como `tipo_documento: "Fotos/anexos"` (debería ser `"Constancia verificación post-medidas"`),
**Cuando** el BO accede al documento y selecciona "Reclasificar" → elige `tipo_documento: "Constancia verificación post-medidas"`,
**Entonces** el sistema actualiza el tipo del documento
Y reevalúa el semáforo de completitud (ahora T3 tiene la constancia requerida)
Y registra en historial: `"Documento reclasificado por {usuario_bo}: Fotos/anexos → Constancia verificación post-medidas."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta eliminar el único documento de un tipo requerido
**Dado que** la visita T3 de `"PRAM-2026-0045"` tiene solo un documento del tipo `"Constancia verificación post-medidas"`
Y el BO intenta eliminarlo,
**Cuando** el BO hace clic en "Eliminar",
**Entonces** el sistema muestra advertencia: `"Este es el único documento de tipo 'Constancia verificación post-medidas' en la visita T3. Al eliminarlo, la visita quedará con documentación incompleta. ¿Confirmar eliminación?"`
Y si el BO confirma, elimina el documento y el semáforo se actualiza (T3 vuelve a tener documentación faltante)

#### Escenario: Archivo no PDF
**Dado que** el BO intenta subir "declaracion-jurada.jpg",
**Cuando** intenta la subida,
**Entonces** el sistema rechaza: `"Solo se aceptan archivos PDF."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → ~~no aplica — el BO puede subir en cualquier estado del PRAM~~
- [x] Campo requerido nulo o vacío → cubierto: tipo_documento y tipo_visita son requeridos para la clasificación
- [x] Acción en estado inválido → advertencia antes de eliminar documentos requeridos
- [x] Registro modificado concurrentemente → ~~riesgo bajo — confirmar si dos BO pueden editar el mismo documento simultáneamente~~

## Datos y Reglas de Negocio

- El BO puede subir en cualquier momento, desde cualquier estado del PRAM (incluyendo después del egreso — para archivos históricos).
- Documentos requeridos por tipo de visita: ver tabla PRD sección 9.
- El BO puede reclasificar documentos. La reclasificación actualiza el semáforo.
- La eliminación de documentos requeridos dispara advertencia.
- Solo se aceptan archivos PDF.

## Lo que NO cubre esta HU

- Subida de documentos por el Preventor durante una visita → HU-1.0.23
- Evaluación de documentos faltantes → HU-1.0.25
- Semáforo de completitud → HU-1.0.26

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.23-PRAM-carga-documentacion-pdfs-por-tipo-visita
    tipo: referencial
    motivo: >
      HU-1.0.23 es la misma operación desde el rol del Preventor.
      El BO complementa o corrige lo que el Preventor subió.
  - id: HU-1.0.26-PRAM-semaforo-completitud
    tipo: referencial
    motivo: >
      Los documentos subidos y clasificados alimentan la evaluación
      del semáforo de completitud.
```

## Acceptance Checklist

- [ ] Confirmar si el BO puede subir documentos después del egreso del PRAM (estado terminal) o queda bloqueado.
- [ ] Confirmar el tamaño máximo de archivo permitido (sugerido: 50MB).
- [ ] Confirmar si existe auditoria de qué usuario subió / eliminó / reclasificó cada documento.
