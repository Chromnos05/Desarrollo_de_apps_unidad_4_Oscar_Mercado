<!-- Barras de ecualizador decorativas que suben y bajan (capa entrypoint/gui). -->
<script setup lang="ts">
defineProps<{ barras: number }>();
</script>

<template>
  <!-- Es solo adorno: se oculta a los lectores de pantalla. -->
  <div class="ecualizador" aria-hidden="true">
    <span
      v-for="n in barras"
      :key="n"
      class="barra"
      :class="n % 2 === 1 ? 'rosa' : 'turquesa'"
      :style="{ animationDelay: `${((n * 3) % 7) * -143}ms` }"
    ></span>
  </div>
</template>

<style scoped>
.ecualizador {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 24px;
}
.barra {
  width: 4px;
  height: 100%;
  border-radius: 2px;
  transform-origin: bottom;
  /* Estado final con movimiento reducido (la regla global quita la animación): barras a media altura. */
  transform: scaleY(0.6);
  /* Cada ciclo dura 1 s; el desfase negativo de cada barra evita que suban todas a la vez. */
  animation: ecualiza 1s ease-in-out infinite;
}
.rosa {
  background: var(--mus-rosa);
}
.turquesa {
  background: var(--mus-turquesa);
}

@keyframes ecualiza {
  0%,
  100% {
    transform: scaleY(0.25);
  }
  50% {
    transform: scaleY(1);
  }
}
</style>
