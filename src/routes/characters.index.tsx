import { Container, Stack } from "@mantine/core";
import { createFileRoute, redirect } from "@tanstack/react-router";

import { ListPaginator } from "#/components/ListPaginator";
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
				search: { page: list.pages <= 1 ? 1 : list.pages },
				replace: true,
			});
		}
		const { Top, Grid } = await getCharactersListRenderable({
			data: { page: deps.page },
		});
		return {
			CharactersTop: Top,
			CharactersGrid: Grid,
			page: deps.page,
			totalPages: list.pages,
		};
	},
});

function SimpsonsCharacterListPage() {
	const { CharactersTop, CharactersGrid, page, totalPages } =
		Route.useLoaderData();

	return (
		<Container size="lg" py="xl">
			<Stack gap={0}>
				{CharactersTop}
				<ListPaginator
					page={page}
					totalPages={totalPages}
					basePath="/characters"
					ariaLabel="Character pages — top"
				/>
				{CharactersGrid}
				<ListPaginator
					page={page}
					totalPages={totalPages}
					basePath="/characters"
					ariaLabel="Character pages — bottom"
				/>
			</Stack>
		</Container>
	);
}
