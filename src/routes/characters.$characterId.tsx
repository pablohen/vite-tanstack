import { createFileRoute } from "@tanstack/react-router";

import { getCharacterDetailRenderable } from "#/server/simpsons-rsc";

export const Route = createFileRoute("/characters/$characterId")({
	component: SimpsonsCharacterDetailPage,
	loaderDeps: () => ({ listPage: 1 }),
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
