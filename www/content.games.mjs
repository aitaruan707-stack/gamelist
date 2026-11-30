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
    title: 'Cozy Blocks',
    shortTitle: 'Cozy Blocks',
    category: 'Relaxing puzzle',
    genre: 'Block',
    motif: 'block',
    accent: '#3b82f6',
    tagline: 'Drag soft blocks. Clear glowing lines.',
    traits: ['Drag & drop', 'Line clears', 'Calm juice'],
    cover: 'puzzle',
    description: 'Place colorful blocks on an 8×8 board, clear full lines, and collect coins with optional thank-you doubles after every warm clear.',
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
    faq: baseFaq('Cozy Blocks')
  },
  {
    slug: 'bus-parade',
    title: 'Bus Parade',
    shortTitle: 'Bus Parade',
    category: 'Logic escape',
    genre: 'Traffic',
    motif: 'flood',
    accent: '#f59e0b',
    tagline: 'Slide buses out. Match the waiting colors.',
    traits: ['Arrow slides', 'Color queues', 'Palm breeze'],
    cover: 'puzzle',
    description: 'Slide colorful buses in arrow directions to free the exit lane and seat matching passengers waiting above—satisfying escapes with cozy rewards.',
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
    faq: baseFaq('Bus Parade')
  },
  {
    slug: 'sand-boxes',
    title: 'Sand Boxes',
    shortTitle: 'Sand Boxes',
    category: 'ASMR fill',
    genre: 'Pour',
    motif: 'flask',
    accent: '#a855f7',
    tagline: 'Pour glowing sand. Fill every box.',
    traits: ['Particle pour', 'Percent fills', 'Purple calm'],
    cover: 'sorting',
    description: 'Drag colorful boxes under a sand reservoir and fill each one to 100% with matching particles—an ASMR-like pour loop with healing settlement doubles.',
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
    faq: baseFaq('Sand Boxes')
  },
  {
    slug: 'pastel-cats',
    title: 'Pastel Cats',
    shortTitle: 'Pastel Cats',
    category: 'Cute logic',
    genre: 'Deduction',
    motif: 'nonogram',
    accent: '#fb7185',
    tagline: 'Find every cat. Keep them kind.',
    traits: ['5×5 pastel grid', 'Logic rules', 'Hearts'],
    cover: 'puzzle',
    description: 'Place tuxedo cats on a pastel 5×5 grid following gentle rules—one per color, one per row/column, never adjacent—then celebrate with soft rewards.',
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
    faq: baseFaq('Pastel Cats')
  },
  {
    slug: 'carnival-cannon',
    title: 'Carnival Cannon',
    shortTitle: 'Carnival Cannon',
    category: 'Physics play',
    genre: 'Cannon',
    motif: 'untangle',
    accent: '#ef4444',
    tagline: 'Aim soft shots. Topple toy towers.',
    traits: ['Real-ish physics', 'Toy blocks', 'Sparks'],
    cover: 'controls',
    description: 'Angle a cheerful carnival cannon and knock colorful toy stacks off the platform—juicy impacts, kind difficulty ramps, and glowing coin doubles.',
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
    faq: baseFaq('Carnival Cannon')
  },
  {
    slug: 'calm-beads',
    title: 'Calm Beads',
    shortTitle: 'Calm Beads',
    category: 'Stress relief',
    genre: 'Physics',
    motif: 'merge',
    accent: '#2563eb',
    tagline: 'Nudge shiny beads. Feel the settle.',
    traits: ['Soft physics', 'Peg fields', 'Relieve stress'],
    cover: 'controls',
    description: 'Tap to release glossy star beads into a peg field and guide them into cozy catchers—pure tactile calm with optional reward doubles.',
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
    faq: baseFaq('Calm Beads')
  },
  {
    slug: 'lantern-sudoku',
    title: 'Lantern Sudoku',
    shortTitle: 'Lantern Sudoku',
    category: 'Classic calm',
    genre: 'Sudoku',
    motif: 'binary',
    accent: '#1d4ed8',
    tagline: 'Classic nines. Softer light.',
    traits: ['Notes mode', 'Mistakes 3', 'Hints'],
    cover: 'puzzle',
    description: 'Play classic 9×9 Sudoku with lantern-garden highlighting, notes, gentle mistake limits, and healing reward moments between boards.',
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
    faq: baseFaq('Lantern Sudoku')
  },
  {
    slug: 'voxel-feast',
    title: 'Voxel Feast',
    shortTitle: 'Voxel Feast',
    category: 'Merge shooter',
    genre: 'Arcade',
    motif: 'crystal',
    accent: '#eab308',
    tagline: 'Merge turrets. Nibble voxel snacks.',
    traits: ['Merge cannons', 'Voxel bites', 'Endless fun'],
    cover: 'puzzle',
    description: 'Merge matching turret bots on a cozy grid, auto-fire into voxel snacks above, and grow your feast with healing reward pops and settlement doubles.',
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
    faq: baseFaq('Voxel Feast')
  }
];

export const GAMES = GAME_DEFS.map(withDepth);
