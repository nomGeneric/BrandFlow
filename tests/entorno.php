<?php
// Diagnóstico local: ejecutar únicamente desde terminal, fuera de public_html.
if (PHP_SAPI !== 'cli') exit(1);
$ok = PHP_VERSION_ID >= 80200;
echo 'PHP ' . PHP_VERSION . ': ' . ($ok ? 'OK' : 'FALTA PHP >= 8.2') . PHP_EOL;
foreach (['pdo_mysql','curl','mbstring','openssl','json'] as $ext) {
    $presente = extension_loaded($ext);
    echo $ext . ': ' . ($presente ? 'OK' : 'FALTA') . PHP_EOL;
    $ok = $ok && $presente;
}
echo 'php.ini: ' . (php_ini_loaded_file() ?: 'no cargado') . PHP_EOL;
exit($ok ? 0 : 1);
