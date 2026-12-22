# Volumes and Bind Mounts Summary

```bash
docker run -v /app/data                # Anonymous volume
docker run -v data:/app/data           # Named volume
docker run -v /path/to/code:/app/code  # Bind mount (absolute host path)
```

Containers can read and write data, but anything in the container's writable layer is lost when the container is **removed**. **Volumes** keep data **permanently** across container replacement, and **bind mounts** connect a host folder you control to the container, mainly for **live code editing in development**.

::: tip How Docker tells them apart

- Only a container path (`/app/data`) means an **anonymous volume**.
- A **name** before the colon (`data:/app/data`) means a **named volume**.
- A **path** before the colon (`/path/to/code:/app/code`) means a **bind mount**.
  :::

## Types of data and where they live

| Type        | Example                                | Lives in                                              |
| ----------- | -------------------------------------- | ----------------------------------------------------- |
| Application | Code, dependencies                     | **Image** (read-only)                                 |
| Temporary   | Caches, session state                  | Container's **writable layer** or an anonymous volume |
| Permanent   | User accounts, uploads, feedback files | **Named volume**                                      |

## Anonymous volume

- Created with `VOLUME` in the Dockerfile or with `-v /container/path`. It has a random ID.
- Attached to **one specific container**, and a new container never reuses it.
- Survives `docker stop` and `docker start`.
- With `--rm` (or `docker rm -v`), it's **deleted** along with the container. Without them, it's left **orphaned** when the container is removed, and the next `docker run` creates a new, empty one.
- Awkward to share between containers and hard to identify.
- Still useful for **protecting a path** (like `/app/node_modules`) from a bind mount, and for scratch data.

## Named volume

- Created with `-v name:/container/path` (or `docker volume create`). You **can't** create one from a Dockerfile.
- **Not tied** to any container: survives shutdown **and removal**, and `--rm` never deletes it.
- Can be **shared** by multiple containers and **reused** by new ones, simply by attaching the same name.
- Managed by Docker. You don't choose the location, and on Docker Desktop it lives inside the WSL 2 VM.
- Best for **permanent data**.

## Bind mount

- Created with `-v /absolute/host/path:/container/path`. **You** choose the host folder.
- **Not managed by Docker**, so it doesn't appear in `docker volume ls`.
- Survives shutdown, restart and removal, because it's just your folder.
- Can be shared between containers and reused.
- The host content **hides** whatever the image had at that path. Nothing is copied from the image, and nothing is deleted from it.
- Best for **development** (live source code). Not for production.
- Add `:ro` to make it **read-only** for the container (`-v /path:/app:ro`).

## Comparison

|                             | Anonymous volume                                 | Named volume              | Bind mount                      |
| --------------------------- | ------------------------------------------------ | ------------------------- | ------------------------------- |
| Syntax                      | `-v /container/path`                             | `-v name:/container/path` | `-v /host/path:/container/path` |
| Managed by                  | Docker                                           | Docker                    | You                             |
| Survives stop/start         | Yes                                              | Yes                       | Yes                             |
| Survives container removal  | **No** (deleted with `--rm`, otherwise orphaned) | **Yes**                   | **Yes**                         |
| Reusable by a new container | No                                               | **Yes**                   | **Yes**                         |
| Shared between containers   | Awkward                                          | **Yes**                   | **Yes**                         |
| Best for                    | Protecting a path, scratch data                  | **Permanent data**        | **Live code in dev**            |

## The full development command

The more **specific container path wins** when mounts overlap, so one command can combine all three types:

::: code-group

```bash [Git Bash / WSL / macOS / Linux]
docker run -dp 3000:80 --rm --name feedback-app \
  -v feedback:/app/feedback \
  -v "$(pwd)":/app \
  -v /app/node_modules \
  feedback-app:1
```

```powershell [PowerShell]
docker run -dp 3000:80 --rm --name feedback-app `
  -v feedback:/app/feedback `
  -v "${PWD}:/app" `
  -v /app/node_modules `
  feedback-app:1
```

:::

| Mount            | Container path      | Purpose                            |
| ---------------- | ------------------- | ---------------------------------- |
| Bind mount       | `/app`              | Live source code                   |
| Named volume     | `/app/feedback`     | Permanent data                     |
| Anonymous volume | `/app/node_modules` | Keeps the image's packages visible |

## `ARG` and `ENV` summary

|                                | `ARG`                                 | `ENV`                                           |
| ------------------------------ | ------------------------------------- | ----------------------------------------------- |
| Available                      | Only during the image **build**       | Build **and** running container                 |
| Set in Dockerfile              | `ARG NAME=default`                    | `ENV NAME=value`                                |
| Set from CLI                   | `docker build --build-arg NAME=value` | `docker run -e NAME=value` or `--env-file .env` |
| Readable by app code and `CMD` | **No**                                | **Yes** (`process.env.NAME` in Node)            |
| Visible in `docker history`    | Yes                                   | Yes                                             |

- `ENV` in the Dockerfile sets a **default**, and `-e` / `--env-file` at run time **overrides** it.
- `--env-file` is read **when the container starts**, so changing it needs no rebuild.
- `ARG` can feed an `ENV`: `ARG DEFAULT_PORT=80` then `ENV PORT=$DEFAULT_PORT`.
- **Never put secrets in `ENV` or `ARG`.** Both are visible to anyone who can pull the image. Pass secrets at run time.
- Add `.env` to `.dockerignore` and `.gitignore`, so `COPY . .` doesn't bake it into the image and Git doesn't commit it.
- When you change `PORT`, the **container side** of `-p` must match it.

## Commands summary

### Volumes

```bash
docker volume ls                   # list volumes (bind mounts not included)
docker volume create NAME          # create a named volume (optional, auto-created on use)
docker volume inspect NAME         # details: driver, mountpoint, labels
docker volume rm NAME              # delete (fails if any container uses it, even stopped)
docker volume prune                # delete unused anonymous volumes (-a includes named)
docker rm -v CONTAINER             # remove a container and its anonymous volumes
```

Deleting a volume deletes its data permanently.

### Mount flags on `docker run`

```bash
-v /container/path                 # anonymous volume
-v name:/container/path            # named volume
-v /host/path:/container/path      # bind mount
-v "$(pwd)":/app                   # bind mount: current folder (bash)
-v "${PWD}:/app"                   # bind mount: current folder (PowerShell)
-v "%cd%":/app                     # bind mount: current folder (cmd)
-v /host/path:/container/path:ro   # read-only for the container
```

### Environment variables

```bash
docker build -t NAME:TAG --build-arg KEY=value .     # set an ARG
docker run -e KEY=value IMAGE                        # set an ENV (--env)
docker run -e K1=v1 -e K2=v2 IMAGE                   # several variables
docker run --env-file .env IMAGE                     # load from a file
docker exec CONTAINER printenv KEY                   # check inside a running container
```

<!-- ## Gotchas

- Edited code but nothing changed? Without a bind mount you need a rebuild **and** a new container. With one, `server.js` still needs a restart, because Node loads it once.
- A bind mount hid `node_modules`? Add `-v /app/node_modules`.
- Relative host paths like `-v feedback-app/:/app/` are read as a **named volume**. Use an absolute path.
- Windows Git Bash rewriting your paths? Use PowerShell, or prefix with `MSYS_NO_PATHCONV=1`.
- Volume "in use" errors: remove the container (even a stopped one) first.
- Changed `package.json` with an anonymous `node_modules` volume? Rebuild the image and use a fresh volume, or the old packages stay. -->
