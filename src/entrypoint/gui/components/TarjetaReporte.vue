<!-- Tarjeta de un reporte: formulario de filtro, aviso de error y resultados (capa entrypoint/gui). -->
<script setup lang="ts">
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonList, IonListHeader, IonLabel } from '@ionic/vue';
import EstadoVacio from './EstadoVacio.vue';
import AvisoPeticion from './AvisoPeticion.vue';

/** `total` es null mientras no se ha buscado: así no se muestra "sin registros" antes de tiempo. */
defineProps<{ titulo: string; total: number | null; ocupado: boolean; error: string; lento: boolean }>();
defineEmits<{ buscar: [] }>();
</script>

<template>
  <IonCard>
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
        <IonListHeader><IonLabel>RESULTADOS · {{ titulo }} · {{ total }}</IonLabel></IonListHeader>
        <slot name="resultados" />
      </IonList>
    </template>
  </IonCard>
</template>
