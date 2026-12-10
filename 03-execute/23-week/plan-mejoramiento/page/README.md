# Kitchenware — Página pública (bloque 9)

Presentación estática del producto, independiente de Laravel y de PostgreSQL.
No es una segunda aplicación administrativa: explica el sistema y enlaza a React.
No consulta la API, publica registros ni contiene formularios, credenciales,
estadísticas de uso, testimonios o datos de vecinos.

## Requisitos y decisiones

- Node.js 24 o posterior; verificado con Node 24.22.2 y npm 11.19.1.
- Navegador moderno. El contenido, preguntas y enlaces funcionan sin JavaScript.
- HTML semántico, CSS adaptable, JavaScript nativo y SVG propios/locales.
- Ninguna dependencia de ejecución ni fuentes, imágenes o scripts de terceros.
- Playwright, axe-core y Prettier son únicamente herramientas de desarrollo, con
  versiones exactas en package-lock.json.

T-23 en ../docs/tasks.md pide producto, problema, funcionalidades, tecnologías,
diseño adaptable e independencia del backend. ../docs/plan.md, fase 8, exige además
no mostrar información sobre la prueba técnica o el plan académico en la página.
Se preserva la distinción de ../docs/architecture.md: page/ presenta; app/ gestiona.
El diseño utiliza los verdes, crema y naranja de app/, con una ilustración SVG local.

## Ejecución local sin instalar dependencias

Desde `03-execute/23-week/plan-mejoramiento/page/`, con Node.js 24:

```sh
node scripts/serve.mjs
```

Abrir `http://127.0.0.1:4174`. No requiere npm install/npm ci, Laravel ni PostgreSQL.
El servidor solo escucha en loopback y publica el manifiesto de recursos conocido;
no expone README, pruebas, configuración o archivos .env. Si el puerto está ocupado,
falla sin reemplazar otro proceso. Para otro puerto: `PAGE_PORT=4175 node scripts/serve.mjs`.

Sin URL administrativa configurada, los tres accesos muestran «Acceso administrativo
no disponible» como elementos no interactivos. El aviso explica: «El acceso
administrativo requiere un entorno habilitado.». No se inventa un destino local ni
se deriva una dirección de Codespaces. El contenido funciona sin JavaScript.

## Acceso a la aplicación React

KITCHENWARE_APP_URL es opcional. Si se proporciona, se valida e inserta en los tres
accesos; no se captura mediante parámetros de URL ni del encabezado Host.

| Contexto     | Configuración                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------ |
| Publicación  | URL HTTPS explícita de un entorno administrativo estable, o variable vacía para mostrar el aviso |
| Vista local  | Permite una dirección HTTP/HTTPS explícita o ruta del mismo origen para QA                       |
| Sin variable | Tres avisos sin enlaces administrativos                                                          |

El build público rechaza destinos relativos, HTTP, direcciones IP, localhost,
dominios locales/reservados y hosts temporales de Codespaces. También rechaza
credenciales, espacios, query y fragmentos. La validación de formato no demuestra
que el servicio externo esté disponible: el responsable debe comprobar su URL real.
KITCHENWARE_APP_PORT y las variables CODESPACE_NAME/puerto reenviado ya no generan
un destino automáticamente. No publicar una dirección temporal del Codespace.

Para consultar React localmente durante desarrollo, puede usarse explícitamente:

```sh
KITCHENWARE_APP_URL=http://127.0.0.1:15173/login node scripts/serve.mjs
```

Ese ejemplo solo corresponde al entorno local previamente documentado. No es una
URL de publicación. El comando de build público lo rechaza. El verificador opcional
scripts/verify-app.mjs usa explícitamente `{ preview: true }` para su copia temporal
de QA; esa opción no está habilitada en el CLI de build ni en GitHub Actions.
No se modifica la aplicación React, su API, JWT ni sus permisos.

## Generación estática y validación del artefacto

```sh
node scripts/check.mjs
node scripts/build.mjs
node scripts/verify-artifact.mjs
```

Estas operaciones usan únicamente Node estándar. La generación prepara el HTML y
copia cinco archivos públicos a dist/: index.html, styles.css, site.js,
assets/mark.svg y assets/kitchen.svg. La salida ocupa aproximadamente 30 KB y está
ignorada por Git. No se copian fuentes de Laravel, React, pruebas, .env ni datos.
No abrir src/index.html como producto final: contiene marcadores de renderizado.

Para publicar sin aplicación administrativa, dejar KITCHENWARE_APP_URL vacía o
sin definir. Para configurar un destino real, establecerla desde el entorno antes
de ejecutar tanto el build como verify-artifact. Su valor quedará visible en HTML;
no debe contener información privada. Cambiar la variable después exige un nuevo build.

