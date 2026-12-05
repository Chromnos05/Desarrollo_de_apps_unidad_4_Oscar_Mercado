# MusicApp – Unidad 4: App híbrida (Ionic + Vue 3 + Capacitor)

Aplicación **Android** para el **Ejercicio N° 20 – Canciones**, construida con **Ionic**, **Vue 3** y **TypeScript**, y empaquetada con **Capacitor**. Guarda sus datos en la **API REST** de la unidad 2 (Spring Boot con arquitectura hexagonal, desplegada en **Vercel**, base de datos **PostgreSQL en Supabase**) y usa **dos sensores**: huella digital y acelerómetro.

| Dato | Valor |
|---|---|
| Estudiante | 75022410035 – Oscar Mercado |
| Email institucional | omercador@unicartagena.edu.co |
| Ejercicio | 20 – Canciones |
| Actividad | Unidad 4 – App híbrida con Ionic, Vue 3 y Capacitor, con persistencia en API REST y sensores |
| API (backend en la nube) | https://musicapp-api-ten.vercel.app/api/health · [código](https://github.com/Chromnos05/Desarrollo_de_apps_unidad_2_Oscar_Mercado) |
| APK | [`apk/MusicApp.apk`](apk/MusicApp.apk) · también en la release [apk-latest](https://github.com/Chromnos05/Desarrollo_de_apps_unidad_4_Oscar_Mercado/releases/tag/apk-latest) |
| Video explicativo | https://youtu.be/mFwqeNH0o1g |

---

## 1. Requerimientos y cómo se cumplen

| Requerimiento | Implementación |
|---|---|
| Base de datos gratuita en internet | PostgreSQL en Supabase, a través de la API REST |
| Backend desplegado en la nube | API Spring Boot en Vercel (unidad 2) |
| CRUD de las 2 tablas | **Canciones**: lista con búsqueda y scroll infinito, crear, ver, actualizar y eliminar (también deslizando la fila) · **Usuario**: registro, perfil (ver y actualizar), cambio de contraseña y eliminar cuenta |
| Campos de las tablas | **Canciones**: id, nombre, ritmo, duración, álbum, posición en el álbum, banda, intérprete, autor y fecha de lanzamiento · **Usuario**: username, contraseña, nombre y email |
| 2 o más reportes por tabla | Canciones: por ritmo, por rango de fechas y por duración · Usuarios: por username y por nombre que empieza por… |
| Login | Correo **o** username y contraseña; la API devuelve un token JWT que la app envía en cada petición |
| Recordatorio de clave por email | *¿Olvidaste tu contraseña?* → la API envía un código al correo → nueva contraseña |
| Sensor 1 · Acelerómetro | En **Canciones** e **Inicio**, agitar el celular recarga los datos (`src/adapters/sensors/CapacitorShakeDetector.ts`) |
| Sensor 2 · Huella digital | Al abrir la app con una sesión guardada se pide la **huella** (o el PIN del celular) antes de entrar (`src/adapters/sensors/CapacitorBiometricAuth.ts`) |

---

## 2. Arquitectura (hexagonal)

El código separa las reglas del negocio de los detalles técnicos. Las capas internas no conocen a las externas: el dominio y la aplicación son TypeScript puro y se prueban sin navegador, sin red y sin celular.

```
src
├── domain                 Reglas del negocio
│   ├── model              Cancion, Usuario, Session
│   ├── valueobjects       Email, Duracion, FechaLanzamiento… (validan al crearse)
│   ├── constants          Ritmos y límites
│   ├── exceptions         Errores del dominio
│   └── ports/out          Contratos hacia afuera: gateways, almacén de sesión, sensores
├── application            Casos de uso
│   ├── ports/in           Interfaces de los casos de uso
│   ├── services           Implementación: validan y llaman a los puertos de salida
│   ├── dto · mapper       Comandos, consultas y respuestas para la interfaz
├── adapters               Implementaciones concretas de los puertos
│   ├── http               HttpClient (fetch, token Bearer, tiempo límite, 401) y gateways de la API
│   ├── dto · mapper       Formato de la API ↔ modelos del dominio
│   ├── storage            Sesión guardada con Capacitor Preferences
│   └── sensors            Acelerómetro (Capacitor Motion) y huella (Biometric Auth)
├── bootstrap
│   └── container.ts       Crea los adaptadores y los inyecta en los servicios
└── entrypoint/gui         Interfaz Ionic + Vue
    ├── views              Login, Registro, Recuperar, Inicio, Canciones, Formulario, Reportes, Perfil
    ├── components         Encabezado, filas, tarjetas de reporte, estados vacíos, avisos
    ├── composables        usePeticion (carga y doble envío), useAgitado, filtros
    ├── router.ts          Rutas y protección de las pantallas que requieren sesión
    └── theme              Tema oscuro, tipografía Outfit y animaciones
```

Las vistas reciben los casos de uso con `provide/inject` y nunca llaman a la API directamente. Los errores de la API (`{"mensaje": "..."}`) se muestran tal cual. Si el token vence (HTTP 401), la app vuelve al login con un aviso.

---

## 3. Instalar y probar el APK

1. Descarga [`apk/MusicApp.apk`](apk/MusicApp.apk) en un celular con **Android 7.0 o superior** y ábrelo. Si Android lo pide, permite *instalar apps de origen desconocido*. Puede convivir con la app de la unidad 3.
2. **Regístrate** o inicia sesión con una cuenta existente. Es la misma base de datos de las unidades 2 y 3.
3. En las pestañas:
   - **Inicio**: saludo, total de canciones y accesos rápidos. **Agita el celular** para actualizar.
   - **Canciones**: busca, toca **+** para crear, toca una canción para editarla o desliza la fila para eliminarla. **Agita el celular** para recargar la lista.
   - **Reportes**: elige la tabla, el parámetro y toca el botón del reporte.
   - **Perfil**: edita tus datos, cambia la contraseña, mira los usuarios registrados, cierra sesión o elimina tu cuenta.
4. **Huella**: cierra la app y vuelve a abrirla: con la sesión guardada aparece el diálogo de huella (también acepta el PIN o patrón del celular). También puedes tocar *Salir* en Inicio: la sesión queda guardada y en el login aparece **Entrar con huella**. *Cerrar sesión* (en Perfil) sí borra la sesión del celular.
5. **Recuperar contraseña**: en el login toca *¿Olvidaste tu contraseña?*, envía el código, revisa tu correo y escribe el código y la nueva contraseña.

> La primera petición después de un rato sin uso puede tardar unos segundos mientras el servidor arranca; la app muestra un aviso mientras tanto.

---

## 4. Compilar desde el código

**Requisitos:** Node.js 22.12 o superior, JDK 21 y Android SDK 36 (Android Studio lo instala).

```bash
git clone https://github.com/Chromnos05/Desarrollo_de_apps_unidad_4_Oscar_Mercado.git
cd Desarrollo_de_apps_unidad_4_Oscar_Mercado
npm install
```

**En el navegador** (desarrollo): copia `.env.example` a `.env` y ejecuta `npm run dev`. Vite redirige `/api` a la API real, así que no hay problemas de CORS. La huella y el acelerómetro no funcionan en el navegador.

**APK de Android:**

```bash
npm run android                       # compila la web y la copia al proyecto Android
cd android
./gradlew assembleDebug               # Windows: gradlew.bat assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk
```

También se puede abrir con `npx cap open android` y usar **Run ▶** en Android Studio con un celular conectado. La URL de la API para el APK está en `.env.production`.

---

## 5. Pruebas

```bash
npm test
```

148 pruebas unitarias con **Vitest** sobre el dominio, los servicios, los mappers, el cliente HTTP, el almacén de sesión, el detector de agitado y la lógica de la interfaz (acceso a las pantallas, botón atrás, filtros, colores por ritmo y contador). Usan dobles de los puertos: **nunca llaman a la API real**. La app completa se probó a mano en un celular Android con la API real (login, huella, agitado, CRUD, reportes, recuperación por correo, botón atrás y rotación).

---

## 6. Integración continua

GitHub Actions (`.github/workflows/android.yml`) instala las dependencias, ejecuta las pruebas, compila la web, sincroniza Capacitor y genera el APK en cada push. En la rama `main` además publica el APK en la release **apk-latest**.

Flujo de trabajo usado:
```bash
git checkout -b feature/nueva-funcionalidad
# ... cambios y commits ...
git checkout main
git merge --no-ff feature/nueva-funcionalidad
git push origin main
```

---

## 7. Tecnologías

Ionic 8 · Vue 3.5 · Vue Router 4 · TypeScript 5.9 · Vite 7 · Capacitor 8 (Preferences, Motion, App) · Capacitor Biometric Auth · fuente Outfit · Vitest · GitHub Actions. Backend: Spring Boot + Supabase + Vercel (unidad 2).
