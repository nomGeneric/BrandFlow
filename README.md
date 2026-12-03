# Brand Flow — Bloques 1 a 10.2

**Estado actual:** integración 9.6 completada en código; auditoría estática 10.1 realizada. Las secciones de cambios siguientes son históricas, no describen necesariamente el estado actual. Consultar `AUDITORIA_10_1.md` para resultados y pendientes. No publicar todavía.
Proyecto limpio, independiente del sitio publicado. El historial de los bloques anteriores se conserva en README-bloques-1-8.md.

## Estructura nueva
- public_html/: raíz pública, Frontend, API PHP, panel admin, dependencias Composer y worker CLI.
- config/: configuración privada FUERA de la raíz pública. Solo plantillas sin secretos.
- sql/esquema.sql: estructura de las siete tablas originales, sin registros ni hashes de contraseñas.

## Prueba local
Desde la carpeta BrandFlow: `php -S localhost:8000 -t public_html`. Abre http://localhost:8000/ y http://localhost:8000/api/health.php. El servidor integrado PHP ignora .htaccess: úsalo solo en localhost; no publiques con él. Para pruebas completas usa Apache/Hostinger y PHP compatible con composer.lock, con PDO MySQL, curl, mbstring, OpenSSL y las demás extensiones requeridas por Composer. Live Server solo sirve para el Frontend.

## Configuración de prueba
1. Crea una base de datos VACÍA de pruebas e importa sql/esquema.sql. No importes este esquema sobre la BD existente. No incluye usuarios ni datos; el panel requiere un administrador autorizado creado con password_hash de PHP y una contraseña segura.
2. Copia config/database.example.php a config/database.local.php y completa los datos de la BD de pruebas. Mantén config fuera de public_html. No compartas credenciales.
3. Para Push (bloque 9.6), copia push.example.php a push.local.php y configura claves VAPID; no se incluyeron claves reales. Dependencias originales incluidas; comprueba `composer check-platform-reqs` desde public_html. Si regeneras vendor usa `composer install` con el lock. No ejecutes el worker de notificaciones sobre datos de producción durante pruebas.
4. API/health comprueba PHP; api/estado-bd.php comprueba MySQL y la tabla cotizaciones. El panel está en /admin/ y no aparece en navegación pública.

## Cambios 9.1
Se trasladaron API, autenticación, panel, worker, Composer y protecciones Apache desde el prototipo. El catálogo PHP recalcula PWA 4500, consultoría 1500, marketing 2000 y SEO 1800 MXN. Se distingue marketing (nuevo) de redes (histórico); el panel conserva etiquetas antiguas y nuevas. La API nueva rechaza identificadores antiguos: sincronizar cotizaciones pendientes con la versión anterior antes de migrar, sin borrar IndexedDB. El formulario todavía solo valida; no hay conexión desde el navegador. No hay tabla de contacto aún (9.3). No hay SW ni manifiesto registrado (9.4–9.5); los avisos administrativos dependen de integración posterior y cron. No subir esta entrega a producción.

## Plan histórico del bloque 9
9.2 IndexedDB y sincronización, 9.3 contacto y consulta administrativa, 9.4 instalación, 9.5 offline, 9.6 notificaciones y Local Storage. Fuentes y logo definitivos y pruebas completas pendientes. El sitio original y los respaldos no se modificaron.

## Cambios 9.2
Se reutilizaron db.js y sync.js del prototipo. El cotizador guarda la solicitud y UUID en una transacción local antes de intentar POST a api/cotizaciones.php. Reintenta al abrir, recuperar conexión con la página abierta o pulsar Reintentar envío. Solo marca enviada tras confirmación de la API. No hay sincronización en segundo plano con la aplicación cerrada. Los rechazos definitivos se conservan localmente y no se reintentan automáticamente. Los datos de cliente quedan en el almacenamiento del navegador; usar datos ficticios en pruebas y evitar dispositivos compartidos.
La nueva BD IndexedDB se llama brandflow_local_v2, separada de brandflow_local para evitar mezclar catálogos. No se elimina la BD antigua; sincronizar sus pendientes con el prototipo anterior antes de migrar.
Prueba de lógica simulada: desde BrandFlow ejecutar node tests/sync.test.cjs. Para prueba real, configurar PHP/MySQL de pruebas como arriba, abrir el cotizador, desconectar la red en DevTools (sin cerrar ni recargar la página), solicitar cotización, verificar IndexedDB y reconectar. Confirmar folio y una única fila por UUID en MySQL. La recarga sin red aún depende del SW del bloque 9.5. No desplegar a producción todavía.

## Cambios 9.3 — Contacto
Importa `sql/migracion_9_3_contacto.sql` después del esquema original en la BD de pruebas. Para una BD existente, respáldala y ejecuta únicamente la migración (no el esquema original). La migración crea mensajes_contacto sin modificar las siete tablas. Configura database.local.php como se indicó arriba. El formulario POST JSON a api/contacto.php requiere Internet; no tiene cola offline ni reintentos automáticos. Solo confirma tras HTTP 201, conserva los campos si falla. Una respuesta perdida puede provocar duplicados si el usuario reenvía manualmente. El panel /admin/ incorpora consulta de mensajes paginada, solo para administradores autenticados, sin edición ni eliminación. No envía correos ni push de contacto. Los mensajes se muestran como texto literal. Antes de publicar, definir aviso de privacidad, retención y protección antispam/rate limiting del hosting. No desplegar esta versión aún.

