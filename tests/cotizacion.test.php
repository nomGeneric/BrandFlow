<?php
declare(strict_types=1);
require __DIR__ . '/../public_html/api/_validacion.php';
$base = ['uuid'=>'12345678-1234-4123-8123-123456789abc','cliente'=>'Cliente de prueba','negocio'=>'Negocio de prueba','descripcion'=>'','total'=>1];
$catalogo = ['pwa'=>4500,'consultoria'=>1500,'marketing'=>2000,'seo'=>1800];
$keys = array_keys($catalogo);
for ($mask=1;$mask<16;$mask++) {
    $services=[];$expected=0;
    foreach ($keys as $i=>$key) if ($mask & (1<<$i)) { $services[]=$key;$expected+=$catalogo[$key]; }
    $result=brandflow_validar_cotizacion($base+['servicios'=>$services]);
    if ($result['total']!==$expected) throw new RuntimeException('Total incorrecto');
}
foreach ([[],['pwa','pwa'],['redes'],['desconocido']] as $services) {
    try { brandflow_validar_cotizacion($base+['servicios'=>$services]); }
    catch (InvalidArgumentException $e) { continue; }
    throw new RuntimeException('Se aceptó una selección inválida');
}
echo "OK: 15 combinaciones, total manipulado ignorado, 4 selecciones inválidas rechazadas.\n";
