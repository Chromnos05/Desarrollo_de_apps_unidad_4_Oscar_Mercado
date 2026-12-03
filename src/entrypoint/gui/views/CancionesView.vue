<!-- Lista de canciones con búsqueda local, refresco y scroll infinito (capa entrypoint/gui). -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  IonContent, IonFab, IonFabButton, IonIcon, IonInfiniteScroll, IonInfiniteScrollContent, IonList,
  IonPage, IonRefresher, IonRefresherContent, IonSearchbar, IonSpinner, onIonViewWillEnter,
} from '@ionic/vue';
import { add } from 'ionicons/icons';
import type { CancionResponse } from '../../../application/dto/responses/responses';
import EncabezadoMarca from '../components/EncabezadoMarca.vue';
import AvisoPeticion from '../components/AvisoPeticion.vue';
import EstadoVacio from '../components/EstadoVacio.vue';
import FilaCancion from '../components/FilaCancion.vue';
import { useApplication } from '../context';
import { usePeticion } from '../composables/usePeticion';
import { filtrarCanciones } from '../composables/filtrarCanciones';

/** Tamaño del bloque del scroll infinito. */
const BLOQUE = 20;

const { canciones } = useApplication();
const carga = usePeticion();

const todas = ref<CancionResponse[]>([]);
const cargada = ref(false);
const busqueda = ref('');
const visibles = ref(BLOQUE);

const filtradas = computed(() => filtrarCanciones(todas.value, busqueda.value));
const mostradas = computed(() => filtradas.value.slice(0, visibles.value));

async function cargar() {
  await carga.ejecutar(async () => {
    todas.value = await canciones.listar();
    cargada.value = true;
    visibles.value = BLOQUE;
  });
}

// Al volver del formulario la pantalla sigue en memoria: se recarga cada vez que entra.
onIonViewWillEnter(cargar);

async function refrescar(ev: CustomEvent) {
  await cargar();
  (ev.target as HTMLIonRefresherElement).complete();
}

function cambiarBusqueda(ev: CustomEvent) {
  busqueda.value = (ev.detail.value ?? '') as string;
  visibles.value = BLOQUE;
}

async function masCanciones(ev: CustomEvent) {
  visibles.value += BLOQUE;
  await (ev.target as HTMLIonInfiniteScrollElement).complete();
}
</script>

<template>
  <IonPage>
    <EncabezadoMarca titulo="Canciones" />
    <IonContent>
      <IonRefresher slot="fixed" @ion-refresh="refrescar">
        <IonRefresherContent />
      </IonRefresher>

      <IonSearchbar
        :value="busqueda"
        placeholder="Buscar por nombre, banda, intérprete o ritmo"
        :debounce="150"
        @ion-input="cambiarBusqueda"
      />

      <div class="ion-padding-horizontal">
        <AvisoPeticion :error="carga.error.value" :lento="carga.lento.value" />
      </div>

      <div v-if="carga.ocupado.value && !cargada" class="cargando"><IonSpinner name="crescent" /></div>

      <EstadoVacio
        v-else-if="cargada && todas.length === 0"
        mensaje="No hay canciones todavía. Toca «Nueva» para agregar la primera."
      />
      <EstadoVacio v-else-if="cargada && filtradas.length === 0" mensaje="Ninguna canción coincide con la búsqueda." />

      <IonList v-else-if="cargada">
        <FilaCancion v-for="c in mostradas" :key="c.id" :cancion="c" enlace />
      </IonList>

      <IonInfiniteScroll :disabled="visibles >= filtradas.length" @ion-infinite="masCanciones">
        <IonInfiniteScrollContent />
      </IonInfiniteScroll>

      <IonFab slot="fixed" vertical="bottom" horizontal="end">
        <IonFabButton router-link="/tabs/canciones/nueva" aria-label="Nueva">
          <IonIcon :icon="add" />
        </IonFabButton>
      </IonFab>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.cargando {
  display: flex;
  justify-content: center;
  padding: 32px;
}
</style>
