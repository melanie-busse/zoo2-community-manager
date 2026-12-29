---
name: ship2
description: Stop dev server, run tests, linter, production build, create a local git commit, and restart dev server
---

# Skill: /ship2

When this skill is invoked, execute the following steps in order. Abort immediately if any step fails.

## Steps

0. **Stop Development Server**
   Execute this with the PowerShell tool to ensure the dev server is not blocking any files or ports during build. It only stops a Node process listening on port 3000 and does nothing if there is none:

   ```powershell
   Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Get-Process -Id $_ } | Where-Object ProcessName -eq "node" | Stop-Process -Force; exit 0
   ```

1. **Run tests**
   Execute `npx vitest run` immediately without asking for confirmation.
   If any test fails, stop and report the failing tests. Do not continue.

2. **Run linter**
   Execute `npm run lint` immediately without asking for confirmation.
   If lint reports any errors, stop and report them. Do not continue.

3. **Production Build Check**
   Execute `npm run build` immediately without asking for confirmation to verify all TypeScript and Prisma types.
   If the build fails, stop and report the compilation errors. Do not continue.

4. **Local Git Commit**
   If all previous steps pass, prompt the user *once* for a commit message (or use the context of the current task if provided).
   Then execute:
   - `git add .`
   - `git commit -m "<commit_message>"`

[//]: # (5. **Restart Development Server**)

[//]: # (   Execute `npm run dev &` &#40;or the appropriate dev command&#41; to restart the development server in the background so the user can continue working immediately.)

6. **Final Instruction**
   Remind the user to execute `git push` manually due to the multi-account setup.

Report the result of each step to the user as you go.