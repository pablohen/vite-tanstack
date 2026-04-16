import { createFileRoute, redirect } from "@tanstack/react-router";

import { ListPaginator } from "#/components/ListPaginator";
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
		const { Top, Grid } = await getLocationsListRenderable({
			data: { page: deps.page },
		});
		return {
			LocationsTop: Top,
			LocationsGrid: Grid,
			page: deps.page,
			totalPages: list.pages,
		};
	},
});

function SimpsonsLocationListPage() {
	const { LocationsTop, LocationsGrid, page, totalPages } =
		Route.useLoaderData();

	return (
		<div className="page-wrap rsc-panel">
			{LocationsTop}
			<ListPaginator
				page={page}
				totalPages={totalPages}
				basePath="/locations"
				ariaLabel="Location pages — top"
			/>
			{LocationsGrid}
			<ListPaginator
				page={page}
				totalPages={totalPages}
				basePath="/locations"
				ariaLabel="Location pages — bottom"
			/>
		</div>
	);
}
