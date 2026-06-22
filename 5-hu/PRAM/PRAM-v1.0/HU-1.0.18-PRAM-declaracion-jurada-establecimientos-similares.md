---
id: HU-1.0.18-PRAM-declaracion-jurada-establecimientos-similares
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.18-PRAM — Registro de declaración jurada de establecimientos similares

## Narrativa Principal

**Como** BO,
**quiero** registrar la declaración jurada del empleador sobre establecimientos similares (ya sea que los haya o que declare que no aplica),
**para** cumplir el requisito obligatorio del Art. 4.3 de la Res. SRT 1392/2005 y determinar si se deben replicar medidas y programar visitas adicionales.

## Contexto de Dominio

- **Establecimientos similares**: Puestos/sectores/establecimientos del mismo empleador con condiciones iguales o similares a las que causaron el accidente (FPA).
- **Declaración jurada**: Obligatoria según Art. 4.3 Res. SRT 1392/2005. Puede resultar en "aplica" (hay establecimientos) o "no aplica" (el empleador declara que no hay).
- **Firmantes**: Empleador + responsable de H&S. El PDF de la declaración es un documento físico firmado.
- Si hay establecimientos similares: se replican las medidas de sección 09 y se programa la visita T4.
- Si no hay similares: solo se registra la constancia de "no aplica". No se generan visitas T4.

## Criterios de Aceptación

### Happy Path

#### Escenario A: BO registra establecimientos similares (hay similares)
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "en_investigacion"`
Y el empleador "Metalúrgica SA" declaró tener 2 establecimientos con condiciones similares,
**Cuando** el BO accede a la sección "Establecimientos similares" y selecciona "Hay establecimientos similares"
Y registra:
- `establecimiento_1: { nombre: "Planta Quilmes", direccion: "Av. Calchaquí 1200, Quilmes", responsable: "Pedro Martínez", cuit_establecimiento: "30-71234567-1" }`
- `establecimiento_2: { nombre: "Planta La Plata", direccion: "Calle 1 N°2345, La Plata", responsable: "Mónica Fernández", cuit_establecimiento: "30-71234567-2" }`
Y sube el archivo "declaracion-jurada-est-similares-PRAM-2026-0045.pdf" (firmado por Empleador + resp. H&S),
**Entonces** el sistema registra los 2 establecimientos similares
Y marca la declaración jurada como `estado: "registrada"` con `pdf_declaracion: "declaracion-jurada-est-similares-PRAM-2026-0045.pdf"`
Y registra en historial: `"Declaración jurada registrada. 2 establecimientos similares: Planta Quilmes, Planta La Plata."`

#### Escenario B: BO registra "no aplica — sin establecimientos similares"
**Dado que** el empleador "Transporte Norte SA" declaró que no tiene establecimientos con condiciones similares,
**Cuando** el BO accede a la sección y selecciona "No hay establecimientos similares"
Y confirma la constancia,
**Entonces** el sistema registra `declaracion_similar: { aplica: false, fecha_registro: "2026-06-25", usuario_bo: "operador01" }`
Y no se programan visitas T4
Y el sistema no crea instancias adicionales de T5/T6 (solo las del establecimiento principal)
Y registra: `"Declaración jurada registrada. Sin establecimientos similares."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta guardar con "hay similares" pero sin subir el PDF
**Dado que** el BO cargó los datos de 2 establecimientos similares pero no subió el PDF de la declaración jurada firmada,
**Cuando** el BO intenta guardar,
**Entonces** el sistema muestra: `"Debe subir el PDF de la declaración jurada firmada por el Empleador y el responsable de H&S antes de guardar."`

#### Escenario: BO intenta registrar un establecimiento sin nombre ni dirección
**Dado que** el BO seleccionó "Hay establecimientos similares"
Y completó `nombre: ""` y `direccion: ""` para el primer establecimiento,
**Cuando** el BO intenta guardar,
**Entonces** el sistema muestra: `"Debe completar el nombre y la dirección del establecimiento similar."`

#### Escenario: BO intenta acceder a establecimientos similares en PRAM en estado "activado"
**Dado que** el PRAM `"PRAM-2026-0048"` tiene `estado: "activado"`,
**Cuando** el BO intenta acceder a la sección de establecimientos similares,
**Entonces** el sistema muestra: `"La sección de establecimientos similares estará disponible una vez iniciada la investigación."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: no disponible en estado "activado"
- [x] Campo requerido nulo o vacío → cubierto: nombre y dirección obligatorios; PDF obligatorio si hay similares
- [x] Acción en estado inválido → cubierto: solo disponible en "en_investigacion"
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO agrega un establecimiento similar mientras otro lo modifica — confirmar manejo

## Datos y Reglas de Negocio

- **RN-07**: La declaración jurada es obligatoria. Puede declararse "no aplica" pero debe registrarse siempre.
- **RN-08**: Las medidas correctivas para establecimientos similares son idénticas a las del establecimiento principal con el mismo plazo.
- La declaración "no aplica" también requiere PDF físico del empleador (confirmar si aplica o solo registra constancia digital — Acceptance Checklist).

## Lo que NO cubre esta HU

- La replicación de medidas en establecimientos similares → HU-1.0.19
- La programación de visitas T4 en sí → HU-1.0.15 (bloqueada)
- El seguimiento T5/T6 por establecimiento → HU-1.0.16, HU-1.0.17

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.4-PRAM-inicio-investigacion-asignacion-preventor
    tipo: bloqueante
    motivo: >
      El PRAM debe estar en investigación para registrar establecimientos
      similares.
  - id: HU-1.0.9-PRAM-medidas-correctivas-seccion-09
    tipo: referencial
    motivo: >
      Las medidas de sección 09 son la base de la replicación en
      establecimientos similares (HU-1.0.19).
  - id: HU-1.0.19-PRAM-replicacion-medidas-establecimientos-similares
    tipo: referencial
    motivo: >
      Al registrar establecimientos con "hay similares", el sistema
      dispara la replicación de medidas (HU-1.0.19).
```

## Acceptance Checklist

- [ ] Confirmar si la declaración de "no aplica" también requiere PDF firmado por el empleador o solo registro digital en el sistema.
- [ ] Confirmar si un establecimiento similar puede modificarse o eliminarse después de registrado (y qué pasa con las visitas ya programadas).
- [ ] Confirmar si el CUIT del establecimiento similar es un campo requerido o opcional.
