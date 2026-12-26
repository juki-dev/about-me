---
title: 'Microfrontends: formas de construirlos y en qué se diferencian'
date: 2026-12-26
excerpt: Seis formas de integrar microfrontends y lo que cuesta cada una.
tags: [Arquitectura, Full-stack]
image: null
---

Un microfrontend es una parte de la interfaz que un equipo puede desarrollar
y desplegar de forma independiente. Lo que separa un enfoque de otro es
cuándo y dónde se unen las piezas: al compilar, en el servidor o en el
navegador.

## 1. Los paquetes npm sacrifican el despliegue independiente

Cada microfrontend se publica como paquete y la aplicación principal lo
instala y lo compila junto con el resto. Es un camino simple, que permite
verificar tipos y optimizar el bundle. El costo es que cambiar una parte
obliga a recompilar y desplegar la aplicación principal, así que la
independencia de despliegue se pierde.

## 2. Los iframes aíslan muy bien e integran mal

Cada microfrontend es una aplicación completa embebida en la página, que se
comunica con `postMessage`. El aislamiento de estilos y JavaScript es muy
fuerte, útil para integrar aplicaciones heredadas o de terceros. A cambio, el
diseño responsive, la navegación y la comunicación se complican, y cada
iframe carga sus propias dependencias.

## 3. Web Components es un estándar, no una solución completa

Cada equipo expone elementos HTML personalizados (Custom Elements), con
Shadow DOM de forma opcional para encapsular estilos.

```html
<carrito-compras usuario="123"></carrito-compras>
```

Al ser un estándar del navegador, no depende de un framework. Sin embargo, no
resuelve por sí solo cómo cargar el código remoto ni cómo compartir
dependencias.

## 4. single-spa orquesta varias aplicaciones en una página

Es un orquestador que monta y desmonta aplicaciones según la ruta o el
estado, y permite mezclar React, Vue o Angular. Encaja bien en la migración
gradual de un frontend heredado. En contra, añade una capa de configuración y
ciclos de vida que puede sobrar cuando todo usa el mismo framework.

## 5. Module Federation comparte código en tiempo de ejecución

Una aplicación (host) carga en runtime módulos expuestos por otras (remotes)
y puede compartir dependencias con ellas. Existe en Webpack y, mediante
plugins, en otros empaquetadores. Ofrece una experiencia de SPA nativa,
despliegues independientes y menos código duplicado, pero las versiones
compartidas exigen cuidado y el aislamiento de estilos es manual.

## 6. Componer en el servidor o por rutas favorece la carga inicial

El servidor o el edge arma la página con fragmentos, o una aplicación
distinta sirve cada ruta, como en Multi-Zones de Next.js. El rendimiento
inicial y el SEO son buenos, y separar por rutas es muy sencillo. El límite
es que pasar de una zona a otra implica recargar la página, y componer
fragmentos exige más infraestructura.

## La diferencia de fondo está en dónde se integra

La siguiente tabla es una valoración orientativa: el resultado depende mucho
de la implementación.

| Enfoque | Dónde se integra | Despliegue independiente | Aislamiento | Complejidad |
| --- | --- | --- | --- | --- |
| Paquetes npm | Compilación | No | Bajo | Baja |
| Iframes | Navegador | Sí | Alto | Baja |
| Web Components | Navegador | Sí, si se cargan en runtime | Medio | Media |
| single-spa | Navegador | Sí | Bajo a medio | Media a alta |
| Module Federation | Navegador (también SSR) | Sí | Bajo | Media a alta |
| Servidor o rutas | Servidor o edge | Sí | Medio a alto | Baja por rutas, alta por fragmentos |

## El contexto del equipo decide, no la técnica

Con un solo equipo, probablemente no hacen falta microfrontends: un monolito
modular basta. Con varios equipos sobre el mismo framework, la opción es
Module Federation; en una migración desde un sistema heredado o con varios
frameworks, single-spa. Los iframes quedan para contenido de terceros o
aislamiento estricto, Web Components para componentes reutilizables entre
tecnologías y la separación por rutas para secciones poco conectadas o con
mucho peso del SEO.

Los enfoques no son excluyentes: single-spa puede orquestar mientras Module
Federation comparte el código. Para ampliar el tema están el artículo de
[Wikipedia](https://en.wikipedia.org/wiki/Micro_frontend), el recorrido de
[freeCodeCamp](https://www.freecodecamp.org/news/how-microfrontends-work-iframes-to-module-federation/)
desde iframes hasta Module Federation y el panorama de
[Slalom Build](https://medium.com/slalom-build/micro-frontends-state-of-the-craft-f5f86a3ca1c2).
