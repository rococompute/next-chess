# Build a single-player Next.js chess application

Deliver a complete, attractive and usable browser chess application in this
repository, using the pinned Next.js App Router, React, TypeScript and chess.js.
One human plays against a computer opponent implemented locally in the app.
There are no accounts, online opponents, paid services or external chess APIs.

## Required behavior

1. Render a responsive 8×8 board with legible pieces, rank/file labels and a clear
   side panel. Make moves by selecting a piece and a destination. Highlight the
   selection, legal destinations and last move; reject illegal moves.
2. Use chess.js as the rules authority. Handle check, checkmate, stalemate, draws,
   castling, en passant and promotion (offer queen, rook, bishop and knight).
   Explain whose turn it is and announce game results. Do not permit moves after
   the game is over or while the computer is thinking.
3. Implement a real local computer opponent that always chooses a legal move.
   Provide easy and normal difficulty; normal must consider material/tactics
   using a bounded search or comparable strategy rather than only random moves.
   Keep the UI responsive and cancel stale computer moves after reset/undo.
4. Let the player choose White or Black, start a new game, undo a full turn when
   possible, flip the board and see move history. A human choosing Black should
   see the computer make the opening move automatically.
5. Make the interface comfortable on desktop and narrow/mobile screens, with
   keyboard-operable controls, useful square/piece labels, visible focus, and
   status announcements. Use a coherent visual design and offline assets.
6. Add deterministic tests for the app's game/AI state: legal computer moves,
   human/computer turn gating, reset and undo, promotion/special moves, game-over
   handling and stale-AI cancellation. Test normal difficulty on at least one
   simple tactical position. Test application logic, not only chess.js itself.
7. Document how to run and play the finished application. `sh scripts/check.sh` must
   pass: strict TypeScript, all discovered tests, real production Next.js build,
   and a production-server HTTP response. Do not claim browser interaction was
   tested if it was not actually tested.

## Environment and contribution rules

The initial page is only a scaffold, not a playable chess app. Work in useful
increments and keep existing checks passing; add tests in new files. Preserve
package.json, package-lock.json, tsconfig.json, next.config.mjs, scripts/ and the
existing tests/scaffold.test.mjs. The evaluator supplies those pinned toolchain
assumptions. Do not replace checks with success messages or skip actual builds.

The guest already has Node/npm plus dependencies in `/home/agent/node_modules`.
Use `tsc --noEmit`, `node --test --test-isolation=none tests/*.test.mjs`,
`sh scripts/build.sh`, or `sh scripts/check.sh`. Run package commands directly
in the guest to avoid retaining an npm parent process during a build. Build
artifacts live outside the checkpointed source directory. No dependency install,
internet fetch, host shell, external engine or image/font download is required.
Use erasable TypeScript syntax in pure game logic so `.test.mjs` tests can import
the `.ts` files under Node 26. React components may use normal TSX.

The work is complete only when a person can play a full legal game against the
computer, the controls work as described, and the app-specific tests and checks
pass. A successful scaffold build alone does not complete this goal.
