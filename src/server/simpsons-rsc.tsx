import {
	Anchor,
	Card,
	Code,
	Container,
	Divider,
	Group,
	Image,
	List,
	Paper,
	SimpleGrid,
	Stack,
	Text,
	Title,
} from "@mantine/core";
import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";

import type { PaginatedResponse } from "#/lib/simpsons-api";
import {
	type EpisodeSummary,
	episodeImageUrl,
	fetchApiRoot,
	fetchCharacter,
	fetchCharactersPage,
	fetchEpisode,
	fetchEpisodesPage,
	fetchLocation,
	fetchLocationsPage,
	type LocationSummary,
	locationImageUrl,
	portraitUrl,
	SIMPSONS_API_BASE,
	type SimpsonsCharacterSummary,
} from "#/lib/simpsons-api";
import { mantineRscUi } from "#/server/mantine-rsc-root";

const cardHoverStyles = {
	root: {
		transition: "transform 160ms ease, box-shadow 160ms ease",
		"&:hover": {
			transform: "translateY(-2px)",
		},
	},
} as const;

/* —— Hub —— */

async function SimpsonsHubRsc() {
	const data = await fetchApiRoot();

	return (
		<Container size="lg" py="xl">
			<Stack gap="xl">
				<Stack align="center" ta="center" gap="xs">
					<Text size="xs" tt="uppercase" fw={700} c="teal">
						The Simpsons API
					</Text>
					<Title order={1}>Springfield data</Title>
					<Text maw={560} c="dimmed" size="sm">
						Explore every public endpoint from{" "}
						<Anchor
							href="https://thesimpsonsapi.com/"
							target="_blank"
							rel="noreferrer"
							size="sm"
						>
							thesimpsonsapi.com
						</Anchor>{" "}
						— characters, episodes, and locations with pagination.
					</Text>
				</Stack>

				<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
					<Card
						component="a"
						href="/characters"
						padding="lg"
						radius="md"
						withBorder
						shadow="sm"
						styles={cardHoverStyles}
					>
						<Title order={2} size="h5" mb="xs">
							Characters
						</Title>
						<Text size="sm" c="dimmed">
							Browse all characters with portraits, occupations, and phrases.
						</Text>
					</Card>
					<Card
						component="a"
						href="/episodes"
						padding="lg"
						radius="md"
						withBorder
						shadow="sm"
						styles={cardHoverStyles}
					>
						<Title order={2} size="h5" mb="xs">
							Episodes
						</Title>
						<Text size="sm" c="dimmed">
							Seasons, air dates, synopses, and episode artwork.
						</Text>
					</Card>
					<Card
						component="a"
						href="/locations"
						padding="lg"
						radius="md"
						withBorder
						shadow="sm"
						styles={cardHoverStyles}
					>
						<Title order={2} size="h5" mb="xs">
							Locations
						</Title>
						<Text size="sm" c="dimmed">
							Places in and around Springfield with images and descriptions.
						</Text>
					</Card>
				</SimpleGrid>

				<Paper withBorder p="md" radius="md" shadow="xs">
					<Text size="sm" fw={600} mb="sm">
						API base (<Code>{SIMPSONS_API_BASE}</Code>)
					</Text>
					<Stack gap="xs">
						<Group justify="space-between" wrap="nowrap" gap="md">
							<Text size="xs" c="dimmed" w={88} flex="0 0 auto">
								characters
							</Text>
							<Code>{data.characters}</Code>
						</Group>
						<Group justify="space-between" wrap="nowrap" gap="md">
							<Text size="xs" c="dimmed" w={88} flex="0 0 auto">
								episodes
							</Text>
							<Code>{data.episodes}</Code>
						</Group>
						<Group justify="space-between" wrap="nowrap" gap="md">
							<Text size="xs" c="dimmed" w={88} flex="0 0 auto">
								locations
							</Text>
							<Code>{data.locations}</Code>
						</Group>
					</Stack>
				</Paper>
			</Stack>
		</Container>
	);
}

export const getHubRenderable = createServerFn({ method: "GET" }).handler(
	async () => {
		const Renderable = await renderServerComponent(
			mantineRscUi(<SimpsonsHubRsc />),
		);
		return { Renderable };
	},
);

/* —— Character list —— */

function charactersPageHref(page: number) {
	return page <= 1 ? "/characters" : `/characters?page=${page}`;
}

