# Module Summary: Images and Containers (Cheat Sheet)

## Core concepts

| Concept        | One-liner                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------- |
| **Image**      | Read-only blueprint: code, dependencies, runtime, filesystem, plus metadata. Built in **layers**. |
| **Container**  | A running (or stopped) **instance** of an image, with a thin writable layer on top.               |
| **Dockerfile** | Instructions for building an image.                                                               |
| **Registry**   | Service that stores images (Docker Hub, GHCR, AWS ECR).                                           |
| **Tag**        | A movable label on an image, the part after the colon in `name:tag`.                              |

- Containers share the **host kernel**, VMs bring their own. Containers are lighter and faster, VMs isolate more strongly.
- One image can start unlimited containers. Changes inside a container never modify the image.
- A container lives only as long as its **main process**.

## Dockerfile instructions

| Instruction     | Purpose                                    | Runs at       |
| --------------- | ------------------------------------------ | ------------- |
| `FROM`          | Base image to build on                     | build         |
| `WORKDIR`       | Set working directory (created if missing) | build and run |
| `COPY src dest` | Copy files from build context into image   | build         |
| `RUN`           | Execute a command (e.g. `npm install`)     | **build**     |
| `CMD`           | Default command when a container starts    | **run**       |

Optimized Node Dockerfile (least-changing first, for layer caching):

```dockerfile
FROM node:24

WORKDIR /app

COPY package.json .

RUN npm install

COPY . .

CMD ["node", "server.js"]
```

- Add a `.dockerignore` containing `node_modules` so your local Windows dependencies don't get copied in.
- A changed layer invalidates **every layer after it**.
- Edit code means rebuild, which creates a new image. Old containers keep running old code.

## Building images

```bash
docker build .                        # build from current folder (build context)
docker build -t my-app:1 .            # build and name:tag
docker build -f path/Dockerfile .     # Dockerfile elsewhere
docker build --no-cache .             # ignore the layer cache
```

## Running containers

```bash
docker run my-app:1                          # attached (foreground)
docker run -d my-app:1                       # detached (background)
docker run -p 3000:80 my-app:1               # publish HOST:CONTAINER
docker run --name my-app -dp 3000:80 my-app:1
docker run -it my-app:1                      # interactive: STDIN open + terminal
docker run --rm my-app:1                     # auto-remove on exit
```

Anatomy: `docker run [OPTIONS] IMAGE [COMMAND]`. Options go **before** the image name.

### Flag reference

| Flag                | Meaning                                                                |
| ------------------- | ---------------------------------------------------------------------- |
| `-d`                | Detached, run in background                                            |
| `-p HOST:CONTAINER` | Publish a port (container side must match the port the app listens on) |
| `-i`                | Keep STDIN open                                                        |
| `-t`                | Allocate a pseudo-terminal                                             |
| `-it`               | Use together for anything interactive (shells, prompts)                |
| `--name`            | Name the container (must be unique)                                    |
| `--rm`              | Remove container when it exits                                         |
| `-dp`               | Short flags combine, the one taking a value (`-p`) goes last           |

## Container lifecycle

```text
docker run = create + start

 created ──start──▶ running ──stop──▶ exited ──rm──▶ gone
                       ▲                  │
                       └─────start────────┘
```

```bash
docker ps                 # running containers
docker ps -a              # all, including exited
docker stop <c>           # SIGTERM, then SIGKILL after 10s
docker kill <c>           # immediate
docker start <c>          # restart (detached by default)
docker start -a <c>       # restart attached
docker start -ai <c>      # restart attached + interactive
docker restart <c>        # stop + start
docker logs <c>           # view output (works on stopped containers)
docker logs -f <c>        # follow
docker logs --tail 20 <c> # last 20 lines
docker attach <c>         # connect to running container (Ctrl+C may stop it)
```

| Command        | Default mode | Switch with |
| -------------- | ------------ | ----------- |
| `docker run`   | attached     | `-d`        |
| `docker start` | detached     | `-a`        |

::: tip
`docker start` reuses the original settings (ports, name, flags) and the **original image**. To change either, create a new container with `docker run`.
:::

## Managing images

```bash
docker images                     # list (may hide untagged images)
docker images -a                  # include untagged
docker image inspect <image>      # full metadata as JSON
docker history <image>            # layers and the instructions that made them
docker rmi <image>                # remove image (alias of docker image rm)
docker tag SOURCE TARGET          # add another name to an image
```

