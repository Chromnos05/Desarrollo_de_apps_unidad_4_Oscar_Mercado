<!-- Perfil: datos propios, cambio de contraseña y lista de usuarios registrados (capa entrypoint/gui). -->
<script setup lang="ts">
import { ref } from 'vue';
import {
  IonAccordion, IonAccordionGroup, IonButton, IonContent, IonIcon, IonInput, IonItem, IonLabel, IonList,
  IonPage, IonSpinner, onIonViewWillEnter,
} from '@ionic/vue';
import { eyeOffOutline, eyeOutline } from 'ionicons/icons';
import { useRouter } from 'vue-router';
import type { UsuarioResponse } from '../../../application/dto/responses/responses';
import EncabezadoMarca from '../components/EncabezadoMarca.vue';
import AvisoPeticion from '../components/AvisoPeticion.vue';
import EstadoVacio from '../components/EstadoVacio.vue';
import { useApplication } from '../context';
import { usePeticion } from '../composables/usePeticion';
import { avisar, confirmar } from '../composables/avisos';

const { auth, usuarios } = useApplication();
const router = useRouter();

// Cada formulario tiene su propia petición: así un error o una espera no se mezclan con el otro.
const carga = usePeticion();
const guardado = usePeticion();
const clave = usePeticion();
const lista = usePeticion();
const salida = usePeticion();
const baja = usePeticion();
// Una alerta abierta ignora nuevos toques: baja.ocupado aún es falso mientras se confirma.
let confirmando = false;

const email = ref('');
const username = ref('');
const nombre = ref('');

const actual = ref('');
const nueva = ref('');
const confirmacion = ref('');
const verActual = ref(false);
const verNueva = ref(false);

const registrados = ref<UsuarioResponse[]>([]);
const registradosCargados = ref(false);

// Se recarga en cada entrada para no mostrar datos viejos si la pantalla quedó en memoria.
onIonViewWillEnter(() =>
  carga.ejecutar(async () => {
    const perfil = await usuarios.miPerfil();
    email.value = perfil.email;
    username.value = perfil.username;
    nombre.value = perfil.nombre;
  }),
);

async function guardar() {
  await guardado.ejecutar(async () => {
    const perfil = await usuarios.actualizarPerfil({ username: username.value, nombre: nombre.value });
    username.value = perfil.username;
    nombre.value = perfil.nombre;
    await avisar('Perfil actualizado');
  });
}

async function cambiarClave() {
  await clave.ejecutar(async () => {
    const mensaje = await usuarios.cambiarPassword({
      actual: actual.value,
      nueva: nueva.value,
      confirmacion: confirmacion.value,
    });
    actual.value = '';
    nueva.value = '';
    confirmacion.value = '';
    await avisar(mensaje);
  });
}

// La lista de usuarios solo se pide la primera vez que se abre el acordeón.
async function alAbrirAcordeon(ev: CustomEvent) {
  if (ev.detail.value !== 'usuarios' || registradosCargados.value) return;
  await lista.ejecutar(async () => {
    registrados.value = await usuarios.listar();
    registradosCargados.value = true;
  });
}

// La navegación va dentro de ejecutar para que el botón siga bloqueado hasta salir de la pantalla.
async function cerrarSesion() {
  await salida.ejecutar(async () => {
    await auth.cerrarSesion();
    await router.replace('/login');
  });
}

async function eliminarCuenta() {
  if (confirmando) return;
  confirmando = true;
  let acepta = false;
  try {
    acepta = await confirmar('Se eliminarán tu cuenta y tus datos. Esta acción no se puede deshacer.');
  } finally {
    confirmando = false;
  }
  if (!acepta) return;
  await baja.ejecutar(async () => {
    // El caso de uso ya borra la sesión local; aquí solo se avisa y se sale.
    await avisar(await usuarios.eliminarCuenta());
    await router.replace('/login');
  });
}
</script>

