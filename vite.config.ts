import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Connect } from "vite";

// Match the static host's directory handling before React Router sees /play/.
function serveGame({ middlewares }: { middlewares: Connect.Server }) {
  middlewares.use((request, response, next) => {
    const url = new URL(request.url ?? "/", "http://localhost");
    if (url.pathname === "/play") {
      response.writeHead(308, { Location: "/play/" + url.search });
      response.end();
      return;
    }
    if (url.pathname === "/play/") request.url = "/play/index.html" + url.search;
    next();
  });
}

export default defineConfig({
  plugins: [
    { name: "game-index", configureServer: serveGame, configurePreviewServer: serveGame },
    tailwindcss(),
    reactRouter(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
});
