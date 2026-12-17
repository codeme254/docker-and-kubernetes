# Images vs Containers

Images and containers are the fundamental building blocks of Docker.

## Images

An image is a **read-only template** (blueprint) for containers.

The image is what **contains** the code, dependencies, runtime and filesystem needed by your application, plus some metadata (e.g. the default command to run). It doesn't run anything by itself.

- Images are **immutable**: once built, they don't change
- Images are built in **layers** (more on this later)
- Images are obtained by **pulling** them from a registry (e.g. Docker Hub) or **building** them yourself from a `Dockerfile`

## Containers

A container is a **running instance of an image**. It's the isolated process that actually executes the code.

- Created _from_ an image
- Gets its own isolated filesystem, network and process space
- Has a thin **writable layer** on top of the image, so changes made inside a container never modify the image
- Can be running or stopped (a stopped container still exists until you remove it)

```text
Image (blueprint)  ─-> docker run ->  Container (running instance)
```

::: tip Analogy
Image : Container = **class : object** (or recipe : cake). One recipe, many cakes.
:::
<!--
## One image, many containers

We can create an unlimited number of containers from a single image. Each container is isolated from the others, and changes in one don't affect the others or the image.

## Try it yourself

```bash
docker pull nginx          # download the image (once)
docker run -d --name web1 -p 8080:80 nginx
docker run -d --name web2 -p 8081:80 nginx

docker images              # one nginx image...
docker ps                  # ...two running containers
```

Visit `http://localhost:8080` and `http://localhost:8081`. Same image, two independent containers.

Clean up:

```bash
docker rm -f web1 web2
``` -->
