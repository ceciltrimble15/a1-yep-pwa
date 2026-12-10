# Permanent YEP development rules

## Protected demo
- The deployed Foundation community demo is pinned at `a94cc5f7b6b4c003abb3dcb265838265bd79b129` (`snapshot/poc-demo-2026-12-10`, PR #18). Do not update, force-push, delete or deploy over that snapshot, `review/foundation-community-demo`, or the live demo. Do not infer final owner approval from deployment or testing.
- Keep `main`, existing aliases/domains, deployment settings and learner data untouched by development work. Do not promote preview builds.
- Only the already scoped learning sprint imagery may be considered on a separate `poc/imagery-*` review branch from the pinned snapshot. Limit the diff to imagery already used in that sprint; no lessons, copy, routes, code, scoring, dependencies or schema changes. Review on an isolated preview; any demo replacement requires the owner's explicit approval. Never move the original snapshot.

## Full application
- Build on `develop/full-app` or a feature branch targeting it. All new educational features, animated stories, age-specific learning pathways, FINISHER, F.L.A.G., A.Ai, Real Life Quests and production integrations belong here, never on the demo. Preserve existing A/1 Suppliers brand and wording (YEP is a process), working curriculum, four lanes, learning rules, audio, offline/reentry and facilitator evidence. Do not award mastery, FINISHER XP or completion for clicking or for an unverified simulation.
- Keep full-app preview on its own origin, private, with fictional adult test profiles only. Do not connect production databases, secrets, analytics, real youth records, face/voice capture or AI vendors. Human review is needed before release, especially historical claims, narration, age fit, privacy and safety.
- Run `npm ci`, `npm run build`, `npm run test:rev3`, `npm run test:tablet`, `npm run test:browser` and `npm run test:browser:resilience` in the relevant checkout. On full app, also run `node --test full-app/black-history/*.test.js` and exercise `/history.html` end to end. Test the physical tablet separately before sign-off. Report exact SHAs, URLs, passes, gaps and scopes; green CI is not release approval.
