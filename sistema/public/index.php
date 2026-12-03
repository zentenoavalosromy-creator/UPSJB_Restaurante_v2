<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Determine if the application is in maintenance mode...
if (file_exists($maintenance = __DIR__.'/../storage/framework/maintenance.php')) {
    require $maintenance;
}

// Aviso amigable si todavía no se instalaron las dependencias (carpeta vendor)
if (! file_exists(__DIR__.'/../vendor/autoload.php')) {
    http_response_code(503);
    echo '<!DOCTYPE html><meta charset="utf-8"><title>D\'RAFFI | Falta instalar</title>'
        .'<body style="font-family:system-ui,sans-serif;max-width:640px;margin:12vh auto;padding:0 20px;color:#17251f">'
        .'<h1>D\'RAFFI</h1><p>Falta la carpeta <code>vendor</code>. En la terminal de Laragon, dentro de la carpeta del proyecto, ejecuta:</p>'
        .'<pre style="background:#f3efe6;padding:14px;border-radius:8px">composer install</pre>'
        .'<p>Luego recarga esta página.</p></body>';
    exit;
}

// Register the Composer autoloader...
require __DIR__.'/../vendor/autoload.php';

// Bootstrap Laravel and handle the request...
/** @var Application $app */
$app = require_once __DIR__.'/../bootstrap/app.php';

$app->handleRequest(Request::capture());
