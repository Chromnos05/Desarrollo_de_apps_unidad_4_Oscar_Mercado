<!-- Pantalla de registro de usuarios nuevos (capa entrypoint/gui). -->
<script setup lang="ts">
import { reactive } from 'vue';
import { IonButton, IonContent, IonInput, IonPage, toastController } from '@ionic/vue';
import { useRouter } from 'vue-router';
import EncabezadoMarca from '../components/EncabezadoMarca.vue';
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
    <EncabezadoMarca titulo="Crear cuenta" />
    <IonContent class="ion-padding">
      <form @submit.prevent="registrar">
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

      <div class="enlaces">
        <router-link to="/login">¿Ya tienes cuenta? Inicia sesión</router-link>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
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
