#!/bin/sh
set -eu
umask 077

# Do not run operator administrative commands as part of web startup.
if [ "${1:-}" != apache2-foreground ]; then
    exec "$@"
fi

mkdir -p /var/lib/kitchenware/covers \
    storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs
chmod 700 /var/lib/kitchenware/covers
php /usr/local/lib/kitchenware/preflight.php

# Laravel commands are the sole authority for schema and administrator initialization.
# Do not dump SQL/environment exceptions to container logs when startup fails.
if ! php artisan kitchenware:prepare-database --force --no-interaction >/dev/null 2>&1; then
    echo 'No fue posible preparar la base; revisar conexión y estado de migraciones.' >&2
    exit 1
fi
if ! php artisan kitchenware:initialize-admin --force --no-interaction >/dev/null 2>&1; then
    echo 'No fue posible inicializar el administrador; revisar configuración y usuarios existentes.' >&2
    exit 1
fi
echo 'Kitchenware: esquema, migraciones y administrador preparados.'
exec "$@"
