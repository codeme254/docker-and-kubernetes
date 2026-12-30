# Creating a Compose File

We continue with the [goals app](https://github.com/codeme254/docker-and-kubernetes/tree/main/examples/fullstack-goals-app) from the previous module.

## Create the file

At the **root of the project** (the folder that contains `backend/` and `frontend/`), create a file named `compose.yaml`. This is the preferred name. `docker-compose.yaml`, `docker-compose.yml` and `compose.yml` also work.

::: warning YAML indentation
Use **spaces** for indentation, never tabs.
:::

::: info The `version` key is obsolete
Older files start with `version: "3.9"`. That key is no longer used. Modern Compose ignores it and warns about it. You'll see it in older repos, so recognize it, but don't write it.
:::

## `services`

The top-level key is `services`. Each child is one container. You choose the names, here we use `mongodb`, `backend` and `frontend`:

```yaml
services:
  mongodb:
  backend:
  frontend:
```

::: tip The service name is also its hostname
Compose puts all services on one network, and each is reachable by its **service name**. That's why the backend's connection string can keep using `mongodb` as the host.
:::

## The `mongodb` service

The command from the last module:

```bash
docker run --rm -d --name mongodb \
  --network goals-net \
  --env-file ../mongo.env \
  -v data:/data/db \
  mongo:5
```

As a Compose service:

```yaml
services:
  mongodb:
    image: "mongo:5"
    volumes:
      - data:/data/db
    env_file:
      - ./mongo.env

volumes:
  data:
```

| `docker run`              | Compose key            | Notes                                                  |
| ------------------------- | ---------------------- | ------------------------------------------------------ |
| `mongo:5` (the image)     | `image: 'mongo:5'`     | Use a pre-built image. Keep the tag pinned.            |
| `-v data:/data/db`        | `volumes:` (list)      | Same `NAME:PATH` format.                               |
| `--env-file ../mongo.env` | `env_file:` (list)     | Variables are loaded from the file into the container. |
| `--name mongodb`          | not needed             | Compose names containers itself. See below.            |
| `--network goals-net`     | not needed             | Compose creates a network for you.                     |
| `--rm`                    | no equivalent          | See below.                                             |
| `-d`                      | `docker compose up -d` | Detached is chosen when you start, not in the file.    |

### `volumes` (top-level)

Every **named volume** a service uses must also be declared under the top-level `volumes:` key. Each volume is just a name with no value:

```yaml
volumes:
  data:
  logs:
```

Bind mounts (`./backend:/app`) and anonymous volumes (`/app/node_modules`) are **not** declared here.

### `env_file` vs `environment`

- `env_file:` loads variables from one or more files. Paths are **relative to the Compose file**.
- `environment:` sets variables directly in the YAML, as a list (`- KEY=value`) or a map (`KEY: value`).

Use `env_file` for the Mongo credentials, so they stay out of the YAML you commit.

### No `--rm`, no `--name`, no `--network`

- **`--rm`**: Compose has no per-service equivalent. Containers are **not** removed when stopped. They're removed when you run `docker compose down`, which also removes the network. (`docker compose stop` only stops them.) You never need to remove them one by one.
- **`--name`**: by default, containers are named `<project>-<service>-<number>`, for example `fullstack-goals-app-mongodb-1`. That's fine, because you refer to services by **service name** in Compose commands. If you really want a fixed name, add `container_name: mongodb`, but that prevents scaling a service to several containers.
- **`--network`**: Compose creates a **default network** for the project and attaches every service to it. If you do want to declare networks yourself, you need both parts:

  ```yaml
  services:
    mongodb:
      networks:
        - goals-net

  networks:
    goals-net:
  ```

  A service referencing a network that isn't declared at the top level is an error. For our app, the default network is enough.

::: warning Volume names get a project prefix
Compose names volumes `<project>_<name>`, so your volume is `fullstack-goals-app_data`, not `data`. Your old `data` volume from the manual setup isn't reused. That's good here, because Mongo will initialize a fresh, empty database with the credentials from `mongo.env`.
:::

## The `backend` service

The command from the last module:

```bash
MSYS_NO_PATHCONV=1 docker run --rm -d --name goals-node \
  -p 80:80 \
  --network goals-net \
  --env-file .env \
  -v logs:/app/logs \
  -v "$(cygpath -m "$(pwd)")":/app \
  -v /app/node_modules \
  goals-node
```

As a Compose service (added to the same file):

```yaml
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
```

| Key                | What it does                                                                    | `docker run` equivalent                                         |
| ------------------ | ------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `build`            | Builds the image from a Dockerfile before starting the container.               | `docker build -t goals-node ./backend`, then running that image |
| `build.context`    | The folder sent to the build, which `COPY` paths resolve against.               | the `.` or path in `docker build`                               |
| `build.dockerfile` | The Dockerfile's name inside the context. Optional if it's called `Dockerfile`. | `-f`                                                            |
| `ports`            | Publishes ports as `HOST:CONTAINER`.                                            | `-p 80:80`                                                      |
| `volumes`          | Named volume, bind mount and anonymous volume, in one list.                     | `-v` (three times)                                              |
| `env_file`         | Loads variables from a file.                                                    | `--env-file`                                                    |
| `depends_on`       | Starts `mongodb` before `backend`.                                              | (no equivalent)                                                 |

In its simplest form, `build` takes just a path, and Compose looks for a file named `Dockerfile` there:

```yaml
build: ./backend
```

### Notes on the keys

- **Bind mounts use relative paths.** `./backend:/app` is resolved relative to the Compose file, so there's no `$(pwd)`, `${PWD}`, `%cd%`, `cygpath` or `MSYS_NO_PATHCONV` any more. The same file works in every shell. This is where Compose makes Windows path problems go away.
- **The three volume entries are all in `volumes:`.** Docker tells them apart by their shape, the same as `-v`: a name before the colon is a named volume (and must be declared at the top level), a path before the colon is a bind mount, and a lone path is an anonymous volume. The "more specific path wins" rule still applies.
- **Quote ports.** `'80:80'` is written as a string on purpose. Unquoted `xx:yy` numbers can be misread by YAML as other values. Compose's docs recommend quoting.
- **`depends_on` controls start order only.** It starts `mongodb` first, but doesn't wait for Mongo to be **ready**. The backend connects once at startup, so if Mongo is slow to initialize, the first connection can fail. Restarting the backend fixes it. A proper fix is a `healthcheck` on `mongodb` plus `depends_on` with `condition: service_healthy` (more on this later).
- **`build` vs `image`.** `build` creates the image from your code. `image` pulls a ready-made one. A service can have both, in which case `image` names the built image.
- **Rebuilds are manual.** `docker compose up` only builds an image if one doesn't exist yet. After changing a Dockerfile or `package.json`, use `docker compose up --build`.
- **Windows file watching still needs polling.** Compose only changes how you launch the containers. Keep `nodemon -L` in the backend.

## The `frontend` service

The command from the last module:

```bash
MSYS_NO_PATHCONV=1 docker run --rm --name goals-react -it -dp 3000:5173 \
  -v "$(pwd)":/app \
  -v /app/node_modules \
  goals-react
```

As a Compose service:

```yaml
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
```

| Key                 | What it does                                                          | `docker run` equivalent |
| ------------------- | --------------------------------------------------------------------- | ----------------------- |
| `build: ./frontend` | Builds from `frontend/Dockerfile` (shorthand).                        | `docker build`          |
| `ports`             | Host 3000 to Vite's 5173.                                             | `-p 3000:5173`          |
| `volumes`           | Bind mount for live code, anonymous volume to protect `node_modules`. | `-v` (twice)            |
| `stdin_open: true`  | Keeps STDIN open.                                                     | `-i`                    |
| `tty: true`         | Allocates a pseudo-terminal.                                          | `-t`                    |
| `depends_on`        | Start order.                                                          | (none)                  |

### Notes on the keys

- **`stdin_open` and `tty` replace `-it`.** Remember why we needed it: Vite exits when STDIN hits end-of-file. `stdin_open: true` is the part that matters, and `tty: true` is the conventional partner.
- **No network needed.** The frontend never calls the backend from inside Docker. The browser does, through the published port 80 on `localhost`. So `depends_on: backend` is only about start order (a convenience).
- **Keep `server.host: true` and `usePolling: true`** in `vite.config.js`. Compose doesn't change either of those problems.

## The complete file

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

Check the file for mistakes before running anything:

```bash
docker compose config
```

It prints the fully resolved file, or an error that points at the problem. Before starting, make sure no old `mongodb`, `goals-node` or `goals-react` containers are holding ports 80 and 3000.

Next, let's fire this up.
