# Kuroshio Nikkei - Frontend

Pantallas y formularios reactivos para el login y el mantenimiento de reservas, mesas y platos.

## Ejecutar el proyecto

Se utiliza Angular 22.3.0 y Node.js 22.22.3 o una versión compatible (24.15.0 en adelante dentro de la rama 24, o 26 en adelante).

Desde la carpeta `frontend-angular`:

```bash
npm ci
npm start
```

Abrir http://localhost:4200 e ingresar con:

- Correo: `demo@nikkei.test`
- Contraseña: `demo123`

Por ahora las pantallas funcionan con datos de ejemplo. Los cambios se pierden al recargar y no se guardan en MySQL. El login tampoco está conectado al backend.

Para comprobar la compilación, ejecutar `npm run build`. Aún falta verificarla.

## Carpetas principales

- `features/`: pantallas de login, reservas, mesas y platos.
- `models/`: interfaces basadas en los DTO del backend.
- `contracts/`: métodos que utilizan las pantallas para acceder a los datos.
- `shared/`: validaciones y mensajes de error.
- `preview/`: datos de prueba para revisar las pantallas.

## Integración con el backend

Los servicios HTTP, el interceptor JWT y el guard quedan pendientes de integración en este mismo proyecto Angular.

Implementar `NikkeiApi` de `contracts/nikkei-api.ts` y reemplazar el proveedor de `NIKKEI_API` en `app.config.ts`. Al conectar la API, retirar el proveedor `VISTA_PREVIA`, el import de `crearVistaPrevia` y la carpeta `preview/`.

La API del backend está configurada en `http://localhost:8080/api`:

| Recurso | Métodos |
| --- | --- |
| `/auth/login` | POST |
| `/auth/me` | GET |
| `/reservas` | GET, POST |
| `/reservas/{id}` | GET, PUT, DELETE |
| `/mesas` | GET, POST |
| `/mesas/{id}` | GET, PUT, DELETE |
| `/platos` | GET, POST |
| `/platos/{id}` | GET, PUT, DELETE |
| `/horarios` | GET |

El servicio de autenticación debe actualizar `auth.usuario` al iniciar y cerrar sesión. Los métodos de consulta deben devolver observables que completen y los errores deben conservar `message` y `fieldErrors` para mostrarlos en los formularios.

En reservas se envía `horarioId` y `horaReserva: null`, ya que el backend obtiene la hora del horario seleccionado. Falta probar el login y las operaciones GET, POST, PUT y DELETE con Spring y MySQL.
