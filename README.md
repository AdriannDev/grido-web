# Grido Santa Catalina, prototipo web

Página de una heladería con 38 sabores en 3D. No recibe pedidos: arma el mensaje y lo pasa a WhatsApp. PedidosYa y Rappi aparecen como segunda opción.

## Abrirla

Necesita Node 20.19, o 22.12 en adelante.

```powershell
npm install
npm run dev
```

El segundo comando abre la página en el navegador. Para verla en un celular conectado al mismo wifi, usa `npm run dev -- --host` y abre en el celular la dirección "Network" que aparece.

| Comando | Para qué sirve |
| --- | --- |
| `npm run dev` | Trabajar en la página |
| `npm run build` | Generar la versión final en `dist` |
| `npm run preview` | Revisar esa versión final |
| `npm test` | Comprobar los datos y los mensajes de WhatsApp |

## Poner los datos reales

| Qué | Dónde |
| --- | --- |
| WhatsApp, dirección, horario, fecha de apertura, enlaces de PedidosYa y Rappi | `src/config/store.js` |
| Precios de potes y productos | `src/data/products.js` |
| Sabores: descripción, ingredientes, calorías, colores | `src/data/flavors.js` |

En `src/config/store.js`:

- `simulated: true` muestra el aviso de datos de muestra, y el botón de WhatsApp no apunta a ningún número. Con el número real, cámbialo a `false`.
- `status: 'soon'` es el modo "muy pronto". El día de la apertura, cámbialo a `'open'`. Para ver antes cómo queda, agrega `?estado=abierto` a la dirección de la página.

## Qué es de muestra

- El número de WhatsApp, la dirección exacta, el horario y la fecha de apertura.
- Todos los precios. Son referencias de otros locales de Lima, no de Santa Catalina.
- Los enlaces de PedidosYa y Rappi, que llevan a la portada de cada app.

Los sabores, lo que distingue a cada uno y las calorías salen de la web y de la tabla nutricional de Grido Perú. Los sabores que no están en esa tabla dicen "Calorías por confirmar".

La base de cada helado (leche y crema de leche, o agua y azúcar) está puesta según su tipo. No es la lista oficial de ingredientes: para informar alergias hace falta que la marca la entregue.

## Antes de publicarla

- Las fotos y el logo son de la marca. Hace falta su permiso.
- `index.html` pide a los buscadores que no la muestren (`noindex`). Hay que quitar esa línea.

## Cómo está hecha

- `src/three`: los modelos 3D. Las bolas de helado, los ingredientes, el cono y los potes se generan con código, sin archivos de modelos.
- `src/sections`: una parte de la página por archivo.
- `src/styles`: los estilos, también por sección.
- Usa Vite, Three.js y GSAP, con las tipografías Fredoka y Nunito.

Si el equipo no tiene aceleración 3D, la página usa imágenes. Si la persona pidió menos movimiento en su sistema, se quitan las animaciones fuertes.

## Fuentes

Consultadas el 25 de diciembre de 2026.

- Productos y sabores: https://peru.gridohelado.com/productos/
- Tabla nutricional: https://peru.gridohelado.com/tablas/TablaNutricional-Granel.pdf
- Fotos: https://www.instagram.com/gridoperu/
- El local: https://www.instagram.com/gridosantacatalina/
- Precios de referencia: https://gridovinedos.hicperu.com.pe/ y la carta de Grido Surquillo en DiDi Food
