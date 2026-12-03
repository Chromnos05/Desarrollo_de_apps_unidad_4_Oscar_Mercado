<!-- Pantalla de inicio de sesión con contraseña o huella (capa entrypoint/gui). -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  IonButton, IonContent, IonIcon, IonInput, IonPage, IonText, toastController,
} from '@ionic/vue';
import { eyeOffOutline, eyeOutline, fingerPrintOutline } from 'ionicons/icons';
import { useRoute, useRouter } from 'vue-router';
import DiscoGiratorio from '../components/DiscoGiratorio.vue';
import Ecualizador from '../components/Ecualizador.vue';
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
// Al abrir la app con sesión guardada (?arranque=1) el diálogo de huella aparece solo;
// si se cancela, queda la pantalla con el botón de huella y el formulario de contraseña.
onMounted(async () => {
  puedeHuella.value = auth.sesionActual() !== null && (await auth.huellaDisponible());
  if (puedeHuella.value && route.query.arranque === '1') await entrarConHuella();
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
    <IonContent class="ion-padding">
      <header class="cabecera entra" style="--orden: 0">
        <DiscoGiratorio :tamano="72" />
        <h1>MusicApp</h1>
        <Ecualizador :barras="5" />
        <h2 class="subtitulo">Iniciar sesión</h2>
      </header>

      <IonText v-if="expirada" color="warning" role="status" class="entra" style="--orden: 1">
        <p>Tu sesión expiró. Inicia sesión de nuevo.</p>
      </IonText>

      <form class="entra" style="--orden: 2" @submit.prevent="entrar">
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

      <IonButton v-if="puedeHuella" class="entra" style="--orden: 3" expand="block" fill="outline" color="tertiary" :disabled="ocupado" @click="entrarConHuella">
        <IonIcon slot="start" :icon="fingerPrintOutline" />
        Entrar con huella
      </IonButton>

      <div class="enlaces entra" style="--orden: 4">
        <router-link to="/registro">Crear cuenta</router-link>
        <router-link :to="enlaceRecuperar">¿Olvidaste tu contraseña?</router-link>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
/* Cabecera dentro del contenido: el disco y el título van centrados sobre el fondo oscuro. */
.cabecera {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  /* Sin IonHeader nadie reserva la barra de estado (edge-to-edge en Android): se suma el inset al margen superior. */
  padding-top: var(--ion-safe-area-top, 0px);
  margin: 8px 0 24px;
}
.cabecera h1 {
  margin: 0;
  font-size: 1.5rem;
  color: var(--ion-text-color);
}
.subtitulo {
  margin: 0;
  font-size: 1rem;
  font-weight: 400;
  color: var(--mus-texto-2);
}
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
  color: var(--mus-violeta);
}
</style>
