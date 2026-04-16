import { createFileRoute, redirect } from "@tanstack/react-router";

import { fetchLocationsPage } from "#/lib/simpsons-api";
import { parseSimpsonsListSearch } from "#/lib/simpsons-list-search";
import { getLocationsListRenderable } from "#/server/simpsons-rsc";

export const Route = createFileRoute("/locations/")({
	validateSearch: (search: Record<string, unknown>) =>
		parseSimpsonsListSearch(search),
	component: SimpsonsLocationListPage,
	loaderDeps: ({ search }) => ({ page: search.page }),
	loader: async ({ deps }) => {
		const list = await fetchLocationsPage(deps.page);
		if (list.pages >= 1 && deps.page > list.pages) {
			throw redirect({
				to: "/locations",
				search: { page: list.pages <= 1 ? undefined : list.pages },
				replace: true,
			});
		}
		const { Renderable } = await getLocationsListRenderable({
			data: { page: deps.page },
		});
		return { Locations: Renderable };
	},
});

function SimpsonsLocationListPage() {
	const { Locations } = Route.useLoaderData();

	return <>{Locations}</>;
}
