<!-- Logo recortado en círculo que gira como un disco (capa entrypoint/gui). Reutiliza la clase global .gira. -->
<script setup lang="ts">
defineProps<{ tamano: number }>();
</script>

<template>
  <img
    class="disco gira"
    src="/logo.png"
    alt=""
    :style="{ width: `${tamano}px`, height: `${tamano}px` }"
  />
</template>

<style scoped>
.disco {
  border-radius: 50%;
  border: 2px solid var(--mus-rosa);
  /* "cover" evita que el logo se deforme al recortarlo en círculo. */
  object-fit: cover;
  flex-shrink: 0;
  box-sizing: border-box;
}
</style>
