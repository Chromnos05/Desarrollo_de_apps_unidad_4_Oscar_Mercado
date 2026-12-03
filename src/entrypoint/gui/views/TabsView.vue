<!-- Marco con las cuatro pestañas principales (capa entrypoint/gui). -->
<script setup lang="ts">
import { IonIcon, IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/vue';
import { barChartOutline, homeOutline, musicalNotesOutline, personCircleOutline } from 'ionicons/icons';

// La plantilla debe tener IonPage como única raíz: sin él Ionic no puede hacer la
// transición al salir de las pestañas (por ejemplo, al cerrar sesión e ir a /login).
</script>

<template>
  <IonPage>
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
  </IonPage>
</template>
