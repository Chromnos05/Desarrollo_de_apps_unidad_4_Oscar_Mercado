<!-- Formulario para crear o editar una canción (capa entrypoint/gui). -->
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonDatetime, IonHeader, IonIcon, IonInput, IonItem,
  IonLabel, IonList, IonListHeader, IonModal, IonPage, IonSelect, IonSelectOption, IonTitle, IonToolbar,
  onIonViewWillEnter,
} from '@ionic/vue';
import { trashOutline } from 'ionicons/icons';
import { useRoute, useRouter } from 'vue-router';
import { RITMOS, RITMO_POR_DEFECTO } from '../../../domain/constants/musica';
import { ApiError } from '../../../domain/exceptions/errors';
import AvisoPeticion from '../components/AvisoPeticion.vue';
import { useApplication } from '../context';
import { usePeticion } from '../composables/usePeticion';
import { avisar, confirmar } from '../composables/avisos';

const { canciones } = useApplication();
const route = useRoute();
const router = useRouter();
const guardado = usePeticion();
const carga = usePeticion();
const borrado = usePeticion();

const id = ref<number | null>(null);
const nombreOriginal = ref('');
const form = reactive({
  nombre: '', ritmo: RITMO_POR_DEFECTO, minutos: '', segundos: '', posicion: '',
  album: '', banda: '', interprete: '', autor: '',
});
const fecha = ref<string | null>(null);
const modalFecha = ref(false);
// Se decide por la ruta y no por id: si la carga falla, id sigue en null pero la pantalla sigue siendo de edición.
const editando = ref(false);
const cargaFallida = ref(false);
// Una alerta abierta ignora nuevos toques: borrado.ocupado aún es falso mientras se confirma.
let confirmando = false;

/** Una canción antigua puede traer un ritmo que ya no está en la lista: se conserva como opción extra. */
const ritmos = computed<string[]>(() =>
  form.ritmo && !(RITMOS as readonly string[]).includes(form.ritmo) ? [...RITMOS, form.ritmo] : [...RITMOS]);

