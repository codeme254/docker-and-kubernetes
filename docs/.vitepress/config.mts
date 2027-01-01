import { defineConfig } from "vitepress";

export default defineConfig({
  title: "Docker and Kubernets",
  description: "Docker and Kubernetes Notes - Beginner to Advanced",
  themeConfig: {
    sidebar: [
      {
        items: [
          { text: "Getting Started", link: "/" },
          {
            text: "Introduction",
            collapsed: true,
            base: "/introduction/",
            items: [
              { text: "What is Docker?", link: "what-is-docker.md" },
              { text: "Why Containers", link: "why-containers.md" },
              {
                text: "Virtual Machines vs Containers",
                link: "virtual-machines-vs-containers.md",
              },
              {
                text: "Docker Setup &mdash; Overview",
                link: "docker-setup-overview.md",
              },
              {
                text: "Docker Setup &mdash; Windows",
                link: "docker-setup-windows.md",
              },
              {
                text: "An Overview of the Docker Tools",
                link: "an-overview-of-the-docker-tools.md",
              },
            ],
          },
          {
            text: "Docker Images and Containers: The Core Building Blocks",
            collapsed: true,
            base: "/images-and-containers/",
            items: [
              { text: "Images and Containers: What and Why", link: "index.md" },
              {
                text: "Running Pre-Built Images",
                link: "running-pre-built-images.md",
              },
              {
                text: "Building Our Own Image With a Dockerfile",
                link: "building-our-own-image-with-a-dockerfile.md",
              },
              {
                text: "Running a Container From Our Own Image",
                link: "running-a-container-from-our-own-image.md",
              },
              { text: "Images are Read-Only", link: "images-are-read-only.md" },
              {
                text: "Understanding Image Layers",
                link: "understanding-image-layers.md",
              },
              {
                text: "Stopping and Restarting Containers",
                link: "stopping-and-restarting-containers.md",
              },
              {
                text: "Attached and Detached Containers",
                link: "attached-and-detached-containers.md",
              },
              { text: "Interactive Mode", link: "interactive-mode.md" },
              {
                text: "Deleting Images and Containers",
                link: "deleting-images-and-containers.md",
              },
              {
                text: "Removing Stopped Containers Automatically",
                link: "removing-stopped-containers-automatically.md",
              },
              { text: "Inspecting Images", link: "inspecting-images.md" },
              {
                text: "Copying Files Into and From A Container",
                link: "copying-files-into-and-from-a-container.md",
              },
              {
                text: "Naming and Tagging Images and Containers",
                link: "naming-and-tagging-containers-and-images.md",
              },
              {
                text: "Sharing Images &mdash; Overview",
                link: "sharing-images-overview.md",
              },
              {
                text: "Pushing Images to Docker Hub",
                link: "pushing-images-to-docker.md",
              },
              {
                text: "Pulling and Using Shared Images",
                link: "pulling-and-using-shared-images.md",
              },
              { text: "Module Summary", link: "module-summary.md" },
            ],
          },
          {
            text: "Managing Data and Working With Volumes",
            collapsed: true,
            base: "/managing-data-and-working-with-volumes/",
            items: [
              { text: "Types of Data", link: "types-of-data.md" },
              { text: "Project Setup", link: "project-setup.md" },
              {
                text: "Building the Demo App",
                link: "building-the-demo-app.md",
              },
              { text: "Introducing Volumes", link: "introducing-volumes.md" },
              {
                text: "Creating and Using a Volume",
                link: "creating-and-using-a-volume.md",
              },
              { text: "Bind Mounts", link: "bind-mounts.md" },
              { text: "Read Only Volumes", link: "read-only-volumes.md" },
              {
                text: "Managing Docker Volumes",
                link: "managing-docker-volumes.md",
              },
              {
                text: "Working With Environment Variables",
                link: "working-with-environment-variables.md",
              },
              { text: "Module Summary", link: "summary.md" },
            ],
          },
          {
            text: "Networking: Cross-Container Communication",
            collapsed: true,
            base: "/networking/",
            items: [
              { text: "Project Setup", link: "project-setup.md" },
              {
                text: "Container to WWW Communication",
                link: "container-to-www-communication.md",
              },
              {
                text: "Container to Host Communication",
                link: "container-to-host-communication.md",
              },
              {
                text: "Container to Container Communication",
                link: "container-to-container-communication.md",
              },
              { text: "Docker Networks", link: "docker-networks.md" },
              { text: "Module Summary", link: "summary.md" },
            ],
          },
          {
            text: "Building Multi-Container Applications with Docker",
            collapsed: true,
            base: "/multi-container-applications/",
            items: [
              { text: "Target App Setup", link: "target-app-setup.md" },
              {
                text: "Dockerizing the MongoDB Service",
                link: "dockerizing-the-mongodb-service.md",
              },
              {
                text: "Dockerizing the Node App",
                link: "dockerizing-the-node-app.md",
              },
              {
                text: "Dockerizing the React App",
                link: "dockerizing-the-react-app.md",
              },
              {
                text: "Adding Docker Networks for Efficient Cross-Container Communication",
                link: "adding-docker-networks.md",
              },
              {
                text: "Adding Data Persistence to MongoDB with Volumes",
                link: "adding-data-persistence-to-mongo-db-with-volumes.md",
              },
              {
                text: "Volumes, Bind Mounts and Polishing for the NodeJS Container",
                link: "volumes-bind-mounts-and-polishing-for-the-nodejs-container.md",
              },
              {
                text: "Live Source Code Updates for the React Container",
                link: "live-source-code-updates-for-the-react-container.md",
              },
            ],
          },
          {
            text: "Docker Compose: Multi-Container Orchestration",
            collapsed: true,
            base: "/multi-container-orchestration/",
            items: [
              {
                text: "Docker Compose: What and Why",
                link: "docker-compose-what-and-why.md",
              },
              {
                text: "Creating a Compose File",
                link: "creating-a-compose-file.md",
              },
              {
                text: "Docker Compose Up and Down",
                link: "docker-compose-up-and-down.md",
              },
              {
                text: "Installing Docker Compose on Linux",
                link: "installing-docker-compose-on-linux.md",
              },
              {
                text: "Understanding Container Names",
                link: "understanding-container-names.md",
              },
              { text: "Module Summary", link: "summary.md" },
            ],
          },
          {
            text: "Utility Containers",
            collapsed: true,
            base: "/utility-containers/",
            items: [
              {
                text: "What are Utility Containers?",
                link: "what-are-utility-containers.md",
              },
              {
                text: "Different Ways of Running Commands in Containers",
                link: "different-ways-of-running-commands-in-containers.md",
              },
              {
                text: "Building a First Utility Container",
                link: "building-a-first-utility-container.md",
              },
              { text: "Utilizing ENTRYPOINT", link: "utilizing-ENTRYPOINT.md" },
              { text: "Using Docker Compose", link: "using-docker-compose.md" },
              { text: "Module Summary", link: "summary.md" },
            ],
          },
        ],
      },
    ],

    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/codeme254/docker-and-kubernetes",
      },
    ],
  },
});
