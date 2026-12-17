// The order here sets the reading order of the featured cards on the homepage.
export const FEATURED = [
  {
    slug: 'jelly-orchard-slicing',
    gameId: 'jelly',
    topic: 'Game strategy',
    label: 'Jelly Orchard',
    title: 'How to make four pieces with two cuts in Jelly Orchard',
    shortTitle: 'Four pieces in two cuts',
    context: 'Level 3',
    teaser: 'Only got three? Swipe through both halves on the second cut.',
    caption: 'Cut across the middle, then swipe down through both halves.',
    description: 'Try two different cuts on levels 2 and 3 of Jelly Orchard, then use the same trick to keep the sugar threads intact on level 25.',
    answer: 'On level 3, swipe across the middle of the jelly. Draw your second line straight down through both halves. Each half splits in two, giving you four pieces. Check the count on the ribbon before you lift your finger.',
    takeaways: [
      'Each piece you split adds one to the total.',
      'Start outside the jelly and drag past the opposite edge.'
    ],
    sections: [
      ['Three pieces or four?', [
        'Level 2 gives you two cuts to make three pieces. Slice across the round jelly just above the center. Make a second horizontal cut just below the center. Only the larger piece splits this time, leaving three strips.',
        'Level 3 gives you the same two cuts but asks for four pieces. This time, cross the first cut inside the jelly. If the ribbon says you’re one piece short, extend your swipe through the far edge of the second half.'
      ]],
      ['One swipe through two jellies', [
        'On level 4, the plate already holds two jellies. Look for the band where a horizontal line can pass through both. Begin to the left of the first jelly and finish to the right of the second. That single swipe makes all four pieces.'
      ]],
      ['Keep the threads intact', [
        'From level 7, each finished piece needs one star. On level 25, two stars joined by a sugar thread count as one. Find the gap between the two rows of stars and slice across it. Then cut down the gap between the columns. Both threads stay whole.'
      ]]
    ],
    faq: [
      {question: 'Do the pieces have to be equal?', answer: 'No. The evenness percentage on the first six levels is just feedback. For three stars, finish within the original cut limit without using Hint or Undo.'},
      {question: 'Does a rejected swipe cost a cut?', answer: 'No. If you see “Avoid the stars,” move your line farther into the gap and try again.'}
    ],
    related: ['bamboo-mist-mahjong-pairs', 'controls-and-progress'],
    references: []
  },
  {
    slug: 'bamboo-mist-mahjong-pairs',
    gameId: 'mahjong',
    topic: 'Game strategy',
    label: 'Bamboo Mist Mahjong',
    title: 'Which tiles should you match first in Bamboo Mist Mahjong?',
    shortTitle: 'Match the lotuses first',
    context: 'Level 1',
    teaser: 'Then take the coins. That frees the lantern in the middle.',
    caption: 'The two pink lotuses have an open side. The lantern between the coins is still blocked.',
    description: 'Find three opening pairs on level 1 of Bamboo Mist Mahjong and learn how to spot the tile each match will free.',
    answer: 'On the opening board, match the two lotus tiles on the raised layer. Next, clear the two coins on that layer. Pair the lantern that sat between the coins with the other lantern beside a bamboo tile.',
    takeaways: [
      'Look for a second pair before you select the first tile.',
      'A tile needs a clear top and one open side, left or right.'
    ],
    sections: [
      ['Read the raised rows', [
        'On a fresh level 1 board, six tiles sit above the others in two rows of three. The lotuses sit at either end of one row. The coins sit at either end of the other. Take a moment to find the lanterns before you tap. The clock waits for your first valid selection.'
      ]],
      ['Watch the middle tile', [
        'The lantern between the coins is easy to see, but both sides are blocked. Removing the coins opens both sides at once. Tap the lantern and its twin, or drag from one to the other.',
        'Try the same idea when three identical tiles are free. Look at the neighbor each one would release. If you can already see a match for that neighbor, include its blocker in your pair.'
      ]],
      ['Make the next match count', [
        'Keep less than 3.25 seconds between matches to build a combo. From level 25, every fifth match in a combo can restore up to three seconds while tiles remain. The clock can only refill to its starting time.'
      ]]
    ],
    faq: [
      {question: 'Does Undo give me back the time I spent?', answer: 'No. Undo puts the pair back on the board, but the clock keeps running.'},
      {question: 'What happens if I run out of pairs?', answer: 'If tiles remain and no legal match is available, the game reshuffles the remaining tiles for free.'}
    ],
    related: ['jelly-orchard-slicing', 'timed-vs-move-limited-puzzles'],
    references: []
  },
  {
    slug: 'corgi-crystal-guard-towers',
    gameId: 'defense',
    topic: 'Game strategy',
    label: 'Corgi Crystal Guard',
    title: 'Where to spend your first 50 shards in Corgi Crystal Guard',
    shortTitle: 'How to spend your first 50 shards',
    context: 'Wave 1',
    teaser: 'Build on both sides for 25 each. Let the corgi cover the gap.',
    caption: 'The two towers cost 25 shards each. The 40 under each tower is the price of its next upgrade.',
    description: 'Build two towers on level 1 of Corgi Crystal Guard, then decide whether to upgrade a tower or add one near the crystal.',
    answer: 'Tap each of the two open plus signs before starting the first wave. Each tower costs 25 blue shards. Leave the corgi in the middle to cover the gap, then watch which shadows get closest to the crystal.',
    takeaways: [
      'Hold a tower to preview its next power and range.',
      'After wave one, you have four seconds before wave two starts automatically.'
    ],
    sections: [
      ['Count the shards from wave one', [
        'On level 1, the first six shadows are each worth five shards. Defeat all six to earn 30. The break between waves adds another 12, giving you 42 shards to spend. Two new sites open near the crystal.'
      ]],
      ['Build for 25 or upgrade for 40?', [
        'If shadows slipped past an upper tower, spend 25 on the lower site on that side. You get a second chance to catch them near the crystal and keep 17 shards.',
        'If one upper tower spent the whole wave casting at a busy lane, tap it to spend 40 on an upgrade. Its Star power rises from 13 to 20, it casts faster and its range grows. You’ll have two shards left.'
      ]],
      ['Switch spells when shadows bunch up', [
        'Tap Frost during a wave. When a blue ring spreads through a group, switch back to Star. The first Star hit on each chilled shadow shatters the ice for 50% extra damage. On a keyboard, press Q to switch.'
      ]]
    ],
    faq: [
      {question: 'Can I save blue shards for the next level?', answer: 'Shards last for the current battle. Your coins carry over and buy boosters.'},
      {question: 'How much health do I need for three stars?', answer: 'Finish with at least 90 crystal HP. Heal restores up to 40 HP, with a maximum of 100.'}
    ],
    related: ['controls-and-progress', 'bamboo-mist-mahjong-pairs'],
    references: []
  },
  {
    slug: 'controls-and-progress',
    gameId: null,
    topic: 'Controls & devices',
    label: 'Saving progress',
    title: 'How to pause a game and save your progress on Zupilo',
    shortTitle: 'What gets saved when you leave?',
    teaser: 'Your stars stay in this browser. An unfinished round starts over.',
    caption: 'After a reload, the three stars are still on level 1 and level 2 is unlocked.',
    description: 'Learn the touch and keyboard controls, read a tip without losing time and check which levels your browser has saved on Zupilo.',
    answer: 'To take a break during a round, choose Pause and leave the game tab open. Choose Resume to continue. If you’re ready to leave, finish the level and wait for the results. Zupilo saves completed levels in this browser. An unfinished board starts over when you reload.',
    takeaways: [
      'Use the question mark to check the controls for your game.',
      'Return on the same device, in the same browser profile.'
    ],
    sections: [
      ['Try the controls before the clock starts', [
        'In Bamboo Mist Mahjong, use the arrow keys to move between free tiles. Press Enter to select one. On a touchscreen, tap the two tiles or drag between them. The first valid selection starts the timer.',
        'In Jelly Orchard, Left and Right rotate the cutting line. Up and Down move it across the plate. Check the preview and press Space to cut.'
      ]],
      ['Read a tip during a round', [
        'Choose Game details & comments below the boosters. The game pauses while you read or type. Tap Play at the top of the details to return to your board. Home takes you away from the game.'
      ]],
      ['Check a saved level', [
        'Finish level 1 and wait for the results. Open Levels and look for stars on level 1 and an unlocked level 2. Return Home, reopen the same game and tap the level number to check those stars again.',
        'Each game keeps its own coins, boosters and level progress. Clearing site data can erase these saves.'
      ]]
    ],
    faq: [
      {question: 'Will my phone pick up the game I played on my laptop?', answer: 'No. Zupilo saves progress locally. There is no cloud sync between devices.'},
      {question: 'What does “Storage unavailable” mean?', answer: 'The game can only keep progress for this session. Leaving or reloading the page can erase that progress.'}
    ],
    related: ['browser-game-save-data', 'keyboard-controls-not-working'],
    references: []
  }
];