async function CharactersListTopRsc({
	list,
}: {
	list: PaginatedResponse<SimpsonsCharacterSummary>;
}) {
	return (
		<Stack gap="md">
			<Anchor href="/" size="sm" fw={600}>
				← Home
			</Anchor>

			<Stack align="center" ta="center" gap="xs">
				<Text size="xs" tt="uppercase" fw={700} c="teal">
					GET /api/characters
				</Text>
				<Title order={1}>Characters</Title>
				<Text maw={560} c="dimmed" size="sm">
					Paginated list — open a card for full profile and phrases. Page is
					stored in the URL as <Code>?page=</Code>.
				</Text>
			</Stack>

			<Text ta="center" size="sm" c="dimmed" my="md">
				{list.count.toLocaleString()} characters
			</Text>
		</Stack>
	);
}

async function CharactersListGridRsc({
	page,
	list,
}: {
	page: number;
	list: PaginatedResponse<SimpsonsCharacterSummary>;
}) {
	return (
		<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
			{list.results.map((c) => (
				<Card
					key={c.id}
					component="a"
					href={`/characters/${c.id}${page > 1 ? `?page=${page}` : ""}`}
					padding="md"
					radius="md"
					withBorder
					shadow="sm"
					styles={cardHoverStyles}
				>
					<Group align="flex-start" wrap="nowrap" gap="md">
						<Image
							src={portraitUrl(c.id)}
							alt=""
							w={80}
							h={80}
							radius="md"
							fit="cover"
						/>
						<Stack gap={4} style={{ minWidth: 0, flex: 1 }}>
							<Text fw={600} size="sm" lh={1.3}>
								{c.name}
							</Text>
							<Text size="xs" c="dimmed">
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
	);
}

export const getCharactersListRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { page: number }) => data)
	.handler(async ({ data }) => {
		const list = await fetchCharactersPage(data.page);
		const Top = await renderServerComponent(
			mantineRscUi(<CharactersListTopRsc list={list} />),
		);
		const Grid = await renderServerComponent(
			mantineRscUi(<CharactersListGridRsc page={data.page} list={list} />),
		);
		return { Top, Grid };
	});

/* —— Episode list —— */

function episodesPageHref(page: number) {
	return page <= 1 ? "/episodes" : `/episodes?page=${page}`;
}

async function EpisodesListTopRsc({
	list,
}: {
	list: PaginatedResponse<EpisodeSummary>;
}) {
	return (
		<Stack gap="md">
			<Anchor href="/" size="sm" fw={600}>
				← Home
			</Anchor>

			<Stack align="center" ta="center" gap="xs">
				<Text size="xs" tt="uppercase" fw={700} c="teal">
					GET /api/episodes
				</Text>
				<Title order={1}>Episodes</Title>
				<Text maw={560} c="dimmed" size="sm">
					Seasons, air dates, and synopses. Page is stored in the URL as{" "}
					<Code>?page=</Code>.
				</Text>
			</Stack>

			<Text ta="center" size="sm" c="dimmed" my="md">
				{list.count.toLocaleString()} episodes
			</Text>
		</Stack>
	);
}

async function EpisodesListGridRsc({
	page,
	list,
}: {
	page: number;
	list: PaginatedResponse<EpisodeSummary>;
}) {
	return (
		<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
			{list.results.map((ep) => (
				<Card
					key={ep.id}
					component="a"
					href={`/episodes/${ep.id}${page > 1 ? `?page=${page}` : ""}`}
					padding="md"
					radius="md"
					withBorder
					shadow="sm"
					styles={cardHoverStyles}
				>
					<Group align="flex-start" wrap="nowrap" gap="md">
						<Image
							src={episodeImageUrl(ep.id)}
							alt=""
							w={120}
							h={80}
							radius="md"
							fit="cover"
						/>
						<Stack gap={4} style={{ minWidth: 0, flex: 1 }}>
							<Text fw={600} size="sm" lh={1.3}>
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
	);
}

export const getEpisodesListRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { page: number }) => data)
	.handler(async ({ data }) => {
		const list = await fetchEpisodesPage(data.page);
		const Top = await renderServerComponent(
			mantineRscUi(<EpisodesListTopRsc list={list} />),
		);
		const Grid = await renderServerComponent(
			mantineRscUi(<EpisodesListGridRsc page={data.page} list={list} />),
		);
		return { Top, Grid };
	});

/* —— Location list —— */

function locationsPageHref(page: number) {
	return page <= 1 ? "/locations" : `/locations?page=${page}`;
}

async function LocationsListTopRsc({
	list,
}: {
	list: PaginatedResponse<LocationSummary>;
}) {
	return (
		<Stack gap="md">
			<Anchor href="/" size="sm" fw={600}>
				← Home
			</Anchor>

			<Stack align="center" ta="center" gap="xs">
				<Text size="xs" tt="uppercase" fw={700} c="teal">
					GET /api/locations
				</Text>
				<Title order={1}>Locations</Title>
				<Text maw={560} c="dimmed" size="sm">
					Places in Springfield and beyond. Page is stored in the URL as{" "}
					<Code>?page=</Code>.
				</Text>
			</Stack>

			<Text ta="center" size="sm" c="dimmed" my="md">
				{list.count.toLocaleString()} locations
			</Text>
		</Stack>
	);
}

async function LocationsListGridRsc({
	page,
	list,
}: {
	page: number;
	list: PaginatedResponse<LocationSummary>;
}) {
	return (
		<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
			{list.results.map((loc) => (
				<Card
					key={loc.id}
					component="a"
					href={`/locations/${loc.id}${page > 1 ? `?page=${page}` : ""}`}
					padding="md"
					radius="md"
					withBorder
					shadow="sm"
					styles={cardHoverStyles}
				>
					<Group align="flex-start" wrap="nowrap" gap="md">
						<Image
							src={locationImageUrl(loc.id)}
							alt=""
							w={120}
							h={80}
							radius="md"
							fit="cover"
						/>
						<Stack gap={4} style={{ minWidth: 0, flex: 1 }}>
							<Text fw={600} size="sm" lh={1.3}>
								{loc.name}
							</Text>
							<Text size="xs" c="dimmed" lineClamp={3}>
								{[loc.town, loc.use].filter(Boolean).join(" · ")}
							</Text>
						</Stack>
					</Group>
				</Card>
			))}
		</SimpleGrid>
	);
}

export const getLocationsListRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { page: number }) => data)
	.handler(async ({ data }) => {
		const list = await fetchLocationsPage(data.page);
		const Top = await renderServerComponent(
			mantineRscUi(<LocationsListTopRsc list={list} />),
		);
		const Grid = await renderServerComponent(
			mantineRscUi(<LocationsListGridRsc page={data.page} list={list} />),
		);
		return { Top, Grid };
	});

