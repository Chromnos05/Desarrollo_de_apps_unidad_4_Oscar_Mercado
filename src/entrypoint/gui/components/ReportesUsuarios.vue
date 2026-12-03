<!-- Reportes de usuarios: por username exacto y por inicio del nombre (capa entrypoint/gui). -->
<script setup lang="ts">
import { ref } from 'vue';
import { IonInput, IonItem, IonLabel } from '@ionic/vue';
import type { UsuarioResponse } from '../../../application/dto/responses/responses';
import { useApplication } from '../context';
import { usePeticion } from '../composables/usePeticion';
import TarjetaReporte from './TarjetaReporte.vue';

const { usuarios } = useApplication();

// Cada reporte tiene su propia petición y sus resultados, como en canciones.
const peticionUsername = usePeticion();
const peticionNombre = usePeticion();
const porUsername = ref<UsuarioResponse[] | null>(null);
const porNombre = ref<UsuarioResponse[] | null>(null);
const username = ref('');
const prefijo = ref('');

async function buscarUsername() {
  porUsername.value = null;
  await peticionUsername.ejecutar(async () => {
    porUsername.value = await usuarios.reportePorUsername({ valor: username.value });
  });
}

async function buscarNombre() {
  porNombre.value = null;
  await peticionNombre.ejecutar(async () => {
    porNombre.value = await usuarios.reportePorNombre({ prefijo: prefijo.value });
  });
}
</script>

<template>
  <TarjetaReporte
    titulo="Por username" :orden="0" :total="porUsername?.length ?? null" :ocupado="peticionUsername.ocupado.value"
    :error="peticionUsername.error.value" :lento="peticionUsername.lento.value" @buscar="buscarUsername"
  >
    <IonItem>
      <IonInput v-model="username" label="Username exacto" label-placement="floating" autocapitalize="off" autocomplete="off" />
    </IonItem>
    <template #resultados>
      <IonItem v-for="u in porUsername" :key="u.id">
        <IonLabel><h2>{{ u.nombre }}</h2><p>@{{ u.username }} · {{ u.email }}</p></IonLabel>
      </IonItem>
    </template>
  </TarjetaReporte>

  <TarjetaReporte
    titulo="Por nombre" :orden="1" :total="porNombre?.length ?? null" :ocupado="peticionNombre.ocupado.value"
    :error="peticionNombre.error.value" :lento="peticionNombre.lento.value" @buscar="buscarNombre"
  >
    <IonItem>
      <IonInput v-model="prefijo" label="El nombre empieza por" label-placement="floating" autocomplete="off" />
    </IonItem>
    <template #resultados>
      <IonItem v-for="u in porNombre" :key="u.id">
        <IonLabel><h2>{{ u.nombre }}</h2><p>@{{ u.username }} · {{ u.email }}</p></IonLabel>
      </IonItem>
    </template>
  </TarjetaReporte>
</template>
