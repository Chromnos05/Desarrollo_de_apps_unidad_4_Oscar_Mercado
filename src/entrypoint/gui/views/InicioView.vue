<!-- Pantalla de inicio: saludo, total de canciones y accesos rápidos (capa entrypoint/gui). -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  IonButton, IonContent, IonIcon, IonPage, IonText, onIonViewWillEnter,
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
import { useContador } from '../composables/contador';
import DiscoGiratorio from '../components/DiscoGiratorio.vue';
import Ecualizador from '../components/Ecualizador.vue';

const { auth, canciones } = useApplication();
const router = useRouter();
const carga = usePeticion();

// La sesión no es reactiva: se relee al entrar para reflejar cambios hechos en Perfil.
const sesion = ref<SessionResponse | null>(auth.sesionActual());
const total = ref<number | null>(null);

// La cifra sube hasta el total; el plural se decide con el total real para que la palabra no parpadee.
const cifra = useContador(total);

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
      <section class="resumen">
        <DiscoGiratorio :tamano="56" />
        <div>
          <h1 class="saludo">Hola, {{ primerNombre }}</h1>
          <p class="total">
            <!-- La cifra animada cambia decenas de veces: se oculta a los lectores y se anuncia solo el total final. -->
            <span class="cifra brilla" aria-hidden="true">{{ cifra ?? '—' }}</span>
            <!-- La región viva existe desde el inicio y solo cambia su texto: una región insertada ya llena puede no anunciarse. -->
            <span class="solo-lector" aria-live="polite">{{ total !== null ? `${total} ${total === 1 ? 'canción' : 'canciones'}` : '' }}</span>
            <span aria-hidden="true">{{ total === 1 ? 'canción' : 'canciones' }}</span>
          </p>
        </div>
      </section>
      <Ecualizador :barras="7" />
      <p class="correo">{{ sesion?.usuario.email }}</p>

      <AvisoPeticion :error="carga.error.value" :lento="carga.lento.value" />

      <IonButton class="acceso entra" style="--orden: 0" expand="block" router-link="/tabs/canciones">
        <IonIcon slot="start" class="icono violeta" :icon="musicalNotesOutline" />
        Canciones
      </IonButton>
      <IonButton class="acceso entra" style="--orden: 1" expand="block" router-link="/tabs/canciones/nueva">
        <IonIcon slot="start" class="icono rosa" :icon="addCircleOutline" />
        Nueva canción
      </IonButton>
      <IonButton class="acceso entra" style="--orden: 2" expand="block" router-link="/tabs/reportes">
        <IonIcon slot="start" class="icono turquesa" :icon="barChartOutline" />
        Reportes
      </IonButton>

      <IonText color="medium"><p class="ayuda">Agita el celular para actualizar las listas</p></IonText>

      <IonButton expand="block" fill="outline" color="medium" @click="salir">Salir</IonButton>
      <IonText color="medium"><p class="ayuda">Podrás volver con tu huella</p></IonText>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.resumen {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 8px 0 12px;
}
.saludo {
  margin: 0;
  font-size: 1.5rem;
}
.total {
  margin: 4px 0 0;
  color: var(--mus-texto-2);
}
.cifra {
  font-size: 2.5rem;
  font-weight: 500;
  color: var(--mus-rosa);
}
.correo {
  margin: 12px 0 16px;
  color: var(--mus-texto-2);
}
/* Accesos como filas oscuras: el color vive solo en el icono. */
.acceso {
  --background: var(--mus-superficie);
  --background-activated: var(--mus-realce);
  --background-hover: var(--mus-realce);
  --color: var(--ion-text-color);
  --border-radius: 14px;
  margin: 0 0 10px;
  text-transform: none;
}
.icono {
  font-size: 1.5rem;
}
.violeta {
  color: var(--mus-violeta);
}
.rosa {
  color: var(--mus-rosa);
}
.turquesa {
  color: var(--mus-turquesa);
}
.ayuda {
  margin: 8px 0 16px;
  text-align: center;
}
</style>
