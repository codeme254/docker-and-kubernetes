# Pulling and Using Shared Images

Once an image is in a registry, anyone with access can pull it and run it, with no source code and no build step. Let's pull the image we pushed in the previous section.

```bash
docker pull john/number-guessing-game:1
```

::: warning No tag means `latest`
`docker pull john/number-guessing-game` is shorthand for `john/number-guessing-game:latest`. If you only pushed the tag `1`, that fails with an error like `manifest unknown` or `not found`. Always specify the tag you pushed.
:::

Confirm it was pulled:

```bash
docker images
```

Run a container from it:

```bash
docker run --name game -it john/number-guessing-game:1
```

Remember `-it`: the game needs input (see the interactive mode lecture).

## Pulling is optional: `docker run` does it for you

If the image **isn't on your machine**, `docker run` pulls it automatically, so you can skip `docker pull` entirely:

```bash
docker run --name game -it john/number-guessing-game:1
```

This works as long as the repository and tag actually exist on the registry (and, for a private repo, you're logged in with `docker login`).

::: info `docker run` only pulls if the image is missing
If you already have `john/number-guessing-game:1` locally, `docker run` uses that copy and does **not** check the registry for a newer one. To get the latest version of a tag, run `docker pull` again. Existing containers keep running the old image until you create new ones.
:::

## Testing it properly

If you pull on the same machine where you built the image, nothing really travels: the image is already local. To prove the sharing works:

```bash
docker rmi john/number-guessing-game:1    # remove the local copy
docker run --rm -it --name game john/number-guessing-game:1
```

You'll see Docker download the layers (`Unable to find image ... locally`), then start the game. Even better, do this on another machine.

::: warning Architecture mismatch
Images are built for a CPU architecture (`amd64` or `arm64`). If you build on one and pull on the other (for example, an `amd64` image on an ARM EC2 instance), you'll get a platform warning or an `exec format error`. This is where multi-platform builds come in, which you'll meet later.

Check an image's architecture with:

```bash
docker image inspect --format "{{.Architecture}}" <image>
```

:::
