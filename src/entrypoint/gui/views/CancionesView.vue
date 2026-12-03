<!-- Lista de canciones con búsqueda local, refresco y scroll infinito (capa entrypoint/gui). -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  IonContent, IonFab, IonFabButton, IonIcon, IonInfiniteScroll, IonInfiniteScrollContent, IonItemOption,
  IonItemOptions, IonItemSliding, IonList, IonPage, IonRefresher, IonRefresherContent, IonSearchbar, IonSpinner, onIonViewWillEnter,
} from '@ionic/vue';
import { add } from 'ionicons/icons';
import { ApiError } from '../../../domain/exceptions/errors';
import type { CancionResponse } from '../../../application/dto/responses/responses';
import EncabezadoMarca from '../components/EncabezadoMarca.vue';
import AvisoPeticion from '../components/AvisoPeticion.vue';
import EstadoVacio from '../components/EstadoVacio.vue';
import FilaCancion from '../components/FilaCancion.vue';
import { useApplication } from '../context';
import { usePeticion } from '../composables/usePeticion';
import { filtrarCanciones } from '../composables/filtrarCanciones';
import { avisar, confirmar } from '../composables/avisos';
import { useAgitado } from '../composables/useAgitado';

/** Tamaño del bloque del scroll infinito. */
const BLOQUE = 20;

const { canciones } = useApplication();
const carga = usePeticion();
const borrado = usePeticion();
// Una alerta abierta ignora nuevos toques: borrado.ocupado aún es falso mientras se confirma.
let confirmando = false;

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

/** Pide confirmación, elimina y recarga. Si la canción ya no existe (404) lo avisa y recarga igual. */
async function eliminar(c: CancionResponse, fila: HTMLIonItemSlidingElement | null) {
  if (confirmando) return;
  confirmando = true;
  let acepta = false;
  try {
    acepta = await confirmar(`¿Eliminar "${c.nombre}"?`);
  } finally {
    confirmando = false;
  }
  await fila?.close();
  if (!acepta) return;
  await borrado.ejecutar(async () => {
    try {
      await avisar(await canciones.eliminar(c.id));
    } catch (e) {
      // 404: otra sesión ya la borró; la lista local quedó desactualizada, así que se recarga.
      if (!(e instanceof ApiError) || e.status !== 404) throw e;
      await avisar(e.message, 'warning');
    }
  });
  if (!borrado.error.value) await cargar();
}

// Agitar el teléfono recarga la lista, igual que tirar para refrescar.
useAgitado(async () => {
  await avisar('Actualizando lista…', 'success');
  await cargar();
});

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
        <AvisoPeticion :error="carga.error.value || borrado.error.value" :lento="carga.lento.value" />
      </div>

      <div v-if="carga.ocupado.value && !cargada" class="cargando"><IonSpinner name="crescent" /></div>

      <EstadoVacio
        v-else-if="cargada && todas.length === 0"
        mensaje="No hay canciones todavía. Toca «Nueva» para agregar la primera."
      />
      <EstadoVacio v-else-if="cargada && filtradas.length === 0" mensaje="Ninguna canción coincide con la búsqueda." />

      <IonList v-else-if="cargada">
        <IonItemSliding v-for="(c, indice) in mostradas" :key="c.id">
          <FilaCancion :cancion="c" :orden="indice" enlace />
          <IonItemOptions side="end">
            <IonItemOption color="danger" :aria-label="`Eliminar ${c.nombre}`" @click="eliminar(c, ($event.target as HTMLElement).closest('ion-item-sliding'))">
              Eliminar
            </IonItemOption>
          </IonItemOptions>
        </IonItemSliding>
      </IonList>

      <IonInfiniteScroll :disabled="visibles >= filtradas.length" @ion-infinite="masCanciones">
        <IonInfiniteScrollContent />
      </IonInfiniteScroll>

      <IonFab slot="fixed" vertical="bottom" horizontal="end">
        <IonFabButton class="rebota" router-link="/tabs/canciones/nueva" aria-label="Nueva">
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
