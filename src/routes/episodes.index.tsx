import { Container, Stack } from "@mantine/core";
import { createFileRoute, redirect } from "@tanstack/react-router";

import { ListPaginator } from "#/components/ListPaginator";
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
				search: { page: list.pages <= 1 ? 1 : list.pages },
				replace: true,
			});
		}
		const { Top, Grid } = await getEpisodesListRenderable({
			data: { page: deps.page },
		});
		return {
			EpisodesTop: Top,
			EpisodesGrid: Grid,
			page: deps.page,
			totalPages: list.pages,
		};
	},
});

function SimpsonsEpisodeListPage() {
	const { EpisodesTop, EpisodesGrid, page, totalPages } = Route.useLoaderData();

	return (
		<Container size="lg" py="xl">
			<Stack gap={0}>
				{EpisodesTop}
				<ListPaginator
					page={page}
					totalPages={totalPages}
					basePath="/episodes"
					ariaLabel="Episode pages — top"
				/>
				{EpisodesGrid}
				<ListPaginator
					page={page}
					totalPages={totalPages}
					basePath="/episodes"
					ariaLabel="Episode pages — bottom"
				/>
			</Stack>
		</Container>
	);
}
