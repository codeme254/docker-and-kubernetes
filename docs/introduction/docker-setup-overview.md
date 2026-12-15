# Docker Setup: Overview

To work with Docker, we need to install it. The exact steps depend on the OS you're using and on its minimum system requirements.

## Windows

Install **Docker Desktop**. It needs one of these backends:

- **WSL 2** (recommended, and the only option on Windows Home)
- **Hyper-V** (Pro/Enterprise/Education editions only)

Both require **hardware virtualization** to be enabled (in BIOS/UEFI).

::: warning Docker Toolbox is deprecated
Previously, you could use [Docker Toolbox](https://github.com/docker-archive/toolbox) as a fallback for machines that don't meet the requirements. Toolbox (VirtualBox + boot2docker) is no longer maintained and shouldn't be used. If your machine can't run Docker Desktop, use a Linux VM or a cloud machine (e.g. EC2) instead.
:::

## macOS

Install **Docker Desktop**. It supports both Intel and Apple Silicon Macs (check the docs for the minimum macOS version). Same note as above: Toolbox is not an option anymore.

## Linux

Linux supports containers natively, so you install **Docker Engine** directly (the `docker` CLI plus the `dockerd` daemon), usually through your distro's package manager following the official docs.

::: tip Docker Desktop vs Docker Engine
**Docker Engine** is the core: the daemon that builds and runs containers, plus the CLI. It runs natively on Linux only.

**Docker Desktop** is a bundled app that brings Docker to non-Linux systems (and optionally Linux). It runs a Linux VM behind the scenes and packages the Engine, CLI, Docker Compose, a GUI dashboard, and more.
:::
