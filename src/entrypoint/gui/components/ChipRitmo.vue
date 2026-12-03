<!-- Etiqueta con el ritmo de una canción, coloreada por su familia (capa entrypoint/gui). -->
<script setup lang="ts">
import { computed } from 'vue';
import { colorDeRitmo } from '../composables/colorRitmo';

const props = defineProps<{ ritmo: string | null }>();

const familia = computed(() => colorDeRitmo(props.ritmo));
// Las canciones antiguas pueden no tener ritmo: se muestra un texto fijo en vez de dejar el chip vacío.
const texto = computed(() => props.ritmo?.trim() || 'Sin ritmo');
</script>

<template>
  <span class="chip" :class="familia">{{ texto }}</span>
</template>

<style scoped>
.chip {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
}
.violeta {
  background: #2e1065;
  color: #ddd6fe;
}
.rosa {
  background: #500724;
  color: #fbcfe8;
}
.turquesa {
  background: #134e4a;
  color: #99f6e4;
}
.ambar {
  background: #451a03;
  color: #fde68a;
}
.gris {
  background: #2a2440;
  color: #d4d4d8;
}
</style>
