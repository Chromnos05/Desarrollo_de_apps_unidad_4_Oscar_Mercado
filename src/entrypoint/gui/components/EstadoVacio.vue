<!-- Mensaje con ícono para listas sin resultados o pantallas sin datos (capa entrypoint/gui). -->
<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { musicalNotesOutline } from 'ionicons/icons';

withDefaults(defineProps<{ mensaje: string; icono?: string }>(), { icono: musicalNotesOutline });
</script>

<template>
  <div class="estado-vacio">
    <IonIcon :icon="icono" />
    <p>{{ mensaje }}</p>
  </div>
</template>

<style scoped>
.estado-vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 48px 24px;
  text-align: center;
  color: var(--ion-color-medium);
}
.estado-vacio ion-icon {
  font-size: 56px;
  color: var(--ion-color-primary-tint);
}
</style>
