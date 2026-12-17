Original prompt: 模仿 Slicely Done!、Mahjongg Solitaire、Final Barricade 三类玩法，制作精美可运行 H5 IAA 游戏，覆盖数值、关卡、经济、AI 寻路、算法回溯、留存、协议、资源、渲染、交互、存档和配置。看视频完成再发奖，金币飞左上角，三道具落至下方，配合落叶、音效、烟花，原创设计。

- Three original 24-stage games, a shared arcade lobby, local profile, optional rewarded video and independent language and audio controls. The reference pages were used only to identify genre mechanics.

- Original 3D-style covers, sky and locally hosted fonts added. Shared HUD, bilingual portrait and landscape layouts, local configuration, IndexedDB profile, daily economy, fixed-step Canvas loop, menu/pause and procedural Web Audio integrated.
- All three game modules passed initial 24-stage simulations. Preview bound to loopback at port 8124. Browser verification in progress.

- Desktop and mobile Chromium checks passed for lobby, game launch, purchase, jelly swipe + next stage, Mahjong pairing and undo, tower construction, language toggle, reload, and daily reward. Confirmed video cancellation pays nothing, two independently completed videos took 150 → 350 coins and stocks [3,3,3] → [5,5,5], including a reload. Strengthened the reward backdrop and corrected the coin arc on short screens.
- Automated gameplay tests cover all 72 levels. The Playwright skill client was retried with a higher screenshot timeout after slow software rendering. Browser tests also capture the surrounding DOM because the game canvas alone omits the HUD.

- Final checks passed: 17 Node tests, Chromium touch flow (320×568, 390×844, 844×390, 1366×768), WebKit 375×667 inline MP4 playback with byte ranges, successful award and return to gameplay. A local 28-second run was recorded with Web Audio effects. No ad network was contacted.
- To launch real ads, provide a video-only Google Ad Manager unit in api/v1/config.json, configure site consent, and test inventory on supported devices. Tests mock the SDK contract. Profiles are browser-local, with no cloud or server-side receipt verification.

- Revised brief: remove the lobby, split the three games, use full-viewport boards and keep inventory at the bottom. Increase to 50 levels per title, rename them, and provide SEO and GEO content in each language.

- Replaced the lobby with 6 localized standalone pages. Per-game local keys migrate existing profile progress once. Full-viewport CSS and ResizeObserver now lay out each play surface with the toolbar always below it. Added custom booster art for each title and 10-level pages.
- 50 levels each. All 150 solved in the gameplay suites. Chromium exercised the 6 URLs, touch and keyboard controls, viewport rotation, localized saves and video rewards. Visual checks included level 50, including the 144-tile board. Fixed closing help so Space activates gameplay instead of reopening the dialog.
- SEO generation, canonical and localized links, visible help, structured data, XML sitemap, robots and llms.txt are included. Use scripts/pack.mjs for independent builds. Live search indexing, domain ownership and commercial ad delivery remain deployment tasks.

- Final pass: independent WebKit boots for all 3 single-title builds, including Chinese and English links, mobile layout, help, and complete video reward. The separate Chromium regression suite passed including returning keyboard focus to the playfield after the help dialog. Updated preview video records the live full-screen layouts.

