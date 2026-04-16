import { Anchor, Container, Stack, Text, Title } from "@mantine/core";
import { Link } from "@tanstack/react-router";

export function RouteNotFound() {
	return (
		<Container size="sm" py="xl">
			<Stack gap="md" align="center">
				<Title order={1}>Page not found</Title>
				<Text c="dimmed" ta="center">
					The page you're looking for doesn't exist or has been moved.
				</Text>
				<Anchor component={Link} to="/">
					Back to home
				</Anchor>
			</Stack>
		</Container>
	);
}
