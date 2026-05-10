const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_ORIGIN") || "*";
const PROXY_AUTH = Deno.env.get("PROXY_AUTH");
const DISABLE_AUTH = Deno.env.get("DISABLE_AUTH") === "true" ||
  Deno.env.get("DISABLE_AUTH") === "1";

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
        "Access-Control-Allow-Methods": "*",
        "Access-Control-Allow-Headers": "*",
      },
    });
  }

  // Handle Auth
  if (!DISABLE_AUTH) {
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.toLowerCase().startsWith("basic ")) {
      return new Response("Unauthorized", {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="Proxy"',
          "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
        },
      });
    }

    const auth = authHeader.substring(6);
    const expectedAuth = PROXY_AUTH ? btoa(PROXY_AUTH) : null;

    // If PROXY_AUTH is not set, but auth is required, we probably should reject all since no valid auth exists.
    if (!expectedAuth || auth !== expectedAuth) {
      return new Response("Forbidden", {
        status: 403,
        headers: {
          "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
        },
      });
    }
  }

  const url = new URL(req.url);
  // Remove the leading slash from the pathname
  let targetUrlStr = url.pathname.substring(1) + url.search;

  if (targetUrlStr === "") {
    return new Response("Invalid target URL. Usage: /https://example.com/foo", {
      status: 400,
    });
  }

  if (
    !targetUrlStr.startsWith("http://") && !targetUrlStr.startsWith("https://")
  ) {
    targetUrlStr = "https://" + targetUrlStr;
  }

  try {
    const targetReq = new Request(targetUrlStr, {
      method: req.method,
      headers: req.headers,
      body: req.body,
    });

    // remove headers that might mess up the proxying
    targetReq.headers.delete("Host");

    // remove the proxy auth header so it doesn't leak to the target if auth is enabled
    // if auth is disabled, allow passing through custom Authorization headers to the target
    if (!DISABLE_AUTH) {
      targetReq.headers.delete("Authorization");
    }

    const targetRes = await fetch(targetReq);

    const resHeaders = new Headers(targetRes.headers);
    resHeaders.set("Access-Control-Allow-Origin", ALLOWED_ORIGIN);

    return new Response(targetRes.body, {
      status: targetRes.status,
      statusText: targetRes.statusText,
      headers: resHeaders,
    });
  } catch (e: unknown) {
    const errorMsg = e instanceof Error ? e.message : String(e);
    return new Response(`Error: ${errorMsg}`, { status: 500 });
  }
});
