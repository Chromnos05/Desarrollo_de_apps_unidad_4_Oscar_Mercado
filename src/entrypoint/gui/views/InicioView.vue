<!-- Pantalla de inicio: saludo, total de canciones y accesos rápidos (capa entrypoint/gui). -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  IonButton, IonCard, IonCardContent, IonContent, IonIcon, IonPage, IonText, onIonViewWillEnter,
} from '@ionic/vue';
import { addCircleOutline, barChartOutline, musicalNotesOutline } from 'ionicons/icons';
import { useRouter } from 'vue-router';
import type { SessionResponse } from '../../../application/dto/responses/responses';
import EncabezadoMarca from '../components/EncabezadoMarca.vue';
import AvisoPeticion from '../components/AvisoPeticion.vue';
import { useApplication } from '../context';
import { usePeticion } from '../composables/usePeticion';
import { avisar } from '../composables/avisos';
import { useAgitado } from '../composables/useAgitado';

const { auth, canciones } = useApplication();
const router = useRouter();
const carga = usePeticion();

// La sesión no es reactiva: se relee al entrar para reflejar cambios hechos en Perfil.
const sesion = ref<SessionResponse | null>(auth.sesionActual());
const total = ref<number | null>(null);

const primerNombre = computed(() => sesion.value?.usuario.nombre.trim().split(/\s+/)[0] ?? '');

async function cargarTotal() {
  await carga.ejecutar(async () => {
    total.value = (await canciones.listar()).length;
  });
}

onIonViewWillEnter(() => {
  sesion.value = auth.sesionActual();
  return cargarTotal();
});

useAgitado(async () => {
  await avisar('Actualizando lista…', 'success');
  await cargarTotal();
});

// No se borra la sesión: así el login puede ofrecer la huella para volver a entrar.
async function salir() {
  await router.replace('/login');
}
</script>

<template>
  <IonPage>
    <EncabezadoMarca titulo="Inicio" />
    <IonContent class="ion-padding">
      <h1 class="saludo">Hola, {{ primerNombre }} 👋</h1>
      <p class="correo">{{ sesion?.usuario.email }}</p>

      <AvisoPeticion :error="carga.error.value" :lento="carga.lento.value" />

      <IonCard class="total">
        <IonCardContent>
          <span class="cifra" aria-live="polite">{{ total ?? '—' }}</span>
          <span>{{ total === 1 ? 'canción registrada' : 'canciones registradas' }}</span>
        </IonCardContent>
      </IonCard>

      <IonButton expand="block" router-link="/tabs/canciones">
        <IonIcon slot="start" :icon="musicalNotesOutline" />
        Canciones
      </IonButton>
      <IonButton expand="block" color="secondary" router-link="/tabs/canciones/nueva">
        <IonIcon slot="start" :icon="addCircleOutline" />
        Nueva canción
      </IonButton>
      <IonButton expand="block" color="tertiary" router-link="/tabs/reportes">
        <IonIcon slot="start" :icon="barChartOutline" />
        Reportes
      </IonButton>

      <IonText color="medium"><p class="ayuda">Agita el celular para actualizar las listas</p></IonText>

      <IonButton expand="block" fill="outline" color="medium" @click="salir">Salir</IonButton>
      <IonText color="medium"><p class="ayuda">Podrás volver con tu huella</p></IonText>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.saludo {
  margin: 8px 0 0;
  color: var(--ion-color-primary);
}
.correo {
  margin: 4px 0 16px;
  color: var(--ion-color-medium);
}
.total ion-card-content {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.cifra {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--ion-color-primary);
}
.ayuda {
  margin: 8px 0 16px;
  text-align: center;
}
</style>
