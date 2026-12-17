Original prompt: 这一款UI做也非常垃圾，你个傻逼

- The current preview is the block game at /games/cozy-blocks.html. Rebuilt the visual layer as Glass Garden, with a full-width workshop scene, fitted glass tiles and themed rewards.
- Existing campaign, economy, save format and URL are used by the new visual layer. Test drag and line preview, settlement and reward preview, and mobile widths.

## ImageGen prompts

Generated with the built-in ImageGen tool. The workshop uses an opaque background. The prize uses transparency.

### Workshop

Use case: stylized-concept. Asset type: full-bleed immersive backdrop for an original browser puzzle game, Glass Garden. Wide landscape 3:2. Premium hand-crafted 3D illustration of a warm botanical glass workshop at golden hour, pastel sea-green greenhouse with walnut shelving, brass mullions, small coral and honey colored square glass tesserae, pressed fern leaves, warm rays and light caustics. Spatial composition: a substantial sunlit arched glass window and soft ferns on left third, framed growing leaves and a few playful pieces in the outer lower corners, quiet dark desaturated petrol-green clean area of shadow at right-center where a live game board will sit. The left upper-mid is a light evocative real environment. Frontal cinematic framing, lovingly crafted irregularities, mint, honey, green and auburn. Design quality of a premium indie cozy game key visual with a photographer's sense of real dimensional lighting, beautifully legible depth, warm with a dark rich green base. No writing, no letters, no logo, no gaming overlay, no actual grid, no inserted UI. Luxurious but airy and deeply calming.

### Prize

Use case: stylized-concept. Asset type: transparent hero sprite for the celebration and reward overlay of an original browser block puzzle called Glass Garden. Square image. Show a single beautiful, materially believable hand-made glass terrarium prize with an open arched lid, pale sea-glass faceted wooden/brass-gilded base, a small golden tessera or coin with a pressed fern mark, a few glossy coral and teal square glass gems and soft fern sprigs spilling in a graceful radial arc. Rich amber light glows at the center, shaped warm reflections and restrained floating sparkles, high-end cozy indie game 3D illustrative rendering. Center the silhouette, leave generous breathing room around all isolated parts, transparent background including between objects, clean edges, no scenery or background plane, no text, no letters, no labels, no watermark. Tangible stained glass, brass, honey, jade, moss green and a touch of apricot.

## Verification

- Chrome browser touch input confirmed a legal four-cell footprint, an eight-cell line preview, a 140-point first clear and an emitted line animation. Reload preserved the board and score.
- Continued with real board taps through the simultaneous line clear. Local ad preview yielded 184 coins for the board in total, then advanced to Level 2. Daily gift added another 80 coins. WebKit ran the settlement and preview flow independently.
- The game skill client snapshot required local Chrome and the native frame scheduler for the DOM-based board. The final client output had the first piece selected and no captured errors. The browser-specific checks covered the full drag and reward flows.
- Ran the build, site integrity checks, game quality checks and git diff check.

## Portrait game

- In the 390×664 mobile browser viewport, CrazyGames' Block Blaster opened into an 8×8 board with a compact score area, one demonstration piece beneath it and an on-board placement animation.
- This game's portrait layout uses the viewport height and safe areas to size its board. The settings sheet links to instructions, sound and restart. The bottom dock exposes hint, undo and daily gift, while coins stay in the top row.
- The normal URL follows viewport size. The same-origin `?view=phone` preview loads the same mobile UI in a 390-pixel-wide frame on desktop. Existing scores, wallet and levels use the same storage.

## Glass Lagoon portrait refresh

The built-in ImageGen tool generated both original assets. The score-run layout uses the full-bleed water artwork and tints the neutral tile surface at runtime.

### Water backdrop

Saved as `www/assets/games/art/glass-lagoon.webp`.