- Playtest pass requested. Played all three public references in Chromium and used actual tap, mouse and keyboard input on the local games. Confirmed unexpected short cuts, late error feedback, an idle timer and a blocking toast, hero/joystick overlap, a bland shared result dialog and missing explanations for earned stars. Working on responsive actions, feedback, fresh artwork in menus, readable goals and distinct sound design.
- Played again on 390×844, 1366×768 and a phone-sized landscape viewport. Corrected accidental jelly cuts, added animated spring edges, custom surfaces and area feedback. Mahjong now waits for a valid selection, highlights blockers, shows open pairs during combos and accepts nearby drag releases. Defense now has a floating stick, long-press previews, Frost and Star with shatter bonus, and clear range FX.
- Added themed illustrated round panels, star guidance, chapter progress, game-specific counters, musical loops, per-action audio and responsive reward paths. Chromium passed 6 locale entries with touch, rotation, help, inventory and video awards. All 144 taps on the final Mahjong board registered on a 320px screen. Fixed a Node-only audio import error detected by economy tests.
- Final pass. 38 Node tests passed, including the 150 level checks and result guidance. Verified first-touch timer, edge selection, overcut protection, tower preview, shatter, changing orientation during reward flights and the final balance in Chromium. All three independent builds passed WebKit boot and language checks, including a full reward on the tower game. Recorded a 30s preview and assembled a separate comparison file with seven before/after scenarios. Hardware latency, real advertising inventory and deployment still require device and publisher QA.

- Overseas English release. The root and three direct game entries always start in English. Old Chinese bookmarks redirect with the query and fragment intact. The former switch in Settings and help is gone. Only English pages, metadata, guides and publisher instructions go into standalone packages. Existing profiles keep their progress and the traditional Mahjong face symbols are unchanged.
- Polished English on the boards, status counters, menus and results. Automated checks cover English gameplay, startup and indexed URLs. Tested the direct URLs and old bookmarks in a zh-CN browser, plus the three standalone builds in WebKit.

- Visual polish pass requested for the three independent English games. Keep playfield and booster positions intact. Focus on the HUD hierarchy, hand-drawn interface details, touch targets, panel design and in-game materials.
- Finished the English UI update. Shared SVG artwork now includes theme-specific edge illustrations, redrawn boosters and an open treasure chest. Live meters use the native game values. The help panel opens on the first topic with the other two accessible by tap or keyboard. Game rendering now includes fruit cross-sections, detailed ivory tiles, a blinking panda and crystal portal and tower artwork.
- Verified all 41 Node tests and the Chromium interaction suite, including 320×568, 390×844, 844×390 and 1366×768 viewports, gauge updates, booster alignment, rotation during reward flights, saves and early video dismissal. Each independent package also ran locally in WebKit. The 33-second recording includes game audio and the local demo reward. No physical-device or live ad delivery test.

- Integrated the three 50-level English games into the Zupilo homepage and games list. Restored the original guide library, topic pages, navigation, search, articles, branding and RSS. Both portal pages use the current catalogue for cards and structured data. The previous titles, assets, campaigns and lobby are excluded. Local previews skip third-party analytics requests.
- The Games link in Pause appears for players arriving from the platform. Standalone builds still open a single game directly. Run node build.mjs to regenerate the platform or node scripts/pack.mjs to export the individual games.
- All 43 Node tests passed, including internal link and catalogue checks. Chromium verified all three game launches, the return link, full-screen layout, isolated saves and demo rewards. Three standalone builds passed WebKit tests. Desktop and mobile layouts were checked at 1366, 844, 390 and 320 CSS pixels.

- Platform game pages now link directly home from the top bar and from pause and result dialogs. The game list has separate play and detail entries. Game-specific introductions, tips, FAQs, related games and player comments sit beneath each viewport. Opening details pauses the board and audio, with a Play button to resume. The FAQ remains in the static HTML with matching WebPage, VideoGame and BreadcrumbList metadata. No invented reviews or ratings.
- Added the shared Node comment service, isolated by game, with author-only removal and a distinct private browser mode when a static host lacks the endpoint. Preview data defaults to the OS temporary directory. The public service still needs persistent storage and moderation before public launch.
- All 49 Node tests passed. Chromium exercised the three games, navigation, timed pause/resume, a separate two-session comment test and private browser mode. WebKit loaded each standalone package. All test messages stayed on the isolated test server.

- New request, December 16. The five linked genres are the scope for five original English titles alongside the existing three. Keep independent profiles, the 50-stage convention, standalone builds, the shared optional video contract and the platform. A new round of verification will cover both the game models and the browser. Pool will have bot and pass-and-play modes.