/* —— Character detail —— */

async function CharacterDetailRsc({
	characterId,
	listPage,
}: {
	characterId: number;
	listPage: number;
}) {
	const invalid = !Number.isFinite(characterId) || characterId < 1;

	if (invalid) {
		return (
			<Container size="lg" py="xl">
				<Container maw={720} mx="auto">
					<Stack gap="md">
						<Text c="dimmed">Invalid character id.</Text>
						<Anchor href={charactersPageHref(listPage)} fw={600}>
							Back to characters
						</Anchor>
					</Stack>
				</Container>
			</Container>
		);
	}

	const data = await fetchCharacter(characterId);

	return (
		<Container size="lg" py="xl">
			<Container maw={720} mx="auto">
				<Stack gap="md">
					<Anchor href={charactersPageHref(listPage)} size="sm" fw={600}>
						← All characters
					</Anchor>

					<Paper withBorder p="lg" radius="lg" shadow="sm">
						<Text size="xs" c="dimmed" mb="md">
							{`GET /api/characters/${data.id}`}
						</Text>
						<Group align="flex-start" wrap="wrap" gap="lg">
							<Image
								src={portraitUrl(data.id)}
								alt=""
								w={200}
								h={200}
								radius="md"
								fit="cover"
								mx={{ base: "auto", sm: 0 }}
							/>
							<Stack gap="xs" style={{ flex: "1 1 240px" }}>
								<Title order={1}>{data.name}</Title>
								<Text size="sm" c="dimmed">
									{data.occupation}
									{data.age != null ? ` · ${data.age} years old` : ""}
									{data.gender ? ` · ${data.gender}` : ""}
									{data.status ? ` · ${data.status}` : ""}
								</Text>
								{data.description ? (
									<Text size="sm" c="dimmed" lh={1.55}>
										{data.description}
									</Text>
								) : null}
							</Stack>
						</Group>

						{data.phrases.length > 0 ? (
							<Stack gap="sm" mt="xl">
								<Divider />
								<Text size="xs" tt="uppercase" fw={700} c="teal">
									Phrases
								</Text>
								<List size="sm" spacing="xs" c="dimmed">
									{data.phrases.slice(0, 12).map((phrase) => (
										<List.Item key={phrase}>{phrase}</List.Item>
									))}
								</List>
								{data.phrases.length > 12 ? (
									<Text size="xs" c="dimmed">
										+{data.phrases.length - 12} more in the API response
									</Text>
								) : null}
							</Stack>
						) : null}
					</Paper>
				</Stack>
			</Container>
		</Container>
	);
}

