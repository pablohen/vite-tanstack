import {
	Anchor,
	Card,
	Code,
	Container,
	Group,
	SimpleGrid,
	Stack,
	Text,
	Title,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { fetchApiRoot, SIMPSONS_API_BASE } from "#/lib/simpsons-api";

export const Route = createFileRoute("/")({
	component: SimpsonsHub,
	loader: async ({ context }) => {
		await context.queryClient.prefetchQuery({
			queryKey: ["simpsons", "api-root"],
			queryFn: fetchApiRoot,
		});
	},
});

function SimpsonsHub() {
	const { data } = useQuery({
		queryKey: ["simpsons", "api-root"],
		queryFn: fetchApiRoot,
	});

	return (
		<Container size="lg" py="xl">
			<Stack gap="lg">
				<Stack gap="xs" align="center">
					<Text
						size="xs"
						tt="uppercase"
						fw={700}
						c="dimmed"
						style={{ letterSpacing: "0.16em" }}
					>
						The Simpsons API
					</Text>
					<Title order={1} ta="center">
						Springfield data
					</Title>
					<Text c="dimmed" size="sm" ta="center" maw={560}>
						Explore every public endpoint from{" "}
						<Anchor
							href="https://thesimpsonsapi.com/"
							target="_blank"
							rel="noreferrer"
						>
							thesimpsonsapi.com
						</Anchor>
						— characters, episodes, and locations with pagination.
					</Text>
				</Stack>

				<SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
					<Card
						component={Link}
						to="/characters"
						padding="lg"
						radius="md"
						withBorder
						style={{ textDecoration: "none", color: "inherit" }}
					>
						<Title order={3}>Characters</Title>
						<Text size="sm" c="dimmed" mt="sm">
							Browse all characters with portraits, occupations, and phrases.
						</Text>
					</Card>
					<Card
						component={Link}
						to="/episodes"
						padding="lg"
						radius="md"
						withBorder
						style={{ textDecoration: "none", color: "inherit" }}
					>
						<Title order={3}>Episodes</Title>
						<Text size="sm" c="dimmed" mt="sm">
							Seasons, air dates, synopses, and episode artwork.
						</Text>
					</Card>
					<Card
						component={Link}
						to="/locations"
						padding="lg"
						radius="md"
						withBorder
						style={{ textDecoration: "none", color: "inherit" }}
					>
						<Title order={3}>Locations</Title>
						<Text size="sm" c="dimmed" mt="sm">
							Places in and around Springfield with images and descriptions.
						</Text>
					</Card>
				</SimpleGrid>

				{data && (
					<Card padding="md" radius="md" withBorder>
						<Text size="sm" fw={600} mb="xs">
							API base (<Code fz="xs">{SIMPSONS_API_BASE}</Code>)
						</Text>
						<Stack gap="xs">
							<Group gap="xs" wrap="wrap">
								<Text size="xs" c="dimmed" w={90}>
									characters
								</Text>
								<Code fz="xs" style={{ flex: 1 }}>
									{data.characters}
								</Code>
							</Group>
							<Group gap="xs" wrap="wrap">
								<Text size="xs" c="dimmed" w={90}>
									episodes
								</Text>
								<Code fz="xs" style={{ flex: 1 }}>
									{data.episodes}
								</Code>
							</Group>
							<Group gap="xs" wrap="wrap">
								<Text size="xs" c="dimmed" w={90}>
									locations
								</Text>
								<Code fz="xs" style={{ flex: 1 }}>
									{data.locations}
								</Code>
							</Group>
						</Stack>
					</Card>
				)}
			</Stack>
		</Container>
	);
}
