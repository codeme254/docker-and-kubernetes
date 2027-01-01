# What Are Utility Containers?

Up to this point, we've worked with **application containers**: containers that hold our application code and the environment needed to run it. That's the most common use of Docker.

**Utility containers** are different. They contain **only an environment** (a runtime or a tool), and **no application**. Nothing starts when you run them. Instead, you run them together with a **command you specify**, they execute that one task, and they exit.

|          | Application container               | Utility container                     |
| -------- | ----------------------------------- | ------------------------------------- |
| Contains | Your code + its environment         | Only a tool or runtime                |
| Starts   | Your app (`CMD ["node", "app.js"]`) | Whatever command you pass at run time |
| Lifetime | Long-running (a server)             | Short-lived (do a job, exit)          |
| Example  | The goals backend                   | `node` image running `npm init`       |

::: info "Utility container" is a pattern, not a Docker feature
Docker has no special "utility container" type. It's a regular image and a regular container. What makes it a utility container is **how you use it**: a tool in an image, a command on the command line, and a disposable container.
:::

## Why use utility containers?

Take starting a Node project. You'd usually run:

```bash
npm init
```

This generates a `package.json`, the file that describes your project (name, scripts, and later your dependencies).

For this command to work, you need **Node installed on your machine**, which means downloading and installing it first, just to run one setup command.

With a utility container, the tool lives in an image instead. You run the command inside a container that already has Node, and the result (the `package.json`) ends up in your project folder. Nothing gets installed on your machine apart from Docker.

This is the same benefit we saw in chapter 1: the environment belongs to the **project**, not to your machine.

## It's not only a Node problem

Plenty of technologies need a runtime or toolchain installed before you can even start:

- **Laravel** needs PHP and Composer to scaffold a project.
- **Python** projects need the right Python version and `pip` packages.
- **Terraform, the AWS CLI, linters and formatters** are all tools you'd otherwise install and keep updated by hand.

Some of these setups are far more involved than installing Node, which makes a ready-made image even more attractive.

::: tip When is it worth it?
Not always. If installing the tool is easy and you'll use it daily, installing it locally is often simpler. Utility containers pay off when the install is **blocked, slow, version-sensitive, or needed only once**, and in CI pipelines, where every step runs in a container anyway.
:::

## What's next

To use a utility container, we need two things, and both are in the next lectures:

1. A way to **run a specific command** in a container, instead of the image's default one.
2. A way for the result to **end up on our machine** (the generated `package.json`), not vanish with the container.
