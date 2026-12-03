<!-- Pantalla de recuperación de contraseña en dos pasos: pedir código y restablecer (capa entrypoint/gui). -->
<script setup lang="ts">
import { ref } from 'vue';
import { IonButton, IonContent, IonInput, IonPage, IonText, toastController } from '@ionic/vue';
import { useRoute, useRouter } from 'vue-router';
import DiscoGiratorio from '../components/DiscoGiratorio.vue';
import AvisoPeticion from '../components/AvisoPeticion.vue';
import { useApplication } from '../context';
import { usePeticion } from '../composables/usePeticion';

const { auth } = useApplication();
const route = useRoute();
const router = useRouter();
// Cada paso tiene su propio estado: así el error o el "ocupado" de uno no afecta al otro.
const envio = usePeticion();
const cambio = usePeticion();

// El login puede mandar el correo ya escrito para ahorrar un paso.
const email = ref(typeof route.query.email === 'string' ? route.query.email : '');
const codigo = ref('');
const nueva = ref('');
const confirmacion = ref('');
const mensajeEnvio = ref('');
const paso2 = ref(false);

async function pedirCodigo() {
  await envio.ejecutar(async () => {
    const mensaje = await auth.solicitarCodigo({ email: email.value });
    mensajeEnvio.value = `${mensaje} Revisa también la carpeta de spam. El código vence en 15 minutos.`;
    paso2.value = true;
  });
}

async function restablecer() {
  // Aviso y navegación dentro de ejecutar para que el botón siga bloqueado hasta salir de la pantalla.
  await cambio.ejecutar(async () => {
    const mensaje = await auth.restablecer({
      email: email.value, codigo: codigo.value, nueva: nueva.value, confirmacion: confirmacion.value,
    });
    const aviso = await toastController.create({ message: mensaje, duration: 4000, color: 'success' });
    await aviso.present();
    await router.replace('/login');
  });
}
</script>

<template>
  <IonPage>
    <IonContent class="ion-padding">
      <header class="cabecera entra" style="--orden: 0">
        <DiscoGiratorio :tamano="48" />
        <h1>Recuperar contraseña</h1>
      </header>

      <form class="entra" style="--orden: 1" @submit.prevent="pedirCodigo">
        <IonInput
          v-model="email"
          label="Correo electrónico"
          label-placement="floating"
          fill="outline"
          type="email"
          inputmode="email"
          autocomplete="email"
          autocapitalize="off"
          required
        />

        <AvisoPeticion :error="envio.error.value" :lento="envio.lento.value" />
        <IonText v-if="mensajeEnvio" color="success" role="status"><p>{{ mensajeEnvio }}</p></IonText>

        <IonButton type="submit" expand="block" :disabled="envio.ocupado.value">
          {{ envio.ocupado.value ? 'Enviando…' : 'Enviar código' }}
        </IonButton>
      </form>

      <IonButton v-if="!paso2" class="entra" style="--orden: 2" fill="clear" expand="block" @click="paso2 = true">Ya tengo un código</IonButton>

      <form v-if="paso2" class="entra" style="--orden: 2" @submit.prevent="restablecer">
        <IonInput
          v-model="codigo"
          label="Código recibido"
          label-placement="floating"
          fill="outline"
          type="text"
          inputmode="numeric"
          autocomplete="one-time-code"
          required
        />
        <IonInput
          v-model="nueva"
          class="campo"
          label="Nueva contraseña"
          label-placement="floating"
          fill="outline"
          type="password"
          autocomplete="new-password"
          required
        />
        <IonInput
          v-model="confirmacion"
          class="campo"
          label="Confirmar contraseña"
          label-placement="floating"
          fill="outline"
          type="password"
          autocomplete="new-password"
          required
        />

        <AvisoPeticion :error="cambio.error.value" :lento="cambio.lento.value" />

        <IonButton type="submit" expand="block" :disabled="cambio.ocupado.value">
          {{ cambio.ocupado.value ? 'Guardando…' : 'Cambiar contraseña' }}
        </IonButton>
      </form>

      <div class="enlaces entra" style="--orden: 3">
        <router-link to="/login">Volver a iniciar sesión</router-link>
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
.campo {
  margin-top: 16px;
}
form + form {
  margin-top: 16px;
}
.enlaces {
  display: flex;
  justify-content: center;
  margin-top: 16px;
}
.enlaces a {
  color: var(--ion-color-primary);
}
</style>
