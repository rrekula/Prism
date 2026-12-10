# Deploying Prism

Prism needs one HTTPS address that is always up. Zoom sends its webhooks there,
the panel loads from it, and the panel's WebSocket connects back to it.

The host must not put the app to sleep. Zoom revalidates the webhook endpoint
every 72 hours, expects an answer within 3 seconds, and stops sending events
after repeated failures.

## Heroku

1. Create an app and note its address under **Settings**, **Domains**.
2. Add the settings below under **Config Vars**.
3. Under **Deploy**, connect the GitHub repository and deploy `main`.
4. Under **Resources**, use a **Basic** dyno or larger. Eco dynos sleep.
5. Check that `https://ADDRESS/healthz` returns `{"ok":true,...}`.

| Setting | Value |
|---|---|
| `ZM_RTMS_CLIENT`, `ZM_RTMS_SECRET` | The Zoom app's client ID and secret |
| `ZM_RTMS_SECRET_TOKEN` | The Zoom app's webhook secret token |
| `CREATEAI_API_KEY` or `ANTHROPIC_API_KEY` | The model provider's key |
| `VISION_MODEL` | A vision model that key can use |
| `ZOOM_LENS_PUBLIC_URL` | `https://ADDRESS`, with no trailing slash |

The development settings in `.env.example` are off by default and should stay
off on a server. Heroku sets `PORT` itself.

## Other hosts

The `Dockerfile` runs on any x64 container host. Use `/healthz` as the health
check and pass the same settings as environment variables. Outside a container,
the RTMS SDK needs a system with `GLIBCXX_3.4.31` or newer.

Log lines saying `failed to open file [/app/logs/...]` are harmless. The RTMS
SDK writes its own log only if a `logs` folder exists. Leave it out, so no
meeting details are written to disk.

## Zoom app settings

| Where | Value |
|---|---|
| OAuth Redirect URL | `https://ADDRESS/auth/callback` |
| OAuth Allow List | `https://ADDRESS` |
| Event notification endpoint URL | `https://ADDRESS` |
| Home URL | `https://ADDRESS` |
| Domain Allow List | `ADDRESS` |
| Deauthorization Notification URL (production) | `https://ADDRESS/zoom/deauthorized` |

- Subscribe to **RTMS Started** and **RTMS Stopped**. Their scopes must be
  required, not optional, or Zoom sends no events.
- Turn on **Zoom App SDK** and include `getMeetingUUID`, `getUserContext` and
  `startRTMS`.
- The panel's Start button needs Zoom desktop client 6.5.5 or later.

## Local development

Run `npm start` with a `.env` file and an HTTPS tunnel to port 8080, such as
ngrok. Put the tunnel's address in `ZOOM_LENS_PUBLIC_URL` and in the Zoom app
settings above.
