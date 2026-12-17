# Naming and Tagging Images and Containers

Giving your images and containers **names** makes your workflow easier, because you don't have to copy and paste IDs all the time.

- **Containers** get a random name if you don't provide one (like `modest_hermann`), but it's not memorable. Set your own.
- **Images** get no name at all unless you give them one. An unnamed image is **untagged**, and you can only refer to it by ID.

## Naming containers

Use the `--name` flag with `docker run`:

```bash
docker run --name goals-app -p 3000:80 09204a1cc593
```

You can then use the name in every other command, with no need to look up the ID first:

```bash
docker stop goals-app
docker start goals-app
docker logs goals-app
docker rm goals-app
```

::: warning Container names must be unique
You can't create a second container named `goals-app` while one with that name exists, **even a stopped one**. You'll get `The container name "/goals-app" is already in use`. Either remove the old container (`docker rm goals-app`), pick another name, or use `--rm` so it's cleaned up when it exits.
:::

## Naming images: repositories and tags

An image reference has two parts separated by a colon:

```text
NAME:TAG
```

- **Name** (technically the **repository**): identifies a _group_ of related images, e.g. `node`.
- **Tag**: identifies a _specific version or variant_ within that group, e.g. `24`.

Together, `node:24` is the full image reference. Strictly speaking, "tag" refers only to the part after the colon (`24`), not the whole thing.

```text
node:24          → name "node", tag "24"
node:24-alpine   → same name, a smaller variant
goals-app:1      → our own image, version 1
```

::: info The full format
On a registry, the complete reference is `[REGISTRY/][NAMESPACE/]NAME[:TAG]`, e.g. `docker.io/library/node:24`. For Docker Hub, the registry and `library/` are implied for official images. For your own images, you'll later need `your-username/goals-app:1` to push to Docker Hub.
:::

### Setting a tag

Set the name and tag **when building**, with `-t` (or `--tag`):

```bash
docker build -t [NAME:TAG] [CONTEXT]
```

Example:

```bash
docker build -t goals-app:1 .
```

Put the options before the path. It's the conventional order.

### Tag rules

- Name: lowercase letters, digits, and separators (`.`, `_`, `-`, and `/` for namespaces)
- Tag: letters, digits, `_`, `.`, `-`, max 128 characters, can't start with `.` or `-`

## Tags are movable labels

A tag is just a **label pointing to an image**. It's not part of the image itself, and that has consequences:

- **No tag means `latest`.** `docker build -t goals-app .` creates `goals-app:latest`, and `docker run goals-app` looks for `goals-app:latest`. `latest` is only a default name, not a guarantee of "newest".
- **Tags can move.** If you build again with the same tag (`goals-app:1`), the tag moves to the new image, and the old image becomes untagged (**dangling**). That's what `docker image prune` cleans up.
- **One image can have several tags.** Add another without rebuilding:

  ```bash
  docker tag goals-app:1 goals-app:latest
  docker tag goals-app:1 my-username/goals-app:1
  ```

  `docker images` then shows several rows with the **same image ID**. They're labels on one image, not copies.

::: tip Pin your tags
Prefer specific tags in your own `FROM` lines and deployments: `node:24` or `node:24-alpine`, not `node` (= `latest`). Otherwise your build can silently change when the `latest` tag moves, and that breaks the "same environment everywhere" promise from chapter 1. Even `node:24` moves over time as new patch versions are released. For strict reproducibility, you can pin to a specific patch version or an image **digest** (`node@sha256:...`).
:::

## Putting it all together

```bash
docker build -t goals-app:1 .
docker run -d --rm -p 3001:80 --name goals-app-container goals-app:1
```

This command:

- runs the image `goals-app:1` (**image reference**, at the end),
- in **detached** mode (`-d`),
- maps host port **3001** to container port **80** (`-p 3001:80`),
- names the container `goals-app-container` (`--name`),
- and **removes the container automatically** when it exits (`--rm`).

::: tip Anatomy of `docker run`

```text
docker run [OPTIONS] IMAGE [COMMAND]
```

All options go **before** the image name. Anything after the image name is treated as a command to run inside the container, so `docker run goals-app:1 -d` wouldn't do what you expect.
:::
