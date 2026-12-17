/* Evergreen notes. Examples describe their rules directly, independent of any game library. */
export const ARTICLES = [
  {
    slug: 'sorting-puzzles',
    topic: 'Puzzle mechanics',
    title: 'Why keep an empty bottle in sorting puzzles?',
    description: 'Follow two bottle-sorting examples to see which moves open a route and which leave every bottle blocked.',
    art: 'space',
    sections: [
      ['Set up the board', [
        'Picture four two-slot bottles. Read each bottle from top to bottom: A = blue over red; B = red over blue; C = empty; D = empty. For this example, you can move a top piece into an empty bottle or onto a matching color, provided there is room. Real games may pour whole runs at once; the reasoning below is about what stays reachable.',
      ]],
      ['Make space, then use what you exposed', [
        'Move blue from A to C. This leaves one red in A, so move the top red from B into A. A is complete. Blue is now exposed in B and can join the blue in C. You finished both colors without ever using D.',
        'Starting with red from B into C also works. The useful observation is what the first move exposes and where that new piece can go. A visually tidy move that exposes a color with no legal destination does not make the same progress.',
      ]],
      ['Use the habit on a harder board', [
        'Before borrowing your last empty slot, name the next two moves. Which color becomes exposed? Which container can accept it after the first move? If the answer to either is unclear, test another starting piece before spending the slot. In tile and stack games, apply the same question to the spare tray cells instead of the spare bottle.',
      ]],
    ],
  },
  {
    slug: 'match-3-move-budget',
    topic: 'Puzzle mechanics',
    title: 'How to choose a match when moves are limited',
    description: 'Compare goal progress, setup moves and possible cascades before spending your last few swaps.',
    art: 'match',
    sections: [
      ['Read the goal before the board', [
        'Suppose the goal is six blue tiles and two crates, with four moves left. A red match can be completely legal and still make no visible progress. First mark where blue tiles are one swap away from a match and which rows or columns can reach a crate. Check the game’s rules: some crates need an adjacent match, others need a direct hit.',
      ]],
      ['Compare the same choices under different goals', [
        'If one swap clears three blue tiles away from both crates and another reliably opens a crate but clears no blue, neither move automatically wins. Look for a second blue match you can make later. If the board offers two independent blue matches, taking the crate first may keep both available. If all your blue tiles are in one region that a cascade could scramble, bank the guaranteed blue match first.',
        'A match at the bottom changes more of the board in a downward-gravity game. That’s useful when you need a fresh layout. When you already see the exact swap you need next, changing less of the board can be the better move.',
      ]],
      ['A two-question check', [
        'Ask: what does this move guarantee, and what could it destroy? Count guaranteed goal progress first. Treat lucky cascades and new tiles as upside rather than as part of the plan.',
      ]],
    ],
  },
  {
    slug: 'touch-controls-portrait-vs-landscape',
    topic: 'Controls & devices',
    title: 'How to check touch controls on your phone',
    description: 'Compare taps, drags and swipes, then check which screen orientation keeps the controls within reach.',
    art: 'touch',
    sections: [
      ['Try the three inputs separately', [
        'Tap a stationary target first, then repeat near the bottom of the screen. Drag an object slowly and lift your finger before it reaches the intended destination. Finally, try one short swipe and one long swipe. This tells you whether the game follows your finger, reacts only on release, or treats motion as a direction command.',
      ]],
      ['Move your grip before rotating', [
        'A vertical game can still require two hands if its frequent buttons sit on opposite sides. A wide game can be comfortable with one finger if the board is mostly passive. Hold the phone as you normally would and note which actions you can repeat without shifting your grip.',
        'At the screen edges, system gestures and page scrolling can compete with the game. Restart a drag closer to the center or use the game’s own fullscreen control when available. Test one round in the new layout before relying on it.',
      ]],
      ['Don’t assume mouse and keyboard do the same thing', [
        'A click often substitutes for a tap, but dragging and swipe speed may behave differently. For keyboard play, look for a controls panel. A single working arrow key does not tell you how the game handles focus, repeated presses or alternative bindings.',
      ]],
    ],
  },
  {
    slug: 'are-free-browser-games-safe',
    topic: 'Playing on the web',
    title: 'What should you check before playing a browser game?',
    description: 'Identify the real start button, review permission prompts and check save behavior before your first session.',
    art: 'check',
    sections: [
      ['Know which button belongs to the game', [
        'Use the site’s visible game title and start control to orient yourself. A new tab, extension install prompt or “your device is infected” message is not required to play a normal browser game. Close the new tab and return to the page you intended to open.',
      ]],
      ['Think about what the game actually needs', [
        'A location or contacts request should have a clear purpose connected to a feature you chose to use. Read the permission label and compare it with that action. The browser lets you reject an unexpected request. Check the publisher’s help if a feature requires a permission you do not understand.',
      ]],
      ['Understand where progress goes', [
        'Many games save in the browser. Don’t assume that means the save follows you: switch browser profiles or clear the site’s data and it may disappear. If a game offers cloud saves, check who runs the account system and what information the sign-up asks for.',
      ]],
    ],
  },
  {
    slug: 'how-we-curate-games',
    topic: 'From the editors',
    title: 'How we write and check our game guides',
    description: 'How Zupilo states example rules, uses browser documentation and checks corrections.',
    art: 'list',
    sections: [
      ['Begin with the source', [
        'A useful game explanation identifies the version it describes and the source of its rules. Similar names or art do not establish that two versions behave the same way. If a guide uses a constructed example, it should state the starting conditions and legal moves so readers can follow the reasoning.',
      ]],
      ['Try the first session as a new player', [
        'When describing a particular game, check the opening state in the browser and device context you intend to cover. Record whether the first move is clear, which controls open optional panels, and how pause and restart behave. Include those conditions with any observations so a reader can reproduce them.',
      ]],
      ['Give readers a detail they can act on', [
        'A guide should answer a concrete question about a timer, a move or a choice that leaves a beginner stuck. If a rule is inferred from a screenshot, identify that limit. A useful explanation gives readers enough detail to compare it with the board and controls in front of them.',
      ]],
    ],
  },
  {
    slug: 'a-parents-guide',
    topic: 'Playing on the web',
    title: 'What should parents check in the first round?',
    description: 'Check the opening round, menus, external links, saves and stopping point together.',
    art: 'family',
    sections: [
      ['Play the opening round together', [
        'Start with the real first round rather than a promotional image. Check what counts as winning and how the game reacts to mistakes. A clock, a rapid sequence of alerts, or a change in difficulty may matter more to your family than the category label.',
      ]],
      ['Look beyond the main board', [
        'Open the pause screen. See whether there are profile panels, leaderboards, external links, or options that ask for money or a video. Explain what those buttons do and agree on which ones to ignore. If you cannot tell whether a control belongs to the game, go back to the page you started on.',
      ]],
      ['Make stopping part of the plan', [
        'Agree on a natural end point before starting: one puzzle, one level, or five minutes. Find out whether the game saves when paused and whether a second player using the same browser would overwrite the first player’s progress.',
      ]],
    ],
  },
];
