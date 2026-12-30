# Dockerizing the React App

## The Dockerfile

```dockerfile
FROM node:24-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# Documentation only: Vite's dev server listens on 5173 by default
EXPOSE 5173

CMD ["npm", "run", "dev"]
```

## Add a `.dockerignore`

Create it before building, especially if you ran `npm install` in the previous lecture, so your Windows `node_modules` isn't copied in.

File: `.dockerignore`

```text
node_modules
```

## Configure Vite to listen on all interfaces

By default, Vite's dev server listens only on `localhost` **inside the container**, so a published port can't reach it. In `vite.config.js`, add the `server` block:

```js {10-13}
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: {
    host: true,
    port: 5173,
  },
});
```

`host: true` makes Vite listen on `0.0.0.0`. The rest of the file is whatever the Vite template generated for you.

## Build and run

```bash
docker build -t goals-react .
```

Start a container, mapping host port 3000 to Vite's port 5173:

```bash
docker run --name goals-react --rm -dp 3000:5173 goals-react
```

Visit `http://localhost:3000`. The page doesn't load, even though we published the port.

## Why it needs interactive mode

Run `docker ps`. The container isn't there. It started, and then **exited**. With `--rm`, Docker deleted it immediately, so there's nothing to inspect.

To see it happen, run it in the foreground, with no `-d` or `--rm`:

```bash
docker run --name goals-react-test goals-react
```

Vite prints its startup message and then quits. Check `docker ps -a` for `Exited`, then clean up with `docker rm goals-react-test`.

**The cause:** a container lives only as long as its main process (the lesson from `docker run node` in chapter 2). Here the main process is the Vite dev server. By default, a container's **STDIN is closed**, and Vite watches its STDIN: when it reaches end-of-file, Vite treats that as "the terminal went away" and shuts the dev server down. The main process ends, so the container ends, and the published port has nothing behind it.

The fix is `-i`, which **keeps STDIN open**, so Vite never sees EOF.

Stop the previous attempt if it's still around (with `--rm`, it was already removed):

```bash
docker stop goals-react
```

Start a new container with interactive mode:

```bash
docker run --name goals-react --rm -it -dp 3000:5173 goals-react
```

Visit `http://localhost:3000`. The app loads, and you can add goals.

::: info `-i` with `-d`
Earlier we said `-i` keeps STDIN open "even if we're not attached". This is the case where that matters: we run **detached** (`-d`), with nobody typing, yet we still need STDIN open so the process doesn't see EOF. `-t` (the pseudo-terminal) isn't what keeps Vite alive. `-i` alone should be enough, and `-it` is just the conventional pair.
:::

## Recap: where we are

All three building blocks are now containerized, and they communicate through **published ports**:

| Connection          | Route                                                        |
| ------------------- | ------------------------------------------------------------ |
| Browser to frontend | `localhost:3000`, published (`-p 3000:5173`)                 |
| Browser to backend  | `localhost:80`, published (`-p 80:80`)                       |
| Backend to database | `host.docker.internal:27017`, through Mongo's published port |

::: warning Remember: the frontend's calls come from your browser
React runs in the browser, so its API calls go to `localhost:80`, not to a container name. That stays true even after we add a Docker network, so the backend must keep its published port.
:::

Next, we'll replace the third route with a Docker network and container names. For now, stop everything. All three were started with `--rm`, so they're removed automatically:

```bash
docker stop goals-react goals-backend mongodb
docker ps -a        # confirm nothing is left
```
