export const SIMPSONS_API_BASE = "https://thesimpsonsapi.com/api";

/** CDN serves images; size segment matches site usage (500px). */
export const SIMPSONS_CDN_BASE = "https://cdn.thesimpsonsapi.com/500";

export type PaginatedResponse<T> = {
	count: number;
	next: string | null;
	prev: string | null;
	pages: number;
	results: T[];
};

export type SimpsonsCharacterSummary = {
	id: number;
	age: number | null;
	birthdate: string | null;
	gender: string;
	name: string;
	occupation: string;
	portrait_path: string;
	phrases: string[];
	status: string;
};

export type SimpsonsCharacterDetail = SimpsonsCharacterSummary & {
	description?: string;
	first_appearance_ep_id?: number;
	first_appearance_sh_id?: number;
};

export type EpisodeSummary = {
	id: number;
	airdate: string;
	episode_number: number;
	image_path: string;
	name: string;
	season: number;
	synopsis: string;
};

export type EpisodeDetail = EpisodeSummary & {
	description: string;
};

export type LocationSummary = {
	id: number;
	name: string;
	image_path: string;
	town: string;
	use: string;
};

export type LocationDetail = LocationSummary & {
	description: string;
	first_appearance_ep_id: number | null;
	first_appearance_sh_id: number | null;
	first_appearance_sh: unknown | null;
	first_appearance_ep: unknown | null;
};

/** API root lists canonical URLs for each collection. */
export type SimpsonsApiRoot = {
	characters: string;
	episodes: string;
	locations: string;
};

async function fetchJson<T>(url: string): Promise<T> {
	const res = await fetch(url);
	if (!res.ok) {
		throw new Error(`Simpsons API: ${res.status} ${res.statusText}`);
	}
	return res.json() as Promise<T>;
}

export function cdnImageUrl(imagePath: string): string {
	const path = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
	return `${SIMPSONS_CDN_BASE}${path}`;
}

export async function fetchApiRoot(): Promise<SimpsonsApiRoot> {
	return fetchJson<SimpsonsApiRoot>(SIMPSONS_API_BASE);
}

export function portraitUrl(characterId: number): string {
	return `${SIMPSONS_CDN_BASE}/character/${characterId}.webp`;
}

export function episodeImageUrl(episodeId: number): string {
	return `${SIMPSONS_CDN_BASE}/episode/${episodeId}.webp`;
}

export function locationImageUrl(locationId: number): string {
	return `${SIMPSONS_CDN_BASE}/location/${locationId}.webp`;
}

export async function fetchCharactersPage(
	page: number,
): Promise<PaginatedResponse<SimpsonsCharacterSummary>> {
	const url = new URL(`${SIMPSONS_API_BASE}/characters`);
	url.searchParams.set("page", String(page));
	return fetchJson<PaginatedResponse<SimpsonsCharacterSummary>>(url.toString());
}

export async function fetchCharacter(
	id: number,
): Promise<SimpsonsCharacterDetail> {
	return fetchJson<SimpsonsCharacterDetail>(
		`${SIMPSONS_API_BASE}/characters/${id}`,
	);
}

export async function fetchEpisodesPage(
	page: number,
): Promise<PaginatedResponse<EpisodeSummary>> {
	const url = new URL(`${SIMPSONS_API_BASE}/episodes`);
	url.searchParams.set("page", String(page));
	return fetchJson<PaginatedResponse<EpisodeSummary>>(url.toString());
}

export async function fetchEpisode(id: number): Promise<EpisodeDetail> {
	return fetchJson<EpisodeDetail>(`${SIMPSONS_API_BASE}/episodes/${id}`);
}

export async function fetchLocationsPage(
	page: number,
): Promise<PaginatedResponse<LocationSummary>> {
	const url = new URL(`${SIMPSONS_API_BASE}/locations`);
	url.searchParams.set("page", String(page));
	return fetchJson<PaginatedResponse<LocationSummary>>(url.toString());
}

export async function fetchLocation(id: number): Promise<LocationDetail> {
	return fetchJson<LocationDetail>(`${SIMPSONS_API_BASE}/locations/${id}`);
}
