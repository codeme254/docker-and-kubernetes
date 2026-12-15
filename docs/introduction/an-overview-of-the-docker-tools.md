# An Overview of the Docker Tools

## Docker Engine

The core of Docker: the part that actually builds and runs containers. It has three components:

- **Docker daemon (`dockerd`)**: the background service that does the real work (builds images, runs and manages containers, handles networks and volumes)
- **Docker CLI (`docker`)**: the command-line client you type commands into. It doesn't do the work itself, it sends requests to the daemon
- **REST API**: how the CLI (and other tools) talk to the daemon

```text
you → docker CLI → REST API → Docker daemon → containers
```

Docker Engine runs natively on **Linux only**.

## Docker Desktop

A bundled application that brings Docker to Windows, macOS (and optionally Linux). It includes:

- Docker Engine (daemon + CLI), running inside a lightweight Linux VM
- Docker Compose
- A GUI dashboard to view and manage containers, images and volumes
- Extras: Buildx (advanced image builds), optional local Kubernetes, extensions, and more

::: warning Licensing
Docker Desktop is free for personal use, education, open source and small businesses, but larger companies need a paid subscription. Docker Engine on Linux is free.
:::

## Docker Hub

We don't need to install anything for this.

A cloud **registry**: a service that hosts images on the web. It's like GitHub, but for images.

- **Pull** images that others published (e.g. `node`, `ubuntu`, `postgres`)
- **Push** your own images to share them with your team or the world
- Supports public and private repositories
- Hosts **Official Images**, maintained and vetted images for popular software

::: info Docker Hub is not the only registry
Others include GitHub Container Registry (GHCR) and **AWS ECR**. You'll likely meet ECR on your DevOps path. Docker Hub is simply the default registry that `docker pull` uses when you don't specify one.
:::

## Docker Compose

A tool for defining and running **multi-container applications** from a single YAML file (`compose.yaml`).

Instead of starting each container by hand with long `docker run` commands, you describe all your services (e.g. app + database + cache) in one file and start them together with one command:

```bash
docker compose up
```

::: tip `docker compose` vs `docker-compose`
The old standalone tool was `docker-compose` (with a hyphen, Compose v1). It's deprecated. The current version is a Docker CLI plugin, used as `docker compose` (with a space), and it ships with Docker Desktop.
:::