- Added five built-in generated covers with prompt log, catalogue descriptions and themed shell. Local preview is on 8136 because another process already owns 8124. Prism Parade's 50 puzzles solved without stock. The skill client exercised a 7-tile release. New direction from user: prioritize game feel, distinctive visuals and monetization. Add optional contextual rewards and measurable ad flow.
- Velvet Eight, Puffin Rush, Glowcap Grove and Sunbay Express running. The initial pool break often pocketed the eight immediately. Moved the initial contact 4 units and tested the break over 50 racks. Added four hand-directed scenery plates, tighter ring spacing and a toll text offset after the skill client screenshots. The forest generator has a finite layout budget; its distance field is shared across wisps. Standalone packer includes just the required art.

- Added local per-provider placement counters and a one-use, optional win chest. Early exit and successful completion restore the result without replaying the base award. New Web Audio layers, comet tails, per-item chimes and richer slice, pair and tower feedback. Tested all 200 non-pool additions via normal play without paid inventory.
- Pool brief revised after the screenshot. Switched to full racks, called pockets, ball in hand, break decisions, legal rail and first-hit checks, safety shots and simplified cue spin. Separated the cushion segments around six mouths and added falling balls. Rule reference is WPA Rules of Play section 4. Portrait cloth was missing due to use of a rotated matrix's first element. Fixed it and asserted pixel color in E2E. UI controls now use more width on short phones.
- Ran 50 pass-and-play simulations. 46 ended on a legal called eight and four on fouls while sinking the eight. Tests cover direct and cut shots in every pocket, scratches, invalid breaks and foul placement. Chromium on the user's port 8125 checked reward accounting, touch, saves and next level. WebKit matching the Python Playwright installation tested all eight standalone builds and a full demo reward. Node Playwright expected a different WebKit version.

## Reference play and second tuning pass

- Opened all five user URLs in guest Chromium. Interacted with the mosaic, bridge runner, light survival and toll road. The pool reference returned a connection error for bots and did not reach a rack in local or practice mode. No external gameplay assets or code were imported.
- Replaced instant mosaic clearing with a four-sided ray sweep per glider, up to five simultaneous laps, manually reusable tray charges, new solver, rollback and timed audiovisual responses. Revised ball spacing, cue pull and release, hit selection near pocket jaws and impact audio. Added flock lag and tailwind, experience and stackable night gifts, gate timing, brake lights, queued input and physically separated traffic.
- After tuning, 45 of 50 simulated two-player racks finished with a legal called eight. All 67 Node tests passed. Chromium verified the local 8125 entries and interactions, including the full reward flow. WebKit checked eight independent packages at 375×667 with extra checks on the white glider, toll gate, break and video reward. The 8125 play pages and gameplay modules matched the working files. Verified all 317 ZIP file entries against the export folder.
- Recordings in the task visualization directory show real browser gameplay with the game audio. The new pool clip shows pulling the cue, sinking 14, calling 6 to the side and completing a local reward. The other clip includes four portrait game sessions. Remaining launch work includes a live authorized ad unit, device testing, consent and publisher verification. No real ad requests or remote matches were used.

## Flock counts and end-of-round presentation

- Removed the silent cap of 18 followers in Puffin Rush. Render the actual flock in adaptive rows with cached poses, a visible count, entry/exit motion and a temporary equation after the gate. Above 1200 followers the visual groups show their scale. Normal 50-stage play, a 1084-bird inventory case, both screen edges and the 23 + 3 and 23 - 3 cases were tested.
- Replaced the win and retry dialogs across the eight titles with illustrated medallions, game-specific results, an explicit score/award breakdown, animated earned stars, a clear primary control and a separate optional video bonus. Reduced motion and short landscape layouts are covered. Previous high scores are not repeated when equal to this run.
- Updated cue fine control, ball surface motion and the toll gate, waiting-vehicle, automation and lane animations. Added feedback sounds for gates, queued cars, doubling and shield blocks. No changes to live ad settings or reward amounts.
- 77 Node tests passed. Chromium checked all eight results at six viewport sizes with controlled outcomes, plus live touch play, cancel/reward and replay/next level. The skill client verified the larger flock. A full browser recording captured a 23 → 26 → 52 → 48 sequence, 63 birds home, the local demo bonus and level 2. ZIP verification matched all 317 files in the eight exported games.

