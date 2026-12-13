# CENDIIWISH 3.8 — Awards
- 17 ilustraciones originales aportadas por la usuaria, WebP con transparencia, asociadas al título de cada categoría (no a su posición visible).
- Tarjetas con ilustración centrada y completa; se conserva la lógica de votación, padrón y base de datos. Corrección visual de «chow» a «show» y «reyna» a «reina» sin cambiar IDs ni datos persistidos.
- Pruebas Node: 16 aprobadas. No se pudo compilar Vite en el entorno de revisión por falta de dependencias y acceso al registro npm. No se realizó una prueba de navegador ni de Supabase en producción.
- Desplegar sobre el mismo proyecto de Vercel, conservando variables de entorno y base de datos. No ejecutar un reinicio de datos. Comprobar /api/community y el acceso por correo antes de compartir.
