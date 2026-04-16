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

import { fetchLocation, locationImageUrl } from "#/lib/simpsons-api";
import { parseSimpsonsListSearch } from "#/lib/simpsons-list-search";

export const Route = createFileRoute("/locations/$locationId")({
	validateSearch: (search: Record<string, unknown>) =>
		parseSimpsonsListSearch(search),
	component: SimpsonsLocationPage,
	loader: async ({ context, params }) => {
		const id = Number.parseInt(params.locationId, 10);
		if (!Number.isFinite(id) || id < 1) {
			return;
		}
		await context.queryClient.prefetchQuery({
			queryKey: ["simpsons", "location", id],
			queryFn: () => fetchLocation(id),
		});
	},
});

function SimpsonsLocationPage() {
	const { locationId } = Route.useParams();
	const { page: listPage } = Route.useSearch();
	const id = Number.parseInt(locationId, 10);

	const invalid = !Number.isFinite(id) || id < 1;

	const { data, isPending, isError, error, refetch } = useQuery({
		queryKey: ["simpsons", "location", id],
		queryFn: () => fetchLocation(id),
		enabled: !invalid,
	});

	if (invalid) {
		return (
			<Container size="sm" py="xl">
				<Stack gap="md" align="center">
					<Text c="dimmed">Invalid location id.</Text>
					<Anchor
						component={Link}
						to="/locations"
						search={{ page: listPage > 1 ? listPage : undefined }}
						fw={600}
					>
						Back to locations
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
					to="/locations"
					search={{ page: listPage > 1 ? listPage : undefined }}
					size="sm"
					fw={600}
					underline="never"
				>
					← All locations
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
					<Alert color="red" title="Could not load this location">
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
							{`GET /api/locations/${data.id}`}
						</Text>
						<Group align="flex-start" wrap="wrap" gap="lg">
							<Image
								src={locationImageUrl(data.id)}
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
