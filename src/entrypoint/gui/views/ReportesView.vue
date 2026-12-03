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
      <IonToolbar class="barra">
        <IonTitle>Reportes</IonTitle>
      </IonToolbar>
      <IonToolbar class="barra">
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

<style scoped>
/* Misma barra oscura que EncabezadoMarca. */
.barra {
  --background: var(--mus-superficie);
  --color: var(--ion-text-color);
}
/* El segmento va sobre fondo realzado; el elegido se marca en violeta para que se distinga. */
ion-segment {
  --background: var(--mus-realce);
}
ion-segment-button {
  --color: var(--mus-texto-2);
  --color-checked: var(--ion-text-color);
  --indicator-color: var(--mus-violeta);
}
</style>
