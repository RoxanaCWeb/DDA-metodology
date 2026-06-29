---
id: HU-2.0.11-PRAM-establecimientos-similares-dj-replicacion
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.11-PRAM — Establecimientos similares: DJ + replicación automática de medidas

## Narrativa Principal

**Como** BO,
**quiero** registrar la declaración jurada del empleador sobre establecimientos similares y que el sistema replique automáticamente las medidas correctivas de sección 09 en cada uno,
**para** gestionar el alcance del programa en todos los lugares de trabajo con las mismas condiciones de riesgo, sin iniciar una investigación completa en cada establecimiento adicional.

## Contexto de Dominio

- **Establecimientos similares:** Lugares de trabajo del mismo empleador con condiciones de riesgo iguales o similares a las del establecimiento donde ocurrió el accidente. Declarados por el empleador mediante DJ.
- **DJ (Declaración Jurada):** Documento firmado por el empleador y el responsable de Higiene y Seguridad. Puede declarar la existencia de similares (con lista) o la inexistencia de similares ("no aplica"). Ambas son válidas y obligatorias para el egreso.
- **Replicación de medidas:** El sistema copia automáticamente las medidas de sección 09 del establecimiento principal a cada establecimiento similar. Misma descripción, mismo plazo. No se realiza investigación en los similares — solo se aplican y verifican las medidas (RN-11, RN-12).
- **FPA.replica_en_similares:** Campo del árbol de causas (HU-2.0.5) que determina si esta sección es visible. Si el FPA no replica en similares, la sección no está disponible.

## Criterios de Aceptación

### Happy Path

#### Escenario A: BO registra DJ con 2 establecimientos similares
**Dado que** el PRAM `pram_id: "PRAM-2026-0045"` tiene `estado: "en_seguimiento"`
Y `FPA.replica_en_similares: true`
Y sección 09 tiene `fecha_limite_medidas: "2026-08-17"` con 2 medidas registradas,
**Cuando** el BO accede a Tab Seguimiento → sección "Establecimientos similares"
Y selecciona "Hay establecimientos similares"
Y registra:
```
similar_1: { nombre: "Planta Norte", direccion: "Ruta 8 km 45, Luján", cuit: "30-71234567-9" }
similar_2: { nombre: "Depósito Central", direccion: "Av. Industrial 1200, Pilar", cuit: "30-71234567-9" }
```
Y sube "DJ-establecimientos-similares-PRAM-2026-0045.pdf"
Y confirma el registro,
**Entonces** el sistema guarda la DJ con `tipo: "con_similares"` y el PDF asociado
Y replica automáticamente las medidas de sección 09 en Planta Norte y Depósito Central:
```
Planta Norte:  { medida_1: "Instalar resguardo prensa PH-04", plazo: "2026-08-17" }
               { medida_2: "Capacitar operarios sector prensas", plazo: "2026-08-17" }
Depósito Central: { mismas medidas, mismo plazo }
```
Y crea 2 visitas T4:
```
T4-1: { establecimiento: "Planta Norte", fecha_limite: "2026-08-24" }
T4-2: { establecimiento: "Depósito Central", fecha_limite: "2026-08-24" }
```
Y actualiza las instancias T5 y T6 a 3 cada una (1 principal + 2 similares)
Y muestra resumen: `"DJ registrada. 2 establecimientos similares. 2 visitas T4 creadas. Instancias T5 y T6 actualizadas a 3."`

---

#### Escenario B: BO registra DJ sin similares ("no aplica")
**Dado que** el PRAM `"PRAM-2026-0046"` tiene `FPA.replica_en_similares: true`
Y el empleador declara que no tiene establecimientos similares,
**Cuando** el BO selecciona "No hay establecimientos similares"
Y sube "DJ-no-aplica-PRAM-2026-0046.pdf" (DJ firmada declarando ausencia de similares)
Y confirma,
**Entonces** el sistema guarda la DJ con `tipo: "no_aplica"`
Y NO crea visitas T4
Y T5 y T6 permanecen en 1 instancia (solo el establecimiento principal)
Y registra en historial: `"DJ registrada: no hay establecimientos similares. Declarado por el empleador."`

---

#### Escenario C: BO agrega un tercer similar después de la DJ inicial
**Dado que** el PRAM `"PRAM-2026-0045"` tiene DJ registrada con 2 similares y T4, T5, T6 ya creadas,
**Cuando** el BO hace clic en "Agregar establecimiento similar"
Y registra:
```
similar_3: { nombre: "Sucursal Sur", direccion: "Av. Belgrano 500, Quilmes", cuit: "30-71234567-9" }
```
Y confirma,
**Entonces** el sistema crea 1 nueva visita T4 para Sucursal Sur con `fecha_limite: "2026-08-24"`
Y replica las medidas de sección 09 también en Sucursal Sur
Y actualiza las instancias T5 y T6 a 4 (1 principal + 3 similares)
Y muestra resumen: `"Establecimiento similar agregado: Sucursal Sur. 1 visita T4 adicional creada. Instancias T5 y T6 actualizadas a 4."`

---

#### Escenario D: BO elimina un similar antes de que su T4 sea completada
**Dado que** el PRAM `"PRAM-2026-0045"` tiene 3 similares y la T4 de Depósito Central tiene `estado: "Pendiente"`,
**Cuando** el BO hace clic en "Eliminar" sobre Depósito Central
Y confirma en el diálogo de confirmación,
**Entonces** el sistema elimina el similar
Y elimina la visita T4 asociada (estado "Pendiente")
Y reduce las instancias T5 y T6 en 1
Y registra en historial: `"Similar 'Depósito Central' eliminado. T4 asociada eliminada. Instancias T5 y T6 actualizadas a 3."`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta acceder a la sección cuando FPA.replica_en_similares = false
**Dado que** el PRAM `"PRAM-2026-0047"` tiene `FPA.replica_en_similares: false` (registrado en árbol de causas, HU-2.0.5),
**Cuando** el BO accede a Tab Seguimiento,
**Entonces** la sección "Establecimientos similares" no aparece (no es visible)
Y no hay opción para registrar DJ ni similares

