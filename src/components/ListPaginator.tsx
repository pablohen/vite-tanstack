import { Group, Pagination } from "@mantine/core";
import { useNavigate } from "@tanstack/react-router";

export type ListPaginatorProps = {
	page: number;
	totalPages: number;
	/** Route path, e.g. `/characters` (matches `Link` targets). */
	basePath: string;
	ariaLabel: string;
};

export function ListPaginator({
	page,
	totalPages,
	basePath,
	ariaLabel,
}: ListPaginatorProps) {
	const navigate = useNavigate();

	if (totalPages < 2) {
		return null;
	}

	return (
		<div className="rsc-list-paginator">
			<Group justify="center">
				<Pagination
					value={page}
					onChange={(next) => {
						navigate({
							to: basePath,
							search: { page: next <= 1 ? undefined : next },
							replace: true,
						});
					}}
					total={totalPages}
					siblings={1}
					boundaries={1}
					aria-label={ariaLabel}
				/>
			</Group>
		</div>
	);
}
