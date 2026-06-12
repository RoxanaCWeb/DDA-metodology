---
id: HU-1.0.2-PRAM-bandeja-bo-visualizacion-casos
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-12
origin: PRD-Pram-v1.0
---

# HU-1.0.2-PRAM — Bandeja del BO: visualización y gestión de casos

## Narrativa Principal

**Como** BO,
**quiero** ver todos los casos PRAM con su estado y datos clave desde mi bandeja,
**para** identificar qué casos requieren atención y acceder al detalle de cada uno.

## Contexto de Dominio

- **Estado Pendiente**: caso creado desde SAS, no procesado por el BO.
- **Estado Activo**: caso con investigación y medidas cargadas, esperando asignación de visita.
- **Estado En proceso**: visita asignada a preventor, esperando resultado.
- **Estado Incumplimiento**: el preventor reportó incumplimiento en al menos una medida — requiere atención del BO.
- **Estado Cerrado**: caso finalizado con cumplimiento confirmado (terminal).
- **Estado Desestimado**: caso descartado por el BO con motivo (terminal).

## Criterios de Aceptación

### Happy Path

#### Escenario: BO accede a la bandeja y ve todos los casos PRAM
**Dado que** existen casos PRAM en distintos estados en el sistema,
**Cuando** el BO accede al módulo PRAM,
**Entonces** visualiza una grilla con todos los casos con las siguientes columnas:
> 💡 [SUGERENCIA] — Columnas propuestas: NRO ROAM | Empleador | Fecha de Ocurrencia | Estado | Preventor asignado (si aplica) | Fecha próximo vencimiento (si aplica). Confirmar o ajustar.

#### Escenario: BO filtra casos por estado
**Dado que** el BO está en la bandeja con casos en múltiples estados,
**Cuando** aplica el filtro Estado = "Pendiente",
**Entonces** la grilla muestra solo los casos en estado Pendiente.

> 💡 [SUGERENCIA] — Filtros propuestos: Estado (multiselect), Empleador (búsqueda por texto), Fecha de Ocurrencia (rango de fechas). Confirmar o ajustar.

#### Escenario: BO navega al detalle de un caso
**Dado que** el BO ve un caso en la bandeja,
**Cuando** hace clic sobre la fila del caso,
**Entonces** el sistema navega al detalle del caso.

---

### Escenarios de Error / Edge Cases

#### Escenario: La bandeja no tiene casos
**Dado que** no existen casos PRAM registrados en el sistema,
**Cuando** el BO accede al módulo PRAM,
**Entonces** la grilla muestra un estado vacío con un mensaje que indica que no hay casos registrados.

#### Escenario: Usuario con rol Preventor intenta acceder a la bandeja del BO
**Dado que** un usuario con rol Preventor intenta acceder a la bandeja de gestión del BO,
**Cuando** intenta navegar a esa sección,
**Entonces** el sistema deniega el acceso y redirige a la ventanilla del Preventor.

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: bandeja vacía → estado vacío
- [x] Campo requerido nulo o vacío → ~~no aplica — es una vista de lectura~~
- [x] Acción en estado inválido → cubierto: Preventor no puede acceder a bandeja del BO
- [x] Registro modificado concurrentemente → ~~no aplica — la bandeja refleja el estado actual al cargar~~

## Lo que NO cubre esta HU

- La apertura, desestimación ni ninguna acción sobre el caso desde la bandeja (→ HU-1.0.3, HU-1.0.4)
- La ventanilla del Preventor (→ HU-1.0.8-PRAM-ventanilla-preventor)
- La paginación o exportación de la grilla (comportamiento estándar de SIMP)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.1-PRAM-creacion-automatica-caso
    tipo: bloqueante
    motivo: >
      Necesito que existan casos PRAM en el sistema para poder
      mostrarlos en la bandeja. Sin HU-1.0.1 la bandeja siempre estará vacía.
```

## Acceptance Checklist

- [ ] Confirmar columnas de la grilla con el cliente
- [ ] Confirmar filtros disponibles con el cliente
- [ ] Verificar que el Preventor no puede acceder a la bandeja del BO
