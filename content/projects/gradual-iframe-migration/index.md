---
title: Gradual Iframe Migration
kicker: Web app
description: Migración por partes de un frontend heredado, aislado dentro de un iframe.
tags: [Arquitectura, Full-stack]
image: null
order: 1
repoUrl: null
liveUrl: null
---

## El problema

Una página de administración sobre un frontend heredado debía pasar a una
aplicación nueva sin reescribirlo todo de una vez. El módulo de reportes
dependía de estilos y scripts globales que chocaban con el código nuevo, y la
migración no podía detener el sistema. El escenario es ficticio y sirve como
ejemplo.

## La solución

Diseñé la aplicación nueva como contenedor (shell) que carga el módulo
heredado de reportes dentro de un iframe, de modo que cada parte conserva su
propio DOM, CSS y JavaScript. Ambas se comunican con `postMessage` y validan
siempre el origen: el módulo avisa cuando está listo e informa su altura, y
el contenedor responde con el filtro y ajusta el tamaño del marco. El sandbox
supone orígenes distintos, porque con un mismo origen la combinación de
`allow-scripts` y `allow-same-origin` permitiría al contenido quitárselo.

- Autenticación única (SSO) para la sesión, sin tokens en la URL.
- URL en manos del contenedor, con la ruta sincronizada por mensajes.
- Variables de diseño compartidas entre ambas aplicaciones.
- Restricción de quién puede embeber el módulo con `frame-ancestors`.

## Resultado

El resultado esperado es entregar partes nuevas sin detener el sistema, con
el código heredado aislado mientras se reemplaza pantalla por pantalla, hasta
retirar el iframe y apagar el módulo antiguo.
