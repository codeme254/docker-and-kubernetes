# Virtual Machines vs Containers

The problem of isolation can also be solved with virtual machines. In fact, if you've been in software development for a while, you'll know VMs were the go-to solution for the kind of problems we're now solving with containers.

Virtual machines also give us:

- Separated environments
- Environment-specific configurations
- Environment configurations that can be shared and reproduced reliably

The question is: if both technologies solve the same problem, why containers over VMs?

## The Problem With Virtual Machines

1. **A full guest OS and overhead for every VM**: each VM is a complete, standalone machine (its own OS **and its own kernel**) running on top of our machine through a **hypervisor**. With multiple VMs, we waste a lot of disk, memory and CPU, since we're effectively setting up a brand new computer inside our computer.
2. **VMs come with things our app doesn't need**: a guest OS ships with system services, background processes, and (on desktop images) extra apps like a browser or calculator. Our app needs almost none of it.

In short, VMs have these disadvantages:

- Redundant duplication, wasted space (images are often multiple GBs)
- Slower performance and long boot times (often minutes)
- Reproducing a machine is possible (e.g. with VM images or tools like Vagrant/Packer), but heavy and tricky to keep consistent

## Why Containers Are Better (for this job)

- We don't install a whole OS per app. Containers use the **host's kernel** through the OS's built-in container support.
- Containers include only what the app needs: its code, runtime, libraries and the minimal tooling required, with no bloated OS.

::: info OS in Containers
A container _does_ include a small slice of an OS, called the **userland**: a minimal filesystem with basic tools and libraries (e.g. Alpine, or Debian slim). What it **doesn't** include is a **kernel**. It borrows the host's. That's why it's so much smaller and faster than a VM.
:::

- You describe a container with a configuration file (a `Dockerfile`, more on this later) and share that file so others can recreate it. You can also build it into an **image** (more on this later) and share the image, so everyone launches the same container you have on your system.

## VMs vs Containers

Both can achieve the same objective, but they differ in these ways:

| Containers                                              | Virtual Machines                                             |
| ------------------------------------------------------- | ------------------------------------------------------------ |
| Low impact on the host OS                               | Bigger impact on the host OS                                 |
| Very fast (start in seconds or less)                    | Slower (boot a full OS)                                      |
| Minimal disk space usage (often MBs)                    | Higher disk space usage (often GBs)                          |
| Share the host's kernel                                 | Each VM has its own kernel                                   |
| Sharing, rebuilding and distribution are easy           | Sharing, rebuilding and distribution can be challenging      |
| Encapsulate apps/environments instead of whole machines | Encapsulate whole machines instead of just apps/environments |
| Lighter isolation (process-level)                       | Stronger isolation (hardware-level)                          |

::: tip Containers don't replace VMs
They're often used together. Your EC2 instance is a VM, and you'll run containers _inside_ it. Docker Desktop on your Windows machine does the same: it runs a Linux VM and your containers run inside that.
:::
