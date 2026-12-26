<script setup lang="ts">
import BlueprintFrame from './BlueprintFrame.vue'
import { resolvePublicAsset } from '../../utils/assets'

// Shared 404 screen: unknown routes, missing blog posts and missing projects
// all render it, changing only the heading and the message. The illustration
// already carries the "404" lettering, so it is not repeated as text.
defineProps<{
  title: string
  message: string
}>()

const illustration = resolvePublicAsset('images/logo/placeholder.jpeg')!
</script>

<template>
  <div class="not-found">
    <BlueprintFrame tag="figure" class="not-found-figure">
      <!-- width/height reserve the space while the image loads. -->
      <img
        :src="illustration"
        alt="Un oso con mochila revisa un mapa junto a un 404 gigante. ¡Uy! Te has salido del camino: página no encontrada."
        width="2752"
        height="1536"
      />
    </BlueprintFrame>

    <h1>{{ title }}</h1>
    <p class="text-muted">{{ message }}</p>

    <div class="not-found-actions">
      <RouterLink class="btn btn-secondary" :to="{ name: 'blog' }">Ir al blog</RouterLink>
      <RouterLink class="btn btn-secondary" :to="{ name: 'projects' }">Ir a proyectos</RouterLink>
      <RouterLink class="btn btn-ghost" :to="{ name: 'home' }">Volver al inicio</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  padding: var(--space-8) var(--space-4);
  max-width: 860px;
  margin: 0 auto;
  text-align: center;
}
.not-found-figure {
  margin-bottom: var(--space-6);
}
.not-found-figure img {
  width: 100%;
  height: auto;
}
.not-found-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
}
</style>
