---
id: HU-1.0.8-PRAM-formulario-srt-secciones-01-08
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.8-PRAM — Completar formulario SRT secciones 01-08 (datos del accidente, codificación y árbol de causas)

## Narrativa Principal

**Como** BO,
**quiero** completar las secciones 01 a 08 del formulario de investigación SRT para un PRAM en investigación,
**para** documentar los datos del accidente y el árbol de causas de acuerdo a la metodología normativa, habilitando luego el registro de medidas correctivas y el cierre de la investigación.

## Contexto de Dominio

- **Formulario SRT**: Documento de investigación de 12 secciones. Existe en ROAM; se mantiene para PRAM. La sección 10 (deshabilitada en ROAM) se habilita en este módulo.
- **Secciones 01-08**: Datos del trabajador (01), datos del empleador (02), datos ART (03), lugar del accidente (04), codificación del accidente (05 — zona del cuerpo, naturaleza lesión, forma, agente causante), árbol de causas (06/07 — ⚠️ sección exacta a confirmar contra el formulario SRT vigente), FPA (08).
- **Secciones 01-02 (mixtas)**: Contienen campos readonly (sincronizados desde SAS: nombre, CUIL/CUIT, domicilio del empleador, etc.) Y campos editables propios del formulario SRT (Sección 01: Sexo, Nacionalidad, Código CIUO, Antigüedad en el puesto, Domicilio del trabajador. Sección 02: Dotación actual, Código CIIU). Estos últimos no existen en SAS y se completan directamente en SIMP.
- **Sección 03 (mixta)**: Datos de la ART. Al igual que las secciones 01-02, contiene campos readonly desde SAS (razón social de la ART, N° de póliza) y campos editables propios del formulario SRT. ⚠️ Lista exacta de campos editables en sección 03 pendiente de confirmación contra el formulario SRT vigente.
- **Árbol de causas**: Metodología obligatoria del PRAM. Enfoque multicausal — prohíbe normativamente el uso de "distracción del trabajador" o "acto inseguro" como causas raíz.
- El formulario se puede guardar parcialmente (progreso). No es necesario completarlo todo de una vez.
- El BO y el Preventor pueden completar el formulario en distintos momentos del proceso de investigación.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO completa las secciones 01-08 y guarda el progreso
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"`
Y el formulario SRT está habilitado para edición,
**Cuando** el BO completa los campos de las secciones 01-08:
- Sección 01: datos del trabajador — campos readonly desde SAS: `nombre_trabajador`, `cuil`, `fecha_nacimiento`. Campos editables en SIMP: `sexo: "M"`, `nacionalidad: "Argentina"`, `codigo_ciuo: "8122"`, `antiguedad_puesto: "3 años"`, `domicilio_trabajador: "Av. Corrientes 1234, CABA"`
- Sección 02: datos del empleador — campos readonly desde SAS: `razon_social`, `cuit`, `domicilio_empleador`. Campos editables en SIMP: `dotacion_actual: 45`, `codigo_ciiu: "2893"`
- Sección 03: datos ART — campos readonly desde SAS: `razon_social_art`, `nro_poliza`. Campos editables en SIMP: ⚠️ confirmar lista contra formulario SRT vigente
- Sección 04: lugar del accidente — `provincia: "Buenos Aires (GBA)"`, `fecha_hora_ocurrencia: "2026-06-18T09:30"`, `lugar: "Sector de prensas — Planta Principal"`, `descripcion: "El trabajador sufrió aplastamiento de mano derecha al quedar atrapado en la prensa hidráulica PH-04 durante la operación de retiro de piezas."`
- Sección 05: codificación del accidente — `zona_cuerpo: "Mano derecha"`, `naturaleza_lesion: "Aplastamiento"`, `forma_accidente: "Atrapamiento"`, `agente_causante: "Prensa hidráulica"`
- Sección 06/07: árbol de causas ⚠️ confirmar número de sección exacto contra formulario SRT vigente
  - Causas inmediatas: `["Mano en zona de peligro de prensa PH-04 durante retiro de piezas"]`
  - Causas básicas: `["Ausencia de dispositivo de seguridad (resguardo fijo) en prensa PH-04", "Falta de procedimiento escrito para la operación de retiro de piezas"]`
  - Causa raíz: `["Sin programa de identificación de riesgos en operaciones con prensas hidráulicas"]`
  - Causas excluidas por metodología: `"Distracción del trabajador"` (normativamente inválida — Res. SRT 1392/2005)
- Sección 08: FPA —
  - `descripcion_fpa: "Riesgo de atrapamiento en prensas hidráulicas durante operación de retiro de piezas sin dispositivo de seguridad"`
  - `trabajadores_expuestos: 12`
  - `potencial_gravedad: "Severo — amputación de miembros superiores"`
  - `replica_en_similares: true`
Y hace clic en "Guardar progreso",
**Entonces** el sistema guarda el formulario con estado `formulario_seccion_01_08: "en_progreso"`
Y registra en historial: `"Formulario SRT secciones 01-08 actualizado por {usuario_bo} el 2026-06-20."`
Y permite continuar la edición en la próxima sesión

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta registrar "distracción del trabajador" como causa raíz en árbol de causas
**Dado que** el BO está completando el árbol de causas en sección 06/07
Y registró como causa raíz `causa_raiz: "Distracción del trabajador"`,
**Cuando** el BO intenta guardar,
**Entonces** el sistema muestra advertencia: `"La causa 'Distracción del trabajador' no es una causa raíz válida según la metodología de Árbol de Causas (Res. SRT 1392/2005). Las causas raíz deben ser disfunciones del sistema, no acciones del trabajador. ¿Deseás continuar de todos modos?"`
Y permite al BO confirmar o editar antes de guardar

