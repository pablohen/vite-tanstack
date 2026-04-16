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

/* —— Hub —— */

async function SimpsonsHubRsc() {
	const data = await fetchApiRoot();

	return (
		<div className="page-wrap rsc-panel">
			<div className="rsc-stack rsc-stack--center">
				<p className="island-kicker">The Simpsons API</p>
				<h1 className="display-title rsc-title">Springfield data</h1>
				<p className="rsc-lede">
					Explore every public endpoint from{" "}
					<a
						href="https://thesimpsonsapi.com/"
						target="_blank"
						rel="noreferrer"
					>
						thesimpsonsapi.com
					</a>{" "}
					— characters, episodes, and locations with pagination.
				</p>
			</div>

			<div className="rsc-hub-features">
				<a
					className="home-feature-card feature-card island-shell rsc-card-link"
					href="/characters"
				>
					<h2>Characters</h2>
					<p>Browse all characters with portraits, occupations, and phrases.</p>
				</a>
				<a
					className="home-feature-card feature-card island-shell rsc-card-link"
					href="/episodes"
				>
					<h2>Episodes</h2>
					<p>Seasons, air dates, synopses, and episode artwork.</p>
				</a>
				<a
					className="home-feature-card feature-card island-shell rsc-card-link"
					href="/locations"
				>
					<h2>Locations</h2>
					<p>Places in and around Springfield with images and descriptions.</p>
				</a>
			</div>

			<div className="island-shell rsc-api-block">
				<p className="rsc-api-block__label">
					API base (<code className="rsc-code">{SIMPSONS_API_BASE}</code>)
				</p>
				<dl className="rsc-api-dl">
					<div className="rsc-api-row">
						<dt>characters</dt>
						<dd>
							<code className="rsc-code">{data.characters}</code>
						</dd>
					</div>
					<div className="rsc-api-row">
						<dt>episodes</dt>
						<dd>
							<code className="rsc-code">{data.episodes}</code>
						</dd>
					</div>
					<div className="rsc-api-row">
						<dt>locations</dt>
						<dd>
							<code className="rsc-code">{data.locations}</code>
						</dd>
					</div>
				</dl>
			</div>
		</div>
	);
}

export const getHubRenderable = createServerFn({ method: "GET" }).handler(
	async () => {
		const Renderable = await renderServerComponent(<SimpsonsHubRsc />);
		return { Renderable };
	},
);

/* —— Character list —— */

function charactersPageHref(page: number) {
	return page <= 1 ? "/characters" : `/characters?page=${page}`;
}

async function CharactersListRsc({
	page,
	list,
}: {
	page: number;
	list: PaginatedResponse<SimpsonsCharacterSummary>;
}) {
	return (
		<div className="page-wrap rsc-panel">
			<a className="rsc-back-link" href="/">
				← Home
			</a>

			<div className="rsc-stack rsc-stack--center rsc-stack--tight">
				<p className="island-kicker">GET /api/characters</p>
				<h1 className="display-title rsc-title">Characters</h1>
				<p className="rsc-lede">
					Paginated list — open a card for full profile and phrases. Page is
					stored in the URL as <code className="rsc-code">?page=</code>.
				</p>
			</div>

			<p className="rsc-meta">
				{list.count.toLocaleString()} characters · page {page} of {list.pages}
			</p>

			<div className="rsc-entity-grid">
				{list.results.map((c) => (
					<a
						key={c.id}
						href={`/characters/${c.id}${page > 1 ? `?page=${page}` : ""}`}
						className="rsc-entity-card island-shell feature-card rsc-card-link"
					>
						<div className="rsc-entity-card__row">
							<img
								className="rsc-thumb"
								src={portraitUrl(c.id)}
								alt=""
								width={80}
								height={80}
							/>
							<div className="rsc-entity-card__body">
								<p className="rsc-entity-card__title">{c.name}</p>
								<p className="rsc-entity-card__muted">{c.occupation}</p>
								<p className="rsc-entity-card__muted">
									{c.status}
									{c.age != null ? ` · age ${c.age}` : ""}
								</p>
							</div>
						</div>
					</a>
				))}
			</div>

			<nav className="rsc-pagination" aria-label="Character pages">
				{page > 1 ? (
					<a href={charactersPageHref(page - 1)}>Previous</a>
				) : (
					<span className="rsc-pagination__disabled">Previous</span>
				)}
				<span>
					{page} / {list.pages}
				</span>
				{page < list.pages ? (
					<a href={charactersPageHref(page + 1)}>Next</a>
				) : (
					<span className="rsc-pagination__disabled">Next</span>
				)}
			</nav>
		</div>
	);
}

/** Only pass `page` — GET server-fn input is serialized on the wire; large `list` payloads cause 431 / missing Content-Type. */
export const getCharactersListRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { page: number }) => data)
	.handler(async ({ data }) => {
		const list = await fetchCharactersPage(data.page);
		const Renderable = await renderServerComponent(
			<CharactersListRsc page={data.page} list={list} />,
		);
		return { Renderable };
	});

/* —— Episode list —— */

