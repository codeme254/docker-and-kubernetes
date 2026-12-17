# Removing Stopped Containers Automatically

By default, a container that stops is **not** removed. It stays around as `Exited` in `docker ps -a`, along with its writable layer, until you delete it with `docker rm`.

When running `docker run`, you can pass the `--rm` flag. This makes Docker **automatically remove the container as soon as it exits**, whether you stopped it (`docker stop`, `Ctrl+C`) or the program finished on its own.

## Why this is useful

- **No clutter**: every `docker run` creates a _new_ container. If you run the same image repeatedly while experimenting, stopped containers pile up in `docker ps -a` and you have to clean them up by hand (`docker rm`, `docker container prune`).
- **Frees disk space**: a removed container's writable layer is deleted with it.
- **Frees names and ports' bookkeeping**: with a fixed `--name`, a leftover stopped container blocks reusing that name (`The container name is already in use`).
- **Unblocks image removal**: an image can't be deleted while any container, even a stopped one, references it. With `--rm`, there's nothing left behind to block it.
- **Ideal for throwaway containers**: one-off scripts, quick experiments, interactive shells and the number-guessing game.

With our Node example:

```bash
docker run --rm -p 4000:80 09204a1
```

Stop it (`Ctrl+C`, or `docker stop <container>` from another terminal), then run `docker ps -a`. The container is gone.

::: tip Pairs well with interactive mode

```bash
docker run --rm -it number-guessing-game
```

Play, quit, and nothing is left behind.
:::

::: warning Trade-offs

- **You can't `docker start` it again**, because the container no longer exists. Only use `--rm` for containers you don't need to resume.
- **Logs disappear with it.** If a container crashes, `docker logs` won't help afterwards. Don't use `--rm` while debugging a container that exits unexpectedly.
- **Anything stored in the container's writable layer is lost.** That's fine for throwaway runs, but not for data you care about (that's what volumes are for, coming later).
  :::
