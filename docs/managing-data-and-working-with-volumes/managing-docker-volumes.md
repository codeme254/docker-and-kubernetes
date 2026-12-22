# Managing Docker Volumes

To see all the options for `docker volume`, pass `--help`:

```bash
docker volume --help
```

## Listing volumes

```bash
docker volume ls
```

::: tip Bind mounts won't show up
Bind mounts aren't managed by Docker, so they don't appear in this list. Only **named** and **anonymous** volumes do. Anonymous volumes show up with a long random name.
:::

## Creating a volume

```bash
docker volume create my-volume
```

This creates a volume called `my-volume`. You can then use it by name:

```bash
docker run -dp 3000:80 --rm --name feedback-app -v my-volume:/app/feedback feedback-app:1
```

::: tip Creating it first is optional
If the volume doesn't exist, Docker creates it automatically the first time a container uses it.
:::

## Inspecting a volume

```bash
docker volume inspect VOLUME_NAME
```

For example:

```bash
docker volume inspect feedback
```

You'll get information like this:

```json
[
  {
    "CreatedAt": "2026-12-21T13:10:42Z",
    "Driver": "local",
    "Labels": null,
    "Mountpoint": "/var/lib/docker/volumes/feedback/_data",
    "Name": "feedback",
    "Options": null,
    "Scope": "local"
  }
]
```

- **`Name`**: the volume's name.
- **`Driver`**: `local` means the data is stored on this machine. Other drivers can store volumes elsewhere (e.g. network storage).
- **`Mountpoint`**: where Docker stores the data.
- **`CreatedAt`**, **`Labels`**, **`Options`**, **`Scope`**: when it was created, metadata, driver options, and where it's available (`local` = this host only).

::: warning The Mountpoint is not a Windows path
On Docker Desktop, `/var/lib/docker/volumes/...` is a path **inside Docker's Linux VM**, so you won't find it in File Explorer. Docker manages that area, so don't edit it by hand. To look at a volume's files, use the **Volumes** tab in Docker Desktop, or mount the volume into a throwaway container:

```bash
docker run --rm -v feedback:/data ubuntu ls -l /data
```

:::

To pull out a single field, use `--format`:

```bash
docker volume inspect --format "{{.Mountpoint}}" feedback
```

## Deleting a volume

```bash
docker volume rm VOLUME_NAME
```

For example:

```bash
docker volume rm feedback
```

You can pass several names separated by spaces.

::: warning Volumes in use can't be removed
If any container uses the volume, **even a stopped one**, `docker volume rm` fails with a `volume is in use` error. Remove the container first (`docker rm <container>`), then the volume. Same order as images: containers first.
:::

::: danger The data is gone for good
Deleting a volume deletes everything in it. Creating a new volume with the same name gives you an **empty** volume, and the old data does not come back.
:::

### Removing all unused volumes

```bash
docker volume prune
```

A volume counts as **unused** when no container (running or stopped) references it. Docker lists what it will remove and asks for confirmation (`-f` skips the prompt).

::: warning What does prune remove?
In recent Docker versions (I believe 23 and later), `docker volume prune` removes only unused **anonymous** volumes. To include unused **named** volumes, add `-a`:

```bash
docker volume prune -a
```

Older versions removed all unused volumes. Since this deletes data permanently, always read the confirmation prompt first.
:::

## Cheat sheet

| Command                      | What it does                                         |
| ---------------------------- | ---------------------------------------------------- |
| `docker volume ls`           | List volumes (not bind mounts)                       |
| `docker volume create NAME`  | Create a named volume                                |
| `docker volume inspect NAME` | Show details (driver, mountpoint, labels)            |
| `docker volume rm NAME`      | Delete a volume (fails if in use)                    |
| `docker volume prune`        | Delete unused anonymous volumes (`-a` for named too) |
| `docker rm -v CONTAINER`     | Remove a container **and** its anonymous volumes     |
| `docker system df -v`        | See how much disk space volumes use                  |
