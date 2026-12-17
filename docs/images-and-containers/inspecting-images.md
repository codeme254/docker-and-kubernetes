# Inspecting Images

`docker image inspect` shows the **full metadata** of an image as JSON.

```bash
docker image inspect [IMAGE_NAME_OR_ID]
```

For example:

```bash
docker image inspect 09204a1cc593
```

## What you'll find in the output

- **`Id`**: the full image ID (a `sha256:...` hash)
- **`Created`**: when the image was built
- **`Os`** and **`Architecture`**: what the image was built for (e.g. `linux` / `amd64`)
- **`Config.Env`**: environment variables baked into the image
- **`Config.WorkingDir`**: the working directory (from `WORKDIR`)
- **`Config.Cmd`** and **`Config.Entrypoint`**: what runs when a container starts (see the note below)
- **`Config.ExposedPorts`**: ports documented with `EXPOSE`, if any
- **`RootFS.Layers`**: the hashes of the image's layers
- **`Size`**: the image size
- and more (labels, tags, user, etc.)

## Filtering the output

The full JSON is long. Use `--format` with a Go template to pull out one field:

```bash
docker image inspect --format "{{.Config.Cmd}}" 09204a1cc593
docker image inspect --format "{{.Architecture}}" 09204a1cc593
docker image inspect --format "{{json .Config.Env}}" 09204a1cc593
```

`json` prints the value as proper JSON, which is useful for lists and maps. Double quotes around the template work in both PowerShell and Git Bash.

## Why inspecting an image is useful

- **Verify what you built**: confirm the `CMD`, `WORKDIR` and environment variables are what your Dockerfile was supposed to produce.
- **Understand someone else's image**: before running a pre-built image from Docker Hub, see what it will start, which user it runs as, which ports it documents, and what env vars it expects.
- **Debug "works here, not there"**: checking `Architecture` and `Os` explains errors like running an `amd64` image on an ARM machine.
- **Check when it was built**: useful to tell old images from fresh ones, especially with untagged images.
- **Security review**: look for secrets accidentally baked into `Env`, and check the user and base image.
- **See layers**: the layer hashes show what's shared between images.

::: tip Related commands

- `docker image inspect` is for **images**. `docker container inspect <container>` does the same for **containers** (state, IP address, mounts, port mappings). The shortcut `docker inspect <name-or-id>` works for both, and picks whichever matches.
- `docker history <image>` is friendlier than raw inspect for seeing **which instruction created each layer**, and how big each is.
  :::
