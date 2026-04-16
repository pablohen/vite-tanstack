import {
	Box,
	ColorSchemeScript,
	localStorageColorSchemeManager,
	MantineProvider,
	mantineHtmlProps,
} from "@mantine/core";
import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import Footer from "../components/Footer";
import Header from "../components/Header";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
import appCss from "../styles.css?url";

interface MyRouterContext {
	queryClient: QueryClient;
}

const themeColorSchemeManager = localStorageColorSchemeManager({
	key: "theme",
});

const THEME_INIT_SCRIPT = `(function(){try{var stored=window.localStorage.getItem('theme');var mode=(stored==='light'||stored==='dark'||stored==='auto')?stored:'auto';var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var resolved=mode==='auto'?(prefersDark?'dark':'light'):mode;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);if(mode==='auto'){root.removeAttribute('data-theme')}else{root.setAttribute('data-theme',mode)}root.style.colorScheme=resolved;}catch(e){}})();`;

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "Simpsons API",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" {...mantineHtmlProps}>
			<head>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: inline bootstrap for theme CSS variables before paint */}
				<script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
				<ColorSchemeScript defaultColorScheme="auto" localStorageKey="theme" />
				<HeadContent />
			</head>
			<body>
				<MantineProvider
					colorSchemeManager={themeColorSchemeManager}
					defaultColorScheme="auto"
				>
					<Header />
					<Box
						mih="100vh"
						p="md"
						className="simpsons-demo-shell"
						style={{
							backgroundImage:
								"radial-gradient(50% 50% at 90% 10%, rgba(255, 200, 0, 0.35) 0%, transparent 55%), radial-gradient(50% 50% at 10% 90%, rgba(30, 64, 175, 0.12) 0%, transparent 50%)",
						}}
					>
						{children}
					</Box>
					<Footer />
					<TanStackDevtools
						config={{
							position: "bottom-right",
						}}
						plugins={[
							{
								name: "Tanstack Router",
								render: <TanStackRouterDevtoolsPanel />,
							},
							TanStackQueryDevtools,
						]}
					/>
				</MantineProvider>
				<Scripts />
			</body>
		</html>
	);
}
