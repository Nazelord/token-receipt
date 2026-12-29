<p align="center"><img src="extension/icons/128.png" width="96" alt="Token Receipt icon"></p>
<h1 align="center">Token Receipt</h1>
<p align="center">See what your open Claude chat would cost via API, and where it goes.</p>
<p align="center">
  <a href="https://github.com/Nazelord/token-receipt/actions/workflows/ci.yml"><img src="https://github.com/Nazelord/token-receipt/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-blue" alt="License: AGPL-3.0"></a>
</p>
<p align="center"><a href="README.es.md">Español</a></p>

![Token Receipt panel over a simulated chat](docs/screenshot.png)

*Illustrative screenshot: simulated page and made-up data.*

## Features
- **Cost via API** for Haiku, Sonnet, Opus and Fable, with and without prompt caching.
- **Where it goes:** your messages, attachments, responses and each tool result.
- **Per call breakdown**, so you can see the context grow.
- **Updates itself** when a response finishes.
- Light and dark theme, English and Spanish.
- No servers, no accounts, no dependencies.

## Install
1. Clone or download this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `extension` folder.

## How it works
The extension requests the open conversation from claude.ai, rebuilds the calls a model would receive over the API (each batch of tool results starts a new one), and prices every part at list rates from `extension/core.js`.

## Accuracy
This is an estimate, not an invoice.

| Not counted or approximated | Detail |
|---|---|
| Tool definitions | Only if you enter them in Settings |
| Reasoning | The API bills more than what is shown |
| Web search results | The browser gets only part of them; totals show `≥` |
| Images and system prompt | Not included |
| Tokens | 3.8 characters per token, not calibrated against API `usage` |
| Prompt cache | Assumed never to expire between calls |

It relies on an undocumented claude.ai route that may change. Check Anthropic's terms before using it.

## Privacy
Everything is computed in your browser. See [PRIVACY.md](PRIVACY.md).

## Development
```bash
node --test test/core.test.js
```
Releases: bump `version` in `extension/manifest.json` and push a matching tag (`vX.Y.Z`). GitHub Actions uploads it to the Chrome Web Store.

## Support
Bugs and ideas: [open an issue](https://github.com/Nazelord/token-receipt/issues). Anything else: [me@cjsanchez.dev](mailto:me@cjsanchez.dev).

## Contributing
Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Author
Made by **CJ Sanchez** · [cjsanchez.dev](https://cjsanchez.dev)

Built with help from an AI agent.

## License
[AGPL-3.0-only](LICENSE). The name and icon are reserved, see [NOTICE](NOTICE).

Independent project, not affiliated with or endorsed by Anthropic.
