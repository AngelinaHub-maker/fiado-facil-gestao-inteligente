import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/auth-context";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#1f9a5e" },
      { title: "Fiado Fácil — Controle de fiados e PDV" },
      { name: "description", content: "Controle de vendas fiadas e PDV simples para mercadinhos, lanchonetes e vendedores autônomos." },
      { property: "og:title", content: "Fiado Fácil — Controle de fiados e PDV" },
      { property: "og:description", content: "Controle de vendas fiadas e PDV simples para mercadinhos, lanchonetes e vendedores autônomos." },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Fiado Fácil — Controle de fiados e PDV" },
      { name: "twitter:description", content: "Controle de vendas fiadas e PDV simples para mercadinhos, lanchonetes e vendedores autônomos." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/c779cd7a-8c63-479c-a6c1-6db355043637/id-preview-066a259a--04a66052-01f4-4a1b-9d2e-ea63e1a5e38e.lovable.app-1778340585519.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/c779cd7a-8c63-479c-a6c1-6db355043637/id-preview-066a259a--04a66052-01f4-4a1b-9d2e-ea63e1a5e38e.lovable.app-1778340585519.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head><HeadContent /></head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <div className="min-h-screen bg-background">
          <Outlet />
        </div>
        <Toaster position="top-center" richColors />
      </AuthProvider>
    </QueryClientProvider>
  );
}
