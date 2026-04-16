import { createFileRoute, redirect } from "@tanstack/react-router";

import { fetchCharactersPage } from "#/lib/simpsons-api";
import { parseSimpsonsListSearch } from "#/lib/simpsons-list-search";
import { getCharactersListRenderable } from "#/server/simpsons-rsc";

export const Route = createFileRoute("/characters/")({
	validateSearch: (search: Record<string, unknown>) =>
		parseSimpsonsListSearch(search),
	component: SimpsonsCharacterListPage,
	loaderDeps: ({ search }) => ({ page: search.page }),
	loader: async ({ deps }) => {
		const list = await fetchCharactersPage(deps.page);
		if (list.pages >= 1 && deps.page > list.pages) {
			throw redirect({
				to: "/characters",
				search: { page: list.pages <= 1 ? undefined : list.pages },
				replace: true,
			});
		}
		const { Renderable } = await getCharactersListRenderable({
			data: { page: deps.page },
		});
		return { Characters: Renderable };
	},
});

function SimpsonsCharacterListPage() {
	const { Characters } = Route.useLoaderData();

	return <>{Characters}</>;
}
