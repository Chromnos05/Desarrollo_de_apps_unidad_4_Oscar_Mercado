<!-- Tarjeta de un reporte: formulario de filtro, aviso de error y resultados (capa entrypoint/gui). -->
<script setup lang="ts">
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonList, IonListHeader, IonLabel } from '@ionic/vue';
import EstadoVacio from './EstadoVacio.vue';
import AvisoPeticion from './AvisoPeticion.vue';

/** `total` es null mientras no se ha buscado: así no se muestra "sin registros" antes de tiempo. */
withDefaults(
  defineProps<{ titulo: string; total: number | null; ocupado: boolean; error: string; lento: boolean; orden?: number }>(),
  { orden: 0 },
);
defineEmits<{ buscar: [] }>();
</script>

<template>
  <IonCard class="entra" :style="{ '--orden': orden }">
    <IonCardHeader>
      <IonCardTitle>{{ titulo }}</IonCardTitle>
    </IonCardHeader>
    <IonCardContent>
      <form @submit.prevent="$emit('buscar')">
        <slot />
        <AvisoPeticion :error="error" :lento="lento" />
        <IonButton type="submit" expand="block" :disabled="ocupado">{{ ocupado ? 'Buscando…' : 'Buscar' }}</IonButton>
      </form>
    </IonCardContent>
    <template v-if="total !== null">
      <EstadoVacio v-if="total === 0" mensaje="No hay registros que cumplan el filtro." />
      <IonList v-else lines="full">
        <IonListHeader><IonLabel>RESULTADOS · {{ titulo }} · <span class="total">{{ total }}</span></IonLabel></IonListHeader>
        <slot name="resultados" />
      </IonList>
    </template>
  </IonCard>
</template>

<style scoped>
ion-card {
  background: var(--mus-superficie);
  border: 1px solid var(--mus-borde);
  box-shadow: none;
}
/* El total se resalta en turquesa para leerlo de un vistazo entre los resultados. */
.total {
  color: var(--mus-turquesa);
  font-weight: 700;
}
</style>