## Cambios 9.4 — Manifiesto e instalación
Manifiesto basado en el prototipo, con Creative Bloom, inicio #/inicio, scope relativo y modo standalone. Cuatro PNG provisionales BF (192 y 512, normales y maskable), favicon e icono Apple. El footer usa instalacion.js: diálogo nativo si el navegador emite beforeinstallprompt, instrucciones manuales en caso contrario, sin avisos automáticos. Oculta el botón al detectar modo standalone o appinstalled; no considera aceptar el diálogo como instalación confirmada. Requiere HTTPS o localhost. Aún no se registra el Service Worker (9.5), por lo que no se garantiza el diálogo ni la instalación completa en esta entrega. Notificaciones permanecen deshabilitadas hasta 9.6. Sustituir los iconos provisionales cuando se apruebe el logo. No desplegar aún.

## Cambios 9.5 — Service Worker y offline
Se registra sw.js desde registro-sw.js (HTTPS o localhost). Se precargan 21 recursos locales en una caché versionada: index.html contiene las seis vistas por hash, estilos, scripts, manifiesto, iconos e imágenes. Las fuentes WOFF2 aún no existen y no se precargan. El SW usa cache-first para mantener juntos HTML/CSS/JS de la misma versión. Solo intercepta GET del App Shell; API, admin, PHP, recursos externos y rutas desconocidas quedan fuera. No guarda respuestas de servidor ni credenciales. Conserva los manejadores push originales para compatibilidad, pero la suscripción pública sigue pendiente de 9.6.
Para probar: abrir http://localhost:8000/ con PHP, esperar a que DevTools > Application > Service Workers muestre el trabajador activo y la página controlada. Si hace falta, recargar una vez con Internet. Revisar Cache Storage, activar Offline en DevTools y recargar #/inicio; navegar entre las seis vistas. Generar una cotización ficticia y comprobar que queda pendiente en IndexedDB; al volver a Online, el envío requiere PHP/MySQL configurados. Contacto, Google Maps y administración requieren red. No borrar IndexedDB al limpiar la caché.
Para actualizar contenido, incrementar VERSION en sw.js y añadir a APP_SHELL cualquier nuevo recurso local (incluidas las fuentes cuando estén disponibles). Cerrar todas las pestañas/ventanas de la PWA para que el nuevo trabajador en espera se active; abrir nuevamente. No se fuerza skipWaiting para evitar mezclar versiones. Se eliminan solo las cachés anteriores identificadas de Brand Flow. Prueba simulada: node tests/sw.test.cjs. No desplegar en producción hasta completar 9.6 y las pruebas.

## Bloque 9.6 — Push y Local Storage
El footer permite activar y desactivar Push por acción explícita del usuario. No se solicita permiso al cargar. Se reutilizan estado.php, suscribir.php, cancelar.php y el token local del prototipo (brandflow_push_token_v04, separado por ruta). MySQL conserva únicamente el hash del token. Si falla la revocación remota se conserva el token para reintentar. Una suscripción local sin token se puede cancelar y volver a registrar; una respuesta perdida puede dejar una fila remota obsoleta. No se añaden avisos automáticos ni botón público de prueba. Para pruebas, configura config/push.local.php a partir del ejemplo, con tus claves VAPID, y MySQL. Usa HTTPS o localhost. En DevTools verifica Application > Local Storage y Service Workers; tras activar, prueba el endpoint POST api/push/probar.php con JSON {"token":"TOKEN_DE_PRUEBA"} desde el mismo origen, nunca compartas el token. La aceptación del servicio Push no demuestra entrega real. En Brave comprueba la configuración de mensajería Push. En iOS se necesita una app agregada a inicio y soporte del sistema. El SW 9.6.1 precarga 22 recursos. Cierra todas las ventanas antiguas tras actualizar. No se han incluido credenciales ni se ha desplegado el sitio. La entrega real requiere pruebas en navegador y servidor configurado.

## Bloque 10.2
Revisión estática y navegación simulada completadas; renderizado bloqueado por el entorno. Ver AUDITORIA_10_2.md para matriz responsive y pruebas manuales pendientes. Sin cambios en producción.

## Bloque 10.3 — Preparación de pruebas Backend
Consulta AUDITORIA_10_3.md y ejecuta tests/entorno.php por CLI. Las cinco pruebas anteriores pasaron; las pruebas reales de MySQL y administración siguen pendientes en XAMPP. No desplegar todavía.

## Bloque 10.5
Consulta AUDITORIA_10_5.md para cambios, pruebas locales y plan de publicación. Caché 10.5.1 (23 recursos). No sustituir configuraciones locales ni importar de nuevo la BD existente.
