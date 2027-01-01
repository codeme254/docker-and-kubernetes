# Different Ways of Running Commands in Containers

There are two ways to run a specific command in a container: `docker exec` (in an **existing, running** container) and `docker run` with a command (in a **new** container).

## `docker exec`: run a command in a running container

`docker exec` runs an **additional command** inside a container that is already running, besides the default command the container started with (the `CMD` / `ENTRYPOINT` from the image).

Let's initialize a Node project inside a running Node container. Start the container:

```bash
docker run -it -d --name node-container node:24-bookworm-slim
```

::: info Why does this container stay alive?
The `node` image's default command is `node`, which opens the REPL and waits for input. Without `-i`, its STDIN is closed, the REPL exits, and so does the container (the "container lives as long as its main process" rule from chapter 2). `-it` keeps it alive. Pinning the tag (`node:24-bookworm-slim`) follows the same habit as before.
:::

Now run `npm init` inside it:

```bash
docker exec -it node-container npm init
```

It asks a few questions (package name, version, author, and so on). Accept the defaults or type anything, it doesn't matter for this demo. The package name may have no default here, because npm normally derives it from the folder name and the container's working directory is `/`, so type one if it insists. To skip all questions, use `npm init -y`.

Check the result:

```bash
docker exec node-container cat package.json
```

::: warning Not useful yet
The `package.json` exists **inside the container** only, in its writable layer. It's lost when the container is removed, and it's not on our machine. We fix that in the next lectures, so treat this as a first demo of what's possible.
:::

Clean up before the next example, because we reuse the same name:

```bash
docker rm -f node-container
```

::: tip Good to know about `exec`

- It only works on a **running** container. On a stopped one, you get an error.
- It runs in the container's working directory (`WORKDIR`), unless you pass `-w`.
- Use `-it` when the command needs interaction, like prompts or a shell (`docker exec -it node-container sh`).
  :::

## `docker run`: override the command

By default, `docker run` starts the image's default command, defined by its `CMD` (and `ENTRYPOINT`, if it has one). You can **replace the default `CMD`** by putting a command after the image name:

```bash
docker run -it --rm --name node-container node:24-bookworm-slim npm init
```

Here `npm init` replaces the `node` image's default `CMD`. The container runs it, and when it finishes, the container exits (and `--rm` removes it, taking the `package.json` with it).

Remember the syntax: `docker run [OPTIONS] IMAGE [COMMAND]`. Everything after the image name is the command.

This isn't specific to `npm`, any command available in the image works:

```bash
docker run --rm node:24-bookworm-slim node --version
docker run --rm node:24-bookworm-slim ls /
```

## `exec` vs. `run` with a command

|                 | `docker exec`                                          | `docker run IMAGE COMMAND`                 |
| --------------- | ------------------------------------------------------ | ------------------------------------------ |
| Container       | Uses an **existing, running** one                      | Creates a **new** one                      |
| Default command | Still running alongside                                | **Replaced** by yours                      |
| When it ends    | The container keeps running                            | The container exits                        |
| Typical use     | Debug or inspect a running app, run a quick task in it | **Utility containers**: one job, then exit |

For utility containers, `docker run IMAGE COMMAND` is the better fit: nothing needs to keep running, and with `--rm` nothing is left behind.

Next, let's build a utility container properly, so the result ends up on our machine.
