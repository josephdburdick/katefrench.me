import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin"
import { readFileSync } from "node:fs"
import { URL, fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig(async () => {
  const migrations = await readD1Migrations("./migrations")
  const shell = readFileSync("./index.html", "utf8").replace(
    "</head>",
    '<link rel="stylesheet" crossorigin href="/assets/index-test.css"></head>',
  )
  return {
    plugins: [
      cloudflareTest({
        main: "./worker/index.ts",
        wrangler: { configPath: "./wrangler.jsonc" },
        miniflare: {
          bindings: {
            TEST_MIGRATIONS: migrations,
            LOCAL_SERVICES: "1",
            CONTACT_TO: "kate@example.com",
          },
          // Stands in for the built assets: the stylesheet, and the app shell for every other path.
          serviceBindings: {
            ASSETS: (request) =>
              new URL(request.url).pathname.endsWith(".css")
                ? new Response("main{color:red}", {
                    headers: { "content-type": "text/css" },
                  })
                : new Response(shell, {
                    headers: { "content-type": "text/html; charset=utf-8" },
                  }),
          },
        },
      }),
    ],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    test: {
      include: ["test/**/*.test.ts"],
      setupFiles: ["./test/apply-migrations.ts", "./test/no-network.ts"],
    },
  }
})
