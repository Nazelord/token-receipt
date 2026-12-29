<p align="center"><img src="extension/icons/128.png" width="96" alt="Ícono de Token Receipt"></p>
<h1 align="center">Token Receipt</h1>
<p align="center">Mira cuánto costaría por API tu chat de Claude abierto, y en qué se va.</p>
<p align="center"><a href="README.md">English</a></p>

![Panel de Token Receipt sobre un chat simulado](docs/screenshot.png)

*Imagen ilustrativa: página simulada y datos ficticios.*

## Funciones
- **Costo por API** en Haiku, Sonnet, Opus y Fable, con y sin caché.
- **En qué se va:** tus mensajes, adjuntos, respuestas y cada resultado de herramienta.
- **Desglose por llamada**, para ver crecer el contexto.
- **Se actualiza sola** cuando termina una respuesta.
- Tema claro y oscuro, inglés y español.
- Sin servidores, cuentas ni dependencias.

## Instalar
1. Clona o descarga este repositorio.
2. Abre `chrome://extensions` y activa **Modo de desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la carpeta `extension`.

## Cómo funciona
Pide a claude.ai la conversación abierta, reconstruye las llamadas que recibiría un modelo por API (cada tanda de resultados de herramientas abre una nueva) y cobra cada parte a las tarifas de lista de `extension/core.js`.

## Precisión
Es una estimación, no una factura.

| No se cuenta o se aproxima | Detalle |
|---|---|
| Definiciones de herramientas | Solo si las ingresas en Ajustes |
| Razonamiento | La API cobra más de lo que se ve |
| Resultados de búsqueda web | Llega solo una parte; el total muestra `≥` |
| Imágenes y prompt de sistema | No incluidos |
| Tokens | 3.8 caracteres por token, sin calibrar contra `usage` |
| Caché | Se supone que no expira entre llamadas |

Usa una ruta no documentada de claude.ai que puede cambiar. Revisa los términos de Anthropic antes de usarla.

## Privacidad
Todo se calcula en tu navegador. Ver [PRIVACY.md](PRIVACY.md).

## Desarrollo
```bash
node --test test/core.test.js
```
Para publicar: sube `version` en `extension/manifest.json` y crea la etiqueta igual (`vX.Y.Z`).

## Soporte
Errores e ideas: [abre un issue](https://github.com/Nazelord/token-receipt/issues). Lo demás: [me@cjsanchez.dev](mailto:me@cjsanchez.dev).

## Contribuir
Se aceptan issues y pull requests. Lee antes [CONTRIBUTING.md](CONTRIBUTING.md).

## Autor
Hecho por **CJ Sanchez** · [cjsanchez.dev](https://cjsanchez.dev)

Construido con ayuda de un agente de IA.

## Licencia
[AGPL-3.0-only](LICENSE). El nombre y el ícono están reservados, ver [NOTICE](NOTICE).

Proyecto independiente, no afiliado ni respaldado por Anthropic.
