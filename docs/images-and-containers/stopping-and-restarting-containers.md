# Stopping and Restarting Containers

## Listing containers

```bash
docker ps        # running containers only
docker ps -a     # all containers, including stopped (exited) ones
```

Useful columns: `CONTAINER ID`, `IMAGE`, `STATUS` (e.g. `Up 5 minutes` or `Exited (0) 2 minutes ago`), `PORTS`, and `NAMES`.

::: info Auto-generated names
If you don't pass `--name`, Docker gives each container a random name like `modest_hermann`. You can set your own with `docker run --name my-app ...`, which is easier to type than an ID.
:::

## Restarting a stopped container

`docker run` always **creates a brand new container** from an image. But you don't need to do this every time. A stopped container still exists, and you can start it again:

```bash
docker start [CONTAINER_ID_OR_NAME]
```

For example:

```bash
docker start c827a5029973
docker start modest_hermann
```

::: tip `docker run` = `docker create` + `docker start`
That's why running `docker run` repeatedly piles up containers (check `docker ps -a`), while `docker start` reuses an existing one.
:::

### Things to know about `docker start`

- **It runs detached by default.** Unlike `docker run`, you get your terminal back and see no output. Use `docker start -a <container>` to attach and watch the output, or `docker logs <container>` to read it afterwards.
- **It reuses the original settings.** Port mappings (`-p`) and other flags from the original `docker run` are remembered, so you don't repeat them. You also can't change them. To use a different port, you need a new container.
- **It does not pick up new code.** A container is tied to the image it was created from. If you rebuilt the image, `docker start` on an old container still runs the old code. You need a new `docker run`.
- **Changes inside the container persist across stop/start**, as the writable layer is kept. They are lost when the container is removed (`docker rm`).

## Stopping a container

```bash
docker stop [CONTAINER_ID_OR_NAME]
```

For example:

```bash
docker stop c827a5029973
docker stop modest_hermann
```

::: info What `docker stop` actually does
It sends `SIGTERM` to the container's main process, waits **10 seconds** by default, then sends `SIGKILL` to force it. A plain Node server doesn't handle `SIGTERM` when it's the main process in a container, so you may notice `docker stop` taking about 10 seconds. That's the same quirk behind `Ctrl+C` sometimes not working. To stop immediately, use `docker kill <container>`.
:::
