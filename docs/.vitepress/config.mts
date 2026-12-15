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
