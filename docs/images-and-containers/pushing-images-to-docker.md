# Pushing Images to Docker Hub

A **registry** is a service that stores images so others (or you, on another machine) can pull them. **Docker Hub** is Docker's official public registry and the default one the CLI uses. Other registries exist (GitHub Container Registry, AWS ECR, etc.). We'll cover private registries when we get to deployment.

Docker Hub has free and paid plans. The free plan is more than enough for this course.

## Types of images on Docker Hub

- **Public repositories**: anyone can pull them. Unlimited on the free plan.
- **Private repositories**: only you (and people you grant access) can pull. The free plan includes a limited number (check the current plan limits).
- **Official / verified images** (like `node`, `nginx`): these are **curated by Docker or the publisher**. You can pull them, but you can't push your own image as an "official" one. It's a review process, not a repo setting.

## The workflow at a glance

```text
Build image → Tag it as USERNAME/REPO[:TAG] → Log in → Push
```

Steps 1 to 3 are one-time setup. Steps 4 and 5 are what you repeat for every new version.

## One-time setup

### 1. Create an account

Sign up at [hub.docker.com](https://hub.docker.com). Your **username** becomes the namespace for your images (lowercase only).

### 2. Create a repository

1. Go to **Repositories** and click **Create repository**.
2. Give it a name (e.g. `number-guessing-game`) and optionally a description.
3. Choose **Public** or **Private**.
4. Click **Create**.

::: info Can't find the Create button?
After signing in you may land on `https://app.docker.com/accounts/{YOUR_USERNAME}`, which doesn't have it. Go to `https://hub.docker.com/repositories/{YOUR_USERNAME}` instead.
:::

::: tip Is creating the repo first required?
Not strictly. Pushing to a repo name that doesn't exist yet under your namespace creates it automatically (public by default). Creating it first lets you choose private and add a description.
:::

### 3. Log in from your machine

```bash
docker login
```

Depending on your setup, this either opens a browser to authorize the device, or asks for your username and password. If it asks for credentials, use a **Personal Access Token** (Account settings → Personal access tokens) instead of your password. It's safer and revocable. Docker Desktop also lets you sign in from the app.

Docker stores the credentials, so you only need to do this once per machine.

## Every time you push

### 4. Tag the image with your repository name

The image name must be `USERNAME/REPO_NAME[:TAG]` to be pushed to your repo. For example, if your username is `john` and the repo is `number-guessing-game`:

```bash
docker tag number-guessing-game:1 john/number-guessing-game:1
```

Syntax: `docker tag SOURCE_IMAGE TARGET_IMAGE`

::: warning `docker tag` doesn't rename
It **adds a second name** pointing to the same image. The original `number-guessing-game:1` still exists, and `docker images` shows two rows with the same image ID. Nothing is copied.

Alternatively, skip `docker tag` and build with the full name from the start: `docker build -t john/number-guessing-game:1 .`
:::

### 5. Push

```bash
docker push john/number-guessing-game:1
```

::: warning Without a tag, you push `latest`
`docker push john/number-guessing-game` (no tag) pushes only the `latest` tag. If no such tag exists locally, you get a `tag does not exist` error. Be explicit about the tag you want.
:::

Docker only uploads the **layers** the registry doesn't already have, so later pushes of similar images are fast. This is layer caching again.

## Pushing multiple tags

Tags you push to the same repo all show up in that repo, under its **Tags** tab. To push every local tag of a repo at once:

```bash
docker push --all-tags john/number-guessing-game
```

A common pattern is to push both a version and `latest`:

```bash
docker tag john/number-guessing-game:1 john/number-guessing-game:latest
docker push john/number-guessing-game:1
docker push john/number-guessing-game:latest
```

## Troubleshooting

| Error                                                                 | Likely cause                                                                                                    |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `denied: requested access to the resource is denied`                  | Not logged in, or the image name doesn't start with **your** username/namespace, or the repo name doesn't match |
| `tag does not exist` / `An image does not exist locally with the tag` | You didn't tag the image, or the tag name is misspelled                                                         |
| `repository name must be lowercase`                                   | Uppercase letters in the username/repo name                                                                     |