---

#### Escenario: BO intenta subir un archivo no-PDF como DJ
**Dado que** el BO tiene abierto el formulario de DJ,
**Cuando** intenta subir "declaracion-jurada.jpg",
**Entonces** el sistema rechaza el archivo y muestra: `"Solo se aceptan archivos PDF. Por favor subí la DJ en formato PDF."`
Y no guarda el registro hasta que se suba un PDF válido

---

#### Escenario: BO intenta guardar similar sin nombre o sin CUIT
**Dado que** el BO está completando los datos de un nuevo similar,
**Cuando** intenta guardar con `nombre: ""` (vacío) o con `cuit: ""` (vacío),
**Entonces** el sistema no guarda y muestra: `"Los campos Nombre del establecimiento y CUIT son requeridos."`

---

#### Escenario: BO intenta eliminar un similar cuya T4 ya fue completada
**Dado que** la T4 de Establecimiento A tiene `estado: "Completada"`
Y el BO intenta eliminar Establecimiento A,
**Cuando** el BO hace clic en "Eliminar" sobre Establecimiento A,
**Entonces** el sistema muestra advertencia: `"La visita T4 de 'Establecimiento A' ya fue completada. Eliminar este establecimiento eliminará el registro histórico de esa visita. ¿Confirmar eliminación?"`
Y si el BO confirma, elimina el similar y la visita T4 completada (con registro en historial)

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido — FPA.replica = false → cubierto: sección invisible
- [x] Campo requerido vacío → cubierto: Escenario (nombre o CUIT vacíos)
- [x] Archivo incorrecto → cubierto: Escenario (no-PDF)
- [x] Eliminación de similar con T4 ya completada → cubierto con advertencia
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos BO modificando la lista de similares simultáneamente

## Datos y Reglas de Negocio

- **RN-09:** T4 solo se genera si existen establecimientos similares confirmados con DJ cargada. Sin DJ registrada, no hay T4.
- **RN-10:** La DJ es obligatoria para poder registrar el egreso. Puede ser "no aplica" pero debe existir el registro con PDF firmado.
- **RN-11:** Las medidas replicadas son idénticas a las del establecimiento principal: misma descripción y mismo plazo (fecha_limite_medidas).
- **RN-12:** En establecimientos similares solo se aplican las medidas del FPA y se verifica con T4. No se realiza árbol de causas, ni investigación completa, ni formulario SRT adicional.
- Agregar similares retroactivamente (después de cerrar investigación) genera las visitas T4 y actualiza el conteo de T5/T6. Las fechas se calculan con los valores originales de fecha_limite_medidas y Fecha 0.
- El PDF de la DJ debe estar subido para completar el registro (no se puede registrar la DJ sin el archivo).
- Solo se aceptan archivos PDF.

## Lo que NO cubre esta HU

- Registro del árbol de causas y el campo FPA.replica_en_similares → HU-2.0.5
- Creación automática de T3 (verificación post-medidas en establecimiento principal) → HU-2.0.9
- Creación automática de T5 y T6 y la lógica de N+1 instancias → HU-2.0.10
- Resultado de las visitas T4 en establecimientos similares → HU-2.0.12
- Subida de documentos adicionales en el contexto de las visitas T4 → HU-2.0.13
- DJ como documento asociado al semáforo de completitud → HU-2.0.14

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.5-PRAM-arbol-causas-fpa
    tipo: bloqueante
    motivo: >
      FPA.replica_en_similares = true es el prerrequisito para que la sección
      de establecimientos similares sea visible y operable. HU-2.0.5 define
      ese campo y su valor.

  - id: HU-2.0.6-PRAM-medidas-correctivas-seccion09-seguimiento-seccion10
    tipo: bloqueante
    motivo: >
      Las medidas de sección 09 son la fuente de la replicación.
      Sin medidas registradas no hay nada que replicar (aunque la DJ
      puede registrarse igualmente si el FPA replica en similares).

  - id: HU-2.0.9-PRAM-visitas-verificacion-t3-t4
    tipo: referencial
    motivo: >
      El registro de similares dispara la creación automática de visitas T4.
      HU-2.0.9 documenta el comportamiento de esas visitas.

  - id: HU-2.0.10-PRAM-visitas-seguimiento-t5-t6
    tipo: referencial
    motivo: >
      El número de similares determina cuántas instancias T5 y T6 se crean.
      HU-2.0.10 documenta esas visitas.

  - id: HU-1.0.18-PRAM-deteccion-establecimientos-similares
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza HU-1.0.18, HU-1.0.19 y HU-1.0.20 de v1.0,
      fusionando DJ, replicación de medidas y gestión de similares
      en una sola HU v2.0 bajo la opción simple.
```

## Acceptance Checklist

- [ ] Confirmar si el PDF de la DJ puede reemplazarse (subir una nueva versión de la DJ firmada si hubo error) o es inmutable una vez subido.
- [ ] Confirmar si el CUIT del establecimiento similar puede ser diferente al CUIT del empleador principal (franquicias, grupos empresarios, etc.) o siempre debe ser el mismo.
- [ ] Confirmar si hay un máximo de establecimientos similares por PRAM, o la lista es ilimitada.
- [ ] Confirmar el comportamiento cuando se eliminan similares con T5/T6 ya completadas (¿se elimina la visita o solo se desvincula el similar?).
