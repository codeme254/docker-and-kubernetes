# Target App Setup

In this module, we'll build a **multi-container application**: several containers, each with one job, working together.

The full source code is on [GitHub](https://github.com/codeme254/docker-and-kubernetes/tree/main/examples/fullstack-goals-app-starter). The page below shows the structure and the files that matter for Docker, not every file.

## The three building blocks

| Building block | Technology                  | Container's job                                       |
| -------------- | --------------------------- | ----------------------------------------------------- |
| **Database**   | MongoDB                     | Stores and fetches the data                           |
| **Backend**    | Node.js REST API            | Talks to the database and exposes endpoints           |
| **Frontend**   | React SPA (built with Vite) | The UI that runs in the browser and calls the backend |

You don't need to know what a REST API or a Single Page Application is. In short, the frontend asks the backend for data, and the backend reads and writes it in the database.

::: info The frontend code runs in your browser
Although the frontend is served by a container, the React code executes in **your browser**, outside Docker. That affects how it reaches the backend, and we'll deal with it in a later lecture.
:::

## What we want from each container

**Database (MongoDB)**

- Data must **persist**. It must survive container removal, so it needs a **named volume**.
- Access must be **restricted**. Only the backend (with credentials) should be able to use it, so we'll enable **authentication** with a username and password.

**Backend (Node.js API)**

- Data must also persist, in this case the **logs** it writes.
- Source code changes should be reflected **instantly**, so we'll use a **bind mount** plus a file watcher (nodemon).

**Frontend (React)**

- Source code changes should also be reflected **live**, with a bind mount and the dev server's hot reload.

::: tip Where each earlier lesson shows up
Named volumes (database and logs), bind mounts (live code), environment variables (credentials), networks (backend to database), and published ports (browser to frontend and backend). Nothing here is new, it's all of the previous modules combined.
:::

<!-- ## Using Vite instead of Create React App

The course uses Create React App (CRA), which is deprecated. This version uses **Vite**. The component code mostly carries over, but these differences matter, especially in Docker:

::: warning Vite differences to know
- **Port:** the Vite dev server runs on **5173**, not 3000. The container side of `-p` must match.
- **Host binding:** by default, Vite listens on `localhost` **inside the container**, so the published port won't work (you'd see an empty reply or connection reset). Set `server.host` to `true` (or run `vite --host`) so it listens on all interfaces.
- **Environment variables:** use `import.meta.env.VITE_SOMETHING`, not `process.env.REACT_APP_SOMETHING`. Only variables starting with `VITE_` are exposed to the browser.
- **File extensions:** files containing JSX should be `.jsx` (not `.js`), and the entry file is usually `src/main.jsx`.
- **`index.html`** lives at the project root, not in `public/`.
- **Live reload on Windows:** file changes through a bind mount from Windows often don't trigger the watcher inside the container. If edits don't show up, enable polling.
::: -->

A Docker-friendly `vite.config.js`:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // listen on 0.0.0.0, needed inside a container
    port: 5173,
    watch: {
      usePolling: true, // only if hot reload doesn't work on Windows
    },
  },
});
```

:::info Note:
Polling uses more CPU, so remove it if reload already works without it.
:::

## Next

First, get the three parts running **outside Docker** (or at least confirm the code runs) so you know it works before containerizing. Then we'll containerize them one at a time, starting with the database.
