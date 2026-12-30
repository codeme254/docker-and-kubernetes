# Installing Docker Compose on Linux

On **Windows and macOS**, Docker Desktop already includes Compose, so there's nothing to install.

On **Linux**, Docker Engine doesn't always include it. First check whether you already have it:

```bash
docker compose version
```

If it prints a version, you're done. If you get `docker: 'compose' is not a docker command`, install it using one of the options below.

## Option 1: Install from Docker's apt repository (Ubuntu/Debian, recommended)

This installs Docker Engine and the Compose plugin together, and keeps both updated with `apt upgrade`. On Ubuntu:

```bash
# Prerequisites and Docker's signing key
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Add the repository
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Engine + Compose plugin
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

If Docker Engine is already installed from Docker's repo, you only need:

```bash
sudo apt-get update
sudo apt-get install -y docker-compose-plugin
```

::: info Docs change
The exact repository commands change from time to time (Docker has been moving to a newer repo file format). Treat the official guide as the source of truth: [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/). Debian uses `linux/debian` in the URLs, and other distros have their own pages.
:::

## Option 2: Install the plugin manually (any distro)

Useful when there's no package for your distro, for example on Amazon Linux. Compose is a single binary placed where the Docker CLI looks for plugins:

```bash
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL "https://github.com/docker/compose/releases/latest/download/docker-compose-linux-$(uname -m)" \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
```

This installs the **latest** release. For a reproducible setup, replace `latest/download` with `download/vX.Y.Z` for a specific version (look it up on the [Compose releases page](https://github.com/docker/compose/releases)), the same "pin your versions" habit as image tags.

## Verify

```bash
docker compose version
```

It should print `Docker Compose version v2.x.x`.

## Using Docker without `sudo`

If `docker` fails with `permission denied` while connecting to the Docker socket, add your user to the `docker` group, then log out and back in:

```bash
sudo usermod -aG docker $USER
```

::: warning Group membership is root-equivalent
Anyone in the `docker` group can effectively become root on that machine. Fine on your own machine, but don't do it on shared machines.
:::

::: info If you still see `docker-compose` (hyphen)
That's the old v1 tool or an old tutorial. Both commands may exist side by side on a machine. If you only have the old one, `docker-compose --version` prints `1.x`, so install the plugin and switch to `docker compose`.
:::
