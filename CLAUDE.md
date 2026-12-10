# ScreenFern — operating rules

Free screen recorder that runs in the browser. Plan: https://claude.ai/artifact/NwLZoBGnmCzrfeKg55g9iK
(it overrides the Build Kit where they differ). A request that breaks a rule is answered by naming the rule.

1. **The page set is fixed:** 6 tools, 3 guides and the trust pages in the plan. No new URL without Search Console
   demand and owner approval. Never a page per keyword variant.
2. **The recording is the product.** Never fail silently: say before recording what will not be captured. Every bug
   fix ships with a test that fails on the old code.
3. **Privacy.** No recording, frame or sound ever leaves the device. Analytics count events, never content.
4. **Claims.** Copy states only what was tested, with a date. Never "no limits" or "never lose a recording". Always
   "ScreenFern", one word. Do not name the domain until it is bought.
5. **Ads.** None on the home or webcam pages. No ad code before AdSense approval. No COOP/COEP headers: they break ads.
6. **Gate.** Types, tests and build pass; `make-adsense-tool` passes every changed page; the owner reviews all copy.
   No commit, push or deploy unless asked.

Ad places live in `src/config/ads.ts`: off takes up no room. Add new ones there, never near Start, Stop or Download.

`src/lib/capture` records, `src/lib/storage` saves, `src/lib/export` converts. Pages use these and never call browser
recording APIs themselves. `*.lab.tsx` pages exist only in development.
