import { createFileRoute } from "@tanstack/react-router";

import { getLocationDetailRenderable } from "#/server/simpsons-rsc";

export const Route = createFileRoute("/locations/$locationId")({
	component: SimpsonsLocationDetailPage,
	loaderDeps: () => ({ listPage: 1 }),
	loader: async ({ deps, params }) => {
		const locationId = Number.parseInt(params.locationId, 10);
		const { Renderable } = await getLocationDetailRenderable({
			data: { locationId, listPage: deps.listPage },
		});
		return { Location: Renderable };
	},
});

function SimpsonsLocationDetailPage() {
	const { Location } = Route.useLoaderData();

	return <>{Location}</>;
}
