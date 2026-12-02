<!-- Encabezado con degradado violeta a rosa y el logo de MusicApp (capa entrypoint/gui). -->
<script setup lang="ts">
import { IonHeader, IonTitle, IonToolbar } from '@ionic/vue';

defineProps<{ titulo: string }>();
</script>

<template>
  <IonHeader>
    <IonToolbar class="marca">
      <img slot="start" class="logo" src="/logo.png" alt="" />
      <IonTitle>{{ titulo }}</IonTitle>
      <slot name="fin" />
    </IonToolbar>
  </IonHeader>
</template>

<style scoped>
.marca {
  --background: linear-gradient(90deg, var(--ion-color-primary), var(--ion-color-secondary));
  --color: #ffffff;
}
.logo {
  width: 32px;
  height: 32px;
  margin-inline: 12px 4px;
  border-radius: 8px;
}
</style>
