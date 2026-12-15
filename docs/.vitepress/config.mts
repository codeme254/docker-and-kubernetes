import { defineConfig } from "vitepress";

export default defineConfig({
  title: "Docker and Kubernets",
  description: "Docker and Kubernetes Notes - Beginner to Advanced",
  themeConfig: {
    sidebar: [{ text: "Getting Started", link: "/" }],

    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/codeme254/docker-and-kubernetes",
      },
    ],
  },
});
