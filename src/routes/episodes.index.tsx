import { createFileRoute, redirect } from "@tanstack/react-router";

import { fetchEpisodesPage } from "#/lib/simpsons-api";
import { parseSimpsonsListSearch } from "#/lib/simpsons-list-search";
import { getEpisodesListRenderable } from "#/server/simpsons-rsc";

export const Route = createFileRoute("/episodes/")({
	validateSearch: (search: Record<string, unknown>) =>
		parseSimpsonsListSearch(search),
	component: SimpsonsEpisodeListPage,
	loaderDeps: ({ search }) => ({ page: search.page }),
	loader: async ({ deps }) => {
		const list = await fetchEpisodesPage(deps.page);
		if (list.pages >= 1 && deps.page > list.pages) {
			throw redirect({
				to: "/episodes",
				search: { page: list.pages <= 1 ? undefined : list.pages },
				replace: true,
			});
		}
		const { Renderable } = await getEpisodesListRenderable({
			data: { page: deps.page },
		});
		return { Episodes: Renderable };
	},
});

function SimpsonsEpisodeListPage() {
	const { Episodes } = Route.useLoaderData();

	return <>{Episodes}</>;
}