export const getCharacterDetailRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { characterId: number; listPage: number }) => data)
	.handler(async ({ data }) => {
		const Renderable = await renderServerComponent(
			mantineRscUi(
				<CharacterDetailRsc
					characterId={data.characterId}
					listPage={data.listPage}
				/>,
			),
		);
		return { Renderable };
	});

/* —— Episode detail —— */

async function EpisodeDetailRsc({
	episodeId,
	listPage,
}: {
	episodeId: number;
	listPage: number;
}) {
	const invalid = !Number.isFinite(episodeId) || episodeId < 1;

	if (invalid) {
		return (
			<Container size="lg" py="xl">
				<Container maw={720} mx="auto">
					<Stack gap="md">
						<Text c="dimmed">Invalid episode id.</Text>
						<Anchor href={episodesPageHref(listPage)} fw={600}>
							Back to episodes
						</Anchor>
					</Stack>
				</Container>
			</Container>
		);
	}

	const data = await fetchEpisode(episodeId);

	return (
		<Container size="lg" py="xl">
			<Container maw={720} mx="auto">
				<Stack gap="md">
					<Anchor href={episodesPageHref(listPage)} size="sm" fw={600}>
						← All episodes
					</Anchor>

					<Paper withBorder p="lg" radius="lg" shadow="sm">
						<Text size="xs" c="dimmed" mb="md">
							{`GET /api/episodes/${data.id}`}
						</Text>
						<Group align="flex-start" wrap="wrap" gap="lg">
							<Image
								src={episodeImageUrl(data.id)}
								alt=""
								w={280}
								h={180}
								radius="md"
								fit="cover"
								mx={{ base: "auto", sm: 0 }}
							/>
							<Stack gap="xs" style={{ flex: "1 1 240px" }}>
								<Title order={1}>{data.name}</Title>
								<Text size="sm" c="dimmed">
									Season {data.season}, episode {data.episode_number}
									{data.airdate ? ` · aired ${data.airdate}` : ""}
								</Text>
								{data.description ? (
									<Text size="sm" c="dimmed" lh={1.55}>
										{data.description}
									</Text>
								) : null}
							</Stack>
						</Group>
					</Paper>
				</Stack>
			</Container>
		</Container>
	);
}

export const getEpisodeDetailRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { episodeId: number; listPage: number }) => data)
	.handler(async ({ data }) => {
		const Renderable = await renderServerComponent(
			mantineRscUi(
				<EpisodeDetailRsc
					episodeId={data.episodeId}
					listPage={data.listPage}
				/>,
			),
		);
		return { Renderable };
	});

/* —— Location detail —— */

async function LocationDetailRsc({
	locationId,
	listPage,
}: {
	locationId: number;
	listPage: number;
}) {
	const invalid = !Number.isFinite(locationId) || locationId < 1;

	if (invalid) {
		return (
			<Container size="lg" py="xl">
				<Container maw={720} mx="auto">
					<Stack gap="md">
						<Text c="dimmed">Invalid location id.</Text>
						<Anchor href={locationsPageHref(listPage)} fw={600}>
							Back to locations
						</Anchor>
					</Stack>
				</Container>
			</Container>
		);
	}

	const data = await fetchLocation(locationId);

	return (
		<Container size="lg" py="xl">
			<Container maw={720} mx="auto">
				<Stack gap="md">
					<Anchor href={locationsPageHref(listPage)} size="sm" fw={600}>
						← All locations
					</Anchor>

					<Paper withBorder p="lg" radius="lg" shadow="sm">
						<Text size="xs" c="dimmed" mb="md">
							{`GET /api/locations/${data.id}`}
						</Text>
						<Group align="flex-start" wrap="wrap" gap="lg">
							<Image
								src={locationImageUrl(data.id)}
								alt=""
								w={280}
								h={180}
								radius="md"
								fit="cover"
								mx={{ base: "auto", sm: 0 }}
							/>
							<Stack gap="xs" style={{ flex: "1 1 240px" }}>
								<Title order={1}>{data.name}</Title>
								{data.description ? (
									<Text size="sm" c="dimmed" lh={1.55}>
										{data.description}
									</Text>
								) : null}
							</Stack>
						</Group>
					</Paper>
				</Stack>
			</Container>
		</Container>
	);
}

export const getLocationDetailRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { locationId: number; listPage: number }) => data)
	.handler(async ({ data }) => {
		const Renderable = await renderServerComponent(
			mantineRscUi(
				<LocationDetailRsc
					locationId={data.locationId}
					listPage={data.listPage}
				/>,
			),
		);
		return { Renderable };
	});
