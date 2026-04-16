import {
	Alert,
	Anchor,
	Button,
	Card,
	Container,
	Group,
	Image,
	Pagination,
	SimpleGrid,
	Skeleton,
	Stack,
	Text,
	Title,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";

import { episodeImageUrl, fetchEpisodesPage } from "#/lib/simpsons-api";
import { parseSimpsonsListSearch } from "#/lib/simpsons-list-search";

const SKELETON_PLACEHOLDERS = ["a", "b", "c", "d", "e", "f"] as const;

export const Route = createFileRoute("/episodes/")({
	validateSearch: (search: Record<string, unknown>) =>
		parseSimpsonsListSearch(search),
	component: SimpsonsEpisodeList,
	loaderDeps: ({ search }) => ({ page: search.page }),
	loader: async ({ context, deps }) => {
		await context.queryClient.prefetchQuery({
			queryKey: ["simpsons", "episodes", deps.page],
			queryFn: () => fetchEpisodesPage(deps.page),
		});
	},
});

function SimpsonsEpisodeList() {
	const { page } = Route.useSearch();
	const navigate = Route.useNavigate();

	const { data, isPending, isError, error, refetch } = useQuery({
		queryKey: ["simpsons", "episodes", page],
		queryFn: () => fetchEpisodesPage(page),
	});

	useEffect(() => {
		if (!data || data.pages < 1 || page <= data.pages) {
			return;
		}
		navigate({
			search: (prev) => ({
				...prev,
				page: data.pages <= 1 ? undefined : data.pages,
			}),
			replace: true,
		});
	}, [data, page, navigate]);

	const setPage = (next: number) => {
		navigate({
			search: (prev) => ({
				...prev,
				page: next <= 1 ? undefined : next,
			}),
			replace: true,
		});
	};

	return (
		<Container size="lg" py="xl">
			<Stack gap="lg">
				<Anchor component={Link} to="/" size="sm" fw={600} underline="never">
					← Home
				</Anchor>

				<Stack gap="xs" align="center">
					<Text
						size="xs"
						tt="uppercase"
						fw={700}
						c="dimmed"
						style={{ letterSpacing: "0.16em" }}
					>
						GET /api/episodes
					</Text>
					<Title order={1} ta="center">
						Episodes
					</Title>
					<Text c="dimmed" size="sm" ta="center" maw={520}>
						Seasons, air dates, and synopses. Page is stored in the URL as{" "}
						<code>?page=</code>.
					</Text>
				</Stack>

				{isPending && (
					<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
						{SKELETON_PLACEHOLDERS.map((key) => (
							<Card key={key} padding="md" radius="md" withBorder>
								<Group wrap="nowrap" align="flex-start">
									<Skeleton height={80} width={120} radius="md" />
									<Stack gap="xs" style={{ flex: 1 }}>
										<Skeleton height={16} radius="sm" />
										<Skeleton height={12} width="70%" radius="sm" />
										<Skeleton height={12} width="50%" radius="sm" />
									</Stack>
								</Group>
							</Card>
						))}
					</SimpleGrid>
				)}

				{isError && (
					<Alert color="red" title="Could not load episodes">
						<Stack gap="sm">
							<Text size="sm">
								{error instanceof Error ? error.message : "Unknown error"}
							</Text>
							<Button onClick={() => refetch()}>Retry</Button>
						</Stack>
					</Alert>
				)}

				{data && (
					<>
						<Text c="dimmed" size="sm" ta="center">
							{data.count.toLocaleString()} episodes · page {page} of{" "}
							{data.pages}
						</Text>

						<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
							{data.results.map((ep) => (
								<Card
									key={ep.id}
									component={Link}
									to="/episodes/$episodeId"
									params={{ episodeId: String(ep.id) }}
									search={{ page: page > 1 ? page : undefined }}
									padding="md"
									radius="md"
									withBorder
									style={{ textDecoration: "none", color: "inherit" }}
								>
									<Group wrap="nowrap" align="flex-start">
										<Image
											src={episodeImageUrl(ep.id)}
											alt=""
											width={120}
											height={80}
											radius="md"
											fit="cover"
										/>
										<Stack gap={4} style={{ minWidth: 0, flex: 1 }}>
											<Text fw={600} lineClamp={2}>
												{ep.name}
											</Text>
											<Text size="xs" c="dimmed">
												S{ep.season}E{ep.episode_number}
												{ep.airdate ? ` · ${ep.airdate}` : ""}
											</Text>
											<Text size="xs" c="dimmed" lineClamp={2}>
												{ep.synopsis}
											</Text>
										</Stack>
									</Group>
								</Card>
							))}
						</SimpleGrid>

						<Group justify="center" mt="md">
							<Pagination
								value={page}
								onChange={setPage}
								total={data.pages}
								aria-label="Episode pages"
							/>
						</Group>
					</>
				)}
			</Stack>
		</Container>
	);
}
