import { assertEquals, assertStringIncludes } from "jsr:@std/assert@1";

Deno.test("CORS Preflight request", async () => {
  Deno.env.set("DISABLE_AUTH", "true");
  Deno.env.set("ALLOWED_ORIGIN", "https://my-app.com");

  const command = new Deno.Command("deno", {
    args: ["run", "-A", "main.ts"],
    stdout: "piped",
    stderr: "piped",
  });

  const child = command.spawn();
  // wait for server to start
  await new Promise((r) => setTimeout(r, 1000));

  try {
    const res = await fetch("http://localhost:8000/", {
      method: "OPTIONS",
    });

    assertEquals(res.status, 200);
    assertEquals(
      res.headers.get("Access-Control-Allow-Origin"),
      "https://my-app.com",
    );
    assertEquals(res.headers.get("Access-Control-Allow-Methods"), "*");
    assertEquals(res.headers.get("Access-Control-Allow-Headers"), "*");
    await res.body?.cancel();
  } finally {
    child.kill("SIGTERM");
    await child.status;
    await child.stdout.cancel();
    await child.stderr.cancel();
  }
});

Deno.test("Successful proxying missing protocol (defaults to https)", async () => {
  Deno.env.set("DISABLE_AUTH", "true");
  Deno.env.set("ALLOWED_ORIGIN", "*");

  const command = new Deno.Command("deno", {
    args: ["run", "-A", "main.ts"],
    stdout: "piped",
    stderr: "piped",
  });

  const child = command.spawn();
  await new Promise((r) => setTimeout(r, 1000));

  try {
    // we proxy a request to example.com/ which should default to https://example.com/
    const res = await fetch("http://localhost:8000/example.com/");
    assertEquals(res.status, 200);

    const text = await res.text();
    assertStringIncludes(text, "Example Domain");
  } finally {
    child.kill("SIGTERM");
    await child.status;
    await child.stdout.cancel();
    await child.stderr.cancel();
  }
});

Deno.test("Auth failure - no auth provided", async () => {
  Deno.env.set("DISABLE_AUTH", "false");
  Deno.env.delete("PROXY_AUTH"); // no valid auth configured
  Deno.env.set("ALLOWED_ORIGIN", "*");

  const command = new Deno.Command("deno", {
    args: ["run", "-A", "main.ts"],
    stdout: "piped",
    stderr: "piped",
  });

  const child = command.spawn();
  await new Promise((r) => setTimeout(r, 1000));

  try {
    const res = await fetch("http://localhost:8000/https://example.com");
    assertEquals(res.status, 401);
    assertEquals(res.headers.get("WWW-Authenticate"), 'Basic realm="Proxy"');
    await res.body?.cancel();
  } finally {
    child.kill("SIGTERM");
    await child.status;
    await child.stdout.cancel();
    await child.stderr.cancel();
  }
});

Deno.test("Auth failure - wrong auth provided", async () => {
  Deno.env.set("DISABLE_AUTH", "false");
  Deno.env.set("PROXY_AUTH", "admin:secret");

  const command = new Deno.Command("deno", {
    args: ["run", "-A", "main.ts"],
    stdout: "piped",
    stderr: "piped",
  });

  const child = command.spawn();
  await new Promise((r) => setTimeout(r, 1000));

  try {
    const res = await fetch("http://localhost:8000/https://example.com", {
      headers: {
        "Authorization": `Basic ${btoa("admin:wrong")}`,
      },
    });
    assertEquals(res.status, 403);
    await res.body?.cancel();
  } finally {
    child.kill("SIGTERM");
    await child.status;
    await child.stdout.cancel();
    await child.stderr.cancel();
  }
});

Deno.test("Successful proxying with auth", async () => {
  Deno.env.set("DISABLE_AUTH", "false");
  Deno.env.set("PROXY_AUTH", "admin:secret");
  Deno.env.set("ALLOWED_ORIGIN", "*");

  const command = new Deno.Command("deno", {
    args: ["run", "-A", "main.ts"],
    stdout: "piped",
    stderr: "piped",
  });

  const child = command.spawn();
  await new Promise((r) => setTimeout(r, 1000));

  try {
    // we proxy a request to https://example.com/
    const res = await fetch("http://localhost:8000/https://example.com/", {
      headers: {
        "Authorization": `Basic ${btoa("admin:secret")}`,
      },
    });
    assertEquals(res.status, 200);
    assertEquals(res.headers.get("Access-Control-Allow-Origin"), "*");

    const text = await res.text();
    assertStringIncludes(text, "Example Domain");
  } finally {
    child.kill("SIGTERM");
    await child.status;
    await child.stdout.cancel();
    await child.stderr.cancel();
  }
});