Use case: stylized-concept. Production background art for an original premium cozy mobile block puzzle, portrait 2:3. A luminous, underwater-inspired fantasy lagoon at blue hour, dreamy cobalt and saturated sky blue water ripples, aquamarine edge light, and soft peach sunlight reflected across the surface. Image will be under a densely occupied playable game board, so leave CENTER 85% open and broadly luminous blue with gentle dimensional caustics, not a busy scene. At the outer edges only, a few small out-of-focus glass pebbles and softly blurred floating bokeh; a hint of defocused sandy pastel peach coral in the lower edges. Realistic refracted light, art-directed high quality 3D cozy arcade atmosphere, saturated but peaceful, premium tactile finish, layered lighting, image fills the entire canvas, no dark vignette. No text, no game UI, no grid, no game board, no character; keep the composition simple and make the light and atmosphere beautiful.

### Cut-glass tile surface

Saved as `www/assets/games/art/lagoon-glass-facet.webp`.

Use case: stylized-concept. Production sprite for an original tactile glass block puzzle. A single tile, geometrically square with gently rounded corners, thick precisely bevel-cut glass/crystal edges. Orthographic head-on view down onto its face, no tilt, completely centered, edges perfectly aligned with canvas axes, isolated on genuine transparent alpha. Neutral grayscale material only, very dark outer shadow on lower bevel, crisp white reflected light along upper bevel, luminous central silver-gray face with subtle glass caustic marbling and polished optical details, controlled restrained specular highlights. No colors. No icon, no text, no holes, no external cast shadow, no extra objects. The grayscale sprite will be tinted by runtime as several vivid jewel colors. Made to read extremely clearly at 40-pixel final scale, with a wide 14 percent bevel and a clean central face. Small evenly transparent padding at all four edges.

### Verification

- Chrome touch input in a 393×755 viewport previewed all eight cells, scored 130 for the first clear and preserved the board on reload.
- WebKit portrait runs at 320×568, 390×664 and 467×720 kept the bottom controls in view and the four-across piece fully inside its slot. The four-down piece fit at 393×755.
- The untouched legacy run was upgraded, with its best score and run ID preserved. The first three placements advanced to the second set for all 256 sampled seeds.
- Local score settlement previews passed early exit, dismiss, completion and cooldown checks. Site integrity and game quality checks passed.

## Ceramic board portrait refresh

- Portrait play now uses a single ceramic board and recessed tray. The current score has the focal point, the mode and best score flank it, and the header contains the home link, wallet and settings. Prize and daily gift dialogs share the pale ceramic and gold palette.
- The built-in ImageGen tool generated the tidal-pool environment and the project serves it as `www/assets/games/art/glass-cove.webp`.

Use case: stylized-concept. Portrait 2:3 full-bleed game environment plate for an original premium tactile sea-glass puzzle, Glass Garden. Rich, peaceful Mediterranean tidal pool seen from directly above. Art directed editorial 3D photograph, soft pale turquoise water with restrained sunlight refractions across a smooth seafoam basin. Center 85% and the upper center are smooth, quiet, mid-light blue-green, to support a full-width physical game board and dark teal title. Let a tiny rim of a warm ivory shoreline or limestone curve enter only in the far lower-right, with two small natural translucent amber and aqua sea-glass pebbles and subtle wet shadow. One small graduated sunlit glint near an edge. No horizon. Luxurious bright summer morning color grade: milky jade, light watery aqua, pearl and touches of warm coral. Clean and natural with gentle ambient occlusion. Do not imitate a game screenshot. No game board, no central object, no mist, no flowers, no interface, no symbols, no lettering, no logo, no watermark. Composition uses generous visual negative space and elegant low-contrast quiet light.

Chrome touch input previewed a full line, scored 130 and restored the same board after reload. Settings returned focus to its button after muting, and daily gift added 80 coins. WebKit kept the four-wide piece and controls in view at 320×568, 390×664 and 467×720. Local settlement covered preview cancellation, completion, persistence and cooldown. The cooldown harness allowed more timing headroom around its checkpoints on this host. The DOM game client used the host Chrome and native frame scheduler and captured the opening and selection state. Site integrity and game quality checks passed.

## Portrait button icons

The built-in ImageGen tool generated the nine original control icons. Their visible bounds were centered in a 288×288 transparent WebP atlas, saved as `www/assets/games/art/glass-cove-icons.webp`. The phone game and its reward dialogs use this single request. Hint and undo stock have compact count badges, and decorative glyphs retain their text equivalents in forced-colors mode.

