import { createFileRoute } from "@tanstack/react-router";

import { getHubRenderable } from "#/server/simpsons-rsc";

export const Route = createFileRoute("/")({
	component: SimpsonsHubPage,
	loader: async () => {
		const { Renderable } = await getHubRenderable();
		return { Hub: Renderable };
	},
});

function SimpsonsHubPage() {
	const { Hub } = Route.useLoaderData();

	return <>{Hub}</>;
}
