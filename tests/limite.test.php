<?php
require __DIR__ . '/../public_html/api/_limite.php';
$f = tempnam(sys_get_temp_dir(), 'bf-limit-');
try {
    $checks = [bf_limite_admitir($f,'a',2,600),bf_limite_admitir($f,'a',2,601),!bf_limite_admitir($f,'a',2,602),bf_limite_admitir($f,'b',2,602),bf_limite_admitir($f,'a',2,1200)];
    if (in_array(false,$checks,true)) throw new RuntimeException('Prueba fallida');
    echo "OK: límite, aislamiento y nueva ventana.\n";
} finally { unlink($f); }
