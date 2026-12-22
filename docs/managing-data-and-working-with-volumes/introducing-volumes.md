# Introducing Volumes

**Volumes** are storage managed by Docker that lives **outside the container's filesystem** and is **mounted into** one or more containers.

A volume "connects" a folder inside the container to storage outside it. Whatever the container writes to that folder is stored in the volume, not in the container's writable layer.

- **Volumes persist.** They continue to exist when a container stops or is **removed**.
- **Containers can read and write** data to and from a volume.
- **A volume can be mounted into several containers**, including a new container that replaces an old one. That's how data survives when you rebuild an image and start a fresh container.

<!-- ## See it in action

A throwaway demo with Ubuntu (we'll apply it to the feedback app next):

```bash
docker volume create demo-data
docker run --rm -v demo-data:/data ubuntu sh -c "echo hello > /data/hello.txt"
docker run --rm -v demo-data:/data ubuntu cat /data/hello.txt
```

Both containers were removed (`--rm`), but the second one still prints `hello`, because the data lives in the volume.

```bash
docker volume ls
docker volume inspect demo-data
docker volume rm demo-data     # clean up
```

::: tip Git Bash / MSYS2
`demo-data:/data` can get rewritten into a Windows path in your UCRT64 shell. If you see a weird path error, use PowerShell or prefix the command with `MSYS_NO_PATHCONV=1`.
:::

::: warning Volumes are not deleted automatically
`docker rm` removes the container but **leaves its volume behind**. That's the point, but it also means unused volumes pile up. Clean up with `docker volume rm <name>` or `docker volume prune`, and be careful, because pruning deletes data permanently.
::: -->
