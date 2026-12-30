# Module Summary: Docker Compose (Cheat Sheet)

## The big idea

Compose replaces a pile of `docker build` and `docker run` commands (plus the network, volumes and teardown) with **one YAML file** and a few commands.

```text
Before: docker network create ... + 3 long docker run commands + manual teardown
After:  compose.yaml + docker compose up / docker compose down
```

- Compose manages **ordinary images and containers**. It doesn't replace Dockerfiles, images or containers.
- It targets **one host**. Spreading containers over several machines is a job for an orchestrator such as Kubernetes.
- It works for single-container apps too, but shines with multi-container ones.
- Use `docker compose` (with a space). The hyphenated `docker-compose` is the deprecated v1 tool.

## The Compose file

File name: `compose.yaml` (preferred). `compose.yml`, `docker-compose.yaml` and `docker-compose.yml` also work. Place it at the project root. Indent with **spaces**, never tabs.

::: warning No `version:` key
`version: "3.9"` is obsolete. Modern Compose ignores it and warns. You'll still see it in old repos, so recognize it, but don't write it.
:::

Top-level keys:

| Key        | Purpose                                                                 |
| ---------- | ----------------------------------------------------------------------- |
| `services` | One child per container definition. You choose the names.               |
| `volumes`  | Declares every **named** volume the services use (name only, no value). |
| `networks` | Custom networks. Optional, because Compose creates a default one.       |

The service name is also its **hostname** on the project network, so `mongodb://mongodb:27017/...` keeps working.

## `docker run` flag to Compose key

| `docker run`               | Compose                                                          |
| -------------------------- | ---------------------------------------------------------------- |
| image name                 | `image: 'mongo:5'`                                               |
| `docker build` + run       | `build: ./backend` or `build: { context: ..., dockerfile: ... }` |
| `-p HOST:CONTAINER`        | `ports: ['80:80']` (quote them)                                  |
| `-v ...` (all three kinds) | `volumes:` list                                                  |
| `--env-file FILE`          | `env_file:` list                                                 |
| `-e KEY=VALUE`             | `environment:` (list or map)                                     |
| `-i` and `-t`              | `stdin_open: true` and `tty: true`                               |
| `--name`                   | not needed (`container_name:` if you must)                       |
| `--network`                | not needed (default network)                                     |
| `--rm`                     | no equivalent                                                    |
| `-d`                       | `docker compose up -d`                                           |
| start order                | `depends_on:`                                                    |

## The complete file from this module

```yaml
services:
  mongodb:
    image: "mongo:5"
    volumes:
      - data:/data/db
    env_file:
      - ./mongo.env

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "80:80"
    volumes:
      - logs:/app/logs
      - ./backend:/app
      - /app/node_modules
    env_file:
      - ./backend/.env
    depends_on:
      - mongodb

  frontend:
    build: ./frontend
    ports:
      - "3000:5173"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    stdin_open: true
    tty: true
    depends_on:
      - backend

volumes:
  data:
  logs:
```

Validate it before running anything:

```bash
docker compose config
```

## Key behaviors

- **Volumes in one list.** Docker tells named volumes, bind mounts and anonymous volumes apart by shape, as with `-v`. Only **named** volumes are declared at the top level.
- **Relative bind mounts.** `./backend:/app` resolves against the Compose file, so no `$(pwd)`, `%cd%`, `cygpath` or `MSYS_NO_PATHCONV`. The same file works in every shell.
- **`build` only builds if no image exists.** After changing a Dockerfile or `package.json`, use `--build`.
- **`depends_on` is start order, not readiness.** For readiness, add a `healthcheck` on the database and `depends_on` with `condition: service_healthy`, or retry in the app.
- **`env_file` paths** are relative to the Compose file. Check them against where your files really are.
- **Frontend still calls `localhost:80`.** React runs in your browser, so the backend needs its published port. Compose doesn't change this.
- **Windows file watching still needs polling** (`nodemon -L`, Vite `usePolling`) and Vite still needs `server.host: true`.

## Naming

| Thing     | Default name                                                                             |
| --------- | ---------------------------------------------------------------------------------------- |
| Project   | Folder name, lowercased (override: `-p NAME`, top-level `name:`, `COMPOSE_PROJECT_NAME`) |
| Container | `<project>-<service>-<number>`, e.g. `fullstack-goals-app-mongodb-1`                     |
| Volume    | `<project>_<name>`, e.g. `fullstack-goals-app_data`                                      |
| Network   | `<project>_default`                                                                      |

- The number lets one service run as several containers (`--scale backend=3`), because container names must be unique.
- The project prefix isolates projects from each other on one machine.
- `container_name:` fixes a name, but prevents scaling and risks `name already in use` clashes. You rarely need it.
- Compose commands take **service names** (`docker compose logs backend`). Plain `docker` commands take **container names**.

## Commands

```bash
docker compose up                  # build, create network and volumes, start (foreground)
docker compose up -d               # same, detached
docker compose up --build          # rebuild images first
docker compose up --build -V       # also renew anonymous volumes (new dependencies)
docker compose ps                  # status
docker compose logs -f [service]   # follow logs
docker compose exec SERVICE sh     # shell into a service
docker compose stop                # stop, keep containers and network
docker compose start               # start stopped containers
docker compose restart SERVICE     # restart one service
docker compose down                # remove containers and network (volumes stay)
docker compose down -v             # ALSO delete named volumes (data lost)
docker compose config              # validate and print the resolved file
```

|               | `stop`         | `down`    | `down -v`   |
| ------------- | -------------- | --------- | ----------- |
| Containers    | kept (stopped) | removed   | removed     |
| Network       | kept           | removed   | removed     |
| Named volumes | kept           | kept      | **deleted** |
| Bind mounts   | untouched      | untouched | untouched   |

## Installing Compose

- **Windows and macOS:** bundled with Docker Desktop.
- **Linux:** install the **Compose plugin** (`docker-compose-plugin` via Docker's apt repo, or the manual binary in `cli-plugins`). Check with `docker compose version`.
- On a fresh EC2 box, add your user to the `docker` group (`sudo usermod -aG docker $USER`), then log out and back in. That group is effectively root-equivalent.

<!--
## Gotchas

- **`port is already allocated` or `name already in use` on first `up`:** leftovers from the manual setup (`goals-node`, `goals-react`, `mongodb`), or something else on port 80. Check `docker ps -a`.
- **Mongo ignores new credentials:** the volume was already initialized. `down -v` (data is lost), then `up`.
- **Backend fails to connect at startup:** Mongo wasn't ready yet. `docker compose restart backend`, or add a healthcheck.
- **Vite exits right away:** missing `stdin_open: true`.
- **Edited code but nothing changed:** a dependency or Dockerfile change needs `up --build`. A source change needs polling on Windows.
- **Added a dependency, packages missing:** the anonymous `node_modules` volume is stale. Use `up --build -V`.
- **Credentials mismatch:** `mongo.env` and `backend/.env` must agree.
- **Scaling the backend fails:** only one container can hold host port 80.
- **YAML errors:** tabs instead of spaces, or an empty key such as a bare `environment:`.
- **Underscores in container names:** you're running Compose v1.
- **VitePress:** keep `{{ }}` in fenced blocks only.

## Quick self-test

1. Which of your six manual steps does Compose remove, and which `docker run` flags have no Compose equivalent?
2. Why can the backend still use `mongodb` as a hostname without any `networks:` key?
3. What's the difference between `docker compose stop`, `down` and `down -->
