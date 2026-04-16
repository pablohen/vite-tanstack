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

import { fetchCharactersPage, portraitUrl } from "#/lib/simpsons-api";
import { parseSimpsonsListSearch } from "#/lib/simpsons-list-search";

const SKELETON_PLACEHOLDERS = ["a", "b", "c", "d", "e", "f"] as const;

export const Route = createFileRoute("/characters/")({
	validateSearch: (search: Record<string, unknown>) =>
		parseSimpsonsListSearch(search),
	component: SimpsonsCharacterList,
	loaderDeps: ({ search }) => ({ page: search.page }),
	loader: async ({ context, deps }) => {
		await context.queryClient.prefetchQuery({
			queryKey: ["simpsons", "characters", deps.page],
			queryFn: () => fetchCharactersPage(deps.page),
		});
	},
});

function SimpsonsCharacterList() {
	const { page } = Route.useSearch();
	const navigate = Route.useNavigate();

	const { data, isPending, isError, error, refetch } = useQuery({
		queryKey: ["simpsons", "characters", page],
		queryFn: () => fetchCharactersPage(page),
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
						GET /api/characters
					</Text>
					<Title order={1} ta="center">
						Characters
					</Title>
					<Text c="dimmed" size="sm" ta="center" maw={520}>
						Paginated list — open a card for full profile and phrases. Page is
						stored in the URL as <code>?page=</code>.
					</Text>
				</Stack>

				{isPending && (
					<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
						{SKELETON_PLACEHOLDERS.map((key) => (
							<Card key={key} padding="md" radius="md" withBorder>
								<Group wrap="nowrap" align="flex-start">
									<Skeleton height={80} width={80} radius="md" />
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
					<Alert color="red" title="Could not load characters">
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
							{data.count.toLocaleString()} characters · page {page} of{" "}
							{data.pages}
						</Text>

						<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
							{data.results.map((c) => (
								<Card
									key={c.id}
									component={Link}
									to="/characters/$characterId"
									params={{ characterId: String(c.id) }}
									search={{ page: page > 1 ? page : undefined }}
									padding="md"
									radius="md"
									withBorder
									style={{ textDecoration: "none", color: "inherit" }}
								>
									<Group wrap="nowrap" align="flex-start">
										<Image
											src={portraitUrl(c.id)}
											alt=""
											width={80}
											height={80}
											radius="md"
											fit="cover"
										/>
										<Stack gap={4} style={{ minWidth: 0, flex: 1 }}>
											<Text fw={600} lineClamp={2}>
												{c.name}
											</Text>
											<Text size="xs" c="dimmed" lineClamp={2}>
												{c.occupation}
											</Text>
											<Text size="xs" c="dimmed">
												{c.status}
												{c.age != null ? ` · age ${c.age}` : ""}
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
								aria-label="Character pages"
							/>
						</Group>
					</>
				)}
			</Stack>
		</Container>
	);
}
