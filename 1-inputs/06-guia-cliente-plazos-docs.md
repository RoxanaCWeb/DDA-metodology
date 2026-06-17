---
tipo: guia_cliente
fuente: PDF cliente "ROAM_PRAM_AT_Sistemas_plazos_y_docs"
fecha: 2026-06-17
modulo: PRAM + Accidentes graves
prioridad: ALTA — corrige y completa información de inputs anteriores
---

# Guía cliente — Plazos y documentación PRAM vs Accidentes graves

## Qué es el PRAM (según cliente)

Programa obligatorio que se activa automáticamente cuando un trabajador
muere a causa de un accidente laboral.

Exclusiones explícitas:
- Accidentes in itinere
- Accidentes resultantes de robos o asaltos con armas

---

## Flujo paso a paso (orden de ejecución)

### Paso 1 — Investigación del accidente

La ART debe:
- Investigar usando el método Árbol de Causas
- Solicitar al empleador la evaluación de riesgos del puesto/sector
  (si el empleador no la tiene, la ART la realiza junto al responsable
  de H&S, o por su cuenta)
- Relevar otras localizaciones con condiciones iguales o similares
- Enviar Informe de Investigación a la SRT con:
  - Árbol de causas
  - Evaluación de riesgos
  - Medidas de control recomendadas
  - Localizaciones similares detectadas
  - Plazos de ejecución

### Paso 2 — Recomendaciones de medidas correctivas

- La ART fija un plazo acordado con el empleador (fecha desde)
- Las medidas deben:
  - Priorizar eliminación del riesgo sobre protección
  - Ser integrales (ej. pausas, horarios)
  - No generar nuevos riesgos
  - Aplicarse idénticamente en localizaciones similares en el mismo plazo

### Paso 3 — Primera verificación post-medidas

- Dentro de los 3 días HÁBILES de vencido el plazo acordado (fecha hasta)
- La ART visita el lugar del accidente
- Verifica que los riesgos estén eliminados o controlados
- Notificación de incumplimiento: dentro de las 24 horas de la visita
- No hay estadio de control: se informa a la SRT sin más trámite

### Paso 4 — Verificación en localizaciones similares

- Dentro de los 7 días de vencido el plazo acordado (fecha hasta)
- La ART visita las otras áreas de riesgo similar
- Notificación de incumplimiento: dentro de las 24 horas

### Paso 5 — Segunda verificación (Seguimiento 6 meses)

- A los 6 meses del accidente (± 15 días) — fecha desde/hasta
- La ART inspecciona TODAS las localizaciones involucradas
- Verifica que las medidas se mantienen en el tiempo
- Si no son permanentes: notifica a la SRT en 24 horas

### Paso 6 — Verificación final (Seguimiento 12 meses)

- A los 12 meses del accidente (± 15 días) — fecha desde/hasta
- Si las medidas son permanentes:
  → ART comunica a la SRT exclusión del empleador dentro de las 72 horas
- Si no son permanentes:
  → ART notifica a la SRT en 24 horas para que intervenga la ATL
- Regla mínima: ningún empleador puede salir del PRAM antes de cumplido
  1 año desde su incorporación

---

## Cuadro de plazos completo (CORRIGE inputs anteriores)

| Tarea | Desde | Grave | PRAM |
|---|---|---|---|
| Investigación del siniestro | Fecha ROAM | +20 días corridos | 72hs (CABA/GBA hasta 100km del km0) / 7 días (resto del país) |
| Denuncia falta firma representante trabajadores | Fecha de la investigación | +5 días hábiles | +5 días hábiles |
| Verificación de recomendaciones | Fecha de regularización empleador | 30 días corridos | +3 días hábiles |
| Verificación en ubicaciones similares | Fecha de regularización empleador | No aplica | +7 días |
| Verificación 6 meses | Fecha ROAM | No aplica | 6 meses (± 15 días) fecha desde/hasta |
| Verificación 12 meses | Fecha ROAM | No aplica | 12 meses (± 15 días) fecha desde/hasta |

> IMPORTANTE: Todos los plazos deben ser parametrizables en el sistema.

---

## Documentación obligatoria por tipo

| Documento | Accidente grave | PRAM |
|---|---|---|
| Informe de Investigación (Árbol de Causas) | Sí | Sí |
| Evaluación de riesgos del puesto | No (opcional) | Sí (obligatorio) |
| Medidas de control y fechas límite | Sí | Sí |
| Relevamiento de localizaciones similares | No | Sí |
| Constancia de verificación de recomendaciones (3 y 7 días) | No | Sí |
| Constancia de verificación de recomendaciones a 6 meses | No | Sí |
| Constancia de verificación de recomendaciones a 12 meses | No | Sí |

---

## Regla especial — Accidentes graves (3 seguimientos mínimos)

Todas las investigaciones de accidentes graves deben contar con al menos
3 fechas de seguimiento. Si el preventor indica menos, el sistema debe
generar las suficientes con fecha desde/hasta principio y fin de mes.

---

## Correcciones a inputs anteriores

### Corrige 01-normativa-srt-pram.md y 04-reunion-2026-06-16.md:

1. Plazo de investigación NO es 20 días fijo para PRAM:
   - CABA/GBA (hasta 100km del km0): 72 horas
   - Resto del país: 7 días
   - Los 20 días corridos aplican solo a accidentes GRAVES

2. Notificación de incumplimiento: 24 horas (no 72 horas como
   indica la Res. 1392/2005) — prevalece criterio del cliente

3. Verificación en localizaciones similares es una visita SEPARADA
   con su propio plazo (7 días), no parte de la verificación post-medidas.
   Esto agrega un 6° tipo de visita para PRAM:
   - Investigación inicial
   - Visitas adicionales de investigación
   - Verificación post-medidas (3 días hábiles)
   - Verificación localizaciones similares (7 días)  ← NUEVA
   - Seguimiento 6 meses (± 15 días)
   - Seguimiento 12 meses / visita final (± 15 días)

4. Exclusiones del PRAM: accidentes in itinere y por robo/asalto
   con armas NO activan PRAM (no estaba documentado antes)
