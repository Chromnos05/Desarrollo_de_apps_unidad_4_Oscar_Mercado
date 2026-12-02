<!-- Componente raíz de la interfaz (capa entrypoint/gui): contenedor de Ionic con la salida de rutas. -->
<script setup lang="ts">
import { IonApp, IonRouterOutlet } from '@ionic/vue';
</script>

<template>
  <IonApp>
    <IonRouterOutlet />
  </IonApp>
</template>
