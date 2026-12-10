# YEP Phase 1 — separated environments

- Frozen deployed POC: `a94cc5f7b6b4c003abb3dcb265838265bd79b129`. Source: PR #18. Immutable deployment URL: https://a1-yep-e4qc5ym4y-ceciltrimble15-1888s-projects.vercel.app/ (Vercel access may require sign-in).
- The Dec 10 private rehearsal ZIP adds an unpushed lunch-line comparison. Do not confuse it with that hosted snapshot or claim either received physical tablet sign-off.
- Full app starts at the pinned POC, with selective import of `full-app/black-history/**` and `history.html` from `fc37e9f76b2aecc86d1f3729d84eb047f2fb8e8b`. No unrelated ancestry, app shell code, package changes, or old workflows imported. The existing PWA is the root entry; history is a separate, functional development entry under `/history.html`. History answers are transient practice, not recorded evidence.
- Run using `npm ci`, `npm run build`, then `npm run preview -- --port 4177 --strictPort`. Run a checkout of the frozen demo on a different port or domain. Never point the dev build at the demo origin.
