# Attached and Detached Containers

A container can run in one of two modes, and the difference is whether **your terminal is connected to the container's output**.

## Attached mode

In **attached** mode, your terminal is hooked up to the container's main process. Everything it prints (stdout/stderr) appears in your terminal, and the terminal is **occupied** until the container stops (`Ctrl+C`, or `docker stop` from another terminal).

`docker run` is **attached by default**.

```bash
docker run -p 8000:80 [IMAGE_NAME_OR_ID]
```

## Detached mode

In **detached** mode, the container runs **in the background**. You get your terminal back immediately and see no output from the app. `docker run` prints the new container's ID and returns.

Pass `-d` to `docker run`:

```bash
docker run -d [IMAGE_NAME_OR_ID]
```

In our Node app example:

```bash
docker run -d -p 8000:80 09204a1cc593
```

Short flags can be combined:

```bash
docker run -dp 8000:80 09204a1cc593
```

::: warning Image ID vs container ID
`09204a1cc593` here is the **image** ID (what we're running _from_). The ID that `docker run -d` prints, and the one you see in `docker ps`, is the **container** ID. They are different things, so don't pass one where the other is expected.
:::

### Reading the output of a detached container

Since you can't see the logs directly, use `docker logs`:

```bash
docker logs [CONTAINER_NAME_OR_ID]
```

For example:

```bash
docker logs 9a6284c1b05a
```

Useful options:

```bash
docker logs -f <container>         # follow: keep streaming new output (Ctrl+C stops following, not the container)
docker logs --tail 20 <container>  # only the last 20 lines
docker logs -t <container>         # add timestamps
```

`docker logs` also works on **stopped** containers, which makes it the first thing to check when a container exits unexpectedly.

## Switching modes

### `docker start` is detached by default

`docker start` restarts an existing container, and it does so in the background. To start it in **attached** mode, pass `-a`:

```bash
docker start -a [CONTAINER_NAME_OR_ID]
```

For example:

```bash
docker start -a 9a6284c1b05a
```

### Attaching to a container that's already running

```bash
docker attach <container>
```

This connects your terminal to a running container's output. Be careful: pressing `Ctrl+C` there may **stop the container**, not just disconnect you. If you only want to watch the output, `docker logs -f` is the safer choice.

## Summary

| Command        | Default mode | To switch          |
| -------------- | ------------ | ------------------ |
| `docker run`   | **Attached** | add `-d` to detach |
| `docker start` | **Detached** | add `-a` to attach |

::: tip Which should I use?

- **Servers and long-running apps** (like our Node app or nginx): detached (`-d`), then read output with `docker logs`.
- **Short tasks, debugging, or interactive shells** (`docker run -it ubuntu bash`): attached, so you see what happens right away.
  :::
