---
id: HU-1.0.1-PRAM-creacion-automatica-caso
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.1-PRAM — Creación automática de caso PRAM desde SAS

## Narrativa Principal

**Como** Sistema,
**quiero** crear automáticamente un caso PRAM en estado Pendiente al recibir un siniestro con Patología Trazadora "Muerte" desde SAS,
**para** que ningún accidente mortal sea omitido del programa y el BO pueda gestionarlo sin intervención manual.

## Contexto de Dominio

- **Patología Trazadora "Muerte"**: clasificación en SAS que identifica un siniestro como accidente mortal y dispara la creación del caso PRAM.
- **NRO ROAM**: identificador único del caso PRAM en el módulo — proviene de SAS.
- **SAS**: sistema fuente de siniestros. La integración de entrada ya está desarrollada; este módulo agrega solo la lógica de filtrado por Patología Trazadora.

## Criterios de Aceptación

### Happy Path

#### Escenario: Siniestro con Patología Trazadora "Muerte" genera caso PRAM automáticamente
**Dado que** SAS envía un siniestro con Patología Trazadora = "Muerte" y NRO ROAM = "1355490/0",
**Cuando** el sistema procesa el mensaje recibido desde la integración SAS,
**Entonces** se crea un caso PRAM con:
- Estado = **Pendiente**
- NRO ROAM = "1355490/0" como identificador del caso
- Todos los campos de datos de la denuncia pre-cargados de SAS en modo solo lectura:
  - **Denuncia**: Número Provisorio, NRO ROAM, Patología Trazadora, Empleador, NRO de Siniestro, Tipo de Denuncia, Fecha de Ocurrencia, Fecha de Denuncia, Fecha de Recepción
  - **Paciente**: Documento, CUIL, Nombre, Fecha de Nacimiento, Estado Civil, Dirección, Teléfonos
  - **Lugar de trabajo**: Lugar de Trabajo, Dirección, Localidad, Provincia, Ocupación, Fecha de Ingreso, Horario Laboral
  - **Médicos**: Estado Médico, CIE 10, Severidad Lesión, Diagnóstico de Certeza, Relato
- El caso aparece en la bandeja del BO

---

### Escenarios de Error / Edge Cases

#### Escenario: Siniestro sin Patología Trazadora "Muerte" no genera caso PRAM
**Dado que** SAS envía un siniestro con Patología Trazadora = "Fractura",
**Cuando** el sistema procesa el mensaje recibido,
**Entonces** no se crea ningún caso PRAM y el siniestro continúa su flujo normal en SIMP.

#### Escenario: Patología Trazadora llega nula
**Dado que** SAS envía un siniestro con Patología Trazadora = null,
**Cuando** el sistema procesa el mensaje recibido,
**Entonces**:
> 💡 [SUGERENCIA] — el sistema trata el siniestro como no-PRAM y no crea caso. Confirmar si debe registrarse en el log o disparar una alerta de datos incompletos.

#### Escenario: NRO ROAM duplicado
**Dado que** ya existe un caso PRAM con NRO ROAM = "1355490/0" en cualquier estado,
**Cuando** SAS envía un nuevo siniestro con el mismo NRO ROAM = "1355490/0" y Patología Trazadora = "Muerte",
**Entonces**:
> 💡 [SUGERENCIA] — el sistema no crea un caso duplicado, ignora el mensaje y registra el evento en el log del sistema. Confirmar si además debe generarse una alerta visible para el BO.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: "Patología Trazadora distinta de Muerte" no crea caso
- [ ] Campo requerido nulo o vacío → ⚠️ pendiente: Patología Trazadora = null → ver [SUGERENCIA] del Escenario 2
- [x] Acción en estado inválido → ~~no aplica — es un evento del sistema, no una acción de usuario~~
- [x] Registro modificado concurrentemente → ~~no aplica — la creación es atómica por cada mensaje SAS~~

## Datos y Reglas de Negocio

- La integración SAS → SIMP ya está construida. Este módulo agrega únicamente la lógica de filtrado por Patología Trazadora = "Muerte".
- Los datos de la denuncia pre-cargados de SAS son de solo lectura en todo momento — el BO no puede modificarlos.
- El NRO ROAM es el identificador único del caso PRAM.

## Lo que NO cubre esta HU

- La visualización del caso en la bandeja del BO (→ HU-1.0.2-PRAM-bandeja-bo-visualizacion-casos)
- La apertura, investigación ni carga de medidas del caso
- La gestión de errores de conectividad o protocolo de la integración SAS (responsabilidad de la integración existente)

## Dependencias

```yaml
dependencias: []
```

## Acceptance Checklist

- [ ] Verificar que todos los campos de datos de la denuncia pre-cargados son de solo lectura (no editables por el BO)
- [ ] Verificar que el caso aparece en la bandeja del BO inmediatamente después de ser creado
- [ ] Resolver [SUGERENCIA]: comportamiento ante NRO ROAM duplicado
- [ ] Resolver [SUGERENCIA]: comportamiento ante Patología Trazadora = null
