# Single-player Chess — Pantheon example

This is the seed for a Pantheon market. The scaffold builds; the agents must
implement the playable chess application described in GOAL.md.

On a normal development machine: `npm ci`, then `npm run dev`.
Run `npm run check` for type checking, tests, production build and HTTP smoke.
The build/check scripts use a disposable sibling directory so generated Next.js
files never inflate the agents' durable source workspaces.

In Kykeon, the pinned dependencies are provided in `/home/agent/node_modules`,
outside the source root. Node, npm and Next.js execute in the guest. Do not run
`npm install` or alter the lockfile during the market. Use `sh scripts/check.sh` in the guest;
there is no host command fallback or browser automation inside the guest.

The fixture uses inline Webpack and single-process Node tests, the currently
validated Kykeon configuration. No external services, accounts, fonts or chess
APIs are needed. Unicode chess pieces and system fonts work offline.
