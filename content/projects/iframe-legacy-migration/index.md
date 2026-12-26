---
title: Iframe Legacy Migration
kicker: Web app
description: Caso de ejemplo de migración gradual de un frontend heredado con un iframe.
tags: [Arquitectura, Full-stack]
image: null
order: 1
repoUrl: null
liveUrl: null
---

## El problema

Un panel de administración construido sobre un frontend heredado tenía que
pasar a una aplicación nueva sin reescribirse de una sola vez. El módulo de
reportes dependía de estilos y scripts globales que chocaban con el código
nuevo, así que ponerlos en la misma página rompía alguna de las dos partes.

## La solución

La propuesta convierte la aplicación nueva en un contenedor (shell) que
carga el módulo heredado de reportes dentro de un iframe, en un origen
distinto. Cada parte conserva su propio DOM, CSS y JavaScript, y las dos se
coordinan con un contrato de mensajes por `postMessage` mientras los
reportes se migran pantalla por pantalla.

- Aislamiento completo de estilos y scripts entre lo nuevo y lo heredado.
- Mensajes con validación de `origin` y de la ventana que los envía.
- Altura del iframe ajustada por el propio módulo con `ResizeObserver`.
- Ruta controlada por el contenedor y embebido limitado con
  `frame-ancestors`.

## Resultado

Es un escenario de ejemplo, así que no hay cifras medidas: el resultado
esperado es entregar pantallas nuevas sin detener el sistema, con el código
heredado aislado mientras se reemplaza. El iframe se retira cuando migra el
último reporte y el módulo heredado se apaga.
