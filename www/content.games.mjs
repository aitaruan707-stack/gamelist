/* Phase-1 cozy casual H5 catalog — healing visuals + rewarded comfort loop. */
const baseFaq = (name) => ([
  { question: `Does ${name} save progress in my browser?`, answer: 'Yes. Coins, items, level progress and soft settings stay in localStorage on this site origin until you clear site data.' },
  { question: 'What happens if I watch a thank-you moment?', answer: 'Levels 1–10 offer one glowing gift per clear. After level 10 you can receive up to two gifts per level, at least 60 seconds apart. Settlement can also double coins.' },
  { question: 'Can I play without watching?', answer: 'Yes. Every thank-you moment is optional. You can claim base rewards and keep playing at your own cozy pace.' }
]);

const COZY_DEPTH = [
  'The comfort loop is intentional: short clears, soft praise, optional thank-you moments, then another gentle round. Levels 1–10 show one reward chest per clear so new players learn the rhythm without pressure. After level 10 the board can offer up to two gifts per level, spaced at least sixty seconds apart, which keeps hourly IPU healthy while still feeling kind.',
  'Settlement doubles are designed as desire, not demand. The glowing button is beautiful on purpose—warm gold, soft pulse, magnetic praise—so watching feels like treating yourself rather than paying a toll. You can always claim the base coins and keep the cozy pace.',
  'Items such as Soft Hint, Time Ribbon, Fresh Breeze, Sunny Hammer, Pause Dew, Joy Magnet, Glow Boost and Second Chance turn stuck moments into agency. Earn them from chests or thank-you gifts, then spend them when the board asks for kindness instead of grind.',
  'Audio completes the healing layer: soft UI tones on merges and clears, a win chime on chests, and spoken encouragement that celebrates calm play. Together with glossy pieces, pastel grids and particle sparkles, the session aims for satisfy-and-stay rather than stress-and-churn.',
  'Session design targets lasting comfort: a soft first hour with generous praise, then steady mid-session gifts that keep IPU above five without shouting. Progress saves lightly in the browser so returning players reopen the same calm board, claim leftover coins, and continue the healing streak that supports sixty-five percent next-day return when the vibe stays kind.'
];

function withDepth(game) {
  return {
    ...game,
    whyIncluded: [...game.whyIncluded, COZY_DEPTH[0], COZY_DEPTH[1]],
    howToPlay: [...game.howToPlay, COZY_DEPTH[2]],
    strategyTips: [...(game.strategyTips || []), COZY_DEPTH[3], COZY_DEPTH[4]],
  };
}

