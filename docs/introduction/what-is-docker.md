# What is Docker

Docker is a **container** technology: a tool for creating and managing **containers**.

::: tip What is a Container?
A container is a standardized package of code **and** the dependencies needed to run that code (runtime, libraries, system tools, config).

**The same container image always yields the same application and execution behavior, no matter where or by whom it is executed.**
:::

Therefore, Docker lets us package an application and all its dependencies into a container, then run that package anywhere Docker is available (your laptop, a colleague's machine, a server, the cloud).

## Containers are built into the OS

Support for containers is built into modern operating systems. On Linux, this comes from kernel features:

- **Namespaces**: isolate what a process can _see_ (its own processes, network, filesystem, etc.)
- **cgroups**: limit what a process can _use_ (CPU, memory, etc.)

Docker doesn't invent containers. It **simplifies creating and managing them** with an easy CLI, a standard image format, and tooling to build, share, and run containers.

::: info Windows note
Docker Desktop on Windows runs a lightweight Linux VM (via WSL 2) behind the scenes, so your Linux containers still run on a real Linux kernel.
:::
