<!-- Pantalla de Reportes: alterna entre reportes de canciones y de usuarios (capa entrypoint/gui). -->
<script setup lang="ts">
import { ref } from 'vue';
import { IonContent, IonHeader, IonPage, IonSegment, IonSegmentButton, IonTitle, IonToolbar, IonLabel } from '@ionic/vue';
import ReportesCanciones from '../components/ReportesCanciones.vue';
import ReportesUsuarios from '../components/ReportesUsuarios.vue';

const segmento = ref<'canciones' | 'usuarios'>('canciones');
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar color="primary">
        <IonTitle>Reportes</IonTitle>
      </IonToolbar>
      <IonToolbar>
        <IonSegment v-model="segmento">
          <IonSegmentButton value="canciones"><IonLabel>Canciones</IonLabel></IonSegmentButton>
          <IonSegmentButton value="usuarios"><IonLabel>Usuarios</IonLabel></IonSegmentButton>
        </IonSegment>
      </IonToolbar>
    </IonHeader>
    <IonContent>
      <!-- v-show conserva los resultados al cambiar de segmento. -->
      <div v-show="segmento === 'canciones'"><ReportesCanciones /></div>
      <div v-show="segmento === 'usuarios'"><ReportesUsuarios /></div>
    </IonContent>
  </IonPage>
</template>
