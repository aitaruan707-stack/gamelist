// These walkthroughs follow moves reproduced in the local browser builds.
export const FIRST_ROUNDS = {
  wizardsort: {
    howTo: [
      'On Level 1, tap the smaller red layer in the right bottle, where the white hand starts (frame 1).',
      'When the hand moves, tap the body of the left bottle (frame 2). If a tap on its neck does nothing, tap inside the highlighted glass.',
      'Wait for the pour. The right bottle becomes empty and the left bottle is full (frame 3).',
    ],
    shots: [
      'Level 1 opens with the right bottle highlighted and a small red layer at its bottom.',
      'After the source is selected, the hand moves to the left bottle.',
      'After pouring, the red liquid is consolidated on the left and the right bottle is empty.',
    ],
  },
  nutssnake: {
    verdict: 'Nuts Snake is a route puzzle. The first board gives you an arrow pad, a dip in the path and a single nut on the far ledge.',
    about: [
      'Press the center play button, then choose the first unlocked tile in the Skin Level menu. Level 1 shows a short purple snake on the left ledge and one nut on the right (frame 1). A low stretch of blocks connects them. You are solving this layout, so watch where the head goes rather than trying to run up a high score.',
      'For the opening route, move right until the head has dropped to the low blocks, then continue right until you can rise beside the opposite ledge (frame 2). Use up to put the head back at ledge height (frame 3), then move right into the nut. The Win panel confirms the route and offers a home button and a way into the next level (frame 4).',
    ],
    systems: [
      { h: 'Line up the head, not the tail', p: 'At the step on the right, compare the head’s height with the nut. Turn up while there is still a clear space above the head. After it rises, the horizontal route finishes across the top of the right ledge.' },
      { h: 'Moves are deliberate', p: 'Use the directional buttons shown in the lower right. The board lets you stop between inputs and check the head position. Right was also tested with the desktop Right Arrow key in the browser.' },
    ],
    howTo: [
      'Press Play on the title screen. Select the first open tile in the Skin Level dialog.',
      'Use the right arrow on the on-screen pad to move off the left ledge and along the lower blocks (frames 1–2).',
      'Move up beside the right ledge; look for the head to rise to the nut’s height (frame 3).',
      'Step right along the ledge into the nut. On the Win panel, use the green button for the next stage (frame 4).',
    ],
    tips: [
      'Use the first low stretch to learn how far a single tap moves your head.',
      'Choose the point where you will turn upward before entering the dip.',
      'If a move puts the head at the wrong height, look at the board before repeating the same direction.',
    ],
    mistakes: [
      'Staying on the right control after reaching the step misses the upward turn.',
      'The title screen and Skin Level dialog are navigation. Start with the first unlocked tile, not one marked with a padlock.',
    ],
    device: 'The direction pad sits at the bottom right in portrait. Touch users can tap it; on desktop the on-screen control also avoids having to focus the embedded player before using keys.',
    faq: [
      { q: 'Is Nuts Snake an endless score game?', a: 'The browser build opens on individual level boards. Level 1 is cleared by reaching a single nut.' },
      { q: 'How do I get across the dip in Level 1?', a: 'Move right along the lower blocks, turn up beside the second ledge, then continue right toward the nut.' },
    ],
    shots: [
      'Level 1: the snake starts on the left ledge and the nut is on the right.',
      'The head is on the low stretch, beside the upward step.',
      'One upward move puts the head back at the right ledge’s height.',
      'The Win screen after reaching the nut offers home and next-level buttons.',
    ],
  },
};
