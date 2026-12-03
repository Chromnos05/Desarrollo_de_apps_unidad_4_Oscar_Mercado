<!-- Pantalla de registro de usuarios nuevos (capa entrypoint/gui). -->
<script setup lang="ts">
import { reactive } from 'vue';
import { IonButton, IonContent, IonInput, IonPage, toastController } from '@ionic/vue';
import { useRouter } from 'vue-router';
import DiscoGiratorio from '../components/DiscoGiratorio.vue';
import AvisoPeticion from '../components/AvisoPeticion.vue';
import { useApplication } from '../context';
import { usePeticion } from '../composables/usePeticion';

const { auth } = useApplication();
const router = useRouter();
const { ocupado, error, lento, ejecutar } = usePeticion();

const form = reactive({ nombre: '', username: '', email: '', password: '', confirmacion: '' });

async function registrar() {
  // Aviso y navegación dentro de ejecutar para que el botón siga bloqueado hasta salir de la pantalla.
  await ejecutar(async () => {
    await auth.registrar({ ...form });
    const aviso = await toastController.create({ message: '¡Cuenta creada!', duration: 2500, color: 'success' });
    await aviso.present();
    await router.replace('/tabs/inicio');
  });
}
</script>

<template>
  <IonPage>
    <IonContent class="ion-padding">
      <header class="cabecera entra" style="--orden: 0">
        <DiscoGiratorio :tamano="48" />
        <h1>Crear cuenta</h1>
      </header>

      <form class="entra" style="--orden: 1" @submit.prevent="registrar">
        <IonInput
          v-model="form.nombre"
          label="Nombre completo"
          label-placement="floating"
          fill="outline"
          type="text"
          autocomplete="name"
          required
        />
        <IonInput
          v-model="form.username"
          class="campo"
          label="Nombre de usuario"
          label-placement="floating"
          fill="outline"
          type="text"
          autocomplete="username"
          autocapitalize="off"
          required
        />
        <IonInput
          v-model="form.email"
          class="campo"
          label="Correo electrónico"
          label-placement="floating"
          fill="outline"
          type="email"
          inputmode="email"
          autocomplete="email"
          autocapitalize="off"
          required
        />
        <IonInput
          v-model="form.password"
          class="campo"
          label="Contraseña"
          label-placement="floating"
          fill="outline"
          type="password"
          autocomplete="new-password"
          required
        />
        <IonInput
          v-model="form.confirmacion"
          class="campo"
          label="Confirmar contraseña"
          label-placement="floating"
          fill="outline"
          type="password"
          autocomplete="new-password"
          required
        />

        <AvisoPeticion :error="error" :lento="lento" />

        <IonButton type="submit" expand="block" :disabled="ocupado">
          {{ ocupado ? 'Creando cuenta…' : 'Crear cuenta' }}
        </IonButton>
      </form>

      <div class="enlaces entra" style="--orden: 2">
        <router-link to="/login">¿Ya tienes cuenta? Inicia sesión</router-link>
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
.enlaces {
  display: flex;
  justify-content: center;
  margin-top: 16px;
}
.enlaces a {
  color: var(--ion-color-primary);
}
</style>
