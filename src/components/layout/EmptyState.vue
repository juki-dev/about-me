<script setup lang="ts">
import BlueprintFrame from './BlueprintFrame.vue'
import { resolvePublicAsset } from '../../utils/assets'

// Shown by every project or blog listing that has no entries yet. The
// illustration carries the "under construction" lettering, so the text below
// it only says what is missing.
defineProps<{
  message: string
}>()

const illustration = resolvePublicAsset('images/logo/empty_state.jpeg')!
</script>

<template>
  <div class="empty-state">
    <BlueprintFrame tag="figure">
      <!-- width/height reserve the space while the image loads. -->
      <img
        :src="illustration"
        alt="Un oso con casco revisa un plano en una obra. ¡Estamos en construcción! Muy pronto podrás explorar los blogs y proyectos."
        width="2752"
        height="1536"
        loading="lazy"
      />
    </BlueprintFrame>
    <p class="empty-state-message text-muted">{{ message }}</p>
  </div>
</template>

<style scoped>
.empty-state {
  max-width: 720px;
  margin: 0 auto;
  text-align: center;
}
.empty-state img {
  width: 100%;
  height: auto;
}
.empty-state-message {
  margin: var(--space-4) 0 0;
}
</style>
