import { bindings, defineConfig, triggers } from "cf/config";

export default defineConfig({
	worker: {
		name: "secret-sipper",
		compatibilityDate: "2026-12-01",
		entrypoint: "src/worker/index.ts",
		observability: {
			enabled: true,
		},
		assets: {
			notFoundHandling: "single-page-application",
			runWorkerFirst: [
				"/api/*",
			],
		},
		// Daily clean-up of parties nobody has touched in 30 days
		triggers: [
			triggers.scheduled({
				schedule: "17 3 * * *",
			}),
		],
		env: {
			// Signs the party cookies and peppers PIN hashes. Set it with: npx cf secret put SESSION_SECRET (value in .env.local for local dev)
			SESSION_SECRET: bindings.secret(),
			DB: bindings.d1({
				name: "secret-sipper",
				// Replace with the id printed by: npx cf d1 create secret-sipper
				id: "5e3c1a2b-7d4f-4a6b-9c8d-0e1f2a3b4c5d",
			}),
		},
	},
});
