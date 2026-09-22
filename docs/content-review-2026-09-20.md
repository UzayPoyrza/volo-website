# Website content review

Reviewed September 20, 2026, against the newest GitHub `origin/main`, commit `a75ecaf9b5ca609a2fc96c8e87f7dfba2886a6f6`, fetched from the Volo repository. The original `/Users/uzaypoyraz/volo` directory was on an older feature branch, so the final review and simulator build used an isolated checkout at `/private/tmp/volo-website-main-20260920`. Uzay confirmed that the website should describe current main, including features beyond the public App Store listing. Testimonials were left unchanged. The Volo Team quote was later shortened at Uzay's request.

## Corrections

| Area | Change | Evidence in the Volo project |
| --- | --- | --- |
| Download links | Replaced invalid App Store ID `6744076307` with `6759592092`. Both download buttons use one shared URL. | [Volo's public App Store listing](https://apps.apple.com/us/app/volo-airline-pilot-companion/id6759592092), developer LaunchSpace LLC |
| Website domain | Changed metadata, social sharing URLs, robots, and sitemap from `voloapp.co` to `www.volopilot.app`. The App Store links to this website, and the bare domain redirects to `www`. | Public App Store website link and HTTP redirect check |
| Ops Suitability | Added OFP suitability windows, ETOPS/non-ETOPS input, METAR/TAF/NOTAM lookup using bare ICAO codes, Significant and Other NOTAM sections, time filtering, and weather/NOTAM PDF options. Code-only lookups have no suitability windows or judgement. Removed blanket OM Part A compliance and universal airport coverage claims. | `app/op-suitability.tsx`, `lib/metar.ts`, `lib/notams.ts`, `lib/ofp-parser.ts`, `lib/suitability.ts`, `data/om-part-a-rules.ts` |
| Arrival Assist | Added airport search and map browsing, shared pilot notes, drafts, syncing, cached notes, voting, and individual note PDF export. | `app/aerodrome/`, `app/aerodrome-new.tsx`, `lib/aerodrome-sync.ts`, `lib/aerodrome-drafts.ts`, `lib/aerodrome-pdf.ts` |
| NAT HLA | Replaced the claim of a complete waypoint database with supported named waypoints and coordinate formats, unknown-waypoint errors, leg calculations, and PDF export. | `lib/navigation.ts`, `data/nat-waypoints.ts`, `app/nat-hla.tsx` |
| Departure Assist | Removed taxi estimates and guaranteed worldwide runway/SID coverage. Distinguished IGA CDM departure details from FlightAware flight/route details, which depend on source availability. | `lib/departure-assist.ts`, `app/departure-assist.tsx`. FlightAware explicitly returns no runway and does not return a SID. |
| DGR Assist | Added drill number/letter lookup, English/Turkish content, and multiple selected codes. | `app/erg-drills.tsx`, `data/erg-drills.ts`, `data/help-content.ts` |
| Rest Time | Removed fatigue-regulation compliance and overlapping-slot claims. Described 2, 3, or 4 periods with 0, 5, or 10 minutes between slots. | `lib/rest-time.ts` subtracts the between-slot time before dividing the rest window. |
| CTOT, Cold Temp, Metric Table | Described actual inputs, outputs, and supported export behavior. Removed unverified safety/compliance implications. | `app/ctot.tsx`, `app/cold-temp.tsx`, `app/metric-table.tsx`, `lib/calculations.ts` |
| Time Calculator | Added the omitted tool, including HH:MM and decimal totals and PDF export. | `app/times-calculator.tsx`, `lib/time-calculator.ts` |
| Announcements and language support | Removed cabin announcements from active feature marketing. Replaced the app-wide EN/TR badge; bilingual DGR content is described specifically. | Announcements and SIM Registrations are commented out in `app/(tabs)/(dashboard)/index.tsx`. `lib/i18n.ts` translates a limited set of messages, not the whole UI. |
| Tool count | Advertises 10 tools, derived from five showcased tools and five calculator/reference entries. Removed the standalone Cargo Codes card at Uzay's request. | Main still has eleven dashboard entries, including Cargo Codes. The website intentionally omits that tool. |
| Access and connectivity | Added offline limits and the four tools gated by trial/Pro access: Ops Suitability, NAT HLA, CTOT, and DGR Assist. Added Flight Ops/Calculators/References groups, reordering within groups, grid/list layout, text sizing, themes, Volo News, and optional like notifications. | `context/SubscriptionContext.tsx`, tool screens, dashboard, `context/SettingsContext.tsx`, `app/settings.tsx`, `app/news/`, `lib/push-notifications.ts` |
| Search and sharing descriptions | Removed cabin announcements and the Turkish Airlines-only description from metadata and the web manifest. | Current dashboard and project scope |
| Screenshots | Replaced every displayed app screenshot with captures from a fresh build of latest main, including both dashboards, multi-airport weather/NOTAM results, expanded NOTAM significance levels, an exported NOTAM PDF, NAT results, an airport map, a posted KLAX note, TK1 results, and DGR 3F output. Removed unused old screenshot assets. Departure Assist previously displayed a generic tools screen. | Volo 1.6 build 53, commit `a75ecaf`, built and captured September 20. See provenance below. |
| Privacy and terms | Updated service descriptions, available platforms, account fields, authenticated data requests, clipboard handling, and account-deletion navigation. | `lib/provider-proxy.ts`, `context/AuthContext.tsx`, `app/manage-account.tsx`, relevant screens |
| Privacy disclosures | Added account-linked first-party usage analytics, public notes and display names, private synced drafts, linked-account access, airport view counts, votes, push tokens/delivery records, maps, and feedback/device information. | `lib/analytics.ts`, `lib/aerodrome-sync.ts`, `lib/aerodrome-drafts.ts`, `lib/push-notifications.ts`, `app/report-bug.tsx`, `app/feature-request.tsx`, Supabase migrations |
| App Store privacy statement | Removed the unsupported assertion that the public privacy label necessarily matches the policy and that the policy overrides the label. Linked the actual listing instead. | Public listing compared with `lib/analytics.ts` and profile storage |
| Mobile legal pages | Constrained the decorative glow to the viewport so the privacy and terms pages no longer scroll sideways on phones. | Browser checks at 320 and 390 pixels |

## Items for Uzay to confirm

- **Pro comparison inside the app.** Current main gates DGR Assist behind trial/Pro access, but the subscription comparison still lists only three Pro tools and says all other tools are free. The website follows the actual four screen gates. The app's comparison needs a separate correction.
- **Cargo Codes retirement.** Removed the standalone website card and reduced its advertised tool count to 10 at Uzay's request. Main still has the tool in its dashboard, so the current iPad capture still reflects that dashboard entry. The native app needs its own retirement change.
- **App Store privacy label.** The public listing currently classifies user IDs, contact details, purchase information, and usage data as not linked to identity. The current implementation stores profiles and usage events against a user ID. Review the App Store Connect answers against the release you intend to ship. Website changes do not update that label. [Apple's disclosure definitions](https://developer.apple.com/app-store/app-privacy-details/) distinguish data linked to an account from unlinked data.
- **Existing retention promises.** The privacy page still promises deletion within 30 days and encrypted backup rotation within 90 days. Code shows an account-deletion function and a scheduled 30-day analytics cleanup, but that does not verify support response times, the live cleanup job, or backup settings. Confirm these existing commitments with the actual service configuration.
- **Hosting and legal commitments.** The existing United States hosting statement, international-transfer safeguards, New York governing law, and company/contact details were retained. The mobile repository does not prove the hosting region, contractual safeguards, or legal choices.
- **Release availability.** The public listing returned version 1.3.1 during this review. The website intentionally describes the current project per your instruction. This review did not archive, upload, release, or deploy anything.
- **Provider coverage.** The app implements IGA CDM, FlightAware, weather, and NOTAM lookups. Source inspection does not establish uninterrupted availability or complete geographic coverage, so the site no longer promises either.
- **Testimonials.** All testimonial wording, attribution, and performance claims remain as supplied. The Volo Team quote now reads: "Built with pilots on our team. The tools we wished we had on every flight." It remains in its original position.

## Verification

- `npm run build` passed.
- `npm run lint` passed with four existing `@next/next/no-img-element` warnings.
- Production browser checks covered the homepage, privacy, and terms at 320, 390, 768, and 1440 pixels. All returned HTTP 200 with no horizontal page overflow after the legal-page fix. All homepage images loaded, and none referenced the removed old captures.
- Mobile menu, privacy navigation, home navigation, Learn More anchor, both App Store URLs, metadata, robots, sitemap, and manifest checked. No runtime or browser console errors on the final checks. Browser warnings about unused image preloads occurred after navigating away from the homepage.
- Captured desktop and mobile previews and inspected the hero and feature layouts. The production preview runs at `http://localhost:3002`.
- Rechecked the revised screenshot pairs and PDF section at 320, 390, 768, and 1440 pixels. All assets loaded, the homepage advertises 10 tools, and the Cargo Codes card is absent. No page overflow or browser console errors/warnings occurred in this follow-up check. Results are in `results-layout-check.log`; desktop and mobile captures use the `results-` prefix.
- Screenshots and browser-check artifacts are in `output/playwright/content-refresh/`.
- The installed Next.js 16.1.6 package does not include `node_modules/next/dist/docs/`. The relevant official Next.js documentation was consulted online instead.

## Screenshot provenance

- Source: `origin/main` at `a75ecaf9b5ca609a2fc96c8e87f7dfba2886a6f6`. This was newer than Forgejo main and included it in its history.
- Local Xcode Release and Debug simulator builds, Volo 1.6 build 53, bundle ID `com.volo.aviaassist`. Both configurations use the same main commit. No archive, upload, or store submission.
- Built JavaScript bundle SHA-256: `5c8296e75cb42b639d858afe26e175b1d8f97106a1cf8bf5ce1a315436dfb102`. Both Release simulator installations matched this hash at capture time. The iPhone was then switched to Debug for the Ops and DGR results. Debug loads Metro from the same isolated main worktree and uses the existing `__DEV__` Pro access path; no subscription or backend setting was changed.
- Fresh iPhone 17 Pro simulator: `52C6FF16-A907-4216-8A3A-84B0C0E2D7BB`.
- Fresh iPad Pro 13-inch M5 simulator: `15C1B1D2-28AC-4791-BC74-F95AEADCF3C3`.
- Both simulators use iOS 26.1, dark mode, standard text size, and the actual grouped dashboard. Local preferences dismiss onboarding/tutorial notices for capture. No screenshot pixels or report data were altered. The dashboard-only badge presentation override is recorded below.
- NAT results use the app's example route, `PIKIL 56/20 56/30 55/40 54/50 ALLRY`. Ops results use a real authenticated lookup for `LTFG LPPT LTAC`. Gazipaşa has one critical, three significant, and one Other NOTAM in the capture; all five are visible in the expanded screenshot. The nine-page PDF was exported using NOTAMs > All NOTAMs and opened in native iOS Preview.
- Departure Assist uses the requested `TK1` lookup and its returned FlightAware details. Arrival Assist includes an existing published KLAX note by `ipoyraz`; no note or vote was created or edited. DGR now shows the top of the page, all inputs, and the selected drill number 3 and letter F with its result summary.
- At the user's later request, recaptured both dashboards with Pro badges hidden using a temporary `showPro: false` override in the isolated main checkout. Restored the source immediately after capture. This changes the marketing presentation only; the FAQ still describes Pro access accurately.
- Per-image hashes are in `screenshot-provenance-2026-09-20.json`. Earlier captures from the old installed simulator build were discarded from the website.

The original Volo checkout, production backend configuration, testimonials, website dependencies, and release settings were not changed. Installing Pods in the isolated build checkout regenerated the local CocoaPods version footer and privacy-plist serialization; the app's TypeScript source remains at the main commit.

## Responsive and presentation follow-up

- Changed the hero to lead with the user-supplied estimate of 30 minutes saved per flight. This is a promotional estimate, not an independently measured benchmark. Kept METARs, TAFs, NOTAMs, NAT routes, departure tools, calculators, and shared airport notes in the short description.
- Reframed PDF export as a capability across modules and paired an actual NOTAM report with an actual NAT HLA report, with titles visible. The copy and FAQ also describe other supported exports.
- Replaced duplicate desktop/mobile feature markup with a single responsive layout. Device frames, page gutters, headings, and grids now follow available width. All calculator/reference cards have equal heights.
- Made Using Volo an expandable FAQ with hover, click/tap, keyboard, visible focus, ARIA state, and reduced-motion behavior.
- Kept mobile navigation accessible while scrolling, added Escape dismissal and resize handling, increased small controls to 44 pixels, improved dim text contrast, and adjusted legal-page padding.
- Initial layout checks covered 320, 390, 600, 768, 960, 1024, 1280, and 1440 pixels with no horizontal overflow and equal calculator card heights. Build and lint pass; lint retains the four existing image-element warnings.
- No changes were pushed to Volo or the website. The temporary mobile dashboard source override was restored.

- Final browser checks also covered 844-pixel landscape, 1024-pixel, and 1920-pixel layouts. No page overflow or broken images; calculator cards have equal heights at every tested width. Hover, keyboard, touch FAQ controls, mobile-menu Escape dismissal, and reduced-motion behavior passed.
- Fixed the shared container width so the quote and legal pages honor their 900-pixel limit and the final download section honors its 650-pixel limit. Rechecked the homepage and both legal pages in the production build at 320 and 1440 pixels.

## Approved presentation, September 22

- The final headline is "All your flight preparation. In seconds." All lines use the same typeface and weight; only "In seconds." uses Volo's blue.
- Replaced the radar with a quiet horizon background and retained the original angled device mockups and their motion.
- Kept the time-saving copy separate from the references and shared-note benefits.
- The scrolling feature strip now uses two equal groups that cover the viewport, with matching spacing at the loop boundary. Verified 320 through 2560 pixels, hover pause, and a complete static list for reduced motion.
- Verified both testimonial arrows, wraparound, translation controls, keyboard activation, and mobile taps. Also checked mobile navigation and FAQ interactions.
- Shortened the Volo Team quote without moving it. The scrolling-plane experiment was rejected and is excluded from the release.
