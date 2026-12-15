# Why Containers

Why would we want **independent, standardized "application packages"**?

1. **Different development and production environments**: we want to build and test in exactly the same environment as the one we later run the app in.

   _Example_: top-level `await` in Node.js requires Node 14.8+ (and ES modules). Our local machine might have Node 16, but the production server might run Node 12. The code works locally, then breaks in production.

2. **Different development environments within a team or company**: every team member should have the exact same environment when working on the same project.

   _Example_: you write your code on Node 16, but your colleague is on Node 12. When they run your code, it breaks. Hence the classic "it works on my machine".

3. **Clashing tools/versions between projects**: when switching between projects, the tools used in Project A shouldn't clash with the tools used in Project B.

   _Example_: Project A requires Node 12 or lower, and Project B requires Node 16 or higher. Switching between them could mean uninstalling and reinstalling Node versions over and over, which is a big hassle.

::: tip The common thread
Each problem comes from the environment (runtime version, libraries, tools) being tied to the machine instead of the project. A container packages the environment _with_ the app, so it travels together.
:::