## Eight game loadouts and optional bonus chests

- Adjusted cover crops, text and play-button feedback on the eight portal cards. Added 24 themed SVG booster treatments, stock indicators, tap feedback, hold-to-preview and shop effect text. Each title exposes small activation flags or timers to the dock. Sound effects include cue lock, scanning, tile shuffle, rewind, healing and opening a chest.
- Jelly and Mahjong now animate the actual affected pieces and tiles. Defense reports hits, actual HP recovery and freeze. Prism previews matching tiles and restores launch state. Velvet uses the shot solver for Guide and allows one purchased alignment to be reused even when stock reaches zero. Puffin, Glowcap and Sunbay show counts, area effects and per-lane effects with timers and invalid-use protection.
- Victory and retry both offer an optional, once-per-round bundle. The invitation and full preview display the configured payout. The new alpha WebP chest, glints, moving coins and theme titles are shared through the common renderer. Finished videos award through the original receipt path. Coins fly to the wallet and one icon per granted booster flies to its own slot with an amount on arrival. Local eligible/opened counters count each result once. Production ad units remain unset.
- 89 Node tests passed. Checked actual controls with Chromium, the develop-web-game client, 96 win/retry render cases with fixed results and 48 chest previews. Checked early close, completed victory and retry payouts, pause/rotation, save isolation, long-press inventory, empty-stock re-aim and keyboard shooting. WebKit loaded eight isolated exports and completed a pool reward. The real-time Puffin recording ended at level 2 with 280 coins and one reward, following 63 birds home. The eight-game reel and the full award recording include their own game audio.
- Verified 333 files in the eight standalone ZIP folders and 162 files in the portal ZIP. Device hardware and live ad traffic still require real-world validation.

## Twelve original additions alongside the existing eight

- Opened the 12 reference pages as a visitor and tested the interactions in tour-review.md. No reference code, images or audio were imported. Added original illustrations and scene plates, game-specific input, alternate layouts, sounds, themes, inventory and 50 stages per title. The final two additions are Nova Encore and Mesa Moto. The catalogue now has 20 playable games.
- Shared fixes cover multitouch, music during beat play, independent packaging and a preview comment allowlist that follows catalogue rebuilds. Corrected the timing of the reading pause and an impact sound index after browser checks.
- All 119 Node tests passed. Simulated play verified a completion path in all 600 additions. The develop-web-game client captured Petal Press and Nova Encore. The browser runs include first-match wins in three racquet sports, a successful flip, full styling and beat play, and a first-print reward retained on reload. Layout runs cover 240 result and 120 chest cases. WebKit tested 20 separate preview packages. Real phone performance, production ad traffic, revenue and retention remain unverified.

## Racket orientation and stroke alignment

- Updated Spin Harbor's grip, rubber plane, edge projection and follow-through. Removed the inverted CPU handle. Both games keep ball shadows on the court.
- Riviera Padel now keeps the same playing hand, places both hands for backhands and solves the forearm from the contact and handle. The height and depth of a return drive a lunge or crouch, and the face opens for a lob. Retained the court camera and rules.
- Added inverse projection checks for 1,233 sampled racket contacts. The browser runner now separates game time from host latency. Checked contact and recovery frames on 1400×900 and 390×844 screens and recorded two real-time rallies with sound.

## Tempest Tails cannonball feedback