Use case: stylized-concept. Create a production sprite sheet for Glass Garden, a polished mobile sea-glass puzzle game. Square canvas 3 columns by 3 rows, nine separate small control icons, on genuine transparent alpha with NO tiles, shadows between cells, frames, strokes around cells, baked backdrop, typography, symbols below, letters, or words. Strict equal mathematical 3x3 grid, centers at 1/6, 1/2, 5/6 of both dimensions. Each icon stays within central 60% of its own cell, similar optical scale, with wide empty transparent margins. EXACT order: top row left a chunky short LEFT-pointing chevron with rounded ends, center a recognizable six-lobed dark jade settings gear with round center hole, right a single thick circular warm gold coin with embossed four-point leaf sparkle and raised rim. Middle row left a recognizable upright small golden LIGHT BULB with a dark jade ribbed base (hint), center a bold dark teal counterclockwise UNDO curved arrow with ONE large head clearly pointing LEFT, right a warm golden wrapped GIFT BOX with coral-orange ribbon and two loop bow. Bottom row left a simple right-facing rounded triangular PLAY button made of solid dark emerald jade with no backdrop or surrounding disk, center two bold teal crossing SHUFFLE arrows with distinct heads, right a simple gold three-tipped KING CROWN with a broad band. Controlled stylization: collectable enamel pins, solid chunky graceful silhouettes, smooth filleted bevels, subtle ceramic glaze, one soft ivory upper-left specular and distinct darker molded lower edge, near-frontal orthographic view (no tilt). Color-match the teal charms (#17645e / #54aa93); golden charms in caramel gold, butter highlights and dark ochre edge. Consciously designed to read at 21 pixels; no tiny details, extreme gradients or bloom. Each shape sits as an isolated cutout on genuine transparent background.

Verified the icon atlas in Chrome and WebKit at 320×568, 390×664, 393×755 and 467×720. Chrome consumed one hint and one undo, opened the pouch and settings, and claimed the daily gift through the restyled controls. WebKit rendered the play icon and reward icons during the existing settlement preview scenarios. Site integrity and game quality checks passed.

The follow-up portrait pass gave the tool keys full-width active surfaces, larger icons and corner stock counters. The daily gift uses a larger icon and action surface. Touch inputs now set and release the pressed state on down, up and cancel. Chrome verified the pressed transform, cancel returned the button to rest, and hint and undo still consumed the correct inventory. WebKit verified the three portrait widths, including 320×568. Detached pixels around the packaged icon cutouts were removed and the atlas was reviewed against the button background.

## Drag and early play

- A Chrome touch replay reproduced an opening placement that failed after a 0.54-cell drift just before release. The legal preview now holds through a small drift, collects pointer updates per frame and snaps to the actual landing squares. Dragging back to the tray returns the piece without touching the board, score or selection.
- Placed tiles settle, clearing tiles briefly retain their color as they dissolve and a refilled tray visibly deals its next pieces. Audio distinguishes normal placement, a line and a chained clear. Visual movement respects reduced motion.
- Score trays 2–4 sample board-aware placements as they deal. Following the generated paths, 126 of 128 sampled second trays had a clear, up from 39. All sampled trays remained playable. Long-run shape pools, scoring values and advertising policy are preserved.
- Chrome touch replay verified nine successive placements, three tray refills, four lines, 780 points and an identical saved board after refresh. WebKit completed block campaign levels 1 and 11 through the player controls. The score reward preview passed early, dismiss, completed and cooldown cases.

## Night conservatory and Bloom tiles

- The portrait game now uses a lit conservatory, walnut-colored frame, emerald recesses and a warm gold HUD. The prize sheet uses the same material palette. The built-in ImageGen tool generated `www/assets/games/art/glass-garden-night.webp` and `www/assets/games/art/glass-garden-bloom.webp`.
- A score run earns one single-square Bloom after three cleared lines and receives it at the next refill. The meter displays the earned state before refill. Bloom state participates in save and undo, and a shuffle retains an unplayed Bloom.
- Chrome replayed nine touch moves through four lines and 780 points, reloaded the awarded tile, placed it, and restored it with undo. WebKit verified 320×568, 390×664 and 467×720 layouts plus the local settlement preview. Unit checks verified the three-line threshold, save round trip, delivery, shuffle and handling of legacy score saves.

### Conservatory prompt

Use case: stylized-concept. Mobile game portrait 2:3 environment plate for an original premium cozy tactile puzzle called Glass Garden. A real miniature glass conservatory on a summer night, eye-level camera looking straight in, warm golden amber lantern light and luminous fireflies, rich deep jade ferns, eucalyptus and dark evergreen understory, a handful of little apricot blossoms. Very shallow depth of field with convincing miniature 3D photography, warm sand gold with deep pine #102620 and bottle green, restrained soft raspberry accents. Illustrate wide pine-green negative space through the middle 85% for a game board overlay. The peripheral edges and open bottom quarter can show softly lit beautiful leaves and a hint of warm wood. At top there is a subtle warm window glow and dark contrast behind future cream lettering. Sensitive cinematic lighting with depth and warmth, softly diffused background, no excessive sparkle, no ocean or water, greenery stays in the outer edges and lower corners. Entire portrait enviroment with no text, no characters, no frame, no buttons, no interface, no game board or grid, no logo.

### Bloom tile prompt

Use case: stylized-concept. A single production sprite on true transparent alpha for a premium mobile game Glass Garden. A golden honey-colored small square hand-blown glass puzzle tile with softened corners and a thick tactile rounded bevel. Inside the transparent amber face is one perfect pale magnolia blossom with five ivory petals, center gold, and one little glint. Straight top-down view, square silhouette aligned to both axes, substantial material volume, ivory gold glint top left, darker warm amber bevel at the bottom. Designed to be legible at 28 px. Keep a very clean clear silhouette, slightly rounded square with very generous empty transparent border. No secondary objects, cast shadow, words, letters, frame or grid.

## Jelly Dusk portrait and double-clear opening

- The portrait layout puts the score and best score above a raised board, three floating pieces below it, and a compact tool row below the action cue. Shuffle has a direct score-run button. The two original starting layouts rotate and mirror from the seed and give an opening double clear. The saved lesson flag prevents a repeat tutorial, and untouched older starting boards can migrate in place.
- ImageGen generated the original backdrop and neutral jelly-face sprite. The workspace assets are `www/assets/games/art/glass-jelly-dusk.webp` and `www/assets/games/art/glass-jelly-face.webp`.

### Backdrop prompt

Use case: stylized-concept. Portrait 2:3 background key art for an original premium H5 arcade block puzzle called Jelly Dusk. A dreamy clean toy-world gradient of luminous lavender into ripe plum and warm lilac, gentle peach evening rim light. Soft-focus rounded resin pebbles in muted coral and lilac appear only far in the bottom left and bottom right corners as abstract 3D props with gentle ground shadows. The upper quarter has a broad, dark violet-blue satin region with a little sculptural peach skylight reflecting at the far edges, for white scores to remain crisp. Center 85% is quiet velvety mauve-purple with faint soft depth, unobstructed for a game board. Clean tactile 3D product photography with subtle vertical violet light gradient and gorgeous depth, fun and calm, premium modern candy toy visual, NOT a photographed outdoor setting. No horizon, no vegetation, no dark black areas, no water, no typography, no grid, no game UI, no brand, no board, no visible central objects.

### Jelly-face prompt

Use case: stylized-concept. One production texture sprite for a high-quality casual puzzle. A single square molded resin jelly tile, orthographic top-down face-on with absolutely aligned sides, square cap with moderately rounded corners, chunky molded bevel giving it very substantial thickness. Grayscale, neutral silver only for tinting in a live game, light middle-gray base with soft white broad glossy reflection upper-left, crisp rim, very dark smoothly graduated bottom bevel, a visibly convex pillowy but flat square center. Extra clean glossy sticker/toy material, avoid marble vein, glitter, prismatic caustics, bubbles, facets, surface pattern, letters or motifs. Make the 3D volume instantly legible at 28px. Perfect mathematical square, centered, no external shadows, no extra objects or frame, on true transparent alpha with 8% clear edge margin.

### Verification

Chrome touch input produced both previewed lines and 300 points while tolerating a small last-moment drift. Continued for two trays to 600 points, then reloaded and placed a Bloom. Undo restored it, shuffle retained it, and restarting kept the best score and skipped the tutorial. All 256 sampled opening seeds supported the first double clear and the complete opening tray. Local score reward preview passed early, dismiss, completed and cooldown scenarios.

WebKit verified the board, floating tray and four controls in 320×568, 390×664 and 467×720 viewports. Campaign levels 1 and 11 were cleared via the player controls. Site integrity and game quality checks passed.

## Mint toy frame, complete portrait controls and reward sheets

- The portrait playfield uses a warm apricot background, a raised mint frame, a deep-blue board and a recessed shape tray. Hint, undo and shuffle retain their state and inventory alongside the daily gift.
- The reward sheets use a purpose-made capsule and enlarged score treatment. Settings exposes the sound state as a toggle. The wallet, daily gift, no-moves prompt and replay button use the same visual materials.
- The built-in ImageGen tool generated both assets. The packed images are `www/assets/games/art/glass-arcade-icons.webp` and `www/assets/games/art/glass-arcade-prize.webp`.

### Control atlas prompt

Use case: stylized-concept. Master 3 by 3 game HUD sprite atlas for a premium pastel arcade H5 puzzle toy called Glass Garden. NINE individual pictograms, exactly evenly spaced, wide margins, all on genuinely transparent background. Strong dark blueberry/navy outline only at the natural edge of each molded object, wide lovely highlights. Product-grade orthographic front view, original stylized hard enamel or silicone keys, slightly three-dimensional, smooth sculpted material and chunky shapes readable at 24px. Fixed order row 1: a chunky navy blue LEFT chevron; a circular periwinkle six-tooth SETTINGS GEAR with an obvious open ring; a smooth gold COIN with an embossed petal mark. Row 2: a bright golden LIGHT BULB with a short blue base; a chunky blue and teal UNDO arrow curving toward the LEFT; a square warm salmon GIFT BOX with a yellow bow and ribbon. Row 3: a solid indigo right-facing triangular PLAY shape; two turquoise curved SHUFFLE arrows crossing diagonally with both heads obvious; a tiny golden CROWN with three round tips. All icons fit central 63 percent of their own tile, no bases or circles around them, no shadows outside the silhouettes, no labels or graphics on background, no text, no logos, no white sheet, no checkerboard, no frames. Strict transparent alpha, nine separately cuttable production icons. Taking visual inspiration from well-made physical children's toys and pressed resin jewelry.

### Reward capsule prompt

Use case: stylized-concept. Production center-piece sprite for an original boutique casual mobile puzzle game reward dialog, Glass Garden. A rounded squat treasure capsule made of smooth pearly coral and soft honey silicone, scalloped upper lid opens upwards, rim in buttery gold. Inside three solid gold flower-emblem tokens and two plump cool periwinkle and mint gem cubes. Soft golden glow spilling up, ivory glints, tightly composed and clearly readable from 140 pixels tall. Whimsical tactile volume and delightful material, contemporary high-end product render, warm cream rim and restrained teal details, absolutely gorgeous tidy toy silhouette. Slight 3/4 view, object centrally composed with generous transparent margins. No other props or scene, no plant, no scenery, no letters, no words, no shadow plane, no watermark. Genuine transparent alpha.

### Verification

- A highlighted guide or hint accepts a tap on any destination cell of the shape. A score combo survives one setup move. The regression fixture verified the held combo, a 150-point follow-up clear across a save round trip and expiration after two quiet turns.
- Chrome drove 18 actual touch placements, six completed trays and seven cleared lines for 1810 points. Reload restored the board. Daily gift, wallet, settings and restart opened and resolved through their player controls. WebKit verified the board and toolbar at 320×568, 390×664 and 467×720.
- A blocked-board fixture exercised score settlement and the local rewarded preview, including cancellation, completion, early eligibility and cooldown. Site integrity and game quality checks passed.