/** Tope de la fecha: hoy + 1 año, con la fecha local (toISOString usaría UTC y podría correr el día). */
const fechaMaxima = computed(() => {
  const h = new Date();
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${h.getFullYear() + 1}-${dos(h.getMonth() + 1)}-${dos(h.getDate())}`;
});

const textoFecha = computed(() => {
  if (!fecha.value) return 'Sin fecha';
  const [a, m, d] = fecha.value.split('-');
  return `${d}/${m}/${a}`;
});

function reiniciar() {
  id.value = null;
  editando.value = false;
  cargaFallida.value = false;
  nombreOriginal.value = '';
  Object.assign(form, {
    nombre: '', ritmo: RITMO_POR_DEFECTO, minutos: '', segundos: '', posicion: '',
    album: '', banda: '', interprete: '', autor: '',
  });
  fecha.value = null;
  carga.error.value = '';
  guardado.error.value = '';
  borrado.error.value = '';
}

// La pantalla se reutiliza entre "nueva" y "editar": se prepara cada vez que entra.
onIonViewWillEnter(async () => {
  reiniciar();
  const param = route.params.id;
  if (typeof param !== 'string') return;
  editando.value = true;
  const numero = Number(param);
  // Un id como "abc" no se envía al servidor: se trata como una carga fallida.
  if (!Number.isInteger(numero) || numero <= 0) {
    cargaFallida.value = true;
    carga.error.value = 'La canción no existe';
    return;
  }
  cargaFallida.value = true;
  await carga.ejecutar(async () => {
    let c;
    try {
      c = await canciones.obtener(numero);
    } catch (e) {
      // 404: la canción ya no existe, no tiene sentido quedarse en el formulario.
      if (e instanceof ApiError && e.status === 404) {
        await avisar(e.message, 'warning');
        await router.replace('/tabs/canciones');
        return;
      }
      throw e;
    }
    cargaFallida.value = false;
    id.value = c.id;
    nombreOriginal.value = c.nombre;
    Object.assign(form, {
      nombre: c.nombre, ritmo: c.ritmo, minutos: String(Math.floor(c.duracion / 60)),
      segundos: String(c.duracion % 60), posicion: c.posicionEnAlbum?.toString() ?? '',
      album: c.album ?? '', banda: c.banda ?? '', interprete: c.interprete ?? '', autor: c.autor ?? '',
    });
    fecha.value = c.fechaLanzamiento ? c.fechaLanzamiento.slice(0, 10) : null;
  });
});

/** Texto vacío cuenta como 0; "abc" da NaN y el dominio lo rechaza con su mensaje. */
const aNumero = (t: string) => (t.trim() === '' ? 0 : Number(t));

async function guardar() {
  // El aviso y la navegación van dentro de ejecutar para que el botón siga bloqueado hasta salir.
  await guardado.ejecutar(async () => {
    await canciones.guardar({
      id: id.value,
      nombre: form.nombre,
      ritmo: form.ritmo,
      minutos: aNumero(form.minutos),
      segundos: aNumero(form.segundos),
      album: form.album,
      posicionEnAlbum: form.posicion,
      banda: form.banda,
      interprete: form.interprete,
      autor: form.autor,
      fechaLanzamiento: fecha.value,
    });
    await avisar(id.value !== null ? 'Canción actualizada' : 'Canción guardada');
    await router.replace('/tabs/canciones');
  });
}

async function eliminar() {
  if (id.value === null || confirmando) return;
  confirmando = true;
  let acepta = false;
  try {
    acepta = await confirmar(`¿Eliminar "${nombreOriginal.value}"?`);
  } finally {
    confirmando = false;
  }
  if (!acepta) return;
  const idActual = id.value;
  await borrado.ejecutar(async () => {
    await avisar(await canciones.eliminar(idActual));
    await router.replace('/tabs/canciones');
  });
}

function elegirFecha(ev: CustomEvent) {
  const valor = ev.detail.value as string | string[] | null | undefined;
  fecha.value = typeof valor === 'string' ? valor.slice(0, 10) : null;
  modalFecha.value = false;
}
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar class="barra">
        <IonButtons slot="start">
          <IonBackButton default-href="/tabs/canciones" text="" />
        </IonButtons>
        <IonTitle>{{ editando ? 'Editar canción' : 'Nueva canción' }}</IonTitle>
        <IonButtons v-if="id !== null" slot="end">
          <IonButton aria-label="Eliminar canción" :disabled="borrado.ocupado.value" @click="eliminar">
            <IonIcon slot="icon-only" :icon="trashOutline" />
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>
    <IonContent>
      <form @submit.prevent="guardar">
        <IonList lines="full">
          <IonListHeader><IonLabel>Canción</IonLabel></IonListHeader>
          <IonItem>
            <IonInput v-model="form.nombre" label="Nombre" label-placement="floating" required />
          </IonItem>
          <IonItem>
            <IonSelect v-model="form.ritmo" label="Ritmo" label-placement="floating" interface="popover">
              <IonSelectOption v-for="r in ritmos" :key="r" :value="r">{{ r }}</IonSelectOption>
            </IonSelect>
          </IonItem>
          <IonItem>
            <IonInput v-model="form.minutos" label="Minutos" label-placement="floating" type="text" inputmode="numeric" placeholder="0" />
            <IonInput v-model="form.segundos" label="Segundos" label-placement="floating" type="text" inputmode="numeric" placeholder="0" />
          </IonItem>
          <IonItem>
            <IonInput v-model="form.posicion" label="Posición en el álbum" label-placement="floating" type="text" inputmode="numeric" />
          </IonItem>

          <IonListHeader><IonLabel>Créditos</IonLabel></IonListHeader>
          <IonItem><IonInput v-model="form.album" label="Álbum" label-placement="floating" /></IonItem>
          <IonItem><IonInput v-model="form.banda" label="Banda" label-placement="floating" /></IonItem>
          <IonItem><IonInput v-model="form.interprete" label="Intérprete" label-placement="floating" /></IonItem>
          <IonItem><IonInput v-model="form.autor" label="Autor" label-placement="floating" /></IonItem>

          <IonListHeader><IonLabel>Fecha</IonLabel></IonListHeader>
          <IonItem button :detail="false" @click="modalFecha = true">
            <IonLabel>
              <p>Fecha de lanzamiento</p>
              <h3>{{ textoFecha }}</h3>
            </IonLabel>
          </IonItem>
        </IonList>

        <div class="ion-padding">
          <IonButton v-if="fecha" fill="clear" size="small" type="button" @click="fecha = null">Quitar fecha</IonButton>
          <AvisoPeticion :error="carga.error.value || guardado.error.value || borrado.error.value" :lento="guardado.lento.value || carga.lento.value" />
          <IonButton type="submit" expand="block" :disabled="guardado.ocupado.value || carga.ocupado.value || cargaFallida">
            {{ guardado.ocupado.value ? 'Guardando…' : 'Guardar' }}
          </IonButton>
        </div>
      </form>

      <IonModal class="modal-fecha" :is-open="modalFecha" :keep-contents-mounted="false" @did-dismiss="modalFecha = false">
        <!-- Con los botones por defecto, ion-change solo se emite al pulsar Listo; Cancelar cierra sin tocar la fecha. -->
        <IonDatetime
          presentation="date"
          :show-default-buttons="true"
          :value="fecha ?? undefined"
          :max="fechaMaxima"
          cancel-text="Cancelar"
          done-text="Listo"
          @ion-change="elegirFecha"
          @ion-cancel="modalFecha = false"
        />
      </IonModal>
    </IonContent>
  </IonPage>
</template>

<style scoped>
/* Misma barra oscura que EncabezadoMarca; los íconos llevan el acento violeta para seguir legibles. */
.barra {
  --background: var(--mus-superficie);
  --color: var(--ion-text-color);
}
.barra ion-buttons {
  --color: var(--mus-violeta);
}
/* La hoja se ajusta al tamaño del calendario en vez de ocupar toda la pantalla. */
.modal-fecha {
  --width: fit-content;
  --height: fit-content;
  --border-radius: 16px;
}
</style>
