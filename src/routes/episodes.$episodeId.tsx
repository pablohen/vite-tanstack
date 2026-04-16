import { createFileRoute } from "@tanstack/react-router";

import { getEpisodeDetailRenderable } from "#/server/simpsons-rsc";

export const Route = createFileRoute("/episodes/$episodeId")({
	component: SimpsonsEpisodeDetailPage,
	loaderDeps: () => ({ listPage: 1 }),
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
