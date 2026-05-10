# cors-proxy-deno

A simple, environment-configurable CORS proxy designed to be run on [Deno Deploy](https://deno.com/deploy).
Built for the latest Deno 2.x and utilizes the `Deno.serve` API.

## Features

- Fully configurable via Environment Variables.
- Acts as a transparent proxy for HTTP/HTTPS requests.
- Returns proper CORS headers.
- Built-in HTTP Basic Auth protection.

## Usage

Simply prepend the URL you want to proxy with the proxy's URL. For example:

`https://your-proxy-url.deno.dev/https://api.example.com/data?query=123`

## Configuration

You can configure the proxy by setting the following environment variables:

| Variable | Description | Default |
| --- | --- | --- |
| `ALLOWED_ORIGIN` | The value to return in the `Access-Control-Allow-Origin` header. | `*` |
| `PROXY_AUTH` | The username and password for HTTP Basic Auth in the format `username:password` | `undefined` |
| `DISABLE_AUTH` | Set this to `true` or `1` to disable the HTTP Basic Auth requirement. By default, auth is enabled and required if this is not explicitly disabled. | `false` |

**Important Note regarding Authentication**:
By default, authentication is **enabled**. If you do not set `DISABLE_AUTH=true`, the proxy will reject all requests with a `401 Unauthorized` if no valid `PROXY_AUTH` is provided. If `PROXY_AUTH` is missing on the server and `DISABLE_AUTH` is not set, all requests will be rejected with `403 Forbidden` since there is no valid credential to match against.

## Local Development

1. Ensure you have the latest [Deno](https://deno.land/) installed (Deno 2.x recommended).
2. Run the proxy locally:

```bash
# With no auth
DISABLE_AUTH=true deno run --allow-net --allow-env main.ts

# With auth
PROXY_AUTH="admin:secret" deno run --allow-net --allow-env main.ts
```

Test it locally:

```bash
curl -u admin:secret "http://localhost:8000/https://api.github.com/users/denoland"
```

## Deployment to Deno Deploy

This project is built to run natively on Deno Deploy.

1. Go to [Deno Deploy Console](https://console.deno.com/).
2. Create a new organization (if you haven't already) and create a **New App**.
3. Link your GitHub repository.
4. **App Config**: Deno Deploy should auto-detect the configuration. Make sure:
    - Framework preset: `No Preset`
    - Runtime configuration: `Dynamic`
    - Dynamic Entrypoint: `main.ts`
5. **Environment Variables**: Add your desired environment variables (e.g. `PROXY_AUTH`, `ALLOWED_ORIGIN`, or `DISABLE_AUTH`).
6. Click **Create App**.

For more detailed information, visit the [Deno Deploy Getting Started guide](https://docs.deno.com/deploy/getting_started/).
