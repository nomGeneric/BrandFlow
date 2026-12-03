<?php
require __DIR__ . '/../public_html/api/_validacion_contacto.php';
$valido = ['nombre'=>' José ', 'correo'=>'prueba@example.com', 'servicio'=>'pwa', 'mensaje'=>'Hola <script>'];
if (brandflow_validar_contacto($valido)['nombre'] !== 'José') throw new Exception('No recorta nombre');
foreach (['nombre'=>' ', 'correo'=>'incorrecto', 'servicio'=>'otro', 'mensaje'=>str_repeat('á',2001)] as $campo=>$valor) {
    try { brandflow_validar_contacto(array_replace($valido, [$campo=>$valor])); }
    catch (InvalidArgumentException $e) { continue; }
    throw new Exception('Aceptó campo inválido: '.$campo);
}
if (brandflow_validar_contacto(array_replace($valido,['mensaje'=>str_repeat('á',2000)]))['mensaje'] !== str_repeat('á',2000)) throw new Exception('Límite Unicode');
echo "Validaciones de contacto correctas\n";
