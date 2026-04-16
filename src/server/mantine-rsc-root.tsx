import { MantineProvider } from "@mantine/core";
import type { ReactElement, ReactNode } from "react";

import "@mantine/core/styles.css";

/**
 * `renderServerComponent` runs in its own React tree (not under the route shell).
 * Mantine components require MantineProvider on both server serialization and client replay.
 */
export function MantineRscRoot({ children }: { children: ReactNode }) {
	return (
		<MantineProvider defaultColorScheme="auto">{children}</MantineProvider>
	);
}

export function mantineRscUi(node: ReactElement): ReactElement {
	return <MantineRscRoot>{node}</MantineRscRoot>;
}
