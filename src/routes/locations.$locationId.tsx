import { createFileRoute } from "@tanstack/react-router";

import { parseSimpsonsListSearch } from "#/lib/simpsons-list-search";
import { getLocationDetailRenderable } from "#/server/simpsons-rsc";

export const Route = createFileRoute("/locations/$locationId")({
	validateSearch: (search: Record<string, unknown>) =>
		parseSimpsonsListSearch(search),
	component: SimpsonsLocationDetailPage,
	loaderDeps: ({ search }) => ({ listPage: search.page }),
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
