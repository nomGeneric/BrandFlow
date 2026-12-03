-- Solo estructura. Importar exclusivamente en una base nueva y vacía.
SET NAMES utf8mb4;

CREATE TABLE `admin_login_intentos` (
  `identificador_hash` char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `intentos` smallint(5) UNSIGNED NOT NULL DEFAULT 0,
  `primer_intento` datetime NOT NULL DEFAULT current_timestamp(),
  `bloqueado_hasta` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `admin_push_cola` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `admin_suscripcion_id` bigint(20) UNSIGNED NOT NULL,
  `cotizacion_id` bigint(20) UNSIGNED NOT NULL,
  `tipo` varchar(32) NOT NULL DEFAULT 'nueva_cotizacion',
  `estado` varchar(16) NOT NULL DEFAULT 'pendiente',
  `intentos` tinyint(3) UNSIGNED NOT NULL DEFAULT 0,
  `proximo_intento` datetime NOT NULL DEFAULT current_timestamp(),
  `tomado_hasta` datetime DEFAULT NULL,
  `enviada_en` datetime DEFAULT NULL,
  `creada_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `admin_push_suscripciones` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `admin_id` bigint(20) UNSIGNED NOT NULL,
  `endpoint_sha256` char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `endpoint` text NOT NULL,
  `p256dh` varchar(255) NOT NULL,
  `auth` varchar(128) NOT NULL,
  `creada_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizada_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `admin_usuarios` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `usuario` varchar(60) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `ultimo_acceso` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cotizaciones` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `solicitud_uuid` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `cliente` varchar(80) NOT NULL,
  `negocio` varchar(100) NOT NULL,
  `servicios_json` text NOT NULL,
  `total_estimado` int(10) UNSIGNED NOT NULL,
  `descripcion` text NOT NULL,
  `estado` varchar(24) NOT NULL DEFAULT 'recibida',
  `creada_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cotizaciones_historial` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `cotizacion_id` bigint(20) UNSIGNED NOT NULL,
  `admin_id` bigint(20) UNSIGNED DEFAULT NULL,
  `estado_anterior` varchar(24) NOT NULL,
  `estado_nuevo` varchar(24) NOT NULL,
  `comentario` varchar(500) NOT NULL DEFAULT '',
  `creada_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `push_suscripciones` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `endpoint_sha256` char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `endpoint` text NOT NULL,
  `p256dh` varchar(255) NOT NULL,
  `auth` varchar(128) NOT NULL,
  `token_hash` char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `ultima_prueba` datetime DEFAULT NULL,
  `creada_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizada_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `admin_login_intentos`
  ADD PRIMARY KEY (`identificador_hash`);

ALTER TABLE `admin_push_cola`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_admin_push_evento` (`admin_suscripcion_id`,`cotizacion_id`,`tipo`),
  ADD KEY `idx_admin_push_pendientes` (`estado`,`proximo_intento`),
  ADD KEY `fk_bf_cola_cotizacion` (`cotizacion_id`);

ALTER TABLE `admin_push_suscripciones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_admin_push_endpoint` (`endpoint_sha256`),
  ADD KEY `idx_admin_push_admin` (`admin_id`);

ALTER TABLE `admin_usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_admin_usuario` (`usuario`);

ALTER TABLE `cotizaciones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_solicitud_uuid` (`solicitud_uuid`),
  ADD KEY `idx_creada_en` (`creada_en`);

ALTER TABLE `cotizaciones_historial`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_historial_cotizacion` (`cotizacion_id`,`creada_en`),
  ADD KEY `fk_bf_historial_admin` (`admin_id`);

ALTER TABLE `push_suscripciones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_endpoint_sha256` (`endpoint_sha256`),
  ADD UNIQUE KEY `uq_token_hash` (`token_hash`);

ALTER TABLE `admin_push_cola`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `admin_push_suscripciones`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `admin_usuarios`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `cotizaciones`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `cotizaciones_historial`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `push_suscripciones`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `admin_push_cola`
  ADD CONSTRAINT `fk_bf_cola_cotizacion` FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_bf_cola_suscripcion` FOREIGN KEY (`admin_suscripcion_id`) REFERENCES `admin_push_suscripciones` (`id`) ON DELETE CASCADE;

ALTER TABLE `admin_push_suscripciones`
  ADD CONSTRAINT `fk_bf_admin_push_usuario` FOREIGN KEY (`admin_id`) REFERENCES `admin_usuarios` (`id`) ON DELETE CASCADE;

ALTER TABLE `cotizaciones_historial`
  ADD CONSTRAINT `fk_bf_historial_admin` FOREIGN KEY (`admin_id`) REFERENCES `admin_usuarios` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_bf_historial_cotizacion` FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`);
