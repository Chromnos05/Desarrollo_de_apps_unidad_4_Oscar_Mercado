<!-- Pantalla de Reportes: alterna entre reportes de canciones y de usuarios (capa entrypoint/gui). -->
<script setup lang="ts">
import { ref } from 'vue';
import { IonContent, IonPage, IonSegment, IonSegmentButton, IonToolbar, IonLabel } from '@ionic/vue';
import EncabezadoMarca from '../components/EncabezadoMarca.vue';
import ReportesCanciones from '../components/ReportesCanciones.vue';
import ReportesUsuarios from '../components/ReportesUsuarios.vue';

const segmento = ref<'canciones' | 'usuarios'>('canciones');
</script>

<template>
  <IonPage>
    <EncabezadoMarca titulo="Reportes">
      <template #extra>
        <IonToolbar>
          <IonSegment v-model="segmento">
            <IonSegmentButton value="canciones"><IonLabel>Canciones</IonLabel></IonSegmentButton>
            <IonSegmentButton value="usuarios"><IonLabel>Usuarios</IonLabel></IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </template>
    </EncabezadoMarca>
    <IonContent>
      <!-- v-show conserva los resultados al cambiar de segmento. -->
      <div v-show="segmento === 'canciones'"><ReportesCanciones /></div>
      <div v-show="segmento === 'usuarios'"><ReportesUsuarios /></div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
/* El segmento va sobre fondo realzado; el elegido se marca en violeta para que se distinga. */
ion-segment {
  --background: var(--mus-realce);
}
ion-segment-button {
  --color: #a39dbb;
  --color-checked: var(--ion-text-color);
  --indicator-color: var(--mus-violeta);
}
</style>
