---
id: pram-secuencia
type: diagram-secuencia
modulo: pram
status: draft
date: 2026-06-18
origin: PRD-Pram-v1.0
---

# Diagrama de Secuencia — PRAM

```mermaid
sequenceDiagram
    participant SAS
    participant SIMP
    participant BO
    participant PREV as Preventor
    participant SRT

    Note over SAS,SIMP: Sync automatico cada 4 horas
    SAS->>SIMP: Siniestros con patologia trazadora Muerte
    SIMP->>SIMP: Filtra exclusiones (in itinere, robo/asalto)
    SIMP->>SIMP: Crea PRAM - Fecha 0 calculada
    SIMP-->>BO: Alerta nuevo PRAM activado

    Note over BO,PREV: Estado: En Investigacion
    BO->>SIMP: Inicia investigacion y asigna preventor
    SIMP-->>PREV: Visita T1 asignada
    PREV->>SIMP: Ejecuta T1 - sube form. SRT y docs
    BO->>SIMP: Completa form. SRT sec. 01-09
    BO->>SIMP: Registra medidas correctivas y plazos
    BO->>SIMP: Registra establecimientos similares
    BO->>SIMP: Cierra investigacion
    SIMP->>SIMP: Calcula y genera visitas T3 T4 T5 T6

    Note over BO,PREV: Estado: En Seguimiento
    SIMP-->>PREV: Visita T3 asignada - verif. medidas +3d hab.
    PREV->>SIMP: Registra resultado T3

    alt Incumplimiento detectado
        SIMP-->>BO: Alerta incumplimiento
        BO->>SIMP: Genera PDF de notificacion
        SIMP-->>SRT: Notificacion de incumplimiento 24hs
    end

    opt Hay establecimientos similares
        SIMP-->>PREV: Visita T4 asignada - verif. similares +7d
        PREV->>SIMP: Registra resultado T4
    end

    SIMP-->>PREV: Visita T5 asignada - seguim. 6 meses
    PREV->>SIMP: Registra resultado T5
    SIMP-->>PREV: Visita T6 asignada - visita final 12 meses
    PREV->>SIMP: Confirma medidas permanentes

    Note over BO,SRT: Egreso
    BO->>SIMP: Genera PDF de egreso
    SIMP-->>SRT: Comunicacion de egreso 72hs
    SIMP->>SIMP: PRAM en estado Egreso - terminal
```

## Cómo visualizar

- https://mermaid.live — online, sin instalación
- VS Code con extensión "Mermaid Preview"
- Notion — bloque de código con lenguaje "mermaid"
- GitHub — se renderiza automáticamente en markdown