- The two side arcs now launch visible iron balls. Replaced the instant Pulse with Volley, available on the button, E and Space. Added launch flashes, smoke, an airborne shadow and separate launch, hit and splash audio. Only dropped stars count toward the return.
- A first simulation showed that tying regular fire to the Volley delay made the stage 45 route fail. Kept the two timers independent and checked damage already in flight. All 50 routes then completed. New tests check delayed damage, resize, one drop per ghost, Gale, cooldown, and misses.
- All 124 Node tests passed. Inspected the develop-web-game client output and fixed-step portrait and landscape frames. Recorded the first level in Chromium, including five stars, a 100 HP return, three consumed items and the victory screen.

## 2026-12-16 · Twenty-game interaction pass
- Kept all 20 URLs, save keys, 50-stage campaigns and original art. See polish-review.md for the title-by-title reference links, test gestures, scope and guest play limitations. Retried reference pool practice, which returned to settings without a rack.
- Changed each gameplay module. Added area-share scoring, tile loupe and reveal projection, cancellable mosaic previews and combo score, twenty stamp designs with live paper drag/peel, independent hair dye and beat accuracy. Sports, action and travel changes have dedicated regression suites.
- Added chapter shortcuts, actual chapter progress on results, four activation motions, item and title-based audio accents, and optional vibration off by default. On a negative gate the lost puffins now turn into feathers immediately.
- Built all pages and packaged each title. Node passed 153 tests. Chromium passed browser, creative, studio, collection, results and booster runs. WebKit opened all 20 standalone bundles on a 375 × 667 touch viewport, including demo rewards in Velvet Eight. Distribution still needs physical-device profiling and actual ad configuration. No live ad or revenue tests.

## 2026-12-16 · Keep the results screen in the game
- Removed the home link from win and loss panels across all twenty games, including the panel restored after the video offer. Kept navigation in the portal header and Pause menu. Neither timing nor reward logic changed.
- Added browser assertions for the live result dialogs and updated the layout fixture. Checked 153 Node tests and 240 result layouts. At 793 × 808 the old icon position stayed on the win screen. Confirmed offer dismissal, replay, stage selection, demo payout and advance to level two in Petal Press, and loss, retry and Pause to Home in Puffin Rush.

## 2026-12-16 · Petal Press touch and ink
- Rebuilt the stamp rack, paper, handle movement and partial tape peel. A quick tap and a drag share the same contact, ink and lift sequence. Motion intensity responds to release velocity. Added nine material and success sounds. Kept the existing optional contact vibration setting.
- Little fox now has three impressions (390 points before bonuses on a clean print). Checked the visible contribution of every stamp and tape across all 50 prints. Corrected invisible ink in level 36 and an ineffective mask in level 41. Cached the overlap samples for instant mismatch hints at the end of a print.
- Passed 161 Node tests, the skill client, Chromium and WebKit stamp runs, Chromium creative controls and demo payout (150 to 180 to 280, stocks 3 to 4). Checked swipe cancellation, orientation changes, level 2 three-color completion and level 21 tape rollback and reverse peel. Device vibration, output latency and actual ad fill still need hardware and production testing.

## 2026-12-16 · Finfolk Bay casting and landing
- Replaced the fixed skipper, hook and instant sale with an articulated casting motion, a flexible pole, airborne trajectory, water entry, inertia, mouth contact, line tension and a lift into the boat. Kept automatic return and the multi-catch progression. Show depth in scaled metres. Added five swimming profiles and six fishing sound cues.
- Fixed stalling when dragging across the boat during retrieval, turning discontinuities at the stern and fish orientation jumps. Revised the net, separated cruising fish and faded floating prices near the live depth reading.
- Passed all 168 Node tests including 50 fishing levels and seven motion checks. Tested upgrades, reel speed, gear and sales in Chromium and WebKit, and recorded an unaccelerated browser run. Hardware frame timing and input latency remain unverified.