<template>
  <IonPage>
    <EncabezadoMarca titulo="Perfil" />
    <IonContent class="ion-padding">
      <AvisoPeticion :error="carga.error.value" :lento="carga.lento.value" />

      <h2>Mis datos</h2>
      <form @submit.prevent="guardar">
        <IonInput :value="email" label="Correo" label-placement="floating" fill="outline" type="email" readonly />
        <IonInput
          v-model="username"
          class="campo"
          label="Usuario"
          label-placement="floating"
          fill="outline"
          autocomplete="username"
          autocapitalize="off"
          required
        />
        <IonInput
          v-model="nombre"
          class="campo"
          label="Nombre"
          label-placement="floating"
          fill="outline"
          autocomplete="name"
          required
        />
        <AvisoPeticion :error="guardado.error.value" :lento="guardado.lento.value" />
        <!-- Si el perfil no cargó (sin red), los campos están vacíos: guardar solo daría un error de validación. -->
        <IonButton type="submit" expand="block" :disabled="guardado.ocupado.value || carga.ocupado.value || carga.error.value !== ''">
          {{ guardado.ocupado.value ? 'Guardando…' : 'Guardar' }}
        </IonButton>
      </form>

      <h2>Cambiar contraseña</h2>
      <form @submit.prevent="cambiarClave">
        <IonInput
          v-model="actual"
          label="Contraseña actual"
          label-placement="floating"
          fill="outline"
          :type="verActual ? 'text' : 'password'"
          autocomplete="current-password"
          required
        >
          <IonButton
            slot="end"
            fill="clear"
            type="button"
            :aria-label="verActual ? 'Ocultar contraseña actual' : 'Mostrar contraseña actual'"
            @click="verActual = !verActual"
          >
            <IonIcon slot="icon-only" :icon="verActual ? eyeOffOutline : eyeOutline" />
          </IonButton>
        </IonInput>
        <IonInput
          v-model="nueva"
          class="campo"
          label="Contraseña nueva"
          label-placement="floating"
          fill="outline"
          :type="verNueva ? 'text' : 'password'"
          autocomplete="new-password"
          required
        >
          <IonButton
            slot="end"
            fill="clear"
            type="button"
            :aria-label="verNueva ? 'Ocultar contraseña nueva' : 'Mostrar contraseña nueva'"
            @click="verNueva = !verNueva"
          >
            <IonIcon slot="icon-only" :icon="verNueva ? eyeOffOutline : eyeOutline" />
          </IonButton>
        </IonInput>
        <IonInput
          v-model="confirmacion"
          class="campo"
          label="Confirmar contraseña nueva"
          label-placement="floating"
          fill="outline"
          :type="verNueva ? 'text' : 'password'"
          autocomplete="new-password"
          required
        />
        <AvisoPeticion :error="clave.error.value" :lento="clave.lento.value" />
        <IonButton type="submit" expand="block" :disabled="clave.ocupado.value">
          {{ clave.ocupado.value ? 'Cambiando…' : 'Cambiar contraseña' }}
        </IonButton>
      </form>

      <IonAccordionGroup @ion-change="alAbrirAcordeon">
        <IonAccordion value="usuarios">
          <IonItem slot="header"><IonLabel>Usuarios registrados</IonLabel></IonItem>
          <div slot="content">
            <AvisoPeticion :error="lista.error.value" :lento="lista.lento.value" />
            <div v-if="lista.ocupado.value" class="cargando"><IonSpinner name="crescent" /></div>
            <EstadoVacio v-else-if="registradosCargados && registrados.length === 0" mensaje="No hay usuarios registrados." />
            <IonList v-else-if="registradosCargados">
              <IonItem v-for="u in registrados" :key="u.id">
                <IonLabel>
                  <h3>{{ u.nombre }}</h3>
                  <p>@{{ u.username }}</p>
                  <p>{{ u.email }}</p>
                </IonLabel>
              </IonItem>
            </IonList>
          </div>
        </IonAccordion>
      </IonAccordionGroup>

      <h2>Cuenta</h2>
      <IonButton expand="block" fill="outline" :disabled="salida.ocupado.value || baja.ocupado.value" @click="cerrarSesion">
        Cerrar sesión
      </IonButton>
      <AvisoPeticion :error="baja.error.value" :lento="baja.lento.value" />
      <IonButton expand="block" color="danger" :disabled="salida.ocupado.value || baja.ocupado.value" @click="eliminarCuenta">
        {{ baja.ocupado.value ? 'Eliminando…' : 'Eliminar mi cuenta' }}
      </IonButton>
    </IonContent>
  </IonPage>
</template>

<style scoped>
h2 {
  margin: 24px 0 12px;
  font-size: 1.1rem;
  color: var(--mus-violeta);
}
.campo {
  margin-top: 16px;
}
form {
  margin-bottom: 8px;
}
/* El acordeón queda como una superficie oscura con borde, igual que las tarjetas. */
ion-accordion-group {
  margin-top: 24px;
  border: 1px solid var(--mus-borde);
  border-radius: 12px;
  overflow: hidden;
}
ion-accordion ion-item[slot='header'] {
  --background: var(--mus-superficie);
  --color: var(--ion-text-color);
}
ion-accordion [slot='content'] {
  background: var(--mus-superficie);
}
ion-accordion ion-list {
  background: transparent;
}
.cargando {
  display: flex;
  justify-content: center;
  padding: 16px;
}
</style>
