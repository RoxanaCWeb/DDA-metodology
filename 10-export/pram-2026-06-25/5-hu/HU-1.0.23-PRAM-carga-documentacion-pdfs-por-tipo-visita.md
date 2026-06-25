---
id: HU-1.0.23-PRAM-carga-documentacion-pdfs-por-tipo-visita
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.23-PRAM — Carga de documentación (PDFs) por tipo de visita (Preventor)

## Narrativa Principal

**Como** Preventor,
**quiero** subir y clasificar los PDFs requeridos para una visita específica,
**para** que el sistema registre la documentación de cada visita según su tipo y el BO pueda verificar la completitud documental.

## Contexto de Dominio

- Cada tipo de visita requiere documentos específicos (ver tabla PRD sección 9).
- El Preventor sube documentos en el contexto de una visita asignada. El sistema los clasifica por `tipo_documento` y `tipo_visita`.
- El semáforo de completitud (HU-1.0.26) evalúa si los documentos requeridos para cada visita están presentes.

## Criterios de Aceptación

### Happy Path

#### Escenario: Preventor sube documentos requeridos para T3
**Dado que** el Preventor `"Ana García"` está completando la visita T3 de `pram_id: "PRAM-2026-0040"`,
**Cuando** el Preventor accede a la sección de documentos de la visita,
**Entonces** el sistema muestra la lista de documentos requeridos para T3:
- `[ ] Constancia verificación post-medidas — PENDIENTE`
- `[ ] Acta/constancia de visita — PENDIENTE`
- `[ ] Fotos/anexos — OPCIONAL`

**Cuando** el Preventor sube "constancia-post-medidas-PRAM-0040.pdf" y selecciona tipo: `"Constancia verificación post-medidas"`,
**Entonces** el sistema registra el archivo con `tipo_documento: "Constancia verificación post-medidas"`, `tipo_visita: "T3"`, `pram_id: "PRAM-2026-0040"`, `subido_por: "Ana García"`, `fecha_subida: "2026-07-03"`
Y actualiza la lista: `[✓] Constancia verificación post-medidas — OK. [ ] Acta/constancia de visita — PENDIENTE.`
Y al subir todos los requeridos, muestra: `"Documentación completa para T3."`

---

### Escenarios de Error / Edge Cases

#### Escenario: Preventor intenta subir un archivo que no es PDF
**Dado que** el Preventor intenta subir "fotos-visita.docx" (formato Word),
**Cuando** intenta subir el archivo,
**Entonces** el sistema rechaza y muestra: `"Solo se aceptan archivos PDF. El archivo 'fotos-visita.docx' no es un formato válido."`

#### Escenario: Archivo demasiado grande
**Dado que** el Preventor intenta subir "informe-completo.pdf" de 52MB,
**Cuando** intenta subir el archivo,
**Entonces** el sistema rechaza y muestra: `"El archivo supera el tamaño máximo permitido (50MB)."`

#### Escenario: Preventor intenta subir documentos en visita de otro preventor
**Dado que** la T3 de `"PRAM-2026-0040"` está asignada a "Ana García"
Y el Preventor "Carlos López" intenta subir un documento en esa visita,
**Cuando** "Carlos López" intenta la subida,
**Entonces** el sistema rechaza con: `"Solo el preventor asignado puede subir documentos en esta visita."` (RN-13)

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: solo preventor asignado puede subir
- [x] Campo requerido nulo o vacío → ~~no aplica — subida de archivo, no formulario~~
- [x] Acción en estado inválido → cubierto: formato y tamaño validados
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO y Preventor subiendo al mismo tiempo en la misma visita

## Datos y Reglas de Negocio

- Documentos requeridos por tipo de visita: ver tabla PRD sección 9.
- Solo se aceptan archivos PDF.
- Tamaño máximo de archivo: [definir — sugerido 50MB].
- **RN-13**: El Preventor solo puede subir documentos en sus visitas asignadas.
- El sistema clasifica el documento por `tipo_documento` seleccionado por el Preventor + `tipo_visita` de contexto.

## Lo que NO cubre esta HU

- Subida de documentos por el BO (con capacidad adicional de reclasificar y eliminar) → HU-1.0.24
- Evaluación de documentos faltantes → HU-1.0.25
- El semáforo de completitud → HU-1.0.26

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.22-PRAM-preventor-registro-resultado-visita
    tipo: referencial
    motivo: >
      La carga de documentos es parte del flujo de completado de una
      visita por el Preventor.
  - id: HU-1.0.24-PRAM-subida-clasificacion-pdfs-bo
    tipo: referencial
    motivo: >
      HU-1.0.24 es la misma operación de carga desde el rol del BO,
      con capacidades adicionales (reclasificar, eliminar).
```

## Acceptance Checklist

- [ ] Confirmar el tamaño máximo de archivo permitido.
- [ ] Confirmar si el Preventor puede eliminar un documento que subió por error (antes de completar la visita).
- [ ] Confirmar si existe un campo "nombre visible" del documento (además del nombre del archivo) para el tipo seleccionado.
