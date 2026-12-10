<?php

require __DIR__.'/../vendor/autoload.php';

// Check before bootstrapping Laravel; do not delete or replace existing caches.
$application = require __DIR__.'/../bootstrap/app.php';

if ($application->configurationIsCached()) {
    throw new RuntimeException('Las pruebas requieren configuración sin caché para aislar la base de datos.');
}

unset($application);