El verificador exige exactamente esos cinco archivos, rechaza archivos/directorios
adicionales y enlaces simbólicos/duros, coteja los recursos con sus fuentes y exige
que el HTML corresponda a la configuración pública actual. Comprueba enlaces y
fragmentos, los tres accesos y la ausencia de marcadores pendientes. Un dist/ antiguo
con otra URL o archivos adicionales falla; no se limpia ni publica automáticamente.
El workflow usa un checkout nuevo, donde dist/ todavía no existe.

## Publicación manual con GitHub Actions y GitHub Pages

El workflow está en `.github/workflows/kitchenware-page.yml` de la **raíz del
repositorio**, no dentro de Kitchenware: GitHub busca allí los workflows. Es el
único archivo de esta preparación situado fuera de page/.

Características:

- Solo workflow_dispatch: no publica por push, pull request ni cron.
- Los jobs solo se ejecutan para main en luisbuitrago-hub/ADSO-3239137.
- Node.js 24, sin instalar dependencias ni crear cachés de paquetes.
- Comprobaciones y build con working-directory de page/; la acción de subida usa
  la ruta completa desde la raíz del repositorio.
- Solo se sube `03-execute/23-week/plan-mejoramiento/page/dist` como artefacto.
- Build con contents: read; despliegue con pages: write e id-token: write mediante
  las acciones oficiales. No necesita un PAT ni secretos de la aplicación.
- Entorno github-pages y concurrencia para evitar despliegues simultáneos.
- configure-pages lleva enablement: false: no crea ni habilita Pages automáticamente.

Pasos que realiza personalmente el responsable tras revisar los archivos:

1. Revisar y publicar manualmente los cambios en main. Esta preparación no hace commits ni push.
2. Como el repositorio es un fork, comprobar que GitHub Actions esté habilitado y
   que las acciones oficiales utilizadas estén permitidas.
3. En Settings → Pages → Build and deployment, elegir GitHub Actions. Se requiere
   permiso de administración/mantenimiento. No se ha realizado esta operación.
4. En Settings → Secrets and variables → Actions → Variables, añadir opcionalmente
   KITCHENWARE_APP_URL con la URL HTTPS real de React. Es una variable pública,
   no una contraseña. Omitirla o dejarla vacía para publicar los avisos sin enlaces.
5. Revisar/proteger el entorno github-pages para permitir únicamente main.
6. En Actions → Kitchenware public page → Run workflow, seleccionar main.
7. Comprobar los jobs build y deploy y utilizar la URL que devuelve el despliegue.

Sin dominio personalizado, la URL esperada es:

`https://luisbuitrago-hub.github.io/ADSO-3239137/`

Es una URL prevista, **no un sitio ya publicado por esta tarea**. El HTML y los
recursos relativos se prueban bajo /ADSO-3239137/ y /ADSO-3239137/kitchenware/,
incluyendo index.html. En el alojamiento real comprobar también la barra final,
HTTP 200, CSS/JS/SVG, navegación móvil, teclado y los tres accesos.

GitHub Pages admite un sitio por repositorio. El artefacto de este workflow contiene
solo Kitchenware; no publica /docs ni otras actividades académicas. Un despliegue
posterior de otro workflow reemplazaría el sitio: para incorporar otras secciones
se necesita un artefacto conjunto deliberado. Pages no ejecuta Laravel/PostgreSQL
ni sirve la aplicación React administrativa; esta mantiene su alojamiento separado.

