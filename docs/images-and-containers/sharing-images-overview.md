# Sharing Images: Overview

We can share images with other developers, and with ourselves on different machines (a laptop, a server, a CI pipeline).

We share **images**, not containers. An image is the complete blueprint, so anyone who has it can run their own containers from it. A container is just one running instance on one machine, with its own state.

There are two main ways to share an image:

1. **Share the Dockerfile + source code**: the recipient builds the image themselves.
2. **Share a built image**: no build step needed, since everything is already inside the image.

|                         | Dockerfile + source                                          | Built image                             |
| ----------------------- | ------------------------------------------------------------ | --------------------------------------- |
| **Recipient needs**     | Docker, the files, internet for base images and dependencies | Docker and access to the image          |
| **Build step**          | Yes (`docker build`)                                         | No, just `docker run`                   |
| **Source code exposed** | Yes                                                          | Baked in, but not browsable as a folder |
| **Result**              | Should be the same, but can drift                            | Exactly the same image for everyone     |

::: warning "Same Dockerfile" doesn't guarantee "same image"
A rebuild can come out different if the Dockerfile uses a moving tag (`FROM node:latest`), if `npm install` resolves newer dependency versions, or if the recipient is on a different CPU architecture (e.g. ARM vs `amd64`). A built image removes that uncertainty: everyone runs the _same bits_. This is the "works on every machine" promise from chapter 1.
:::

## Ways to share a built image

- **A registry** (the standard way): push to **Docker Hub**, **GitHub Container Registry**, **AWS ECR**, etc., and others `docker pull` it. Registries can be public or private.
- **As a file**, with no registry: `docker save` exports an image to a `.tar` file and `docker load` imports it. This is useful for offline machines.

```bash
docker save -o my-app.tar goals-app:1
docker load -i my-app.tar
```

::: tip Which should I use?

- **Teaching, open source, or when people need to modify the code**: share Dockerfile + source.
- **Deployment, teams, CI/CD**: share a built image through a registry. This is what you'll do on your DevOps path (for example, pushing to ECR and pulling from EC2).
  :::

::: info Careful with what's inside an image
Anyone who can pull an image can inspect it (remember `docker image inspect` and `docker history`). **Never bake secrets into an image** (API keys, passwords in `ENV` or `COPY`), and be mindful that a public image is public, including whatever you copied into it.
:::
