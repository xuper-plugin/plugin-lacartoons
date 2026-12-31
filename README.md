# LACartoons

Plugin de [Kino](https://kinotvapp.github.io/kino-plugins/) para ver las series animadas de [LACartoons](https://www.lacartoons.com/). Autor: YxhelZvl.

## Qué trae

- **Pantalla propia**, filas en el Inicio por categoría y búsqueda por nombre.
- Series con sus episodios, y descarga para ver sin conexión.
- Reproduce los videos públicos que enlaza el sitio, con sus propios lectores: no necesita otro plugin.

## Instalar

No aparece en la tienda de Kino. Para instalarlo: **Plugins ▸ Agregar plugins ▸ +** (en la TV, **Ajustes ▸ Plugins ▸ +**), y pega la dirección
de este repositorio.

Necesita Kino 0.9.55 o más nuevo (la pantalla propia, desde Kino 0.9.74). Al instalar, Kino muestra en rojo que puede reproducir video desde
cualquier servidor que indique.

En esta misma cuenta está [LA Cartoons Plus](https://github.com/xuper-plugin/kino-plugin-lacartoons), otro plugin para el mismo sitio, que sí
aparece en la tienda.

## Desarrollo

El código está en `src/`. `npm run build` lo empaqueta en `plugin.js` y `npm test` corre las pruebas.

No es un plugin oficial: el catálogo y los videos son del sitio y de los servidores donde están alojados. Licencia Apache-2.0 (ver `LICENSE`
y `NOTICE`).