Filtering inspect output (templates go in quotes, in a fenced block):

```bash
docker image inspect --format "{{.Config.Cmd}}" <image>
docker image inspect --format "{{.Architecture}}" <image>
docker image inspect --format "{{json .Config.Env}}" <image>
```

Handy `inspect` fields: `Id`, `Created`, `Os`, `Architecture`, `Config.Env`, `Config.WorkingDir`, `Config.Cmd`, `Config.Entrypoint`, `RootFS.Layers`.

## Naming and tagging

```text
[REGISTRY/][USERNAME/]NAME[:TAG]
```

- No tag means `latest`. It's just a default name, not "newest".
- Rebuilding with the same tag **moves** the tag. The old image becomes untagged (dangling).
- One image can have many tags, they share one image ID.
- **Pin your tags** (`node:24`, not `node`) for reproducibility.

## Copying files

```bash
docker cp file.txt <c>:/dir/file.txt   # host to container
docker cp <c>:/dir/file.txt .          # container to host
docker cp folder/. <c>:/dir/           # contents of a folder
```

- Works on running and stopped containers.
- If the destination folder doesn't exist, you may get a **file** instead. Use full paths or a trailing slash.
- Copied files live in the writable layer, so they vanish with the container. It's a stopgap, not a workflow.

## Sharing images

Two ways: share **Dockerfile + source** (recipient builds) or share a **built image** (no build, same bits everywhere). We share images, never containers.

```bash
# One-time
docker login                              # use a Personal Access Token if asked for a password

# Every time
docker tag my-app:1 USERNAME/my-app:1     # adds a name, does not rename
docker push USERNAME/my-app:1

# On any other machine
docker pull USERNAME/my-app:1
docker run --rm -it USERNAME/my-app:1     # auto-pulls if missing
```

Offline alternative:

```bash
docker save -o my-app.tar my-app:1
docker load -i my-app.tar
```

## Cleanup

```bash
docker rm <c> [<c2> ...]          # remove stopped container(s)
docker rm -f <c>                  # force-remove, even if running
docker container prune            # remove all stopped containers
docker rmi <image>                # remove image
docker image prune                # remove dangling (untagged) images only
docker image prune -a             # remove ALL images not used by a container
docker system df                  # disk usage
docker system prune               # stopped containers, dangling images, unused networks, build cache
```

Order: **containers first, then images**. An image used by any container, even a stopped one, can't be removed.

## Gotchas checklist

- `EOFError` or no input in a container: you forgot `-it`.
- App runs but `localhost` doesn't respond: you forgot `-p`, or the container-side port is wrong.
- `port is already allocated`: pick another host port, or check `docker ps`.
- `container name is already in use`: `docker rm` the old one, or use `--rm`.
- Edited code but nothing changed: rebuild the image **and** start a new container.
- `docker images` doesn't show your image: use `-a`, or better, name it with `-t`.
- `docker pull` without a tag fails: only `latest` was assumed, and you pushed `:1`.
- `denied: requested access to the resource is denied`: not logged in, or the image name doesn't start with your username.
- `exec format error`: image architecture doesn't match the machine (`amd64` vs `arm64`).
- `docker stop` takes about 10 seconds: the main process isn't handling `SIGTERM`.
- `docker run` doesn't re-pull an image you already have. Run `docker pull` to refresh.
- Never bake secrets into images. Anyone who can pull can inspect.

<!-- ## Windows notes

- Docker Desktop runs a Linux VM (WSL 2), so you're running real Linux containers.
- In Git Bash or MSYS2, paths like `container:/path` can get rewritten. Use PowerShell or prefix with `MSYS_NO_PATHCONV=1`.
- In VitePress, never write `{{ }}` in inline code or prose. Keep it in fenced blocks.
- Check licensing and IT approval for Docker Desktop on a work machine.

## Quick self-test

1. Why does `npm install` re-run when you edit `server.js` in the unoptimized Dockerfile?
2. What's the difference between `docker run` and `docker start`?
3. What does `-it` do, and why does the guessing game need it?
4. Why does `docker tag` not rename an image?
5. What does `docker image prune` remove, and how is `-a` different?
6. Why can't you remove an image that only has a stopped container? -->
