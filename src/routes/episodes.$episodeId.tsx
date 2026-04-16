import {
	Alert,
	Anchor,
	Button,
	Card,
	Container,
	Group,
	Image,
	Skeleton,
	Stack,
	Text,
	Title,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { episodeImageUrl, fetchEpisode } from "#/lib/simpsons-api";
import { parseSimpsonsListSearch } from "#/lib/simpsons-list-search";

export const Route = createFileRoute("/episodes/$episodeId")({
	validateSearch: (search: Record<string, unknown>) =>
		parseSimpsonsListSearch(search),
	component: SimpsonsEpisodePage,
	loader: async ({ context, params }) => {
		const id = Number.parseInt(params.episodeId, 10);
		if (!Number.isFinite(id) || id < 1) {
			return;
		}
		await context.queryClient.prefetchQuery({
			queryKey: ["simpsons", "episode", id],
			queryFn: () => fetchEpisode(id),
		});
	},
});

function SimpsonsEpisodePage() {
	const { episodeId } = Route.useParams();
	const { page: listPage } = Route.useSearch();
	const id = Number.parseInt(episodeId, 10);

	const invalid = !Number.isFinite(id) || id < 1;

	const { data, isPending, isError, error, refetch } = useQuery({
		queryKey: ["simpsons", "episode", id],
		queryFn: () => fetchEpisode(id),
		enabled: !invalid,
	});

	if (invalid) {
		return (
			<Container size="sm" py="xl">
				<Stack gap="md" align="center">
					<Text c="dimmed">Invalid episode id.</Text>
					<Anchor
						component={Link}
						to="/episodes"
						search={{ page: listPage > 1 ? listPage : undefined }}
						fw={600}
					>
						Back to episodes
					</Anchor>
				</Stack>
			</Container>
		);
	}

	return (
		<Container size="sm" py="xl">
			<Stack gap="lg">
				<Anchor
					component={Link}
					to="/episodes"
					search={{ page: listPage > 1 ? listPage : undefined }}
					size="sm"
					fw={600}
					underline="never"
				>
					← All episodes
				</Anchor>

				{isPending && (
					<Card padding="lg" radius="md" withBorder>
						<Group align="flex-start" wrap="wrap">
							<Skeleton height={180} width={280} radius="md" />
							<Stack gap="sm" style={{ flex: 1, minWidth: 200 }}>
								<Skeleton height={28} width="60%" />
								<Skeleton height={14} width="90%" />
								<Skeleton height={14} width="80%" />
							</Stack>
						</Group>
					</Card>
				)}

				{isError && (
					<Alert color="red" title="Could not load this episode">
						<Stack gap="sm">
							<Text size="sm">
								{error instanceof Error ? error.message : "Unknown error"}
							</Text>
							<Button onClick={() => refetch()}>Retry</Button>
						</Stack>
					</Alert>
				)}

				{data && (
					<Card padding="lg" radius="md" withBorder>
						<Text size="xs" c="dimmed" mb="xs">
							{`GET /api/episodes/${data.id}`}
						</Text>
						<Group align="flex-start" wrap="wrap" gap="lg">
							<Image
								src={episodeImageUrl(data.id)}
								alt=""
								width={280}
								height={180}
								radius="md"
								fit="cover"
								mx="auto"
								style={{ flexShrink: 0 }}
							/>
							<Stack gap="xs" style={{ flex: 1, minWidth: 0 }}>
								<Title order={1}>{data.name}</Title>
								<Text size="sm" c="dimmed">
									Season {data.season}, episode {data.episode_number}
									{data.airdate ? ` · aired ${data.airdate}` : ""}
								</Text>
								{data.description && (
									<Text size="sm" c="dimmed" lh={1.6}>
										{data.description}
									</Text>
								)}
							</Stack>
						</Group>
					</Card>
				)}
			</Stack>
		</Container>
	);
}
