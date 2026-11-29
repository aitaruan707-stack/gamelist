/* Curated original & permissive-licensed browser puzzle games for Zupilo. */
export const GAMES = [
  {
    slug: 'color-flask-sort',
    title: 'Color Flask Sort',
    shortTitle: 'Color Flask Sort',
    category: 'Sorting & match',
    genre: 'Puzzle',
    motif: 'flask',
    accent: '#7c3aed',
    tagline: "One empty flask decides the whole board.",
    traits: ["24 solvable levels", "BFS hints", "Color-letter layers"],
    cover: 'sorting',
    description: 'Pour matching layers between glass flasks using one spare space at a time across 24 solvable boards.',
    controlsSummary: 'Click or tap two flasks, or use keys 1–8',
    relatedGuides: ['sorting-puzzles', 'browser-game-save-data'],
    whyIncluded: [
      "Sorting puzzles make scarcity visible. An empty flask is not decoration—it is the only place a trapped color can move before you spend it on something tidy but useless.",
      "We host Color Flask Sort so readers of our empty-bottle guide can practice the same idea on a live board: protect space, name the next color, then pour."
    ],
    workedMoment: {
      heading: "A three-pour rescue",
      steps: [
        "Start with flask A showing blue over red, flask B red over blue, and two empty flasks C and D.",
        "Pour blue from A into C. A now exposes red; pour B’s top red onto A so A becomes a clean red stack.",
        "Blue in B can now join the blue in C. You finished both colors and never needed D—the spare flask stayed available for a harder board."
      ]
    },
    rules: [
      'Each flask holds up to four color layers from bottom to top.',
      'You can pour the top contiguous matching color into an empty flask or onto the same top color if room remains.',
      'Complete every non-empty flask with four matching layers to clear the level.'
    ],
    howToPlay: [
      'Select a source flask to lift its top color group, then select a valid target flask. Legal destinations highlight gently so you can inspect options before committing.',
      'Early levels start with four or five flasks to teach space management. Later boards expand to eight flasks with tightly interleaved bottom layers where spending an empty flask too early locks up the board.',
      'Use Undo at any point to rewind one pour, or press Hint to highlight a verified shortest-path next transfer calculated by our board solver.'
    ],
    accessibilityAndControls: [
      'Pointer and touch players simply tap source then target. Keyboard players can Tab to any flask, press Enter or Space, or tap number keys 1 through 8 to select flasks directly without dragging.',
      'Every color layer carries a subtle letter marker (A–F) in addition to distinct hues so color-vision differences never block play.'
    ],
    strategyTips: [
      'Protect at least one empty flask until you know which bottom color your next two pours will uncover.',
      'Avoid splitting an already clean pair into an empty flask unless the split immediately frees a trapped third color.',
      'Read our worked sorting guide on why keeping one empty bottle controls the whole board.'
    ],
    saveNote: 'Completed levels and your active board state are saved in your browser’s localStorage under this site origin.',
    faq: [
      { question: 'Is every level in Color Flask Sort guaranteed to be solvable?', answer: 'Yes. Every built-in level is verified against a breadth-first move search before inclusion, and the Hint button uses the same solver logic.' },
      { question: 'Does Undo reset my progress?', answer: 'No. Undo steps backward through your move history inside the current level without erasing previously unlocked levels.' },
      { question: 'Can I replay earlier levels?', answer: 'Yes. Open the level selector above the board to jump to any unlocked level or replay level 1 for practice.' }
    ]
  },
  {
    slug: 'zero-oh-no',
    title: '0h n0 Line Sight',
    shortTitle: '0h n0 Line Sight',
    category: 'Logic grid',
    genre: 'Logic',
    motif: 'sight',
    accent: '#5b4bd6',
    tagline: "Count what a number can still see.",
    traits: ["4×4–6×6 grids", "Unique solutions", "Check & Hint"],
    cover: 'puzzles',
    description: 'Deduce blue dots and red walls on a clean grid so every numbered tile sees the exact count in four directions.',
    controlsSummary: 'Click or tap cells to cycle, arrows + Space to mark',
    relatedGuides: ['plan-a-puzzle-route', 'timed-vs-move-limited-puzzles'],
    whyIncluded: [
      "Line-of-sight puzzles reward reading the board before guessing. A clue that already sees enough blues forces red walls; a clue that cannot reach enough blues forces more blue dots.",
      "0h n0 Line Sight pairs with our route-planning and move-budget guides: each mark spends information, and early wrong walls close paths you needed later."
    ],
    workedMoment: {
      heading: "Cap a finished clue",
      steps: [
        "Find a numbered blue that already sees exactly as many blues as its digit.",
        "Every open cell continuing that row or column must become a red wall—otherwise the count would rise.",
        "Those new walls often create short corridors that force the next clue’s blues without guessing."
      ]
    },
    rules: [
      'Every numbered blue circle must see that exact total of blue circles horizontally and vertically before hitting a red wall or the board edge.',
      'Red circles block line of sight immediately; blue circles extend it.',
      'Every blank cell must become either blue or red, with no numbered circle seeing zero.'
    ],
    howToPlay: [
      'Tap or click an empty square once to place a blue dot, twice to place a red blocker, and a third time to clear it back to empty. Locked clue numbers stay fixed throughout the round.',
      'Start from large clues or clues near board edges where only one direction has enough open squares. When a numbered dot already sees its required count of blue dots, every remaining open neighbor along its sightlines must be red.',
      'Choose 4×4 for quick warm-ups, 5×5 for standard deduction, or 6×6 for multi-row chains. Press Hint for one logical next step rather than a blind guess.'
    ],
    accessibilityAndControls: [
      'On desktop, click the grid to focus it, move with Arrow keys, and press Space or Enter to cycle the highlighted square. Arrow keys only capture scrolling while focus rests inside the board.',
      'Blue dots and red blockers differ by both shape/symbol and contrast so clues remain legible without relying solely on color.'
    ],
    strategyTips: [
      'Lock in easy red blockers first: as soon as a clue already touches its target blue count, cap every open end of its row and column.',
      'Check maximum reach: if one direction alone cannot supply enough blue dots, the remaining cells in the opposite direction must be blue.',
      'Compare how deterministic deduction compares with time pressure in our timed vs move-limited puzzle guide.'
    ],
    saveNote: 'Your solved puzzle count per grid size is saved locally in localStorage; clearing site storage resets those counters.',
    faq: [
      { question: 'Do diagonal neighbors count toward a clue’s line of sight?', answer: 'No. Line of sight only travels orthogonally up, down, left and right until it reaches a red blocker or the edge of the grid.' },
      { question: 'Can a puzzle require guessing?', answer: 'No. Every board is generated from a complete valid layout and thinned only along determinable clues.' },
      { question: 'What does Check do if I get stuck?', answer: 'Check compares your filled cells against the rules and highlights any clue that currently sees too many blue dots or too little open space.' }
    ]
  },
  {
    slug: 'binary-balance',
    title: '0h h1 Binary Balance',
    shortTitle: '0h h1 Binary Balance',
    category: 'Logic grid',
    genre: 'Logic',
    motif: 'binary',
    accent: '#c9a227',
    tagline: "No triples. Equal counts. Unique lines.",
    traits: ["Even grids", "Moon & sun marks", "Rule-based hints"],
    cover: 'puzzles',
    description: 'Fill every square with lavender or gold tiles using three crisp rules: no triples, equal counts, and unique lines.',
    controlsSummary: 'Click or tap tiles, or use Arrow keys + Space',
    relatedGuides: ['timed-vs-move-limited-puzzles', 'accessible-browser-game-settings'],
    whyIncluded: [
      "Binary Balance is a quiet deduction board: three crisp rules replace noise. Players who like accessible contrast and keyboard play get sun/moon markers plus Arrow + Space controls.",
      "It sits beside our timed-versus-move-limited guide because there is no clock—only constraints that grow stricter as the grid fills."
    ],
    workedMoment: {
      heading: "From a pair to a forced end",
      steps: [
        "Two lavender tiles side by side force gold on both ends of that run.",
        "If a row already holds half its lavenders, every remaining empty cell in that row must be gold.",
        "Compare nearly finished rows: the uniqueness rule forbids copying a completed row’s pattern."
      ]
    },
    rules: [
      'No row or column may contain three identical tiles side by side.',
      'Each row and each column must hold an equal number of lavender and gold tiles.',
      'No two rows may be identical, and no two columns may be identical.'
    ],
    howToPlay: [
      'Tap an empty cell to place lavender, tap again for gold, and tap a third time to clear it. Locked starting tiles carry a small lock mark and cannot be changed.',
      'Scan for pairs first: any two adjacent identical tiles force the opposite tile on both ends. Look next for sandwiches like lavender–empty–lavender, which also force the opposite color inside.',
      'Once half of a row is filled with one color, every remaining empty square in that row automatically belongs to the other color.'
    ],
    accessibilityAndControls: [
      'Each color uses a distinct emblem (moon vs sun marker) so binary pairs stay unambiguous in bright light or monochrome displays.',
      'Keyboard focus enters the grid with Tab; Arrow keys move the active cell cursor and Space cycles states.'
    ],
    strategyTips: [
      'Finish easy rows early so you can compare almost-complete rows against finished ones using the uniqueness rule.',
      'If a row lacks only one of each color and shares every filled square with a finished row, reverse the remaining two cells from the finished row.',
      'Explore comfortable visual contrast practices in our accessible browser game settings guide.'
    ],
    saveNote: 'Board state and completed puzzle counts stay in browser localStorage on your device.',
    faq: [
      { question: 'Why are board sizes always even numbers?', answer: 'Equal counts per row and column require an even grid width (4×4, 6×6, or 8×8) so each color appears the same number of times.' },
      { question: 'Does the uniqueness rule apply across rows and columns mixed together?', answer: 'No. Rows are compared only against other rows, and columns are compared only against other columns.' },
      { question: 'How does Hint help?', answer: 'Hint looks for an immediate triple-prevention, balance-completion, or contradiction move and explains the reason in the status bar.' }
    ]
  },
  {
    slug: 'garden-nonogram',
    title: 'Garden Nonogram',
    shortTitle: 'Garden Nonogram',
    category: 'Logic grid',
    genre: 'Logic',
    motif: 'nonogram',
    accent: '#6d28d9',
    tagline: "Paint by logic, not by guessing pixels.",
    traits: ["15 garden pictures", "Fill & Mark X", "5×5 to 8×8"],
    cover: 'hero',
    description: 'Reveal 15 handcrafted lantern-garden pixel pictures by following row and column run-length clues.',
    controlsSummary: 'Tap to fill or mark X, right-click to cross out',
    relatedGuides: ['touch-controls-portrait-vs-landscape', 'accessible-browser-game-settings'],
    whyIncluded: [
      "Nonograms turn run-length clues into pictures. Overlap math on large clues locks middle cells before edges—exactly the kind of patient deduction Zupilo’s control guides encourage on small phone screens.",
      "Garden Nonogram uses lantern-garden motifs so the finished picture feels at home on the journal, not like a generic stock board."
    ],
    workedMoment: {
      heading: "Overlap on an 8-wide clue of 6",
      steps: [
        "A clue of 6 on an 8-cell row always covers the middle four cells no matter how the block slides.",
        "Fill those four safely, then mark cells that cannot join any remaining run with X.",
        "X marks split long lines into smaller problems—the same “keep a wall” habit as sorting puzzles."
      ]
    },
    rules: [
      'Numbers beside each row and above each column list consecutive filled groups in exact order.',
      'At least one empty (or X-marked) square must separate separate groups in the same line.',
      'Match the exact pattern required by every row and column clue to reveal the finished picture.'
    ],
    howToPlay: [
      'Use the Fill / Mark X toggle above the board to switch between painting active squares and crossing out squares you know must remain blank. Desktop players can also right-click to toggle an X directly.',
      'Begin with clues that equal the grid width or whose sum plus separating spaces nearly fills the line. Overlapping ranges lock middle squares safely before you know the exact edges.',
      'Progress through 15 curated 5×5, 6×6, and 8×8 illustrations—from glowing lanterns and keys to owls and crescent moons.'
    ],
    accessibilityAndControls: [
      'Every clue header automatically dims once its filled runs match, giving immediate visual feedback without loud pop-ups.',
      'Full keyboard support lets you move across cells with Arrow keys, press Space to apply the current tool, and press X to cross out.'
    ],
    strategyTips: [
      'Always mark known blanks with X—crossed-out squares split long lines into smaller sub-problems just like walls.',
      'Check overlap math on large clues: in an 8-wide row, a clue of 6 always covers the middle four squares regardless of alignment.',
      'For touch accuracy on 8×8 boards in portrait mode, see our touch controls phone guide.'
    ],
    saveNote: 'Solved picture badges are stored locally in localStorage so your gallery stays unlocked across reloads.',
    faq: [
      { question: 'Do X marks have to be placed on every blank cell to win?', answer: 'No. Only the filled squares determine completion; X marks are purely a helpful deduction aid.' },
      { question: 'What happens if I paint a wrong square?', answer: 'You can undo or toggle it off anytime. Nonograms reward careful cross-checking rather than penalizing exploration.' },
      { question: 'Are clues always listed top-to-bottom and left-to-right?', answer: 'Yes. Row clues read left to right and column clues read top to bottom.' }
    ]
  },
  {
    slug: 'untangle-lines',
    title: 'Untangle Lines',
    shortTitle: 'Untangle Lines',
    category: 'Spatial & numbers',
    genre: 'Puzzle',
    motif: 'untangle',
    accent: '#db2777',
    tagline: "Drag until every crossing disappears.",
    traits: ["10 planar levels", "Live crossing count", "Keyboard nudge"],
    cover: 'controls',
    description: 'Drag glowing vertices across the canvas until zero connecting lines cross each other across 10 planar graphs.',
    controlsSummary: 'Drag vertices smoothly, or Arrow-nudge selected nodes',
    relatedGuides: ['plan-a-puzzle-route', 'touch-controls-portrait-vs-landscape'],
    whyIncluded: [
      "Untangle Lines is spatial rather than combinatorial: you rearrange a planar graph until edges stop intersecting. The live crossing counter makes progress readable without a timer.",
      "It complements route-planning guides—pulling outer triangles clear is like reserving corridor space before committing the center."
    ],
    workedMoment: {
      heading: "Clear the rim first",
      steps: [
        "Pull degree-two outer nodes outward so long chords leave the center.",
        "Watch rose edges turn lavender as crossings fall; if a move raises the count, reverse it.",
        "Park triangles on the rim and keep shared bridges in the middle instead of stretching chords across the whole canvas."
      ]
    },
    rules: [
      'Every puzzle begins with vertices arranged around a circle so multiple edges overlap.',
      'Drag vertices anywhere inside the board until every edge turns clear mint-lavender with zero crossings.',
      'All edges stay connected to their endpoints; you only change vertex positions.'
    ],
    howToPlay: [
      'Grab any glowing node with your mouse or finger and drag it to a clearer spot. Edges that still intersect another edge stay highlighted in warm rose; edges with zero intersections switch cleanly to calm lavender.',
      'Start with high-degree hub nodes or outer triangles and pull connected neighbors toward open corners. Watching the live Crossings counter drop tells you immediately when a move simplifies the graph.',
      'Ten levels scale smoothly from 5-node starter webs to 14-node planar lattices.'
    ],
    accessibilityAndControls: [
      'Pointer capture keeps dragging responsive even near canvas edges on mobile touchscreens.',
      'Keyboard users can press Tab or N/P to cycle nodes and Arrow keys to nudge the selected vertex cleanly without scrolling.'
    ],
    strategyTips: [
      'Pull degree-two or degree-three outer nodes outward first so the center hub becomes easy to read.',
      'Place triangles around the perimeter and keep shared bridges in the middle rather than crossing long chords across the whole canvas.',
      'Use Hint if one knotted corner resists—it gently moves one tangled vertex toward its guaranteed planar anchor.'
    ],
    saveNote: 'Unlocked levels and lowest-crossing snapshots remain in your local browser storage.',
    faq: [
      { question: 'Is every level guaranteed to have a zero-crossing layout?', answer: 'Yes. Each level is constructed from a verified planar layout before its vertices are scrambled onto the starting ring.' },
      { question: 'Do vertices snap to a grid?', answer: 'No. Vertices move freely anywhere inside the board margin so you have plenty of space to separate tight clusters.' },
      { question: 'Why does the crossings count sometimes jump up before going down?', answer: 'Pulling an interior node across a boundary edge briefly adds crossings until its neighbors follow it into clear space.' }
    ]
  },
  {
    slug: 'crystal-match',
    title: 'Crystal Move Match',
    shortTitle: 'Crystal Move Match',
    category: 'Sorting & match',
    genre: 'Puzzle',
    motif: 'crystal',
    accent: '#9333ea',
    tagline: "Spend moves on goals, not pretty cascades.",
    traits: ["20 move-budget levels", "No opening cascades", "Crates & goals"],
    cover: 'puzzles',
    description: 'Meet crystal collection targets on a 6×6 board under strict move budgets, without timers or randomness stress.',
    controlsSummary: 'Click or swipe two adjacent tiles, or Arrow + Enter',
    relatedGuides: ['match-3-move-budget', 'timed-vs-move-limited-puzzles'],
    whyIncluded: [
      "Match-three boards tempt cascade chasing. Crystal Move Match forces a move budget and clear color targets so each swap answers: what does this guarantee?",
      "It is the playable twin of our match-3 move-budget guide—practice counting guaranteed tiles before gambling on gravity."
    ],
    workedMoment: {
      heading: "Bank the goal, then open crates",
      steps: [
        "Read the goal pills. If you need blue crystals, ignore a red cascade that clears nothing on the list.",
        "When two blues are one swap away and a crate blocks the center, take the guaranteed blue first if the crate still stays reachable.",
        "Invalid swaps bounce free—use that to test without spending the budget."
      ]
    },
    rules: [
      'Swap any two adjacent tiles horizontally or vertically to form a line of three or more matching crystals.',
      'Each swap must create at least one valid match and spends one move from your budget.',
      'Reach every color target (and clear any crates via adjacent matches) before moves run out.'
    ],
    howToPlay: [
      'Inspect the goal pills above the board before your first swap. Making a match of a color you have already finished spends a precious move without advancing your objective.',
      'Swapping near the bottom reshuffles more of the upper board during gravity cascades, whereas swapping near the top keeps lower setups intact.',
      'Twenty deterministic levels start cleanly with no accidental opening cascades and always guarantee at least one legal opening swap.'
    ],
    accessibilityAndControls: [
      'Every crystal type combines a distinct silhouette (gem, star, leaf, drop, hex) with distinct color so tiles remain readable at any zoom.',
      'Supports click-then-click, short drag swipes, and keyboard Arrow navigation + Enter selection.'
    ],
    strategyTips: [
      'Count guaranteed target tiles before chasing speculative cascades at the bottom.',
      'Clear wooden crates early when they block central columns so gravity refills the spaces beneath.',
      'Compare move-budget planning in detail in our match-3 move budget guide.'
    ],
    saveNote: 'Your highest unlocked level and move-efficiency records save locally via localStorage.',
    faq: [
      { question: 'Why do invalid swaps bounce back without costing a move?', answer: 'Only swaps that form a match of three or more spend a move, letting you explore safely without accidental waste.' },
      { question: 'How do crates break?', answer: 'Make any match orthogonally adjacent to a crate to crack and clear it from the board.' },
      { question: 'What happens if no legal swaps exist on the board?', answer: 'The board detects a dead layout automatically and performs a free reshuffle without deducting any moves.' }
    ]
  },
  {
    slug: 'flood-color',
    title: 'Flood Garden',
    shortTitle: 'Flood Garden',
    category: 'Sorting & match',
    genre: 'Strategy',
    motif: 'flood',
    accent: '#0d9488',
    tagline: "Grow one territory until the garden is yours.",
    traits: ["8×8–12×12", "Numbered swatches", "Solver-tuned caps"],
    cover: 'sorting',
    description: 'Expand a single connected territory from the top-left corner to flood the whole garden within the move cap.',
    controlsSummary: 'Pick a swatch button, tap a board color, or press keys 1–6',
    relatedGuides: ['match-3-move-budget', 'browser-game-save-data'],
    whyIncluded: [
      "Flood Garden is a planning puzzle disguised as color picking. Each choice expands a connected region; wasting a move on your current color is disabled on purpose.",
      "Numbered swatches support color-vision accessibility and keyboard play, tying into our save-data and move-budget articles."
    ],
    workedMoment: {
      heading: "Chase the far corner",
      steps: [
        "Prefer colors that deepen toward the bottom-right rather than only painting along the top edge.",
        "Compare frontier size: a color that touches many edges of your region often beats a large but isolated pocket.",
        "Undo freely to A/B test two candidate colors before committing on larger boards."
      ]
    },
    rules: [
      'Your flooded region begins at the top-left tile and includes all orthogonally connected tiles of that same color.',
      'Choosing a new color switches your entire flooded region to that color and absorbs any adjacent matching neighbors.',
      'Convert 100% of the board within the listed move budget to win.'
    ],
    howToPlay: [
      'Pick any color swatch below the board—or tap a tile of that color directly on the grid—to flood outward from your current territory.',
      'Choosing the color your territory already has is disabled so you never waste a move by accident.',
      'Progress through 8×8, 10×10, and 12×12 boards with 5 or 6 colors and move caps tuned cleanly from solver runs.'
    ],
    accessibilityAndControls: [
      'Every swatch and tile carries a clear numeral (`1`–`6`) so you can plan moves by number as well as color, and press `1`–`6` on a keyboard.',
      'Full Undo history lets you rewind to test whether capturing a large pocket or reaching the far corner first finishes faster.'
    ],
    strategyTips: [
      'Aim toward the bottom-right diagonal rather than wrapping purely along the top edge.',
      'Use Hint to compare which next color captures the largest frontier perimeter or opens deep chains.',
      'Track local save behavior across reloads in our browser game save data guide.'
    ],
    saveNote: 'Best move scores per board size and active session state persist in localStorage.',
    faq: [
      { question: 'Do diagonal tiles merge into the flooded region?', answer: 'No. Only tiles sharing a horizontal or vertical edge with your current region are absorbed.' },
      { question: 'Can I undo if I misclick a color?', answer: 'Yes. Undo restores the exact previous board and move counter with no penalty.' },
      { question: 'How is the move cap set?', answer: 'Each generated board is solved with a lookahead planner first, and the move cap adds a fair strategic margin above that baseline.' }
    ]
  },
  {
    slug: 'block-drop',
    title: 'Block Drop',
    shortTitle: 'Block Drop',
    category: 'Spatial & numbers',
    genre: 'Arcade Puzzle',
    motif: 'block',
    accent: '#4c1d95',
    tagline: "Ghost preview, hold slot, calm arcade focus.",
    traits: ["7-bag randomizer", "Hold & ghost", "Large touch pads"],
    cover: 'keyboard',
    description: 'Place seven classic polyomino shapes on a 10×20 well with ghost previews, hold slot, and crisp touch controls.',
    controlsSummary: 'Arrows/WASD + Space on keyboard, or large touch pads below',
    relatedGuides: ['keyboard-controls-not-working', 'browser-game-lag'],
    whyIncluded: [
      "Block Drop is our keyboard-and-touch proving ground: focus must stay on the board or Arrow keys scroll the page—exactly the failure mode our keyboard guide diagnoses.",
      "We avoid trademarked names and keep a garden-night well so the arcade moment still feels like Zupilo."
    ],
    workedMoment: {
      heading: "Keep a well for the long piece",
      steps: [
        "Build a mostly flat stack with one open column reserved for the straight tetromino.",
        "Use Hold once per lock to bank an awkward piece instead of digging a hole you cannot fill.",
        "If keys scroll the page, click the board to restore focus—then continue."
      ]
    },
    rules: [
      'Guide falling four-tile blocks left, right, or rotate them to fit without leaving holes.',
      'Complete any full horizontal row across all 10 columns to clear it and earn line points.',
      'The round ends when a new shape has no room to enter at the top of the well.'
    ],
    howToPlay: [
      'Use the faint ghost outline at the bottom of the well to verify exactly where a hard drop will land before committing.',
      'Press Hold (`C` or `Shift` or the Hold button) to bank an awkward piece for later while keeping your main stack flat.',
      'Clearing multiple lines at once awards bonus points and gradually raises the drop speed across levels.'
    ],
    accessibilityAndControls: [
      'Arrow keys and Space prevent accidental page scrolling only while the game board or its touch controls have focus.',
      'On phones and tablets, spacious 48px+ tactile buttons sit directly beneath the canvas for Move, Rotate, Soft Drop, Hard Drop, and Hold.'
    ],
    strategyTips: [
      'Keep your stack relatively flat with one dedicated column clear for four-line clears.',
      'Test focus first if keys ever scroll the page—our keyboard controls troubleshooting guide shows why focus matters.',
      'Use Pause (`P`) anytime to take a break without losing your current stack.'
    ],
    saveNote: 'Your personal high score and max lines cleared are stored locally in localStorage.',
    faq: [
      { question: 'Why does holding a piece only work once per drop?', answer: 'Limiting Hold to once per locked piece prevents infinite stalling while still letting you rescue tight columns.' },
      { question: 'Is the piece sequence completely random?', answer: 'It uses a standard 7-bag shuffle so every set of seven shapes appears once before repeating, avoiding long droughts.' },
      { question: 'Why does pressing Up or Space sometimes scroll on other websites?', answer: 'When focus leaves the game canvas, the browser routes Space and Arrow keys to document scrolling. Clicking the board returns input to Block Drop.' }
    ]
  },
  {
    slug: 'slide-fifteen',
    title: '15-Tile Slide',
    shortTitle: '15-Tile Slide',
    category: 'Spatial & numbers',
    genre: 'Logic',
    motif: 'slide',
    accent: '#7e22ce',
    tagline: "Only legal slides—every scramble is solvable.",
    traits: ["3×3–5×5", "Parity-safe shuffle", "Row/column slides"],
    cover: 'saves',
    description: 'Reorder numbered tiles in 3×3, 4×4, and 5×5 frames shuffled solely via legal slides so every board is 100% solvable.',
    controlsSummary: 'Click or tap any tile in line with the gap, or use Arrow keys',
    relatedGuides: ['sorting-puzzles', 'keyboard-controls-not-working'],
    whyIncluded: [
      "Fifteen-puzzles are famous for unsolvable shuffles. Ours only applies legal slides from the solved state, then teaches the empty-space discipline shared with sorting puzzles.",
      "Families can start on 3×3; the parents’ guide pairs well with a short shared round before harder grids."
    ],
    workedMoment: {
      heading: "Lock a row without trapping the last two",
      steps: [
        "Solve the top row left to right, but stage the last two tiles carefully: place the right-hand tile via a rotation instead of sliding it home too early.",
        "Then freeze the left column the same way, shrinking the unsolved rectangle.",
        "Home-position highlights show which anchors you must not disturb."
      ]
    },
    rules: [
      'Slide tiles adjacent to the empty space until numbers read sequentially from 1 upward, with the gap at the bottom right.',
      'Clicking any tile in the same row or column as the gap slides that whole line one step smoothly.',
      'Complete the order in as few moves as possible.'
    ],
    howToPlay: [
      'Start on the 3×3 warm-up grid to learn corner rotations, then step up to the classic 4×4 fifteen-puzzle or the 5×5 marathon board.',
      'Instead of solving row-by-row blindly, lock the entire top row first, then the leftmost column, reducing the unsolved area to a smaller rectangle.',
      'Every scramble applies dozens of legal random moves backward from the solved state, eliminating the unsolvable parity inversions found in naive shuffles.'
    ],
    accessibilityAndControls: [
      'Tiles highlight subtly when they already sit in their home position, helping you track solved rows at a glance.',
      'Full keyboard arrow support moves the tile adjacent to the empty slot in the pressed direction, and Undo lets you step back out of tangled corners.'
    ],
    strategyTips: [
      'To place the last two tiles of a top row (`3` and `4`), tuck `4` in the top-right spot indirectly by staging `3` underneath `4` first.',
      'Solve top rows and left columns in order so you never disturb finished anchors.',
      'Notice how preserving working space mirrors our empty-slot advice in the sorting puzzle guide.'
    ],
    saveNote: 'Your fewest moves per grid size (3×3, 4×4, 5×5) save locally in browser localStorage.',
    faq: [
      { question: 'Can a 15-puzzle ever be mathematically unsolvable?', answer: 'Half of all arbitrary tile permutations are unsolvable, which is why this version only shuffles via legal slides from the solved board.' },
      { question: 'Can I slide multiple tiles at once?', answer: 'Yes. Tapping any tile in the same row or column as the empty space shifts all intervening tiles together toward the gap.' },
      { question: 'What does Hint show?', answer: 'Hint highlights the tile that either returns to its home track or moves you along a shorter Manhattan-distance path.' }
    ]
  },
  {
    slug: 'merge-2048',
    title: '2048 Lantern Merge',
    shortTitle: '2048 Lantern Merge',
    category: 'Spatial & numbers',
    genre: 'Puzzle',
    motif: 'merge',
    accent: '#b45309',
    tagline: "Anchor a corner. Feed the edge. Undo freely.",
    traits: ["10-step Undo", "Touch + WASD", "Local high score"],
    cover: 'browser',
    description: 'Slide and merge matching power-of-two tiles on a 4×4 board with 10-step Undo and smooth touch/keyboard play.',
    controlsSummary: 'Swipe on board, tap direction buttons, or use Arrow / WASD keys',
    relatedGuides: ['keyboard-controls-not-working', 'browser-game-save-data'],
    whyIncluded: [
      "Lantern Merge is a familiar merge board with Zupilo’s palette and a deep Undo buffer so accidental swipes do not punish mobile players.",
      "It demonstrates localStorage saves in practice—high scores and mid-run boards stay on-device, matching our save-data guide."
    ],
    workedMoment: {
      heading: "Protect the corner anchor",
      steps: [
        "Pick one home corner and avoid the opposite direction unless the board forces you.",
        "Keep the anchor edge filled so a random spawn cannot knock the highest tile out of place.",
        "If a swipe goes wrong, Undo within the ten-step buffer before the board collapses."
      ]
    },
    rules: [
      'Every slide shifts all tiles as far as possible in one direction; equal adjacent tiles merge into their sum.',
      'Each valid slide spawns one new 2 (90%) or 4 (10%) tile in an empty square.',
      'Reach the 2048 tile to win—or keep merging toward higher scores.'
    ],
    howToPlay: [
      'Slide up, down, left, or right using keyboard arrows, WASD, touchscreen swipes inside the board, or the four directional buttons underneath.',
      'Each tile merges at most once per turn so chains stay predictable. Keep your highest tile anchored in one corner and feed descending values along that edge.',
      'Up to 10 recent moves stay in the Undo buffer so you can recover from an accidental wrong-direction swipe.'
    ],
    accessibilityAndControls: [
      'Large directional buttons beneath the board make one-handed mobile play reliable even without swiping.',
      'Every tile tier adjusts both background hue and font contrast automatically for crisp readability.'
    ],
    strategyTips: [
      'Pick one home corner (such as bottom-left) and avoid pressing the opposite direction unless forced.',
      'Keep your anchor row completely filled with four tiles so a random spawn never knocks your largest tile out of its corner.',
      'Check our save-data guide to understand how high scores and mid-game boards persist across browser reloads.'
    ],
    saveNote: 'Your current board, score, and all-time best score persist in localStorage on your browser.',
    faq: [
      { question: 'What happens after I create a 2048 tile?', answer: 'A celebration banner appears letting you choose either to continue chasing 4096+ or start a fresh board.' },
      { question: 'Why didn’t a new tile spawn when I pressed a direction?', answer: 'If no tile could move or merge in that direction, the turn is ignored and no new tile spawns.' },
      { question: 'How many moves can Undo rewind?', answer: 'Undo keeps up to 10 previous turns for the current run.' }
    ]
  }
];
