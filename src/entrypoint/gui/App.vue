<!-- Componente raíz de la interfaz (capa entrypoint/gui): contenedor de Ionic. -->
<script setup lang="ts">
import { IonApp, IonContent, IonPage } from '@ionic/vue';
</script>

<template>
  <IonApp>
    <IonPage>
      <IonContent class="ion-padding">MusicApp</IonContent>
    </IonPage>
  </IonApp>
</template>
