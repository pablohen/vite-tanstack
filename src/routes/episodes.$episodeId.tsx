import { createFileRoute } from "@tanstack/react-router";

import { parseSimpsonsListSearch } from "#/lib/simpsons-list-search";
import { getEpisodeDetailRenderable } from "#/server/simpsons-rsc";

export const Route = createFileRoute("/episodes/$episodeId")({
	validateSearch: (search: Record<string, unknown>) =>
		parseSimpsonsListSearch(search),
	component: SimpsonsEpisodeDetailPage,
	loaderDeps: ({ search }) => ({ listPage: search.page }),
	loader: async ({ deps, params }) => {
		const episodeId = Number.parseInt(params.episodeId, 10);
		const { Renderable } = await getEpisodeDetailRenderable({
			data: { episodeId, listPage: deps.listPage },
		});
		return { Episode: Renderable };
	},
});

function SimpsonsEpisodeDetailPage() {
	const { Episode } = Route.useLoaderData();

	return <>{Episode}</>;
}
