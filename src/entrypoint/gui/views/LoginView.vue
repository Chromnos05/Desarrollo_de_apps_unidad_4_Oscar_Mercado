<!-- Pantalla de inicio de sesión con contraseña o huella (capa entrypoint/gui). -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  IonButton, IonContent, IonIcon, IonInput, IonPage, IonText, toastController,
} from '@ionic/vue';
import { eyeOffOutline, eyeOutline, fingerPrintOutline } from 'ionicons/icons';
import { useRoute, useRouter } from 'vue-router';
import EncabezadoMarca from '../components/EncabezadoMarca.vue';
import AvisoPeticion from '../components/AvisoPeticion.vue';
import { useApplication } from '../context';
import { usePeticion } from '../composables/usePeticion';
import { destinoSeguro } from '../acceso';

const { auth } = useApplication();
const route = useRoute();
const router = useRouter();
const { ocupado, error, lento, ejecutar } = usePeticion();

const usuario = ref('');
const password = ref('');
const verPassword = ref(false);
const expirada = route.query.expirada === '1';
const puedeHuella = ref(false);

// La huella solo sirve si el dispositivo la soporta y hay una sesión guardada que reabrir.
onMounted(async () => {
  puedeHuella.value = auth.sesionActual() !== null && (await auth.huellaDisponible());
});

// Si el campo ya parece un correo se lo pasamos a recuperar para ahorrar un paso.
const enlaceRecuperar = computed(() =>
  usuario.value.includes('@')
    ? { path: '/recuperar', query: { email: usuario.value.trim() } }
    : { path: '/recuperar' },
);

// La navegación va dentro de ejecutar: así `ocupado` sigue activo hasta salir de la pantalla
// y el botón no se vuelve a habilitar un instante (que permitía un segundo envío).
async function entrar() {
  await ejecutar(async () => {
    await auth.iniciarSesion({ usuario: usuario.value, password: password.value });
    await router.replace(destinoSeguro(route.query.redirect));
  });
}

async function entrarConHuella() {
  await ejecutar(async () => {
    const resultado = await auth.entrarConHuella();
    if (resultado === 'ok') {
      await router.replace(destinoSeguro(route.query.redirect));
    } else if (resultado === 'sin-sesion') {
      puedeHuella.value = false;
      const aviso = await toastController.create({
        message: 'Tu sesión guardada venció; inicia sesión con tu contraseña',
        duration: 4000,
        color: 'warning',
      });
      await aviso.present();
    }
    // 'cancelado': el usuario cerró el diálogo de huella a propósito, no hay nada que mostrar.
  });
}
</script>

<template>
  <IonPage>
    <EncabezadoMarca titulo="Iniciar sesión" />
    <IonContent class="ion-padding">
      <IonText v-if="expirada" color="warning" role="status">
        <p>Tu sesión expiró. Inicia sesión de nuevo.</p>
      </IonText>

      <form @submit.prevent="entrar">
        <IonInput
          v-model="usuario"
          label="Usuario o correo"
          label-placement="floating"
          fill="outline"
          type="text"
          autocomplete="username"
          autocapitalize="off"
          required
        />
        <IonInput
          v-model="password"
          class="campo"
          label="Contraseña"
          label-placement="floating"
          fill="outline"
          :type="verPassword ? 'text' : 'password'"
          autocomplete="current-password"
          required
        >
          <IonButton
            slot="end"
            fill="clear"
            type="button"
            :aria-label="verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
            @click="verPassword = !verPassword"
          >
            <IonIcon slot="icon-only" :icon="verPassword ? eyeOffOutline : eyeOutline" />
          </IonButton>
        </IonInput>

        <AvisoPeticion :error="error" :lento="lento" />

        <IonButton type="submit" expand="block" :disabled="ocupado">
          {{ ocupado ? 'Iniciando sesión…' : 'Entrar' }}
        </IonButton>
      </form>

      <IonButton v-if="puedeHuella" expand="block" fill="outline" :disabled="ocupado" @click="entrarConHuella">
        <IonIcon slot="start" :icon="fingerPrintOutline" />
        Entrar con huella
      </IonButton>

      <div class="enlaces">
        <router-link to="/registro">Crear cuenta</router-link>
        <router-link :to="enlaceRecuperar">¿Olvidaste tu contraseña?</router-link>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.campo {
  margin-top: 16px;
}
form {
  margin-bottom: 8px;
}
.enlaces {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
}
.enlaces a {
  color: var(--ion-color-primary);
}
</style>
