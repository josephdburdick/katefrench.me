import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin"
import { readFileSync } from "node:fs"
import { URL, fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig(async () => {
  const migrations = await readD1Migrations("./migrations")
  const shell = readFileSync("./index.html", "utf8")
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
          // Stands in for the built assets: every path gets the app shell.
          serviceBindings: {
            ASSETS: () =>
              new Response(shell, {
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
