# Docker Compose: What and Why

In the last module, we combined multiple containers into one working app. It worked, but it took a lot of manual steps:

- Create a network
- Run a long command to start the MongoDB container
- Run a long command to start the Node container
- Run a long command to start the React container
- To tear everything down, stop and remove each container one by one
- Delete the network

That's a lot of work for only 3 containers, and you'd have to keep all those commands saved somewhere. Imagine 10 containers. The approach isn't wrong, but it isn't convenient either.

Docker ships with a tool that solves this: **Docker Compose**.

## What is Docker Compose?

Compose lets you replace one or more `docker build` and `docker run` commands with **a single configuration file**, plus a small set of commands to manage everything at once.

- One command brings **everything up**.
- One command brings **everything down**.

You can use it for a single-container app, but it shines with multi-container apps.

::: tip `docker compose`, not `docker-compose`
Older materials write `docker-compose` with a hyphen. That was the original standalone tool (Compose v1), which is deprecated. The current version is part of the Docker CLI and is run as `docker compose` (with a space). Everything in these notes uses the space.
:::

## What Compose is not

- **Not a replacement for Dockerfiles or custom images.** Compose can _build_ images from your Dockerfiles, but you still write them.
- **Not a replacement for images and containers.** It still creates and runs ordinary containers from ordinary images. It just describes and manages them together.
- **Not for managing containers across multiple machines.** Compose targets **one host**. Spreading containers over several hosts is a job for an orchestrator such as Kubernetes, which comes later in this course.

## Getting started

You write a **Compose file**, a YAML file (`compose.yaml` is the preferred name, and `docker-compose.yml` still works) that describes your app.

::: info Do I need to install anything?
Not with Docker Desktop, because Compose is bundled. On plain Docker Engine for Linux (like an EC2 box), it's a separate plugin you may need to install. Check with `docker compose version`.
:::

In that file, you define a few kinds of components. The most important are:

- **Services**: the containers that make up your app (for us: `mongodb`, `backend`, `frontend`). Each service says which **image** to use or **build**, and carries the settings you used to pass as `docker run` flags: published ports, environment variables, volumes and bind mounts, and so on.
- **Volumes**: the named volumes your services use (like our `data` and `logs`).
- **Networks**: custom networks. Compose creates a default one for you, so we usually won't need to declare any.

Just the shape, with no details yet:

```yaml
services:
  mongodb:
    # ...
  backend:
    # ...
  frontend:
    # ...

volumes:
  # ...
```

::: info What Compose does for us

- **Networks:** it creates a network for the project automatically, and services reach each other by **service name**. No more `docker network create`.
- **Teardown:** it removes the containers and that network for us.
- **Repeatability:** the file lives in your project, so everyone starts the app the same way, and the file is the documentation.
  :::

Each `docker run` flag you used in the last module has an equivalent key in the file. The next lecture is where we start translating them.
