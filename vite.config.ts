import path from "node:path";
import { fileURLToPath } from "node:url";

import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import rsc from "@vitejs/plugin-rsc";
import { defineConfig } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

/**
 * TanStack Start builds client, SSR, and RSC bundles separately. Without this,
 * `@mantine/core` can be instantiated more than once, so React context from
 * `MantineProvider` does not match components — causing "MantineProvider was
 * not found" on every page.
 */
const mantineCoreRoot = path.resolve(root, "node_modules/@mantine/core");

const config = defineConfig({
	resolve: {
		tsconfigPaths: true,
		dedupe: ["@mantine/core", "react", "react-dom"],
		alias: {
			"@mantine/core": mantineCoreRoot,
		},
	},
	ssr: {
		noExternal: ["@mantine/core"],
	},
	optimizeDeps: {
		include: ["@mantine/core"],
	},
	plugins: [
		devtools(),
		tanstackStart({
			rsc: {
				enabled: true,
			},
		}),
		rsc(),
		viteReact(),
	],
});

export default config;