#### Escenario: BO intenta acceder al formulario SRT en PRAM en estado "activado"
**Dado que** existe el PRAM `"PRAM-2026-0048"` con `estado: "activado"`,
**Cuando** el BO intenta acceder al formulario SRT,
**Entonces** el sistema muestra el formulario en modo solo lectura (bloqueado)
Y muestra: `"El formulario SRT estará disponible para edición una vez iniciada la investigación (HU-1.0.4)."`

#### Escenario: BO intenta guardar campos de cabecera (datos SAS) con modificaciones
**Dado que** las secciones 01-02 y 03 tienen campos mixtos — algunos readonly desde SAS y otros editables en SIMP,
**Cuando** el BO intenta editar el `nombre_trabajador` (readonly), el `cuit_empleador` (readonly) o el `razon_social_art` (readonly),
**Entonces** el sistema no permite la edición de esos campos
Y muestra: `"Este campo es de solo lectura. Los datos del siniestro se sincronizan desde SAS."`

#### Escenario: BO edita campos propios del formulario SRT en secciones 01-02
**Dado que** el BO accede a la Sección 01 del formulario SRT,
**Cuando** completa `sexo: "M"`, `nacionalidad: "Argentina"`, `codigo_ciuo: "8122"`, `antiguedad_puesto: "3 años"`,
**Entonces** el sistema acepta la edición de esos campos
Y los guarda como parte del formulario SRT (no sincroniza a SAS)

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: PRAM en "activado" no permite edición
- [x] Campo requerido nulo o vacío → guardado parcial permitido — se validan campos requeridos solo al intentar cerrar la investigación (HU-1.0.5)
- [x] Acción en estado inválido → cubierto: formulario bloqueado si no está en "en_investigacion"
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO y Preventor editando el mismo formulario simultáneamente. Confirmar manejo (bloqueo optimista o merge).

## Datos y Reglas de Negocio

- El árbol de causas es obligatorio para poder cerrar la investigación (HU-1.0.5 valida completitud).
- Las secciones 01-02 son **mixtas**: los datos del siniestro (nombre, CUIL, CUIT, domicilio del empleador) son readonly desde SAS. Los campos propios del formulario SRT (Sexo, Nacionalidad, Código CIUO, Antigüedad en el puesto, Domicilio del trabajador, Dotación actual, Código CIIU) son editables en SIMP.
- La sección 03 es también **mixta**: campos de la ART (razón social, N° de póliza) son readonly desde SAS. Los campos editables en SIMP están pendientes de confirmación.
- ⚠️ El número exacto de la sección del árbol de causas (06 o 07) debe confirmarse contra el formulario SRT vigente (Res. SRT 1392/2005). Las capturas disponibles muestran hasta sección 05 (codificación) y sección 09 (medidas).
- El formulario admite guardado parcial. Los campos requeridos se validan al intentar cerrar la investigación.
- La metodología del Árbol de Causas excluye normativamente "distracción" y "acto inseguro" como causas raíz (advertencia — no bloqueo hard).
- El FPA (Factor Potencial de Accidente) se documenta en sección 08. Es la base para la replicación en establecimientos similares.

## Lo que NO cubre esta HU

- Medidas correctivas (sección 09) → HU-1.0.9
- Seguimiento de implementación (sección 10) → HU-1.0.10
- Firma del representante de trabajadores y alerta (sección 12) → HU-1.0.11
- El cierre de la investigación (que valida completitud del formulario) → HU-1.0.5
- La carga de documentos relacionados con la investigación → HU-1.0.24

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.4-PRAM-inicio-investigacion-asignacion-preventor
    tipo: bloqueante
    motivo: >
      El PRAM debe estar en estado "en_investigacion" para poder editar
      el formulario SRT. HU-1.0.4 es quien produce ese estado.
  - id: HU-1.0.9-PRAM-medidas-correctivas-seccion-09
    tipo: referencial
    motivo: >
      La sección 09 (medidas correctivas) es el paso siguiente al completar
      01-08. Comparte el mismo formulario SRT.
  - id: HU-1.0.5-PRAM-cierre-investigacion-transicion-seguimiento
    tipo: referencial
    motivo: >
      Al cerrar la investigación se valida que el formulario (secciones 01-08
      + 09 mínimo) esté suficientemente completo.
```

## Acceptance Checklist

- [ ] Confirmar qué secciones son obligatorias para poder cerrar la investigación vs. cuáles son opcionales.
- [ ] Confirmar si el preventor puede editar el formulario en las mismas secciones que el BO o solo en un subconjunto.
- [ ] Confirmar el comportamiento de concurrencia si BO y preventor editan el mismo formulario simultáneamente.
- [ ] Confirmar si la advertencia sobre "distracción" debe ser un bloqueo hard o solo advertencia (actualmente: advertencia).
- [ ] Confirmar el número de sección del árbol de causas en el formulario SRT vigente (captura disponible solo hasta sección 05).
- [ ] Confirmar lista completa de campos editables vs. readonly en secciones 01 y 02 — las capturas muestran los campos de ROAM, confirmar si PRAM hereda exactamente la misma lista.
- [ ] Confirmar lista completa de campos editables vs. readonly en sección 03 (datos ART) — ¿el N° de póliza es editable en SIMP o solo readonly desde SAS?
