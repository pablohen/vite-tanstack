import {
	ActionIcon,
	Anchor,
	Box,
	Container,
	Group,
	Paper,
	Stack,
	Text,
} from "@mantine/core";
import { Link, useRouterState } from "@tanstack/react-router";
import ThemeToggle from "./ThemeToggle";

function NavRouteLink({
	to,
	search,
	active,
	children,
}: {
	to: "/characters" | "/episodes" | "/locations";
	search: { page: number };
	active: boolean;
	children: React.ReactNode;
}) {
	return (
		<Link to={to} search={search} style={{ textDecoration: "none" }}>
			<Paper
				component="span"
				display="inline-block"
				px="sm"
				py={6}
				radius="md"
				withBorder={active}
				bg={active ? "var(--mantine-color-teal-light)" : undefined}
				shadow={active ? "xs" : undefined}
			>
				<Text component="span" size="sm" fw={600}>
					{children}
				</Text>
			</Paper>
		</Link>
	);
}

export default function Header() {
	const pathname = useRouterState({ select: (s) => s.location.pathname });

	return (
		<Paper
			component="header"
			withBorder
			shadow="xs"
			pos="sticky"
			top={0}
			py="sm"
			px="md"
			style={{ zIndex: 100 }}
		>
			<Container size="lg">
				<Stack gap="sm">
					<Group justify="space-between" wrap="nowrap" align="center">
						<Anchor component={Link} to="/" underline="never">
							<Paper radius="xl" px="sm" py={6} withBorder shadow="xs">
								<Group gap="xs" wrap="nowrap">
									<Box w={8} h={8} bg="teal.5" style={{ borderRadius: 9999 }} />
									<Text fw={600} size="sm">
										Simpsons API
									</Text>
								</Group>
							</Paper>
						</Anchor>

						<Group gap={4}>
							<ActionIcon
								component="a"
								href="https://x.com/tan_stack"
								target="_blank"
								rel="noreferrer"
								variant="subtle"
								aria-label="Follow TanStack on X"
								visibleFrom="sm"
							>
								<svg
									viewBox="0 0 16 16"
									aria-hidden="true"
									width={20}
									height={20}
								>
									<path
										fill="currentColor"
										d="M12.6 1h2.2L10 6.48 15.64 15h-4.41L7.78 9.82 3.23 15H1l5.14-5.84L.72 1h4.52l3.12 4.73L12.6 1zm-.77 12.67h1.22L4.57 2.26H3.26l8.57 11.41z"
									/>
								</svg>
							</ActionIcon>
							<ActionIcon
								component="a"
								href="https://github.com/TanStack"
								target="_blank"
								rel="noreferrer"
								variant="subtle"
								aria-label="Go to TanStack GitHub"
								visibleFrom="sm"
							>
								<svg
									viewBox="0 0 16 16"
									aria-hidden="true"
									width={20}
									height={20}
								>
									<path
										fill="currentColor"
										d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"
									/>
								</svg>
							</ActionIcon>
							<ThemeToggle />
						</Group>
					</Group>

					<Group gap="xs" wrap="wrap">
						<NavRouteLink
							to="/characters"
							search={{ page: 1 }}
							active={pathname.startsWith("/characters")}
						>
							Characters
						</NavRouteLink>
						<NavRouteLink
							to="/episodes"
							search={{ page: 1 }}
							active={pathname.startsWith("/episodes")}
						>
							Episodes
						</NavRouteLink>
						<NavRouteLink
							to="/locations"
							search={{ page: 1 }}
							active={pathname.startsWith("/locations")}
						>
							Locations
						</NavRouteLink>
					</Group>
				</Stack>
			</Container>
		</Paper>
	);
}