function episodesPageHref(page: number) {
	return page <= 1 ? "/episodes" : `/episodes?page=${page}`;
}

async function EpisodesListRsc({
	page,
	list,
}: {
	page: number;
	list: PaginatedResponse<EpisodeSummary>;
}) {
	return (
		<div className="page-wrap rsc-panel">
			<a className="rsc-back-link" href="/">
				← Home
			</a>

			<div className="rsc-stack rsc-stack--center rsc-stack--tight">
				<p className="island-kicker">GET /api/episodes</p>
				<h1 className="display-title rsc-title">Episodes</h1>
				<p className="rsc-lede">
					Seasons, air dates, and synopses. Page is stored in the URL as{" "}
					<code className="rsc-code">?page=</code>.
				</p>
			</div>

			<p className="rsc-meta">
				{list.count.toLocaleString()} episodes · page {page} of {list.pages}
			</p>

			<div className="rsc-entity-grid">
				{list.results.map((ep) => (
					<a
						key={ep.id}
						href={`/episodes/${ep.id}${page > 1 ? `?page=${page}` : ""}`}
						className="rsc-entity-card island-shell feature-card rsc-card-link"
					>
						<div className="rsc-entity-card__row">
							<img
								className="rsc-thumb rsc-thumb--wide"
								src={episodeImageUrl(ep.id)}
								alt=""
								width={120}
								height={80}
							/>
							<div className="rsc-entity-card__body">
								<p className="rsc-entity-card__title">{ep.name}</p>
								<p className="rsc-entity-card__muted">
									S{ep.season}E{ep.episode_number}
									{ep.airdate ? ` · ${ep.airdate}` : ""}
								</p>
								<p className="rsc-entity-card__muted rsc-clamp-2">
									{ep.synopsis}
								</p>
							</div>
						</div>
					</a>
				))}
			</div>

			<nav className="rsc-pagination" aria-label="Episode pages">
				{page > 1 ? (
					<a href={episodesPageHref(page - 1)}>Previous</a>
				) : (
					<span className="rsc-pagination__disabled">Previous</span>
				)}
				<span>
					{page} / {list.pages}
				</span>
				{page < list.pages ? (
					<a href={episodesPageHref(page + 1)}>Next</a>
				) : (
					<span className="rsc-pagination__disabled">Next</span>
				)}
			</nav>
		</div>
	);
}

export const getEpisodesListRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { page: number }) => data)
	.handler(async ({ data }) => {
		const list = await fetchEpisodesPage(data.page);
		const Renderable = await renderServerComponent(
			<EpisodesListRsc page={data.page} list={list} />,
		);
		return { Renderable };
	});

/* —— Location list —— */

function locationsPageHref(page: number) {
	return page <= 1 ? "/locations" : `/locations?page=${page}`;
}

async function LocationsListRsc({
	page,
	list,
}: {
	page: number;
	list: PaginatedResponse<LocationSummary>;
}) {
	return (
		<div className="page-wrap rsc-panel">
			<a className="rsc-back-link" href="/">
				← Home
			</a>

			<div className="rsc-stack rsc-stack--center rsc-stack--tight">
				<p className="island-kicker">GET /api/locations</p>
				<h1 className="display-title rsc-title">Locations</h1>
				<p className="rsc-lede">
					Places in Springfield and beyond. Page is stored in the URL as{" "}
					<code className="rsc-code">?page=</code>.
				</p>
			</div>

			<p className="rsc-meta">
				{list.count.toLocaleString()} locations · page {page} of {list.pages}
			</p>

			<div className="rsc-entity-grid">
				{list.results.map((loc) => (
					<a
						key={loc.id}
						href={`/locations/${loc.id}${page > 1 ? `?page=${page}` : ""}`}
						className="rsc-entity-card island-shell feature-card rsc-card-link"
					>
						<div className="rsc-entity-card__row">
							<img
								className="rsc-thumb rsc-thumb--wide"
								src={locationImageUrl(loc.id)}
								alt=""
								width={120}
								height={80}
							/>
							<div className="rsc-entity-card__body">
								<p className="rsc-entity-card__title">{loc.name}</p>
								<p className="rsc-entity-card__muted rsc-clamp-3">
									{[loc.town, loc.use].filter(Boolean).join(" · ")}
								</p>
							</div>
						</div>
					</a>
				))}
			</div>

			<nav className="rsc-pagination" aria-label="Location pages">
				{page > 1 ? (
					<a href={locationsPageHref(page - 1)}>Previous</a>
				) : (
					<span className="rsc-pagination__disabled">Previous</span>
				)}
				<span>
					{page} / {list.pages}
				</span>
				{page < list.pages ? (
					<a href={locationsPageHref(page + 1)}>Next</a>
				) : (
					<span className="rsc-pagination__disabled">Next</span>
				)}
			</nav>
		</div>
	);
}