## 2026-12-16 · Feather Flight swing and contact
- Replaced the reused player sprite with an articulated badminton stance for both sides. A fixed-length shaft connects the hand to the string bed. Separate underarm serve, high clear, short drop, jump smash and recovery. Release the missed stroke over 240 ms after landing. Compute cork heading in projected screen coordinates.
- Added a dedicated arena and court lighting, racket detail, strike sounds, footfall and landing cues. Kept automatic positioning, optional manual movement, 50 matches and the seven-point win-by-two rule.
- Passed 178 Node tests including ten new movement tests. Verified first-match wins and level unlocks in Chromium and WebKit with touch and rotation. Reviewed recorded rallies and checked narrow sideline returns. Timing on physical phones is still unverified.

## 2026-12-16 · Nova Encore performer
- Replaced the geometric dress form with a fictional adult performer on four isolated sprite sheets. Register the wardrobe by jaw, eye line and shoe height. Cache tinted costumes and hair, with independent palettes. Added close-up fitting on hair and accessory pages and by tapping the singer or pressing Z. Stage shots, lights, eye blinks and jewel glints move during a performance.
- Reviewed 125 base combinations, moved the headphones down and fixed colour spill at the wrist, skirt and waist. Checked 15 items, both six-colour palettes, camera controls, rotation and a three-star first show in Chromium and WebKit. All 179 Node tests passed. Physical phone performance remains unmeasured.


## 2026-12-16 · In-game controls and contact pass across the 20 titles

- Adjusted the existing 20 game modules. The per-game gestures, results and limitations are in polish-review.md. Edited the English game tips and rebuilt the entry pages. First pointer audio unlock now happens before canvas handling. Geometry-sensitive gestures consume coalesced samples. The next animation frame can paint a changed input without moving the simulation clock.
- Added a readable timed Guard to Wildheart (G, .64 s effective, 3.2 s cooldown, 80% mitigation), contact-time damage and healing, and formation undo. Improved two-finger play in defense and sailing, introduced a navigable chart, fixed candy hit regions and transition buffering, and synchronized the optional performance backing track with Nova's show clock. Guard and Perfect reject insufficient remaining notes.
- Updated the five puzzle, five sport and five driving/arcade titles. In particular the shuttle court and reach were retuned for portrait play, the stamp's simulated pressure depends on dwell and travel speed, and the flock and mushroom react visibly to player movement.
- 211 Node tests passed. Chromium passed tests/browser.mjs on all 20 entries. Chromium and WebKit passed tests/live-browser.mjs at 390x844 and 1240x754. Each standalone was opened separately in WebKit at 375x667. The standalone pool break and demo reward yielded 250 coins and 4 of each booster from a fresh profile.
- Recorded seven short browser plays with the in-game audio graph at normal playback speed using automated controls. The film includes one timed block, three flight gates, three style matches and eleven perfect rhythm hits. The offline gallery has 44 decoded screenshots. No physical device, production ads, retention or independent player ratings were measured. Keep the 8125 preview running.

## 2026-12-16 · Games catalogue

- Replaced the mirrored lantern header in the source generator and its output. The catalogue now has page-specific navigation and a search for game names and genres, a cover grid with unobstructed artwork, and small-screen genre selection. All twenty play and detail links remain in their original order.
- The featured artwork selects Puffin Rush, Velvet Eight, or Mesa Moto. Gameplay opens a muted, on-demand 960×540 recording of the real canvas. No video request occurs until the user chooses to view one. The recorder uses browser input and 30 fixed steps per second.
- Read-only progress summaries never create a wallet and only mark games with cleared levels. Verified a fresh Jelly win, the level 2 label in Continue, and actual entry into level 2. Chromium and WebKit tested at 12 widths with a no-script fallback. 216 Node tests passed. No new live deployment or physical device test.

## 2026-12-16 · Guide illustrations