Referencias: [workflows de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
y [origen de publicación](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Pruebas

```sh
node --test --test-isolation=none tests/*.test.mjs
node scripts/check.mjs
node scripts/build.mjs
node scripts/verify-artifact.mjs
```

Las pruebas nativas no requieren dependencias. Para las suites opcionales de navegador
se necesitan las dependencias de desarrollo ya declaradas, Chromium y sus bibliotecas.
No se instalan ni se ejecutan esas suites en el workflow de publicación:

```sh
npx playwright install chromium
npm run test:e2e
```

Las herramientas pueden necesitar autorización de red/ejecución para descargar
Chromium, abrir puertos locales y lanzar el navegador. No instalar paquetes globales
si el entorno no lo permite. Las evidencias históricas reutilizaron Chromium y
bibliotecas de /tmp. En la preparación de Pages solo se ejecutan las pruebas nativas;
no se descargan ni lanzan navegadores.

Pruebas nativas Node (sin dependencias): contenido público, configuración de destinos,
escape HTML, build, recursos, HTTP, encabezados y rechazo de rutas privadas. Se usa
--test-isolation=none para mostrar cada caso de forma explícita en este entorno.
Playwright verifica escritorio 1440×1000, móvil 390×844 y ancho de 320 px, enlaces,
teclado, foco, menú, imágenes cargadas, recursos locales, FAQ, movimiento reducido,
contenido sin JavaScript y axe WCAG 2 A/AA y 2.1 A/AA.

### Integración real con app/

Requiere las dependencias ya utilizadas por React (`npm ci` dentro de app/ si faltan):

```sh
npm run test:integration
```

El verificador copia solo fuentes públicas de React a un directorio temporal, reutiliza
sus herramientas instaladas y asigna caché y puertos de prueba propios. Sirve una
compilación de esta página con el enlace al puerto temporal real. Comprueba en ambos
tamaños que pulsar el acceso abre el formulario de login de React. Intercepta cualquier
solicitud a /api/v1 y exige que no exista ninguna. No introduce credenciales, no inicia
sesión, no requiere PostgreSQL y no modifica fuentes de app/ ni secretos .env.
El servidor Vite temporal usa configuración mínima de QA con el plugin React; esta
prueba verifica la aplicación y el enlace, no el despliegue Docker de React.
Al terminar cierra únicamente sus servidores. No reutiliza procesos de desarrollo.

Resultados detallados, incidencias y límites: [VERIFICATION.md](VERIFICATION.md).
Ese informe conserva las evidencias históricas. La preparación de Pages se comprobó
localmente con 23 pruebas nativas aprobadas, cero fallidas, generación pública y
verificación del artefacto de cinco archivos. El workflow se revisó y validó
localmente; no se ejecutó en GitHub ni se habilitó/publicó Pages. Las suites de
navegador no se repitieron en esta preparación.
Capturas ignoradas: test-results/browser/**/presentation.png. dist/, node_modules/ y
artefactos de pruebas están ignorados. La excepción local de .gitignore conserva el
lockfile sin modificar las reglas del repositorio.

## Estrategia futura para Docker Compose

No se cambió infra/: su configuración de API/PostgreSQL/React ya está comprobada.
La página puede desplegarse como un cuarto servicio estático independiente:

1. Compilar dist/ con el destino público real de React mediante KITCHENWARE_APP_URL.
2. Preparar un complemento Compose separado, por ejemplo compose.page.yaml, para un
   servidor estático sin privilegios. Publicar un puerto libre solo en loopback y
   copiar dist/ a la imagen o montarlo en modo de solo lectura.
3. Conservar compose.yaml y compose.app.yaml, sus volúmenes, redes y servicios. La
   presentación no requiere red de base de datos ni secretos o credenciales de API.
4. Exponer por el proxy HTTPS autorizado y mantener privados los puertos de Codespaces.
   Si se usan orígenes separados, el enlace debe contener el origen real de React;
   no añadir un prefijo /app/ porque React actualmente utiliza rutas desde la raíz.
5. Comprobar rutas, MIME, recursos, acceso al login y cabeceras de seguridad en ese
   despliegue antes de acreditarlo. No ejecutar el arranque sobre servicios existentes
   sin revisar proyecto y puertos.

Esta es una estrategia documentada: no se añadió un servicio Docker ni se ejecutó
un despliegue de page/. Por tanto, no se acredita aquí la integración Docker de la
página. El servidor de desarrollo proporciona CSP y nosniff; el alojamiento estático
elegido debe configurar sus propias cabeceras y HTTPS.

## Alcance y pendientes

No hay funcionalidades de inventario o gestión duplicadas ni enlace de registro
público de vecinos. La página permanece utilizable sin backend y sin JavaScript;
JavaScript solo mejora menú y foco. Las animaciones CSS respetan prefers-reduced-motion.
No hay seguimiento, cookies ni almacenamiento del navegador.

La publicación está preparada pero pendiente de habilitación y ejecución manual.
Quedan integración Docker de page/, prueba del origen remoto privado
con sesión GitHub y accesibilidad manual con lectores de pantalla. Axe y las pruebas
no constituyen una certificación de accesibilidad ni una auditoría universal de
secretos; la revisión se acota al contenido, recursos publicados y comportamiento
verificados. No se mide Core Web Vitals ni rendimiento bajo carga.

Los commits y la publicación son responsabilidad del usuario. No se ejecutó git add,
git commit, git push ni cambios de ramas/historial. No se desarrolló tool/ ni se
modificaron funcionalidades o datos de Laravel, React o PostgreSQL.
