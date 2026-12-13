# Publicar CENDIIWISH en Vercel

1. Descomprime el ZIP. Sube el contenido de `cendiiwish` a un repositorio privado de GitHub. `package.json`, `vercel.json` y la carpeta `api/` deben quedar en la raíz del repositorio.
2. En Vercel, elige **Add New → Project** e importa el repositorio. El proyecto incluye la función `/api/community` y el comando de compilación de Vite.
3. Añade `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_PASSWORD`, `RESULTS_CODE`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` como variables de entorno de **Production** antes de pulsar **Deploy**. Las dos variables `VITE_` contienen la URL y la clave pública (anon/publishable) de Supabase; nunca uses la `service_role` en el navegador. Usa la URL **Session pooler** del proyecto Supabase que ya contiene la tabla `public.cendii_state`, la clave larga de sesiones y la contraseña de administración.
4. En el enlace público `*.vercel.app`, abre `/api/community`. Debe responder con JSON y estado `200`. Si la respuesta muestra `rosterReady: false`, carga el padrón desde **Administración → Integrantes**. En **Administración → Awards**, comprueba que la votación esté abierta.
5. Prueba **Mi pasaporte** con un nombre del padrón y revisa los apartados de postulaciones y votación antes de compartir el enlace.

El padrón (incluidos los correos autorizados), las publicaciones, las fotos y los votos se guardan en Supabase. La autenticación por correo se verifica en el servidor contra Supabase Auth y solo permite los 55 correos del directorio. Si cambias de URL, los usuarios vuelven a entrar en Mi pasaporte desde el sitio nuevo.


## Envío de invitaciones por correo

El sitio solicita un enlace mágico mediante Supabase Auth (`/auth/v1/otp`). No se necesita un proveedor adicional en el código. Para que los mensajes se envíen desde tu correo personal, configura SMTP personalizado en Supabase → Project Settings → Authentication → SMTP Settings. Si usas Gmail, crea una contraseña de aplicación desde tu cuenta de Google (con verificación en dos pasos) y úsala solo en el panel SMTP de Supabase; nunca la pegues en el repositorio ni en el chat. Gmail puede imponer límites de envío, por lo que para campañas a 55 personas conviene valorar un proveedor SMTP transaccional.
