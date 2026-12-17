# Copying Files Into and From a Container

Sometimes you need to add something to, or extract something from, a container **after it has been created**, without rebuilding the image.

Docker has a command for this: `docker cp`.

```bash
docker cp SOURCE DESTINATION
```

A container path is written as `CONTAINER_NAME_OR_ID:/path/inside/container`. It works on **running and stopped** containers.

## Copying into the container

```bash
docker cp <local-path> <container>:<path-in-container>
```

In this example, we copy `test.txt` from our `node-app` folder into the container:

```bash
docker cp test.txt 9a6284c1b05a:/test/test.txt
```

::: warning If the destination doesn't exist, you may get a file, not a folder
`docker cp test.txt 9a6284c1b05a:/test` only puts the file _inside_ `/test` if `/test` already exists as a directory. If it doesn't, Docker creates a **file** named `test` with the contents of `test.txt`. To be safe:

- Give the full destination path including the file name (`/test/test.txt`), **and** make sure the folder exists, or
- End the destination with a slash (`9a6284c1b05a:/test/`), which makes `docker cp` fail with an error instead of silently creating a file when the folder is missing.

You can check what happened with `docker exec 9a6284c1b05a ls -l /test`.
:::

### Copying folders

- `my_folder` copies the folder itself, so you end up with `.../my_folder/...`
- `my_folder/file.txt` copies a single file
- `my_folder/.` copies **everything inside** the folder (the contents, not the folder)

```bash
docker cp my_folder/. 9a6284c1b05a:/app/data/
```

## Copying from the container

Swap the arguments. The container path is now the source:

```bash
docker cp <container>:<path-in-container> <local-path>
```

To test it, delete `test.txt` locally and run:

```bash
docker cp 9a6284c1b05a:/test/test.txt test.txt
```

## Use cases

- **Pull out logs or generated files**: grab an app's log file, a report, or a database dump from a container.
- **Inspect config**: copy a default config file out of an image's container (e.g. nginx's `nginx.conf`) to read or edit it locally.
- **Quick fixes while debugging**: push a modified config or a test file into a running container to try something without rebuilding.
- **Backing up** something before removing a container, since its writable layer disappears with it.
- **Seeing what the container actually contains**: check that `COPY` put the right files in the right place.

::: warning It's a stopgap, not a workflow

- Files copied **into** a container live in its writable layer. They are **not** added to the image, and they're **lost when the container is removed**. New containers from the same image won't have them.
- To make a change permanent, put it in the Dockerfile and rebuild.
- For data you want to keep or share continuously, use **volumes** and **bind mounts** (coming later).
  :::
