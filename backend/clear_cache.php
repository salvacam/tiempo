<?php
/* 
$allowed_origin = 'https://salvacam.js.org';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($origin !== $allowed_origin) {
    http_response_code(403);
    echo json_encode(['error' => 'Origen no permitido']);
    exit;
}

header("Access-Control-Allow-Origin: $allowed_origin");
*/
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require './src/JsonDB.class.php';

if (!isset($_GET["id"]) || empty($_GET["id"])) {
    $rtn = array("error" => "Falta identificador de la ciudad o localidad");
    http_response_code(500);
    print json_encode($rtn);
    die();
}

$db = new JsonDB("./db/");

$cacheDir = __DIR__ . '/db/';

if (!is_dir($cacheDir)) {
    echo json_encode(['status' => 'error', 'message' => 'La carpeta de caché no existe.']);
    exit;
}

$idCiudad = urlencode($_GET["id"]);

$db->delete("ciudad", "id", $idCiudad);

echo json_encode(['status' => 'ok']);
?>
