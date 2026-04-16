/** Search params for Simpsons API list routes (`?page=`). */

export type SimpsonsListSearch = {
	page: number;
};

export function parseSimpsonsListSearch(
	raw: Record<string, unknown>,
): SimpsonsListSearch {
	const v = raw.page;
	const n =
		typeof v === "string"
			? Number.parseInt(v, 10)
			: typeof v === "number"
				? v
				: Number.parseInt(String(v ?? ""), 10);
	const page = Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
	return { page };
}
