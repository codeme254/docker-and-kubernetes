# Using Docker Compose for Utility Containers

Typing the long `docker run` command every time is tedious, so we move it into a Compose file.

File: `compose.yaml`, in the same folder as the `Dockerfile`:

```yaml
services:
  mynpm2:
    build: ./
    volumes:
      - ./:/app
```

| Key                | Replaces                                                         |
| ------------------ | ---------------------------------------------------------------- |
| `build: ./`        | `docker build -t mynpm .`, using the `Dockerfile` in this folder |
| `volumes: ./:/app` | `-v "$(pwd)":/app`, with no shell-specific path syntax           |

The `ENTRYPOINT ["npm"]` from the `Dockerfile` still applies, so whatever we pass after the service name becomes an argument to `npm`.

::: info Do we still need `stdin_open` and `tty`?
`docker compose run` allocates an interactive terminal by default, so they're not needed here (and `-T` turns the terminal off, useful in CI). They're harmless if you keep them. They matter for `up`, where nothing is attached by default.
:::

## `docker compose run`, not `up`

We don't use `docker compose up`, which starts **every** service as a long-running container. We use `docker compose run`, which starts **one** service for **one job**, with the arguments we give it.

Delete the old `node_modules`, `package.json` and `package-lock.json`, then run:

```bash
docker compose run --rm mynpm2 init
```

Install Express:

```bash
docker compose run --rm mynpm2 install express
```

The first run builds the image, and later runs reuse it. After changing the `Dockerfile`, add `--build`.

## Why `--rm`?

Unlike `up`, a container made by `run` is **not** removed when it finishes. It stays as a stopped container, so they pile up:

```bash
docker compose ps -a      # lists the leftovers
docker compose rm         # removes stopped containers of this project
```

`--rm` cleans up right after each job, so pass it every time.

## Things to know

- **No ports are published by default** with `run`. Add `--service-ports` if a service needs them. Not needed for npm.
- **Files created in the container are owned by root on Linux** (like EC2). Add `user: "1000:1000"` to the service (use your own IDs from `id -u` and `id -g`). On Docker Desktop for Windows you won't notice.
- **The whole project folder is mounted**, including the `Dockerfile` and `compose.yaml`. That's fine for an npm tool, but mount only what a tool needs when it's something riskier.
- **Make it shorter**: a shell alias hides the boilerplate, for example `alias npmc='docker compose run --rm mynpm2'`, then `npmc install express`. PowerShell needs a function instead of an alias.
- **Naming:** the image is named after the project (`<folder>-mynpm2`), and the container gets a generated name like `<folder>-mynpm2-run-<hash>`.
