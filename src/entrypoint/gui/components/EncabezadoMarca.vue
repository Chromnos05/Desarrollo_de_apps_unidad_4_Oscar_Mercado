<!-- Encabezado con barra oscura y el disco giratorio de MusicApp (capa entrypoint/gui). -->
<script setup lang="ts">
import { IonHeader, IonTitle, IonToolbar } from '@ionic/vue';
import DiscoGiratorio from './DiscoGiratorio.vue';

defineProps<{ titulo: string }>();
</script>

<template>
  <IonHeader>
    <IonToolbar class="marca">
      <span slot="start" class="logo"><DiscoGiratorio :tamano="32" /></span>
      <IonTitle>{{ titulo }}</IonTitle>
      <slot name="fin" />
    </IonToolbar>
    <!-- Barras adicionales bajo el título (por ejemplo, el segmento de Reportes). -->
    <slot name="extra" />
  </IonHeader>
</template>

<style scoped>
.marca {
  --background: var(--mus-superficie);
  --color: var(--ion-text-color);
}
.logo {
  display: flex;
  margin-inline: 12px 4px;
}
</style>
