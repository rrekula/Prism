# Prism

**See every screen clearly.**

Prism is a Zoom app that answers questions about a shared screen. It opens as a panel inside the meeting, so you can ask what a chart or slide means without interrupting the presenter. The answer appears only in your panel.

I'm a graduate student at Arizona State University, and I'm building Prism for the Next Lab Zoom Fellowship. You can try the [demo](https://prismforzoom.vercel.app) in a browser. It uses scripted answers.

## Features

- Describe or explain what's on the shared screen
- Say what changed since your last answer
- Take your own questions and follow-ups
- Read out screen changes through your screen reader
- Color Assist, which explains what colors mean when a screen relies on them
- A host switch that turns Prism off for the meeting

## How it works

Zoom streams the shared screen to a Node.js server through Realtime Media Streams (RTMS). When you ask something, FFmpeg turns the latest frame into an image, and a Claude vision model reads it through ASU CreateAI. The reply goes back over a WebSocket to the person who asked.

The server is built with Express, and the panel is plain JavaScript using the Zoom Apps SDK. Each participant gets 60 requests a day per meeting, including automatic updates, with 5 seconds between requests.

## Privacy and limits

Prism receives the screen share only, not meeting audio, camera video, chat, or transcripts. By default it keeps no screen content on disk. Images and questions go to the model provider without redaction, and Prism doesn't notify the presenter. The [privacy notes](docs/privacy.md) cover what is stored and for how long.

Answers can be wrong, especially with small text or dense charts, so check anything important against the screen.

## Run it locally

You need Node.js 22.9 or later on an Apple silicon Mac or x64 Linux, a Zoom Marketplace app, and an ASU CreateAI token or an Anthropic API key.

```bash
git clone https://github.com/richithareddyy/Prism.git
cd Prism
npm ci
npm test
cp .env.example .env
```

Fill in `.env`, then run `npm start`. The server listens on port 8080. Zoom also needs a public HTTPS address, which the [deployment guide](docs/deploy.md) covers.

The tests cover identity checks, webhook signatures, privacy between participants, rate limits, and accessibility triggers. They don't call a real model or measure how accurate the answers are.

## Project layout

| Folder | Contents |
|---|---|
| `src/` | Server, Zoom stream handling, and model requests |
| `public/` | The panel shown inside Zoom |
| `site/` | Project website and demo |
| `scripts/` | Development tools |
| `test/` | Automated tests |

## Documentation

- [Accessibility](docs/accessibility.md)
- [Privacy](docs/privacy.md)
- [Deployment](docs/deploy.md)
- [Panel protocol](docs/protocol.md)

[Privacy Policy](https://prismforzoom.vercel.app/privacy.html) · [Terms](https://prismforzoom.vercel.app/terms.html) · [Support](https://prismforzoom.vercel.app/support.html)

## Credits

Prism started from Zoom's RTMS JavaScript quickstart. It's an independent student project, not a Zoom product. See [credits](docs/credits.md) and the [MIT license](LICENSE).
