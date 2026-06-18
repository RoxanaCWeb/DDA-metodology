---
id: pram-bpmn
type: diagram-bpmn
modulo: pram
status: draft
date: 2026-06-18
origin: PRD-Pram-v1.0
---

# Diagrama BPMN — Proceso PRAM

```mermaid
flowchart LR
    subgraph SIS["Sistema / SAS"]
        S1([Sync cada 4h]) --> S2{Califica PRAM?}
        S2 -->|No - exclusion| S1
        S2 -->|Si| S3[[PRAM Activado\nFecha 0 calculada]]
        S13[[Calcula plazos\nde seguimiento]]
    end

    subgraph BO["BO - Backoffice"]
        B1[Inicia investigacion\nasigna preventor] --> B2[Completa form. SRT\nsec. 01-09 y medidas]
        B2 --> B3[Registra est. similares\ndeclaracion jurada]
        B3 --> B4[Cierra investigacion]
        B5{Resultado\nde visita}
        B5 -->|Incumplimiento| B6[Genera PDF\na SRT 24hs]
        B5 -->|T6 OK y 1 anio| B7[Genera PDF\negreso SRT]
        B7 --> B8([Egreso])
    end

    subgraph PREV["Preventor"]
        P1[T1 Investigacion\nvisita inicial y docs]
        P2[T3 Verif. medidas\nFin plazo +3d hab.]
        P3[T4 Verif. similares\nFin plazo +7d]
        P4[T5 Seguim. 6 meses\nFecha0 +6m]
        P5[T6 Visita final 12m\nFecha0 +12m]
    end

    S3 --> B1
    B1 --> P1
    P1 --> B2
    B4 --> S13
    S13 --> P2
    S13 --> P3
    S13 --> P4
    S13 --> P5
    P2 --> B5
    P3 --> B5
    P4 --> B5
    P5 --> B5
```

## Cómo visualizar

- https://mermaid.live — online, sin instalación
- VS Code con extensión "Mermaid Preview"
- Notion — bloque de código con lenguaje "mermaid"
- GitHub — se renderiza automáticamente en markdown
