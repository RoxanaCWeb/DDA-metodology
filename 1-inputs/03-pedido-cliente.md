---
tipo: pedido_cliente
fecha: 2026-06-11
proyecto: SIMP — Sistema Integral de Medicina Preventiva
modulo: Gestión de Programas Preventivos
version: v1 (PRAM)
estado: clarificado
---

# Pedido del cliente — Gestión de Programas Preventivos

## Texto original del cliente

El cliente solicita que en el proyecto SIMP ya en curso reformulemos un módulo existente llamado ROAM, para atender los diferentes tipos de programas preventivos definidos por la SRT. Arrancando por los programas PESE y PRAM, de los cuales ya algo hay construido para PESE y PRAM sería un flujo nuevo. Ambos planes deben tener en cuenta, en su proceso de atención, la resolución más reciente definida por la SRT. El cliente espera poder realizar todas las gestiones pertinentes al proceso dependiendo el tipo de programa. El punto de partida es otro sistema llamado SAS del cual recuperamos todos los siniestros que fueran marcados como PESE o Fatal con el fin de seguir con el programa definido correspondiente.

## Clarificaciones acordadas

### Scope v1
- Módulo nuevo desde cero. ROAM existente y PESE descartados.
- Solo PRAM en v1, con arquitectura escalable a otros programas.
- Nombre del módulo: "Gestión de Programas Preventivos".

### Integración con SAS
- Ya resuelta. El módulo identifica siniestros con causa "Muerte" en SAS para activar el PRAM.
- Causa "Fatal" en SAS = causa "Muerte" = accidente mortal (Res. 1392/2005).

### Actores
- BO (Backoffice): gestiona el ciclo completo del programa.
- Preventor: accede a su ventanilla para ver visitas asignadas y cargar resultados.

### Notificaciones a SRT
- Se generan como reportes PDF (no integración directa con la SRT).

### Normativa aplicable
- Resolución SRT 1392/2005 (modifica Res. 1721/2004).
- Ver: 1-inputs/01-normativa-srt-pram.md

## Qué debe poder hacer el sistema

- Identificar siniestros mortales desde SAS e iniciar el PRAM.
- Gestionar el ciclo completo: investigación, medidas, visitas de seguimiento, egreso.
- BO ve el estado de cada programa y gestiona las tareas.
- Preventor ve sus visitas asignadas y carga resultados.
- Generar los reportes/documentos requeridos por la SRT.

## Arquitectura esperada

- Módulo diseñado para escalar a PESE y otros programas en versiones siguientes.
- El motor de programas debe ser genérico; PRAM es el primer handler.
