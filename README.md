# Kuroshio Nikkei - Frontend

Aplicación web para la gestión de reservas, mesas, platos, horarios y usuarios del restaurante Kuroshio Nikkei. Desarrollada con Angular y TypeScript, consume la API REST del backend mediante HTTP y utiliza JWT para la autenticación.

## Requisitos

- Node.js 22.22.3 o superior de la rama 22, 24.15.0 o superior de la rama 24, o 26 en adelante.
- npm (versión de referencia: 10.9.9).
- Git.
- Backend Spring Boot y base de datos MySQL configurados.

El proyecto utiliza Angular 22.3.0. No es necesario instalar Angular CLI globalmente.

## Backend

[Ver repositorio del backend](https://github.com/Garithos2ez4/kuroshio-nikkei-backend)

Antes de iniciar el frontend, seguir las instrucciones del README del backend para configurar Java 21, importar la base de datos MySQL y crear el archivo `nikkei-local.properties`.

Desde la raíz del repositorio backend, ejecutar en PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

La API debe estar disponible en `http://localhost:8080/api`. Mantener el backend y MySQL en ejecución.

## Instalación

Si se utiliza el ZIP del proyecto, abrir otra terminal de PowerShell en `nikkei-reservas/frontend-angular` (la carpeta que contiene `package.json`) y ejecutar `npm ci`. No es necesario clonar otro repositorio.

Como alternativa, para obtener el código desde GitHub:

```powershell
git clone https://github.com/nw-start/kuroshio-nikkei-frontend.git
cd kuroshio-nikkei-frontend
npm ci
```

Si ya se descargó el proyecto, ejecutar `npm ci` desde la carpeta que contiene `package.json`.

## Configuración

La dirección de la API se encuentra en `src/app/api.config.ts`:

```typescript
export const API_URL = 'http://localhost:8080/api';
```

No es necesario modificarla si el backend utiliza el puerto 8080. El origen permitido por defecto en el backend es `http://localhost:4200`.

## Ejecución

```powershell
npm start
```

Abrir `http://localhost:4200` en el navegador. Para detener el servidor, presionar `Ctrl + C` en la terminal.

## Usuarios de prueba

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@kuroshio.pe | admin123 |
| Anfitrión | anfitrion@kuroshio.pe | nikkei123 |

Estas cuentas corresponden a los datos iniciales del backend.

## Módulos

- Reservas: registro, consulta, edición y eliminación.
- Mesas: registro, consulta, edición y eliminación.
- Platos: registro, consulta, edición y eliminación.
- Horarios: listado y consulta de detalles.
- Usuarios: registro de usuarios por el administrador.

## Pruebas

```powershell
npm test -- --watch=false
```

Las cinco pruebas automatizadas verifican el inicio de sesión, el perfil, el registro administrativo, las operaciones CRUD, la consulta de horarios y el manejo de respuestas HTTP 401. Utilizan respuestas HTTP simuladas y no requieren iniciar el backend ni MySQL.

Para comprobar la integración real con Spring Boot y MySQL, realizar las siguientes verificaciones desde Angular con datos de demostración:

- Iniciar sesión con credenciales correctas y comprobar el rechazo de campos inválidos y credenciales incorrectas.
- Registrar, listar, editar y eliminar registros de prueba en los módulos de mesas, platos y reservas, respetando sus reglas de negocio y dependencias. Crear primero los registros necesarios y eliminar primero las reservas de prueba antes de eliminar las mesas o los platos asociados.
- Recargar la página y consultar los datos en MySQL Workbench para comprobar que las operaciones se conservan, incluida la eliminación.
- Comprobar que los horarios se listan correctamente.

Estas verificaciones complementan las pruebas automatizadas; no se dan por ejecutadas por el solo hecho de estar documentadas.

## Compilación

```powershell
npm run build
```

Los archivos compilados se generan en `dist/nikkei-reservas-web/browser/`.

## Identidad visual

Los recursos visuales son locales y Angular los copia desde `public/` durante la compilación. No requieren CDN ni cambios en el backend.

- `public/images/logo-kuroshio.svg`: logotipo vectorial original (ola y sol).
- `public/images/login-background.webp`: imagen decorativa de gastronomía Nikkei para el acceso; no representa fotografías reales del restaurante ni productos específicos de la carta.
- `public/icons/`: iconos SVG originales para navegación y acciones, acompañados de etiquetas de texto.
- `public/favicon.svg` y `public/favicon.ico`: favicon de la aplicación y alternativa compatible.

El acceso adapta su distribución a pantallas pequeñas. Las fotografías de cada plato no se incorporan: el módulo mantiene su finalidad administrativa y su modelo de datos actual.
