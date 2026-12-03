<!-- Fila de una canción: nombre, detalle y duración. Se usa en la lista y en Reportes (capa entrypoint/gui). -->
<script setup lang="ts">
import { computed } from 'vue';
import { IonItem, IonLabel, IonNote } from '@ionic/vue';
import type { CancionResponse } from '../../../application/dto/responses/responses';

const props = defineProps<{ cancion: CancionResponse; enlace?: boolean }>();

/** AAAA-MM-DD a DD/MM/AAAA recortando el texto: con `new Date` la zona horaria podría correr el día. */
function formatearFecha(iso: string): string {
  const [anio, mes, dia] = iso.slice(0, 10).split('-');
  return `${dia}/${mes}/${anio}`;
}

const detalle = computed(() => {
  const c = props.cancion;
  return [c.banda ?? c.interprete, c.ritmo, c.fechaLanzamiento ? formatearFecha(c.fechaLanzamiento) : null]
    .filter((parte): parte is string => !!parte)
    .join(' · ');
});
</script>

<template>
  <IonItem :button="enlace" :detail="enlace" :router-link="enlace ? `/tabs/canciones/${cancion.id}` : undefined">
    <IonLabel>
      <h2>{{ cancion.nombre }}</h2>
      <p>{{ detalle }}</p>
    </IonLabel>
    <IonNote slot="end">{{ cancion.duracionTexto }}</IonNote>
  </IonItem>
</template>
