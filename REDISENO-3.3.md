# CENDIIWISH 3.3
Cambios sobre 3.2:

- **CENDII Awards:** 17 categorías nuevas (15 de persona + mejor ship + mejor team). El padrón de 55 integrantes viene cargado y la votación inicia abierta.
- **Votar sin postular:** en las 15 categorías de persona se elige a alguien con buscador; el porqué y la foto son opcionales. En ship y team cada votante escribe su nominado (las variantes "Ana + Luis" / "luis y ana" se agrupan).
- **Resultados privados:** el panel "cómo van las categorías" solo lo ven 5 personas (Fabricio Cari, Jimena Apaza, Josbi León, Mary José Cahuana y Omar Alvarez) con su nombre del padrón **y** el código `RESULTS_CODE`. El resto no ve conteos ni ganadores hasta que la administración revele.
- **Arcade:** salen ¿Quién es ese voluntario? y 2048; entran Atrapa el regalo y Salta con el perrito; Fusión navideña se mantiene.
- **Memeland:** guirnalda de memes en vivo (se actualiza sola cada 5 segundos para quien tiene sesión).
- **Bases ya creadas:** si la base de datos existía sin votos, se actualiza sola al primer acceso (categorías y padrón). Si ya hay votos no se toca nada.

Pruebas unitarias: 15/15. Compilación y render de componentes verificados; la prueba de navegador (`npm run test:browser`) está actualizada pero no se pudo ejecutar en este entorno.
