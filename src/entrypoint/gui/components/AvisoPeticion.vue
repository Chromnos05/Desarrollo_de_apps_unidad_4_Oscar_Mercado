<!-- Muestra el error de una petición y el aviso de servidor lento (capa entrypoint/gui). -->
<script setup lang="ts">
import { IonText } from '@ionic/vue';

defineProps<{ error: string; lento: boolean }>();
</script>

<template>
  <!-- role="alert" hace que los lectores de pantalla anuncien el error al aparecer. -->
  <IonText v-if="error" color="danger" role="alert"><p class="aviso">{{ error }}</p></IonText>
  <!-- El servidor gratuito "duerme" y la primera llamada tarda: se explica en vez de dejar la pantalla muda. -->
  <IonText v-if="lento" color="medium"><p class="aviso">Conectando con el servidor… la primera vez puede tardar unos segundos.</p></IonText>
</template>

<style scoped>
.aviso {
  margin: 8px 0;
}
</style>
