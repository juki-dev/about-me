---
title: "Microfrontends: formas de construirlos y en qué se diferencian"
date: 2026-12-26
excerpt: Seis maneras de unir microfrontends y cuándo conviene cada una.
tags: [Arquitectura, Full-stack]
image: null
---

Microfrontends suena a una sola técnica, pero son varias familias que se
parecen poco entre sí. La diferencia de fondo está en cuándo y dónde se unen
las piezas: al compilar, en el servidor o en el navegador.

## 1. Los paquetes npm son simples, pero atan el despliegue

Cada microfrontend se publica como paquete y la aplicación principal lo
instala y compila junto con el resto. Es la opción más sencilla: permite
verificar tipos y optimizar el bundle completo. El costo es que cambiar una
parte obliga a recompilar y desplegar la aplicación principal, así que se
pierde justo la independencia de despliegue que motivó la división.

## 2. Un iframe aísla todo, también lo que conviene compartir

Cada microfrontend es una aplicación completa embebida en la página, y se
comunica con `postMessage`. El aislamiento de estilos y JavaScript es el más
fuerte de todos, lo que lo hace útil para integrar aplicaciones heredadas o
de terceros. A cambio, el diseño responsive, la navegación y la comunicación
se complican, y cada iframe carga sus propias dependencias.

## 3. Web Components definen la pieza, no cómo llega

Cada equipo expone elementos HTML personalizados, opcionalmente con Shadow
DOM para encapsular estilos, como un `<carrito-compras>` que cualquier
página puede usar. Es un estándar del navegador y no depende de un
framework. Lo que no resuelve por sí solo es cómo cargar el código remoto ni
cómo compartir dependencias: eso queda en manos de otra capa.

## 4. single-spa sirve para migrar, no para todo

single-spa es un orquestador que monta y desmonta varias aplicaciones en la
misma página según la ruta o el estado, y permite mezclar React, Vue o
Angular. Encaja muy bien en la migración gradual de un frontend heredado.
Si todo usa el mismo framework, la capa de configuración y ciclos de vida
que añade puede sobrar.

## 5. Module Federation comparte dependencias en runtime

Una aplicación host carga en tiempo de ejecución módulos expuestos por otras
aplicaciones remotes y puede compartir dependencias entre ellas. Existe en
Webpack y en otros empaquetadores mediante plugins. Da una experiencia de
SPA nativa con despliegues independientes y menos código duplicado, pero
exige cuidar las versiones compartidas, y el aislamiento de estilos es
manual.

## 6. Componer en el servidor favorece el SEO, no la navegación

El servidor o el edge arma la página con fragmentos, o cada ruta la sirve
una aplicación distinta, como Multi-Zones en Next.js. El rendimiento inicial
y el SEO salen ganando, y separar por rutas es muy sencillo. El precio es
que pasar de una zona a otra implica recargar la página, y componer
fragmentos exige más infraestructura.

Ninguno de estos enfoques es el correcto por defecto. Para un solo equipo,
un monolito modular suele bastar, y cuando no, los enfoques se combinan:
single-spa para orquestar y Module Federation para compartir código.
