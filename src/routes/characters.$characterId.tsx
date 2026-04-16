import {
	Alert,
	Anchor,
	Button,
	Card,
	Container,
	Divider,
	Group,
	Image,
	List,
	Skeleton,
	Stack,
	Text,
	Title,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { fetchCharacter, portraitUrl } from "#/lib/simpsons-api";
import { parseSimpsonsListSearch } from "#/lib/simpsons-list-search";

export const Route = createFileRoute("/characters/$characterId")({
	validateSearch: (search: Record<string, unknown>) =>
		parseSimpsonsListSearch(search),
	component: SimpsonsCharacterPage,
	loader: async ({ context, params }) => {
		const id = Number.parseInt(params.characterId, 10);
		if (!Number.isFinite(id) || id < 1) {
			return;
		}
		await context.queryClient.prefetchQuery({
			queryKey: ["simpsons", "character", id],
			queryFn: () => fetchCharacter(id),
		});
	},
});

function SimpsonsCharacterPage() {
	const { characterId } = Route.useParams();
	const { page: listPage } = Route.useSearch();
	const id = Number.parseInt(characterId, 10);

	const invalid = !Number.isFinite(id) || id < 1;

	const { data, isPending, isError, error, refetch } = useQuery({
		queryKey: ["simpsons", "character", id],
		queryFn: () => fetchCharacter(id),
		enabled: !invalid,
	});

	if (invalid) {
		return (
			<Container size="sm" py="xl">
				<Stack gap="md" align="center">
					<Text c="dimmed">Invalid character id.</Text>
					<Anchor
						component={Link}
						to="/characters"
						search={{ page: listPage > 1 ? listPage : undefined }}
						fw={600}
					>
						Back to characters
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
					to="/characters"
					search={{ page: listPage > 1 ? listPage : undefined }}
					size="sm"
					fw={600}
					underline="never"
				>
					← All characters
				</Anchor>

				{isPending && (
					<Card padding="lg" radius="md" withBorder>
						<Group align="flex-start" wrap="wrap">
							<Skeleton height={192} width={192} radius="md" />
							<Stack gap="sm" style={{ flex: 1, minWidth: 200 }}>
								<Skeleton height={28} width="60%" />
								<Skeleton height={14} width="90%" />
								<Skeleton height={14} width="80%" />
							</Stack>
						</Group>
					</Card>
				)}

				{isError && (
					<Alert color="red" title="Could not load this character">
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
							{`GET /api/characters/${data.id}`}
						</Text>
						<Group align="flex-start" wrap="wrap" gap="lg">
							<Image
								src={portraitUrl(data.id)}
								alt=""
								width={200}
								height={200}
								radius="md"
								fit="cover"
								mx="auto"
								style={{ flexShrink: 0 }}
							/>
							<Stack gap="xs" style={{ flex: 1, minWidth: 0 }}>
								<Title order={1}>{data.name}</Title>
								<Text size="sm" c="dimmed">
									{data.occupation}
									{data.age != null ? ` · ${data.age} years old` : ""}
									{data.gender ? ` · ${data.gender}` : ""}
									{data.status ? ` · ${data.status}` : ""}
								</Text>
								{data.description && (
									<Text size="sm" c="dimmed" lh={1.6}>
										{data.description}
									</Text>
								)}
							</Stack>
						</Group>

						{data.phrases.length > 0 && (
							<>
								<Divider my="lg" />
								<Text size="xs" tt="uppercase" fw={700} c="dimmed">
									Phrases
								</Text>
								<List
									size="sm"
									mt="sm"
									spacing="xs"
									icon={null}
									style={{
										listStylePosition: "outside",
										paddingLeft: "1.1rem",
									}}
								>
									{data.phrases.slice(0, 12).map((phrase) => (
										<List.Item key={phrase}>{phrase}</List.Item>
									))}
								</List>
								{data.phrases.length > 12 && (
									<Text size="xs" c="dimmed" mt="sm">
										+{data.phrases.length - 12} more in the API response
									</Text>
								)}
							</>
						)}
					</Card>
				)}
			</Stack>
		</Container>
	);
}
