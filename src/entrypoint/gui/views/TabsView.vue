<!-- Marco con las cuatro pestañas principales (capa entrypoint/gui). -->
<script setup lang="ts">
import { IonIcon, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/vue';
import { barChartOutline, homeOutline, musicalNotesOutline, personCircleOutline } from 'ionicons/icons';
</script>

<template>
  <IonTabs>
    <IonRouterOutlet />
    <IonTabBar slot="bottom">
      <IonTabButton tab="inicio" href="/tabs/inicio">
        <IonIcon :icon="homeOutline" />
        <IonLabel>Inicio</IonLabel>
      </IonTabButton>
      <IonTabButton tab="canciones" href="/tabs/canciones">
        <IonIcon :icon="musicalNotesOutline" />
        <IonLabel>Canciones</IonLabel>
      </IonTabButton>
      <IonTabButton tab="reportes" href="/tabs/reportes">
        <IonIcon :icon="barChartOutline" />
        <IonLabel>Reportes</IonLabel>
      </IonTabButton>
      <IonTabButton tab="perfil" href="/tabs/perfil">
        <IonIcon :icon="personCircleOutline" />
        <IonLabel>Perfil</IonLabel>
      </IonTabButton>
    </IonTabBar>
  </IonTabs>
</template>
