# Book and Quill

Editor de libros pixelado inspirado en Minecraft: 19 caracteres por línea, 14 líneas
por página, códigos de color `§` y guardado local. Es una **reinterpretación fan**
hecha desde cero, no un producto oficial.

- Web: <https://rk8hub.github.io/Book-and-Quill/>
- Descargas: <https://github.com/RK8hub/Book-and-Quill/releases>
- Plataformas: Android, Linux, Windows y macOS (además de la versión web).

## Aviso legal

> **NO ES UN PRODUCTO OFICIAL DE MINECRAFT. NO ESTÁ APROBADO NI ASOCIADO CON MOJANG
> O MICROSOFT.**  
> *(NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR
> MICROSOFT.)*

Proyecto **fan, sin ánimo de lucro y con fines educativos**, no afiliado a Mojang
Studios ni a Microsoft. "Minecraft" es una marca de Mojang/Microsoft y los recursos
visuales y sonoros inspirados en el juego pertenecen a **Mojang AB y Microsoft
Corporation** (`© Mojang AB. TM Microsoft Corporation`); **no se licencian en este
repositorio**. Si los titulares lo solicitan, el contenido se retira **a la primera
solicitud recibida**.

El software se ofrece **tal cual**, sin garantía y **sin compromiso de
mantenimiento**. El detalle completo está en [DISCLAIMER.md](DISCLAIMER.md).

### Propósito

Reinterpretación *clean-room* construida observando el comportamiento visible del
editor de libros de Minecraft. **No se usó, copió ni descompiló el código de
Minecraft.** El objetivo es practicar el **análisis abstracto de funciones** y la
**ingeniería inversa de caja negra**.

## Licencia

- **Código original**: MIT, ver [LICENSE](LICENSE). Copyright (c) 2026 RK8hub.
- **Recursos de terceros**: no cubiertos por MIT, ver
  [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- **Fuente Monocraft**: © 2022 Idrees Hassan, SIL OFL 1.1, ver
  [LICENSES/OFL-1.1.txt](LICENSES/OFL-1.1.txt).

Una licencia OSI como MIT no prohíbe el uso comercial; "sin ánimo de lucro" describe
la intención del proyecto, no una restricción añadida a la licencia del código.

## Tecnologías

React Native 0.89 · react-native-web · react-native-webview · Electron · Vite ·
TypeScript · WebView con editor `contenteditable`. El sitio de descargas usa
**Astro 7**, **Tailwind CSS 4** y **pnpm**.

## Desarrollo

Requisitos: Node `>= 22.11`, JDK 17 y, para Android, SDK 37, build-tools 37 y NDK
`28.2.13676358`. El sitio requiere además **pnpm**. Configura `ANDROID_HOME` y
`JAVA_HOME` en tu entorno; el archivo `android/local.properties` es local y no se
versiona.

```sh
npm install

npm run web          # app en el navegador (Vite, 127.0.0.1:5173)
npm run web:build    # build web en dist-web/
npm run android      # app Android (Metro + emulador/dispositivo)
npm run electron     # app de escritorio

npm test             # jest
npm run lint         # eslint
npx tsc --noEmit     # tipos
```

### Sitio de descargas (Astro + Tailwind + pnpm)

```sh
pnpm --dir site install
pnpm --dir site dev      # http://localhost:4321/Book-and-Quill/
pnpm --dir site build    # sitio estático en site/dist/
pnpm --dir site preview

npm run site:play        # compila la app web y la copia a site/public/play
npm run site:play:clean  # quita site/public/play
```

## Compilar binarios

```sh
# Android (APK firmado con el debug keystore del repo)
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a

# Escritorio (Electron)
npm run electron:dist:linux   # AppImage + tar.gz
npm run electron:dist:win     # instalador NSIS
npm run electron:dist:mac     # DMG
```

Los artefactos quedan en `dist-pc/` y `android/app/build/outputs/apk/release/`.

### Integración continua

- `.github/workflows/ci.yml`: lint, tipos, tests y build web; además compila el
  sitio Astro, en cada push/PR.
- `.github/workflows/pages.yml`: publica `site/dist` (con la app web en `/play/`)
  en GitHub Pages.
- `.github/workflows/release.yml`: al empujar un tag `v*` compila Android, Linux,
  Windows y macOS y adjunta los binarios a un GitHub Release.

Nombres de los assets de release (enlaces estables con `/releases/latest/download/`):

| Plataforma | Asset |
| --- | --- |
| Android | `Book-and-Quill-android.apk` |
| Linux | `Book-and-Quill-linux.AppImage`, `Book-and-Quill-linux.tar.gz` |
| Windows | `Book-and-Quill-windows-setup.exe` |
| macOS | `Book-and-Quill-macos.dmg` |

## Estructura

```
src/        código compartido de la app
web/        entrada web (Vite + react-native-web)
electron/   shell de escritorio
android/    proyecto Android nativo
ios/        proyecto iOS nativo
site/       proyecto Astro del sitio de descargas (GitHub Pages)
scripts/    utilidades (copia de la app web a site/public/play)
.github/    workflows de CI, Pages y releases
```

## Créditos

- [Monocraft](https://github.com/IdreesInc/Monocraft) de Idrees Hassan (OFL 1.1).
- Silueta de velociraptor: Itai Fein, **CC0 1.0**, vía
  [PhyloPic](https://www.phylopic.org/images/fc9271c1-c59d-41bf-941e-9c5a084169c7/velociraptor-mongoliensis).
- [React Native](https://reactnative.dev), [React Native Web](https://necolas.github.io/react-native-web/),
  [Electron](https://www.electronjs.org) y [Vite](https://vite.dev).
- Inspirado en el editor de libros de Minecraft y en la tienda del April Fools de 2011.

## English summary

Book and Quill is a non-profit fan reinterpretation of Minecraft's book editor.
It is **not affiliated with Mojang or Microsoft**, and it is made **without using
or decompiling Minecraft's code**; the goal is educational practice in abstract
function analysis and black-box reverse engineering. The original code is MIT
licensed, while Minecraft-inspired assets remain the property of Mojang AB and
Microsoft Corporation and are not licensed here. The software is provided as is,
without warranty or maintenance, and content will be removed upon the first request
from the rights holders. See [DISCLAIMER.md](DISCLAIMER.md).
