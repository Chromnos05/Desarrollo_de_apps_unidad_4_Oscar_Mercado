<!-- Reportes de canciones: por ritmo, por fechas y por duración (capa entrypoint/gui). -->
<script setup lang="ts">
import { reactive, ref } from 'vue';
import { IonDatetime, IonInput, IonItem, IonLabel, IonModal, IonSelect, IonSelectOption } from '@ionic/vue';
import { RITMOS, RITMO_POR_DEFECTO } from '../../../domain/constants/musica';
import { Duracion } from '../../../domain/valueobjects/cancion-values';
import type { CancionResponse } from '../../../application/dto/responses/responses';
import { useApplication } from '../context';
import { usePeticion } from '../composables/usePeticion';
import FilaCancion from './FilaCancion.vue';
import TarjetaReporte from './TarjetaReporte.vue';

const { canciones } = useApplication();

// Cada reporte tiene su propia petición y sus resultados: uno ocupado no bloquea a los otros.
const peticionRitmo = usePeticion();
const peticionFechas = usePeticion();
const peticionDuracion = usePeticion();
const porRitmo = ref<CancionResponse[] | null>(null);
const porFechas = ref<CancionResponse[] | null>(null);
const porDuracion = ref<CancionResponse[] | null>(null);

const ritmo = ref<string>(RITMO_POR_DEFECTO);
const desde = ref<string | null>(null);
const hasta = ref<string | null>(null);
const modalDesde = ref(false);
const modalHasta = ref(false);
const rango = reactive({ minMin: '', minSeg: '', maxMin: '', maxSeg: '' });

/** AAAA-MM-DD a DD/MM/AAAA recortando el texto, sin pasar por Date (la zona horaria correría el día). */
function textoFecha(f: string | null): string {
  if (!f) return 'Sin elegir';
  const [a, m, d] = f.split('-');
  return `${d}/${m}/${a}`;
}

function leerFecha(ev: CustomEvent): string | null {
  const valor = ev.detail.value as string | string[] | null | undefined;
  return typeof valor === 'string' ? valor.slice(0, 10) : null;
}

function elegirDesde(ev: CustomEvent) {
  desde.value = leerFecha(ev);
  modalDesde.value = false;
}

function elegirHasta(ev: CustomEvent) {
  hasta.value = leerFecha(ev);
  modalHasta.value = false;
}

/**
 * Texto vacío cuenta como 0; cualquier cosa que no sean solo dígitos ("abc", "1e2", "1.5") da NaN
 * y el dominio la rechaza con su mensaje. Number() solo aceptaría "1e2" como 100.
 */
const aNumero = (t: string) => {
  const limpio = t.trim();
  if (limpio === '') return 0;
  return /^\d+$/.test(limpio) ? Number(limpio) : NaN;
};

/** Segundos de un par minutos/segundos; el mínimo puede ser 0:00, el máximo no. */
function aSegundos(min: string, seg: string, permitirCero: boolean): number {
  const m = aNumero(min);
  const s = aNumero(seg);
  if (permitirCero && m === 0 && s === 0) return 0;
  return Duracion.desdeMinutosSegundos(m, s).segundos;
}

async function buscarRitmo() {
  porRitmo.value = null;
  await peticionRitmo.ejecutar(async () => {
    porRitmo.value = await canciones.reportePorRitmo({ ritmo: ritmo.value });
  });
}

async function buscarFechas() {
  porFechas.value = null;
  await peticionFechas.ejecutar(async () => {
    porFechas.value = await canciones.reportePorFechas({ desde: desde.value ?? '', hasta: hasta.value ?? '' });
  });
}

async function buscarDuracion() {
  porDuracion.value = null;
  await peticionDuracion.ejecutar(async () => {
    // La conversión valida minutos y segundos antes de llamar a la API.
    const min = aSegundos(rango.minMin, rango.minSeg, true);
    const max = aSegundos(rango.maxMin, rango.maxSeg, false);
    porDuracion.value = await canciones.reportePorDuracion({ min, max });
  });
}
</script>

<template>
  <TarjetaReporte
    titulo="Por ritmo" :orden="0" :total="porRitmo?.length ?? null" :ocupado="peticionRitmo.ocupado.value"
    :error="peticionRitmo.error.value" :lento="peticionRitmo.lento.value" @buscar="buscarRitmo"
  >
    <IonItem>
      <IonSelect v-model="ritmo" label="Ritmo" label-placement="floating" interface="popover">
        <IonSelectOption v-for="r in RITMOS" :key="r" :value="r">{{ r }}</IonSelectOption>
      </IonSelect>
    </IonItem>
    <template #resultados><FilaCancion v-for="c in porRitmo" :key="c.id" :cancion="c" /></template>
  </TarjetaReporte>

  <TarjetaReporte
    titulo="Por fechas" :orden="1" :total="porFechas?.length ?? null" :ocupado="peticionFechas.ocupado.value"
    :error="peticionFechas.error.value" :lento="peticionFechas.lento.value" @buscar="buscarFechas"
  >
    <IonItem button :detail="false" @click="modalDesde = true">
      <IonLabel><p>Desde</p><h3>{{ textoFecha(desde) }}</h3></IonLabel>
    </IonItem>
    <IonItem button :detail="false" @click="modalHasta = true">
      <IonLabel><p>Hasta</p><h3>{{ textoFecha(hasta) }}</h3></IonLabel>
    </IonItem>
    <template #resultados><FilaCancion v-for="c in porFechas" :key="c.id" :cancion="c" /></template>
  </TarjetaReporte>

  <TarjetaReporte
    titulo="Por duración" :orden="2" :total="porDuracion?.length ?? null" :ocupado="peticionDuracion.ocupado.value"
    :error="peticionDuracion.error.value" :lento="peticionDuracion.lento.value" @buscar="buscarDuracion"
  >
    <IonItem>
      <IonInput v-model="rango.minMin" label="Mínimo (min)" label-placement="floating" type="text" inputmode="numeric" placeholder="0" />
      <IonInput v-model="rango.minSeg" label="Mínimo (seg)" label-placement="floating" type="text" inputmode="numeric" placeholder="0" />
    </IonItem>
    <IonItem>
      <IonInput v-model="rango.maxMin" label="Máximo (min)" label-placement="floating" type="text" inputmode="numeric" placeholder="0" />
      <IonInput v-model="rango.maxSeg" label="Máximo (seg)" label-placement="floating" type="text" inputmode="numeric" placeholder="0" />
    </IonItem>
    <template #resultados><FilaCancion v-for="c in porDuracion" :key="c.id" :cancion="c" /></template>
  </TarjetaReporte>

  <!-- Con los botones por defecto, ion-change solo llega al pulsar Listo; Cancelar cierra sin tocar la fecha. -->
  <IonModal class="modal-fecha" :is-open="modalDesde" :keep-contents-mounted="false" @did-dismiss="modalDesde = false">
    <IonDatetime
      presentation="date" :show-default-buttons="true" :value="desde ?? undefined" cancel-text="Cancelar" done-text="Listo"
      @ion-change="elegirDesde" @ion-cancel="modalDesde = false"
    />
  </IonModal>
  <IonModal class="modal-fecha" :is-open="modalHasta" :keep-contents-mounted="false" @did-dismiss="modalHasta = false">
    <IonDatetime
      presentation="date" :show-default-buttons="true" :value="hasta ?? undefined" cancel-text="Cancelar" done-text="Listo"
      @ion-change="elegirHasta" @ion-cancel="modalHasta = false"
    />
  </IonModal>
</template>
