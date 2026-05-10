# Guidelines for AI Agents

Welcome to the `cors-proxy-deno` repository! If you are an AI agent or assistant contributing to this codebase, please follow the guidelines below to ensure consistency and quality.

## Environment & Tooling

1. **Deno 2.x**: This repository uses the latest version of Deno (2.x). Ensure all scripts and checks are compatible.
2. **Deno Deploy**: The primary deployment target is Deno Deploy. Do not introduce dependencies or node-specific modules that are unsupported by the Deno Deploy environment. Stick to standard web APIs and Deno built-ins.
3. **No package.json**: Do not use npm or yarn. Manage dependencies (if any) via `jsr:` or `https:` imports as per standard Deno practices.

## Coding Standards

- **TypeScript**: All code should be written in TypeScript with strong typing.
- **Formatting & Linting**: Rely on `deno fmt` and `deno lint` to ensure code quality. Before submitting changes, run these tools or ensure the code conforms to standard Deno style guidelines.
- **Error Handling**: Catch exceptions when using network-bound API calls (e.g. `fetch()`). Respond with proper HTTP status codes (e.g., 500 for internal server errors) instead of crashing the proxy.

## Application Architecture

- The main entry point is `main.ts` using the `Deno.serve` API.
- The app forwards requests by taking the URL component after the host (e.g., `http://proxy-url/<target-url>`) and issuing a `fetch` to that `<target-url>`.
- The proxy must scrub specific headers like `Host` and proxy-specific `Authorization` headers to avoid leaking them to the destination.
- The proxy modifies `Access-Control-Allow-Origin` on the response to allow configured origins.

## Testing

- Create tests in files suffixed with `_test.ts` (e.g., `main_test.ts`).
- Use Deno's built in testing API (`Deno.test`).
- Write comprehensive tests including tests for missing authentication, invalid authentication, valid authentication, preflight (OPTIONS) requests, and valid proxy forwarding.
