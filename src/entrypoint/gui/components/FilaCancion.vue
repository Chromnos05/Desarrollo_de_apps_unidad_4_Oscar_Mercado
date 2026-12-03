<!-- Fila de una canción: vinilo, nombre, detalle, duración y chip de ritmo. Se usa en la lista y en Reportes (capa entrypoint/gui). -->
<script setup lang="ts">
import { computed } from 'vue';
import { IonIcon, IonItem } from '@ionic/vue';
import { discOutline } from 'ionicons/icons';
import type { CancionResponse } from '../../../application/dto/responses/responses';
import { colorDeRitmo, type FamiliaColor } from '../composables/colorRitmo';
import ChipRitmo from './ChipRitmo.vue';

const props = defineProps<{
  cancion: CancionResponse;
  enlace?: boolean;
  /** Posición en la lista: solo las 10 primeras (0 a 9) entran con animación; el resto y Reportes aparecen sin ella. */
  orden?: number;
}>();

/** Color del vinilo según la familia del ritmo; se define aquí una sola vez. */
const COLOR_FAMILIA: Record<FamiliaColor, string> = {
  violeta: 'var(--mus-violeta)',
  rosa: 'var(--mus-rosa)',
  turquesa: 'var(--mus-turquesa)',
  ambar: 'var(--mus-ambar)',
  gris: 'var(--mus-texto-2)',
};

/** AAAA-MM-DD a DD/MM/AAAA recortando el texto: con `new Date` la zona horaria podría correr el día. */
function formatearFecha(iso: string): string {
  const [anio, mes, dia] = iso.slice(0, 10).split('-');
  return `${dia}/${mes}/${anio}`;
}

// Se captura una sola vez: si la fila sube de posición al borrar o filtrar, no debe volver a animarse.
const ordenInicial = props.orden;
const entra = ordenInicial !== undefined && ordenInicial < 10;

const detalle = computed(() => {
  const c = props.cancion;
  // El ritmo ya se muestra en el chip del final, así que no se repite aquí.
  return [c.duracionTexto, c.banda ?? c.interprete, c.fechaLanzamiento ? formatearFecha(c.fechaLanzamiento) : null]
    .filter((parte): parte is string => !!parte)
    .join(' · ');
});
</script>

<template>
  <IonItem :button="enlace" :detail="enlace" :router-link="enlace ? `/tabs/canciones/${cancion.id}` : undefined">
    <!--
      La animación va en este contenedor interno y no en el IonItem: IonItemSliding desplaza el ion-item
      con su propio transform al deslizar, y una animación con fill "both" lo pisaría.
    -->
    <div class="fila" :class="{ entra }" :style="entra ? { '--orden': ordenInicial } : undefined">
      <span class="disco" :style="{ color: COLOR_FAMILIA[colorDeRitmo(cancion.ritmo)] }">
        <IonIcon :icon="discOutline" aria-hidden="true" />
      </span>
      <div class="textos">
        <h2>{{ cancion.nombre }}</h2>
        <p v-if="detalle">{{ detalle }}</p>
      </div>
      <ChipRitmo :ritmo="cancion.ritmo" />
    </div>
  </IonItem>
</template>

<style scoped>
.fila {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 8px 0;
}
.disco {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--mus-realce);
  font-size: 1.5rem;
}
.textos {
  flex: 1;
  min-width: 0;
}
.textos h2 {
  margin: 0;
  font-size: 1rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.textos p {
  margin: 2px 0 0;
  font-size: 0.8125rem;
  color: var(--mus-texto-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