const GAME_DEFS = [
  {
    slug: 'cozy-blocks',
    title: 'Relaxing Block Puzzle',
    shortTitle: 'Block Puzzle',
    category: 'Relaxing puzzle',
    genre: 'Block puzzle',
    motif: 'block',
    accent: '#3b82f6',
    tagline: 'Glossy candy blocks. Satisfying line clears.',
    traits: ['8×8 board', 'Jewel blocks', 'Mobile-ready'],
    cover: 'puzzle',
    description: 'Play a free relaxing block puzzle online: place glossy candy pieces on a deep-navy 8×8 board, clear glowing rows and columns, earn coins, and optionally double rewards with a calm thank-you moment—tuned for phone screens.',
    controlsSummary: 'Drag a piece onto the board, or tap a piece then tap a valid cell',
    relatedGuides: ['timed-vs-move-limited-puzzles', 'accessible-browser-game-settings'],
    whyIncluded: [
      'Block puzzles deliver a 30-second loop of choose → place → clear → sparkle that feels tactile without pressure timers on early levels.',
      'Cozy Blocks is our healing take: glossy pieces, soft shadows, and settlement doubles that reward calm persistence instead of rush.'
    ],
    workedMoment: {
      heading: 'A three-piece clear',
      steps: [
        'Keep the bottom rows mostly filled but leave an L-shaped gap.',
        'Drop the long bar to finish one row, then the square to finish a second.',
        'Claim coins, optionally double with a thank-you moment, and breathe into the next bag of three pieces.'
      ]
    },
    rules: [
      'You always hold three pieces. Place all three before a fresh trio arrives.',
      'Full rows or columns clear with sparkles and coins.',
      'If no piece fits, the round soft-ends—use a Second Chance item or a comfort offer to continue.'
    ],
    howToPlay: [
      'Drag any of the three pieces onto the board. Valid cells glow before you release.',
      'Clear lines to earn coins. After level 10, a mid-round booster gift can appear once, then again after 60 seconds.',
      'On settlement, choose Claim or Watch · Double the joy for twice the coins.'
    ],
    accessibilityAndControls: [
      'Large touch targets, keyboard focus on pieces (1–3) and arrow placement, and color-plus-shape piece identities.',
      'Reduced-motion mode softens particles while keeping clears readable.'
    ],
    strategyTips: [
      'Avoid checkerboarding the center; keep a flat floor for long bars.',
      'Spend Fresh Breeze only when all three pieces are truly stuck.',
      'Double settlement on big multi-line clears—those moments feel the most rewarding.'
    ],
    saveNote: 'Board bag, level, coins and items save locally under this origin.',
    faq: baseFaq('Relaxing Block Puzzle')
  },
  {
    slug: 'bus-parade',
    title: 'Color Bus Escape',
    shortTitle: 'Bus Escape',
    category: 'Traffic puzzle',
    genre: 'Parking jam',
    motif: 'flood',
    accent: '#f59e0b',
    tagline: 'Unjam colorful buses. Board matching crowds.',
    traits: ['Arrow slides', 'Color boarding', 'Beach lot'],
    cover: 'puzzle',
    description: 'Free online color bus escape: slide vans by their arrows, clear the parking jam, and board rainbow passengers waiting above—satisfying traffic logic with healing reward doubles.',
    controlsSummary: 'Tap a bus to slide it along its arrow until blocked',
    relatedGuides: ['plan-a-puzzle-route', 'sorting-puzzles'],
    whyIncluded: [
      'Traffic-out puzzles create delicious “one more try” sequencing without combat violence—perfect for a healing catalog.',
      'Bus Parade adds a color queue so every escape also feeds a cheerful boarding line.'
    ],
    workedMoment: {
      heading: 'Free the yellow first',
      steps: [
        'Scan which bus blocks the exit column.',
        'Slide side buses away until the yellow bus can exit into the boarding bay.',
        'Watch yellow passengers hop aboard, then claim your soft reward.'
      ]
    },
    rules: [
      'Each bus slides only in the direction of its roof arrow.',
      'A bus exits when it reaches the gate and matches a waiting color group.',
      'Clear the lot without trapping arrows against each other.'
    ],
    howToPlay: [
      'Tap buses to nudge them. Plan three moves ahead when the lot packs tight.',
      'Use Joy Magnet or Fresh Breeze from thank-you gifts when the grid locks.',
      'Finish the level chest, then optionally double coins.'
    ],
    accessibilityAndControls: [
      'Arrow glyphs plus colors; keyboard focus cycles buses with Enter to slide.',
      'High-contrast mode strengthens dashed parking lines.'
    ],
    strategyTips: [
      'Exit-priority beats random slides—always free a bus that feeds the current queue color.',
      'Leave one empty bay as a turnaround whenever possible.'
    ],
    saveNote: 'Level index and wallet state save locally.',
    faq: baseFaq('Color Bus Escape')
  },
  {
    slug: 'sand-boxes',
    title: 'Fill Every Box',
    shortTitle: 'Fill Boxes',
    category: 'ASMR fill',
    genre: 'Sand pour',
    motif: 'flask',
    accent: '#a855f7',
    tagline: 'Pour glowing sand. Fill every box.',
    traits: ['Particle pour', 'Percent fills', 'Satisfying ASMR'],
    cover: 'sorting',
    description: 'ASMR sand fill puzzle online: pour layered particles into matching boxes until every tray hits 100%, then claim coins or watch to double—calm, tactile, browser-ready.',
    controlsSummary: 'Drag a box under the stream, or tap a box slot',
    relatedGuides: ['sorting-puzzles', 'browser-game-save-data'],
    whyIncluded: [
      'Pour-and-fill games deliver continuous micro-feedback—the percentage climb is inherently soothing.',
      'Sand Boxes pairs that ASMR pour with Zupilo’s soft reward cadence.'
    ],
    workedMoment: {
      heading: 'One color at a time',
      steps: [
        'Slide the green box under the active spout.',
        'Hold until 100%, then swap to red before the reservoir layer changes.',
        'Clear all boxes and open the treasure glow.'
      ]
    },
    rules: [
      'Only the matching sand color fills a box.',
      'A box completes at 100% and locks with a chime.',
      'Spill mismatch sand wastes a little time—swap boxes sooner.'
    ],
    howToPlay: [
      'Watch the reservoir layers. Drag the matching box beneath the pour.',
      'After level 10, a Pause Dew gift may appear mid-fill and again after 60 seconds.',
      'Settlement lets you double coins for finishing every box.'
    ],
    accessibilityAndControls: [
      'Boxes labeled with color names; keyboard slots 1–4 select boxes.',
      'Particles respect reduced-motion preferences.'
    ],
    strategyTips: [
      'Pre-position the next color beside the spout.',
      'Use Freeze if a layer is about to swap before you finish.'
    ],
    saveNote: 'Fill progress and wallet save locally.',
    faq: baseFaq('Fill Every Box')
  },
  {
    slug: 'pastel-cats',
    title: 'Find the Cats',
    shortTitle: 'Find Cats',
    category: 'Cute logic',
    genre: 'Cat puzzle',
    motif: 'nonogram',
    accent: '#fb7185',
    tagline: 'Find the cats. Soft pastel logic.',
    traits: ['5×5 pastel grid', 'Healing deduction', 'Hearts'],
    cover: 'puzzle',
    description: 'Find the cats puzzle online: place tuxedo cats on a pastel 5×5 board with gentle rules—one per row and column, never adjacent—then enjoy soft praise and optional reward doubles.',
    controlsSummary: 'Tap a cell to place or remove a cat',
    relatedGuides: ['plan-a-puzzle-route', 'accessible-browser-game-settings'],
    whyIncluded: [
      'Logic cat grids feel premium when the art is cute and the rules stay readable in three chips.',
      'Pastel Cats is our healing deduction board for short, smile-sized sessions.'
    ],
    workedMoment: {
      heading: 'Lock the corners first',
      steps: [
        'If a rule says one per color, mark impossible pastels with a soft X.',
        'Place the first cat where a row and color constraint meet.',
        'Finish 1/5 → 5/5, then open the warm chest.'
      ]
    },
    rules: [
      'Place exactly one cat per required color when that rule is active.',
      'Often: one cat per row and column.',
      'Cats cannot sit in adjacent cells (including diagonals on harder levels).'
    ],
    howToPlay: [
      'Read the three rule chips. Tap cells to place cats; tap again to clear.',
      'Soft Hint highlights a safe cell when you spend a hint item or thank-you gift.',
      'Clear the board to settle coins with an optional double.'
    ],
    accessibilityAndControls: [
      'Cats are illustrated plus labeled; rules stay visible as large chips.',
      'Screen-reader text announces row, column and color.'
    ],
    strategyTips: [
      'Pencil marks (long-press) help before committing.',
      'Never guess early—constraints usually force a unique cell.'
    ],
    saveNote: 'Puzzle index and hearts save locally.',
    faq: baseFaq('Find the Cats')
  },
  {
    slug: 'carnival-cannon',
    title: 'Carnival Physics Cannon',
    shortTitle: 'Physics Cannon',
    category: 'Physics play',
    genre: 'Knockdown',
    motif: 'untangle',
    accent: '#ef4444',
    tagline: 'Real physics toys. Topple the tower.',
    traits: ['Arcade physics', 'Toy blocks', 'Spark juice'],
    cover: 'controls',
    description: 'Carnival physics cannon online: aim, fire, and topple colorful toy towers with juicy sparks—satisfying knockdown play plus healing coin doubles in your browser.',
    controlsSummary: 'Drag to aim, release to fire',
    relatedGuides: ['timed-vs-move-limited-puzzles', 'browser-game-lag'],
    whyIncluded: [
      'Physics toys create spectacular feedback from simple input—ideal for “爽感” without darkness.',
      'Carnival Cannon keeps the fairground bright and the rewards cozy.'
    ],
    workedMoment: {
      heading: 'Clip the support',
      steps: [
        'Aim low at the orange pillar instead of the top cones.',
        'One clean hit topples the star planks.',
        'Collect coins for blocks cleared past the grass line.'
      ]
    },
    rules: [
      'You get a limited number of shots per level.',
      'Blocks that fall below the platform count as cleared.',
      'Clear the quota before shots run out.'
    ],
    howToPlay: [
      'Drag back to charge angle and power. Release to fire.',
      'Watch thank-you gifts for extra shots after level 10 (60s spacing).',
      'Double settlement when the tower crashes beautifully.'
    ],
    accessibilityAndControls: [
      'Keyboard: arrows aim, Space fires.',
      'High contrast strengthens block outlines.'
    ],
    strategyTips: [
      'Support columns beat decorative cones.',
      'Save a strong shot for the last stubborn plank.'
    ],
    saveNote: 'Level and wallet save locally.',
    faq: baseFaq('Carnival Physics Cannon')
  },
  {
    slug: 'calm-beads',
    title: 'Calm Bead Drop',
    shortTitle: 'Bead Drop',
    category: 'Stress relief',
    genre: 'Bead physics',
    motif: 'merge',
    accent: '#2563eb',
    tagline: 'Drop shiny beads. Relieve stress.',
    traits: ['Soft physics', 'Peg fields', 'ASMR settle'],
    cover: 'controls',
    description: 'Free calm bead drop online: release glossy star beads through pegs, catch the settle, and breathe—stress-relief physics with optional thank-you reward doubles.',
    controlsSummary: 'Tap or press Space to drop the next bead',
    relatedGuides: ['accessible-browser-game-settings', 'browser-game-lag'],
    whyIncluded: [
      'Bead-drop toys are visual ASMR: collisions, rolls, and catches without failure shame on early boards.',
      'Calm Beads exists to lower shoulders and still feed the comfort economy lightly.'
    ],
    workedMoment: {
      heading: 'Drop on the open lane',
      steps: [
        'Wait until pegs leave a center gap.',
        'Drop two beads in rhythm so they bank into the star cup.',
        'Fill the cup meter and glow into settlement.'
      ]
    },
    rules: [
      'Drop beads before the move counter hits zero.',
      'Beads that enter star cups score points and coins.',
      'Missed beads recycle softly—no hard game over on early levels.'
    ],
    howToPlay: [
      'Tap to drop. Watch bounce chains into cups.',
      'Glow Boost items raise coin payouts after clears.',
      'Double coins on settlement when you want extra warmth.'
    ],
    accessibilityAndControls: [
      'Large drop button; Spacebar supported.',
      'Reduced motion lessens trail streaks.'
    ],
    strategyTips: [
      'Rhythm drops beat spam drops.',
      'Use Pause Dew if you need to study the peg layout.'
    ],
    saveNote: 'Score bests and wallet save locally.',
    faq: baseFaq('Calm Bead Drop')
  },
  {
    slug: 'lantern-sudoku',
    title: 'Classic Lantern Sudoku',
    shortTitle: 'Sudoku',
    category: 'Classic calm',
    genre: 'Sudoku',
    motif: 'binary',
    accent: '#1d4ed8',
    tagline: 'Enjoy classic Sudoku. Soft lantern light.',
    traits: ['Notes mode', 'Row highlight', 'Hints'],
    cover: 'puzzle',
    description: 'Play classic Sudoku online free: 9×9 grids with row, column and box highlights, notes, hints, and calm reward doubles between boards—built for focus without noise.',
    controlsSummary: 'Select a cell, then tap 1–9 or use the number row',
    relatedGuides: ['plan-a-puzzle-route', 'keyboard-controls-not-working'],
    whyIncluded: [
      'Sudoku remains a high-retention evergreen when UI highlights rows, columns and boxes clearly.',
      'Lantern Sudoku wraps that classic loop in Zupilo’s thank-you reward model.'
    ],
    workedMoment: {
      heading: 'Naked single',
      steps: [
        'Select an empty cell whose row, column and box leave only one digit.',
        'Place it, watch highlights breathe, and continue.',
        'Finish the grid for coins and an optional double.'
      ]
    },
    rules: [
      'Digits 1–9 appear once per row, column and 3×3 box.',
      'Three mistakes soft-end the board unless you continue.',
      'Notes mode pencils candidate digits.'
    ],
    howToPlay: [
      'Tap a cell, then a number. Toggle Notes for candidates.',
      'Hints spend items or come from thank-you gifts.',
      'Clear → chest → optional double.'
    ],
    accessibilityAndControls: [
      'Full keyboard: arrows move, digits place, N toggles notes.',
      'Selected house highlighting aids scanning.'
    ],
    strategyTips: [
      'Scan boxes before rows when stuck.',
      'Use notes early on hard boards; clean them as you go.'
    ],
    saveNote: 'Board, notes and mistakes save locally.',
    faq: baseFaq('Classic Lantern Sudoku')
  },
  {
    slug: 'voxel-feast',
    title: 'Voxel Burger Merge',
    shortTitle: 'Voxel Merge',
    category: 'Merge shooter',
    genre: 'Merge defense',
    motif: 'crystal',
    accent: '#eab308',
    tagline: 'Merge turrets. Shred voxel snacks.',
    traits: ['Merge cannons', 'Voxel destroy', 'Endless fun'],
    cover: 'puzzle',
    description: 'Voxel burger merge shooter online: combine numbered turrets, fire glowing beams into voxel snacks, and clear crumbly cubes—arcade merge fun with cozy reward doubles.',
    controlsSummary: 'Drag bots to merge matches; auto-fire handles the snack',
    relatedGuides: ['timed-vs-move-limited-puzzles', 'sorting-puzzles'],
    whyIncluded: [
      'Merge-and-shoot loops combine collection dopamine with spectacle—voxel crumbs sell the juice.',
      'Voxel Feast keeps the tone playful and kid-bright while feeding IPU-friendly comfort offers.'
    ],
    workedMoment: {
      heading: 'Merge to 50',
      steps: [
        'Drag two 25 bots together to make a 50 turret.',
        'Park it under the snack and watch cubes chip away.',
        'When the snack breaks, collect coins and celebrate.'
      ]
    },
    rules: [
      'Merge two identical numbers to upgrade a turret.',
      'Turrets fire automatically at the voxel snack.',
      'Fill the grid without moves and the snack wins—unless you continue.'
    ],
    howToPlay: [
      'Drag bots onto matches. Keep a lane clear for new spawns.',
      'After level 10, booster gifts can land twice per stage (≥60s apart).',
      'Double settlement after each snack defeat.'
    ],
    accessibilityAndControls: [
      'Numbers plus colors on bots; drag or tap-select then tap-target.',
      'Firing intensity respects reduced motion.'
    ],
    strategyTips: [
      'Merge near the front row so upgraded turrets shoot sooner.',
      'Don’t fill every cell—spawns need space.'
    ],
    saveNote: 'Turret grid and wallet save locally.',
    faq: baseFaq('Voxel Burger Merge')
  },
  {
    slug: 'dog-maze',
    title: 'Dog Maze Challenge',
    shortTitle: 'Dog Maze',
    category: 'Maze calm',
    genre: 'Maze drawing',
    motif: 'nonogram',
    accent: '#92400e',
    tagline: 'Draw through the puppy maze. Challenge yourself.',
    traits: ['Dog silhouette', 'Trail tracing', 'Super Hard tiers'],
    cover: 'puzzle',
    description: 'Free dog maze challenge online: trace a path through a puppy-shaped line maze, mind the walls, and chase the curled tail—zen maze focus with optional thank-you reward doubles.',
    controlsSummary: 'Press and drag inside the maze to draw your trail',
    relatedGuides: ['plan-a-puzzle-route', 'accessible-browser-game-settings'],
    whyIncluded: [
      'Maze tracing is pure flow: one clear start, one clear goal, and the reward is the quiet focus itself.',
      'The dog silhouette turns a line puzzle into a character moment, perfect for short healing sessions.'
    ],
    workedMoment: {
      heading: 'Follow the open corridor',
      steps: [
        'Start at the ear dot and drag slowly along the open corridor.',
        'When a corridor branches, favor the path that keeps the tail in sight.',
        'Reach the tail star to settle coins and breathe into the next puppy.'
      ]
    },
    rules: [
      'Drag to draw your trail from the ear dot to the tail star.',
      'Pushing into a wall costs one of three blue drops.',
      'Clear the maze before your drops run out.'
    ],
    howToPlay: [
      'Press on the blue start dot and drag through the maze corridors.',
      'Use the hint bulb when you climb into a dead end.',
      'Finish the maze for coins, then optionally double with a thank-you moment.'
    ],
    accessibilityAndControls: [
      'Trail plus drop icons; keyboard arrows nudge the cursor along corridors.',
      'Reduced motion softens wall flashes while keeping the trail readable.'
    ],
    strategyTips: [
      'Keep your line centered in corridors so turns feel obvious.',
      'Backtrack along your own trail when a dead end approaches.',
      'Hunt for the shortest curve toward the curled tail.'
    ],
    saveNote: 'Maze level, drops and wallet save locally.',
    faq: baseFaq('Dog Maze Challenge')
  },
  {
    slug: 'jigsaw-cards',
    title: 'Jigsaw Card Puzzle',
    shortTitle: 'Jigsaw Cards',
    category: 'Jigsaw calm',
    genre: 'Tile swap',
    motif: 'flood',
    accent: '#065f46',
    tagline: 'Swap vintage tiles. Reveal the picture.',
    traits: ['30 tiles', 'Card-back reveal', 'Tap-to-swap'],
    cover: 'sorting',
    description: 'Play Jigsaw Card Puzzle free online: swap vintage picture tiles on green felt until the collage clicks together—calm, nostalgic, and browser-ready with optional reward doubles.',
    controlsSummary: 'Tap a tile, then tap its partner to swap',
    relatedGuides: ['sorting-puzzles', 'browser-game-save-data'],
    whyIncluded: [
      'Picture assembly delivers a slow, satisfying reveal—each swap is a tiny click of recognition.',
      'The card-back deck and green felt keep the table cozy while the collage does the storytelling.'
    ],
    workedMoment: {
      heading: 'Fix one row at a time',
      steps: [
        'Peek at the full picture, then start with the top-left corner tile.',
        'Swap it home and watch the card back flip away.',
        'Work left to right until all thirty tiles settle.'
      ]
    },
    rules: [
      'Tap two tiles to swap their places.',
      'Tiles turned over from card backs count as placed when they land home.',
      'The picture is complete when every tile is in its home cell.'
    ],
    howToPlay: [
      'Tap one tile, then another, to swap them.',
      'Use Peek when you lose the picture in your mind.',
      'Complete the collage for coins and an optional double.'
    ],
    accessibilityAndControls: [
      'Tiles labeled by position; keyboard Tab moves and Enter swaps.',
      'High contrast strengthens tile borders for scanning.'
    ],
    strategyTips: [
      'Finish edges before middles—they anchor the picture.',
      'Correct placements clear their gold outline, so sweep for glow.',
      'Use Hint sparingly; each one fixes exactly one tile.'
    ],
    saveNote: 'Tile order, level and wallet save locally.',
    faq: baseFaq('Jigsaw Card Puzzle')
  }
];

export const GAMES = GAME_DEFS.map(withDepth);
