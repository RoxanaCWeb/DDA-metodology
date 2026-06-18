---
id: pram-estados
type: diagram-estados
modulo: pram
status: draft
date: 2026-06-18
origin: PRD-Pram-v1.0
---

# Diagrama de Estados — PRAM

```mermaid
stateDiagram-v2
    state "Activado" as activado
    state "En Investigacion" as inv
    state "En Seguimiento" as seg
    state "Egreso" as egreso
    state "Egreso Anticipado [PD-02]" as egranticip

    [*] --> activado : Sync SAS - siniestro mortal
    activado --> inv : BO inicia investigacion\ny asigna preventor
    inv --> seg : BO cierra investigacion
    seg --> egreso : T6 completa, medidas permanentes\n+ 1 anio minimo cumplido
    seg --> egranticip : Tarea temporal u obra\nPOR DEFINIR PD-02
    egreso --> [*] : PDF egreso a SRT 72hs
    egranticip --> [*] : POR DEFINIR

    note right of activado
        Fecha 0 = fecha de ocurrencia
        Alerta generada al BO
    end note
    note right of inv
        Form. SRT secciones 01-09
        Medidas correctivas
        Establecimientos similares
        Visitas T1 y T2
    end note
    note right of seg
        T3 Verif. medidas +3d hab.
        T4 Verif. similares +7d
        T5 Seguim. 6m +-15 dias
        T6 Visita final 12m +-15 dias
    end note
```

## Cómo visualizar

- https://mermaid.live — online, sin instalación
- VS Code con extensión "Mermaid Preview"
- Notion — bloque de código con lenguaje "mermaid"
- GitHub — se renderiza automáticamente en markdown