- Retained four gameplay guides and replaced twelve unrelated covers in the guide feed, article pages, topic cards and related reading. Added two new game captures, three existing project photographs and seven independent diagrams, with full-size social metadata and descriptive captions.
- Removed the redundant overlaid book icon and expanded the worked diagrams to their natural proportions on article pages. The keyboard photograph retains a landscape crop for the keyboard and hand.
- Chromium and WebKit decoded 16 distinct guide images and opened every article in mobile view. The Node suite passed all 216 tests. No production publishing or physical-device runs. See guide-art.md for source information.

## 2026-12-16 · Court play and shot timing

- Spin Harbor now serves from a visible palm, tosses behind the baseline, checks the projected rubber face and uses a contact-dependent bounce. A taped serve that lands on the far half is replayed with score and active assists intact.
- Feather Flight uses the serving player's score to choose the service court. High, Short and Flick start in diagonal boxes. The singles lines, tape and flight path use a shared court model. Added a 21-point game with a 30-point cap alongside the quick seven.
- Riviera Tennis defaults to clay singles with a seven-point tie-break at the existing riviera-padel.html address. The Padel selector and ?sport=padel keep the old glass court available. Save IDs, progression and the 20-title catalogue remain unchanged. Tennis adds a toss, two attempts, net lets, line tests, a curved serve, running pickups, and recovery. Two-handed strokes release the support hand on follow-through.
- 240 Node tests passed. Automated controls beat all 50 opponents without boosters in each original court game and the tennis mode. Chromium and WebKit both played the opening point in portrait, switched to landscape, won level one and opened level two. Fresh standalone builds served and started five court variants in Chromium without HTTP or runtime errors. A real-time browser recording contains 3, 5 and 5 strokes with in-game audio.
- Kept mobile assists, short matches, shared progress for alternate formats and approximate contact physics. No real-device test, production deployment or change to the demo ad provider in this pass.

## 2026-12-17 · Home and game library

- Replaced the perforated paddle artwork with a strung racket and clay court. Riviera Tennis keeps its original riviera-padel.html route, the optional glass court and existing save keys.
- Captured 20 in-game WebP stills at 960 × 540. The shared card library uses 16 of those frames and four posters. The home shelf keeps the catalogue order with four wide prints, shorter action captions and direct play links. The preview gallery supports arrows, swipes, filtered results and direct launch. The three original video previews remain on the featured games.
- Added combined game and guide search on the homepage with aliases, filters, keyboard selection and direct navigation for full game titles. Existing journal search, game filters and continue links remain available.
- Rebuilt the site. Chromium and WebKit passed home search, the gallery at 14 widths, and the library at 12 widths. A separate fresh Chromium profile opened all 20 links and matched controller ID, title and cover against the page and sharing metadata. The 240 Node tests and git diff whitespace check passed. No production deployment or physical phone test.

## 2026-12-17 · Platform discovery and reading experience

- Added a manually controlled, playable home feature and a responsive two-size Puffin Rush illustration. The light navigation, game shelf, directory, articles, topics and genre pages share the same type and spacing system.
- Published six genre pages with game-specific first moves, visible play and instruction links and one relevant guide each. Reworked the 16 guides to pair a concise answer with a picture or demonstration. All 20 game pages pair visible help with gameplay images and hand-selected related games.
- Rebuilt canonical metadata, game and article entities, share cards, RSS, sitemap and the supplemental reading list. Kept the existing production origin, game URLs, stored progress, privacy choices and demo ad configuration.
- Local checks passed on all 245 Node tests. With scripts disabled, a fresh Chromium profile reached all 56 indexable pages through links from the homepage, checked 1,879 internal links including fragments and found no duplicate HTML IDs or horizontal overflow at 320 px. Checked all 56 social image dimensions against the WebP files.
- Chromium and WebKit launched all three home recommendations through their visible controls and exercised the six categories, guide search and static fallback. No public deployment, physical phone test or external indexing verification was performed.
