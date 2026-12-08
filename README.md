# Prism

**See every screen clearly.**

You join a meeting late, someone is sharing a dense chart, and you'd rather not interrupt everyone to ask what it means. Prism is a panel inside Zoom where you can ask about the shared screen, and the answer appears only in your panel.

I'm building it for the Next Lab Zoom Fellowship at Arizona State University. The [project site](https://prismforzoom.vercel.app) has a demo with scripted answers.

## From screen share to answer

Zoom streams the shared screen to the server through RTMS. When you ask, FFmpeg turns the latest frame into an image, a Claude vision model answers through ASU CreateAI, and the reply comes back over a WebSocket to your panel alone.

You can ask Prism to describe the screen, explain it, or say what changed, then follow up with your own questions. Each participant gets 60 requests a day per meeting, including automatic updates, 5 seconds apart.

Built with **Node.js, Express, Zoom’s Apps and RTMS SDKs, ASU CreateAI, WebSockets, and FFmpeg**.

Prism sees only the screen share, never audio, video, chat or transcripts. Images and questions go to the model provider without redaction, and Prism doesn't tell the presenter. Nothing is kept on disk by default; the [privacy notes](docs/privacy.md) have the details.

## Run locally

Requires Node.js 22.9+ on an Apple silicon Mac or x64 Linux, a configured Zoom Marketplace app, and an ASU CreateAI token or an Anthropic API key. `npm ci` downloads FFmpeg.

```bash
git clone https://github.com/richithareddyy/Prism.git
cd Prism
npm ci
npm test
cp .env.example .env
```

Set the Zoom credentials, webhook secret, and API key in `.env`, check that your account can use the model named there, then run `npm start`. The server defaults to port 8080. Zoom needs a stable HTTPS address; [deployment instructions](docs/deploy.md) cover that setup. `/healthz` shows when Zoom last reached the server since it started.

`npm test` checks panel identity and webhook signatures, session isolation, host controls, rate limits, accessibility triggers, retention, what the server logs, the warning about missing Zoom permissions, and the CreateAI request format against a local stand-in. It doesn't call a real model or measure answer accuracy, and answers can misread a screen.

[Full guide](GUIDE.md) · [Live meeting checklist](docs/live-test.md) · [Panel protocol](docs/protocol.md) · [Marketplace notes](docs/marketplace.md)

[Privacy Policy](https://prismforzoom.vercel.app/privacy.html) · [Terms](https://prismforzoom.vercel.app/terms.html) · [Support](https://prismforzoom.vercel.app/support.html)

Started from Zoom’s RTMS JavaScript quickstart, credited in [LICENSE](LICENSE).