export const getLocationsListRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { page: number }) => data)
	.handler(async ({ data }) => {
		const list = await fetchLocationsPage(data.page);
		const Renderable = await renderServerComponent(
			<LocationsListRsc page={data.page} list={list} />,
		);
		return { Renderable };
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
			<div className="page-wrap rsc-panel rsc-panel--narrow">
				<p className="rsc-muted">Invalid character id.</p>
				<a className="rsc-inline-link" href={charactersPageHref(listPage)}>
					Back to characters
				</a>
			</div>
		);
	}

	const data = await fetchCharacter(characterId);

	return (
		<div className="page-wrap rsc-panel rsc-panel--narrow">
			<a className="rsc-back-link" href={charactersPageHref(listPage)}>
				← All characters
			</a>

			<article className="island-shell rsc-detail">
				<p className="rsc-detail__endpoint">{`GET /api/characters/${data.id}`}</p>
				<div className="rsc-detail__hero">
					<img
						className="rsc-detail__portrait"
						src={portraitUrl(data.id)}
						alt=""
						width={200}
						height={200}
					/>
					<div>
						<h1 className="display-title rsc-detail__title">{data.name}</h1>
						<p className="rsc-muted">
							{data.occupation}
							{data.age != null ? ` · ${data.age} years old` : ""}
							{data.gender ? ` · ${data.gender}` : ""}
							{data.status ? ` · ${data.status}` : ""}
						</p>
						{data.description ? (
							<p className="rsc-detail__desc">{data.description}</p>
						) : null}
					</div>
				</div>

				{data.phrases.length > 0 ? (
					<section className="rsc-phrases">
						<h2 className="island-kicker">Phrases</h2>
						<ul className="rsc-phrases__list">
							{data.phrases.slice(0, 12).map((phrase) => (
								<li key={phrase}>{phrase}</li>
							))}
						</ul>
						{data.phrases.length > 12 ? (
							<p className="rsc-muted rsc-phrases__more">
								+{data.phrases.length - 12} more in the API response
							</p>
						) : null}
					</section>
				) : null}
			</article>
		</div>
	);
}

export const getCharacterDetailRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { characterId: number; listPage: number }) => data)
	.handler(async ({ data }) => {
		const Renderable = await renderServerComponent(
			<CharacterDetailRsc
				characterId={data.characterId}
				listPage={data.listPage}
			/>,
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
			<div className="page-wrap rsc-panel rsc-panel--narrow">
				<p className="rsc-muted">Invalid episode id.</p>
				<a className="rsc-inline-link" href={episodesPageHref(listPage)}>
					Back to episodes
				</a>
			</div>
		);
	}

	const data = await fetchEpisode(episodeId);

	return (
		<div className="page-wrap rsc-panel rsc-panel--narrow">
			<a className="rsc-back-link" href={episodesPageHref(listPage)}>
				← All episodes
			</a>

			<article className="island-shell rsc-detail">
				<p className="rsc-detail__endpoint">{`GET /api/episodes/${data.id}`}</p>
				<div className="rsc-detail__hero">
					<img
						className="rsc-detail__banner"
						src={episodeImageUrl(data.id)}
						alt=""
						width={280}
						height={180}
					/>
					<div>
						<h1 className="display-title rsc-detail__title">{data.name}</h1>
						<p className="rsc-muted">
							Season {data.season}, episode {data.episode_number}
							{data.airdate ? ` · aired ${data.airdate}` : ""}
						</p>
						{data.description ? (
							<p className="rsc-detail__desc">{data.description}</p>
						) : null}
					</div>
				</div>
			</article>
		</div>
	);
}

export const getEpisodeDetailRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { episodeId: number; listPage: number }) => data)
	.handler(async ({ data }) => {
		const Renderable = await renderServerComponent(
			<EpisodeDetailRsc episodeId={data.episodeId} listPage={data.listPage} />,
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
			<div className="page-wrap rsc-panel rsc-panel--narrow">
				<p className="rsc-muted">Invalid location id.</p>
				<a className="rsc-inline-link" href={locationsPageHref(listPage)}>
					Back to locations
				</a>
			</div>
		);
	}

	const data = await fetchLocation(locationId);

	return (
		<div className="page-wrap rsc-panel rsc-panel--narrow">
			<a className="rsc-back-link" href={locationsPageHref(listPage)}>
				← All locations
			</a>

			<article className="island-shell rsc-detail">
				<p className="rsc-detail__endpoint">{`GET /api/locations/${data.id}`}</p>
				<div className="rsc-detail__hero">
					<img
						className="rsc-detail__banner"
						src={locationImageUrl(data.id)}
						alt=""
						width={280}
						height={180}
					/>
					<div>
						<h1 className="display-title rsc-detail__title">{data.name}</h1>
						{data.description ? (
							<p className="rsc-detail__desc">{data.description}</p>
						) : null}
					</div>
				</div>
			</article>
		</div>
	);
}

export const getLocationDetailRenderable = createServerFn({ method: "GET" })
	.inputValidator((data: { locationId: number; listPage: number }) => data)
	.handler(async ({ data }) => {
		const Renderable = await renderServerComponent(
			<LocationDetailRsc
				locationId={data.locationId}
				listPage={data.listPage}
			/>,
		);
		return { Renderable };
	});
