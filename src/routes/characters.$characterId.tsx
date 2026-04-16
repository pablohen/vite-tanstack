import { createFileRoute } from "@tanstack/react-router";

import { parseSimpsonsListSearch } from "#/lib/simpsons-list-search";
import { getCharacterDetailRenderable } from "#/server/simpsons-rsc";

export const Route = createFileRoute("/characters/$characterId")({
	validateSearch: (search: Record<string, unknown>) =>
		parseSimpsonsListSearch(search),
	component: SimpsonsCharacterDetailPage,
	loaderDeps: ({ search }) => ({ listPage: search.page }),
	loader: async ({ deps, params }) => {
		const characterId = Number.parseInt(params.characterId, 10);
		const { Renderable } = await getCharacterDetailRenderable({
			data: { characterId, listPage: deps.listPage },
		});
		return { Character: Renderable };
	},
});

function SimpsonsCharacterDetailPage() {
	const { Character } = Route.useLoaderData();

	return <>{Character}</>;
}
