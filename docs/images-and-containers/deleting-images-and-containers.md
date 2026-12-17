# Deleting Images and Containers

::: tip Order matters
Remove **containers first, then images**. An image can't be removed while a container (even a stopped one) still references it.
:::

## Deleting containers

A **running** container can't be removed. Stop it first:

```bash
docker stop <container-name-or-id>
```

Reminders (listing containers):

```bash
docker ps -a    # all containers, including stopped ones
docker ps       # running containers only
```

Remove a container:

```bash
docker rm <container-name-or-id>
```

You can pass several names or IDs, separated by spaces:

```bash
docker rm 7ef4b272bfa7 8cf21c34db75 d002f8284c7a
```

Remove **all stopped containers** at once:

```bash
docker container prune
```

It asks for confirmation first (`-f` skips the prompt).

::: info Shortcuts

- `docker rm -f <container>` stops (force-kills) and removes a running container in one step.
- `docker run --rm ...` creates a container that **removes itself when it exits**. Very handy for throwaway runs, so they don't pile up in `docker ps -a`.
  :::

## Deleting images

List images:

```bash
docker images
```

```bash
docker images -a
```

::: warning What does plain `docker images` hide?
It depends on your Docker version. Older versions show untagged images as `<none>` and hide only intermediate layers. With the containerd image store (recent Docker Desktop), untagged images are hidden unless you pass `-a`. When in doubt, use `docker images -a`.
:::

::: info Images in use can't be removed
By default, Docker refuses to remove an image that a container uses, **even if that container is stopped**. In the image list, a `U` in the extra column means "in use". Remove the container first, then the image.
:::

Remove an image:

```bash
docker rmi [IMAGE_NAME_OR_ID]
```

```bash
docker rmi 8c1bdbe92e92
```

`docker rmi` is short for `docker image rm`. If the image has **several tags**, removing it by name only removes that tag. The image data goes away once its last tag is gone.

### Pruning images

```bash
docker image prune
```

By default, this removes only **dangling** images: untagged images that nothing references (for example, old builds of `my-app` whose tag moved to a newer build). To remove **every image not used by any container**, add `-a`:

```bash
docker image prune -a
```

### Bigger cleanup

```bash
docker system df       # see how much space Docker is using
docker system prune    # stopped containers, dangling images, unused networks, build cache
```
