# Docker Setup: Windows

## Check if Docker is already installed

```bash
docker --version
```

If it prints a version number, the Docker CLI is installed. If it returns an error ("not recognized"), follow the steps below.

::: tip A version number doesn't prove Docker works
`docker --version` only checks that the CLI exists. To confirm the Docker daemon is running too, use `docker version` (it should show both a _Client_ and a _Server_ section) or run `docker run hello-world`.
:::

## Before you install

1. **Virtualization must be enabled** in BIOS/UEFI. Check in Task Manager → Performance → CPU → "Virtualization: Enabled".
2. **Choose a backend:**
   - **WSL 2** (recommended): works on Windows 10/11 Home, Pro, Enterprise and Education.
   - **Hyper-V**: Pro, Enterprise and Education only.
3. You need **admin rights** on the machine.

## Option A: WSL 2 backend (recommended)

1. Open **PowerShell as administrator**.
2. Install WSL:

   ```ps1
   wsl --install
   ```

   This enables the required Windows features and installs Ubuntu by default.

3. **Restart** the computer.
4. After the restart, Ubuntu finishes setting up and asks you to create a Linux username and password.
5. Verify:

   ```ps1
   wsl --status
   wsl -l -v
   ```

   The distro's `VERSION` column should say `2`.

On Windows 10, WSL 2 needs version 2004 (build 19041) or higher. Docs: [Install WSL](https://learn.microsoft.com/en-us/windows/wsl/install)

## Option B: Hyper-V backend (Pro/Enterprise/Education only)

Only needed if you're **not** using WSL 2. Open PowerShell as administrator and run:

```ps1
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V -All
Enable-WindowsOptionalFeature -Online -FeatureName Containers -All
```

Restart when prompted.

## Download and install Docker Desktop

1. Download **Docker Desktop for Windows** from the official page: [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/)
2. Run the installer. When asked, make sure **"Use WSL 2 instead of Hyper-V"** is checked (if you went with Option A).
3. When the install finishes, **restart** if prompted.
4. Launch **Docker Desktop** and accept the service agreement. Wait until the status at the bottom-left says the engine is running.
5. Verify in a new terminal:

   ```bash
   docker version
   docker run hello-world
   ```

   If `hello-world` prints a welcome message, you're done.

Official guide: [Install Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/)

<!-- ::: warning Common problems
- **"Virtualization is disabled" / Docker won't start**: enable virtualization (Intel VT-x / AMD-V / SVM) in BIOS/UEFI.
- **"WSL 2 installation is incomplete"**: run `wsl --update` in PowerShell, then restart Docker Desktop.
- **Permission errors talking to the Docker daemon**: add your user to the `docker-users` group (Computer Management → Local Users and Groups), then sign out and back in.
::: -->

::: tip Docker Playground
If you really can't get docker to work in your system, you can [use this online playground](https://labs.iximiuz.com/playgrounds/docker), for the most part, you should be able to follow through without issues.
:::
