/* Original explanatory examples and source-backed browser notes for the Zupilo journal. */
export const NEW_ARTICLES = [
  {
    slug: 'browser-game-save-data',
    topic: 'Playing on the web',
    title: 'Where do browser games save your progress?',
    description: 'Check local saves, browser profiles and cloud accounts before clearing data or switching devices.',
    art: 'list',
    sections: [
      ['Identify the save you actually have', [
        'A level number that survives a page refresh shows that some progress was retained. The next question is where the game stored it. A game can save on the device, send progress to an account, or combine both approaches. Begin with the information the game provides. Open its settings and help pages, look for an account name, and check whether it offers an export or recovery code. Record those details before changing the browser.',
        'MDN explains that localStorage belongs to a website origin and normally persists across browser sessions. That gives a browser game one way to remember a completed level. Other games use different storage systems. Look for the publisher’s explanation of its save icon and the storage method used by that particular title.',
      ]],
      ['Check the address and browser profile', [
        'Compare the full address with the one you used before. A publisher’s own page and an embedded copy on another website may have separate saves. Two pages with similar names can also be different versions. Use an existing bookmark or history entry to return to the original address, then check that the expected browser profile is selected.',
        'A useful check takes only a small amount of play. In your usual browser, finish an introductory level, wait for any visible save indicator, return to the menu, and reload. Note whether the level remains complete. This tells you what happened in that browser at that address. It gives you a concrete observation to compare with another session without sacrificing a long run.',
      ]],
      ['Separate a local test from a cross-device test', [
        'If the game explicitly offers account synchronization, check the account identity on both devices and follow its save instructions. Finish a small milestone on the first device, return to the menu, then open the same publisher page on the second device. A matching account label and a retained milestone are stronger evidence than a sign-in button alone. Some accounts handle leaderboards or purchases while progress remains local.',
        'Use a level you can recognize immediately. For example, record that level three is complete and level four is still locked, then compare that exact state. Keep the first device available until the result is clear. Avoid repeatedly starting new sessions on both devices if the game warns that one save can replace another.',
      ]],
      ['Make a note before changing data settings', [
        'Before using a browser cleanup option, read which categories it will remove. A command that removes site storage can affect a local save. A password export, a screenshot of the score and a screenshot of the board each preserve different information. None automatically creates an importable game save. Use the game’s own export function when it provides one, and retain its instructions with the exported file.',
        'Private browsing also changes the situation. MDN documents that localStorage in a private session is removed when the last private tab closes. If a session matters to you, establish how that game saves before treating the private window as a place for ongoing progress. Leaving a tab open is a temporary working state with several ways to end unexpectedly.',
      ]],
      ['Investigate missing progress in a useful order', [
        'First return to the previous address and profile. Next confirm whether the game expects an account and whether that account is signed in. Look for a save selection menu or a message about a new version. If the developer provides a recovery process, follow it before starting a new game. These checks help distinguish opening a different save location from losing the original data.',
        'When contacting the publisher, include the page address, device, browser, account identifier if appropriate, the last level you remember, and what changed just before the problem. Avoid sending passwords or recovery codes in an ordinary support message. Say whether the issue followed a browser cleanup, profile change or game update. Precise circumstances give the developer something to investigate even when recovery depends on its particular storage system.',
        'Keep a simple save note with the game address, the browser profile, the last confirmed milestone and any official backup option. For example, record that level four remained unlocked after returning to the menu and reloading. Add the date of that observation when you next change devices. This small record gives you a reference point if a later session opens at level one. It also separates a confirmed saved state from a level you remember reaching before the save indicator appeared.',
      ]],
    ],
  },
  {
    slug: 'keyboard-controls-not-working',
    topic: 'Controls & devices',
    title: 'Why do arrow keys scroll instead of moving the game?',
    description: 'Check focus, listed keys and open menus when the board ignores input or the page scrolls.',
    art: 'touch',
    sections: [
      ['Find the current keyboard target', [
        'Clicking a page changes where keyboard input may go. A search field can receive typed letters, a menu can receive navigation keys, and the browser can scroll when the document has focus. Before concluding that a game has stopped responding, click its visible play area or use Tab to move through the controls. Look for a focus outline and compare the result with the game’s control instructions.',
        'MDN’s keyboard accessibility guidance connects keyboard operation with focusable controls and a visible focus indication. For a player, this suggests a simple observation to make. After pressing Tab once, can you tell which control will respond next? If the outline sits on a search box outside the board, return to the game area before testing movement.',
      ]],
      ['Test one action at a time', [
        'Choose a safe opening state or a practice round. Tap a single arrow key briefly, release it fully, and observe one response. Repeat with a different direction. Then try one key the instructions explicitly list, such as Space for a jump. This separates an incorrect control assumption from an input problem. Keep the test small enough that a missed action does not cost a long session.',
        'A worked control example helps explain the distinction. Suppose a grid puzzle defines one move per key press. Holding Right may move once, move repeatedly, or do nothing after the initial action, depending on its rules. Record the first response before testing a held key. The initial movement and the repeat behavior answer different questions about how that game accepts input.',
      ]],
      ['Check menus, overlays and text fields', [
        'Close an open pause panel or help dialog using its own control, then return focus to the play area. Check whether the game is actually waiting for a start confirmation. A focused dropdown can consume arrow keys while its selected value changes, which may make the board appear unresponsive. An overlay can also cover the game while leaving it visible beneath a dim background.',
        'If the game opens inside another page, check its own border and controls. Clicking a heading next to the embedded board may still leave the outer page active. Watch for a visible change when the play area receives focus. A game that offers an “enter game” or equivalent control is giving you a specific place to begin keyboard operation.',
      ]],
      ['Read the binding labels literally', [
        'A game may list WASD, arrow keys, a controller, or a remapping panel. Start with the listed option and change one binding at a time when remapping is available. Keyboard layouts can place characters in different positions. The label a game shows, the character printed on a key, and the physical position it expects may therefore require a quick comparison.',
        'For a repeated action, also check whether the game distinguishes tapping from holding. Test a short press before changing operating-system keyboard settings. If only one action fails while the other listed controls work, note that exact action and key. If every key scrolls the page, return to the focus check. These observations keep the next troubleshooting step connected to what actually happened.',
      ]],
      ['Keep a reproducible description', [
        'A useful report describes the state before the failure, the input and the result. For example, “On the first board, I clicked the grid and pressed Right once. The page scrolled and the marker stayed in its starting square.” Include the browser, device and page address. A short sequence is easier for a developer to repeat than a general report that the controls are broken.',
        'When keyboard access is important to you, check the whole opening sequence. Reach Start, make a move, open Pause and activate Restart using the keyboard. A single functioning movement key leaves those surrounding actions untested. If focus disappears or becomes trapped, record where it happened and choose a control method that gives you a predictable way to continue.',
      ]],
    ],
  },
  {
    slug: 'browser-game-lag',
    topic: 'Controls & devices',
    title: 'Why is a browser game loading slowly or lagging?',
    description: 'Separate loading delays, uneven animation and late input, then compare one relevant change at a time.',
    art: 'check',
    sections: [
      ['Describe the delay before changing anything', [
        '“Slow” can describe several different experiences. A blank loading panel, a character that moves in jumps, a button that reacts late and a score that waits for an online result each point toward different questions. Observe when the delay begins. Does the opening menu feel responsive? Does it start after a scene change? Does the board continue moving while the score waits? Write down the smallest sequence that produces it.',
        'Use an easy round for the comparison so that difficulty does not distort your impression. The point is to compare the same action in similar conditions. If a new level has more objects or effects, it is a different workload. Record the level and the action before deciding that a browser setting helped.',
      ]],
      ['Make room for the game', [
        'Google’s Chrome Help recommends keeping Chrome updated, closing unused tabs and reviewing unwanted extensions or processes when the browser runs slowly. Save work in other tabs before closing them. Then revisit the same game scene and repeat the same action. A change in responsiveness gives you an observation to follow, while an unchanged result helps you move on.',
        'Close one obvious competing task at a time, such as a video you no longer need. Keep the comparison simple enough to remember what changed. If you close many tabs, change the power mode, restart the browser and switch the network together, an improvement will be difficult to attribute. You may get a playable session without learning which step mattered.',
      ]],
      ['Distinguish loading from active play', [
        'If the delay occurs before the board appears, note whether the page shows a loading indicator or an error. Try returning to the publisher’s page and starting the same title again. An interrupted download, a server problem or an unsupported feature can all require different help from the publisher. The visible message and the page address are useful evidence.',
        'If the board is responsive until an online event completes, compare ordinary local actions with the action that waits. A puzzle might allow tiles to move immediately while a leaderboard result arrives later. Describe that exact difference in a support report. Avoid treating every delay during a game as proof of a slow network or every uneven frame as proof of a network problem.',
      ]],
      ['Use optional settings as controlled comparisons', [
        'When the game offers effects, shadows, resolution or animation settings, change a single option and return to the same scene. Record both the original value and the new one. A lower setting is useful if it makes that game more comfortable to operate on your device. Keep the observation specific to the tested scene, since another level may behave differently.',
        'Fullscreen can change the area the game draws into. Compare it with the normal page view only if the game offers the control, and return to the original view if the result is worse. Also check whether a browser zoom change has made buttons hard to reach. A display change can affect your ability to play even when the underlying game speed stays similar.',
      ]],
      ['Inspect tasks carefully and protect the session', [
        'Chrome’s task manager can show browser tasks and their resource use. Ending a process can lose unsaved work, as Google’s help page warns. Establish how your game saves before ending its task. Compare a resource figure with the behavior you observed. A title can use substantial memory while still responding normally.',
        'If one particular game remains affected, collect its address, browser version, device, level, settings and the action that triggers the problem. Mention whether the issue also occurs after a fresh browser start and which changes you already compared. This gives the publisher a small, repeatable case. It also helps you avoid cycling through the same settings without a clear improvement.',
        'A report such as “the first board responds immediately, but opening the results panel takes several seconds” identifies an action the publisher can repeat. Include whether the board remains responsive during that wait. Keep the original settings available so you can return to a known state after each comparison.',
      ]],
    ],
  },
  {
    slug: 'plan-a-puzzle-route',
    topic: 'Puzzle mechanics',
    title: 'How to plan a route through a logic puzzle',
    description: 'Count exact distances, track used tiles and protect the next checkpoint in a worked grid example.',
    art: 'space',
    sections: [
      ['Write down the rules that constrain the route', [
        'Route puzzles can look alike while rewarding very different paths. Check whether movement is orthogonal or diagonal, whether a tile can be reused, whether checkpoints have an order, and whether a number gives an exact distance or a maximum. A route that satisfies three of those rules can still fail the fourth. Read the goal before tracing a long line through the board.',
        'The worked example in this guide uses an open four-by-four grid. Columns are A through D from left to right, and rows are one through four from top to bottom. Start at A1, reach checkpoint C1 in exactly two moves, then reach the exit at A2 in exactly three more moves. Move only up, down, left or right. Each move enters a neighboring tile, and every tile can be used once.',
      ]],
      ['Use distance to remove impossible choices', [
        'The checkpoint is two columns to the right of the start. With two orthogonal moves available, both moves must go right. The first leg is A1, B1, C1. Turning down first would spend a move without closing either of the two required horizontal steps. There would be too few moves left to reach C1 under the stated rules.',
        'This calculation is a lower bound. On an empty orthogonal grid, add the horizontal separation and the vertical separation to get the shortest possible distance. Obstacles can make a legal route longer. An exact move budget smaller than the lower bound is impossible. A budget equal to that bound permits movement only toward the target along a shortest route.',
      ]],
      ['Carry the used tiles into the next leg', [
        'From C1 to A2, the horizontal separation is two columns and the vertical separation is one row, giving a lower bound of three moves. B1 is already used, so heading left is unavailable. Go down to C2, left to B2, then left to A2. The full route is A1, B1, C1, C2, B2, A2. It meets both budgets and visits no tile twice.',
        'The second leg depends on the first one. Drawing each leg as if the board were empty would miss the used-tile restriction. On a harder puzzle, mark every cell that becomes unavailable after reaching a checkpoint. Then assess the next target using the remaining board. A beautiful first segment can leave the next segment with nowhere to go.',
      ]],
      ['Look for narrow passages and early exits', [
        'A one-tile passage between two regions deserves attention. If several required checkpoints sit beyond it, entering the passage may commit you to completing that region before leaving. When reuse is forbidden, passing through the same bottleneck twice is unavailable. Check which side contains the final destination before drawing a route through the only connection.',
        'An exit can create a similar commitment. Read whether entering it ends the puzzle immediately. If it does, a route that crosses the exit on its way to another checkpoint cannot work. These are questions about the game’s stated rules. Inspect the help panel or use a short reversible attempt when the behavior is unclear.',
      ]],
      ['Undo to the decision that removed the option', [
        'When you become stuck, trace backward to the first move that blocked access to a required region. Undoing only the last step can leave the earlier cause untouched. Compare the two candidate turns at that decision. Count the remaining distance to the next checkpoint and identify any cells that the later leg still needs.',
        'For practice, change one rule in the worked example and solve it again. Allowing diagonal movement changes the distance calculation. Allowing reused tiles changes which cells remain available. An exact budget of three moves from A1 to C1 cannot work on this orthogonal grid because each move changes the square’s checkerboard color, while start and checkpoint share a color. Each variation teaches you to connect a rule with a specific consequence.',
        'On paper, write a move number beside each entered cell. The start carries zero, B1 carries one and C1 carries two. Begin the next leg’s count at the checkpoint, so C2 uses its first move, B2 its second and A2 its third. This prevents counting the starting cell as an extra move. Cross out used cells as you go and compare the final list with the required checkpoint order. The same notation remains useful when a larger board makes the full line difficult to hold in memory.',
      ]],
    ],
  },
  {
    slug: 'timed-vs-move-limited-puzzles',
    topic: 'Puzzle mechanics',
    title: 'How should you plan timed and move-limited puzzles?',
    description: 'Compare setup moves, decision time and input when a puzzle limits moves, time or both.',
    art: 'match',
    sections: [
      ['Find out what the puzzle is charging you for', [
        'A timed puzzle spends seconds while you think or act, according to its clock rules. A move-limited puzzle spends actions according to its move-count rules. Some games combine both. Before the first serious attempt, identify what starts the clock, what reduces the move counter, and whether an invalid action has a cost. Those small details determine how freely you can inspect the board.',
        'Use a low-stakes opening to check the counters. Watch one deliberate move and note the change. Then open the pause menu and check the timer behavior if it remains visible. Avoid assuming that a help panel, a background tab or a device lock freezes a round. The game’s own rules and the observed counter are more useful than its genre label.',
      ]],
      ['For a fixed budget, count guaranteed progress', [
        'Consider a worked example with eight target pieces, four moves and a rule that one action can remove at most two target pieces. Assume there are no special pieces or bonus moves. Every remaining action must remove two targets. Spending a move only to rearrange the board leaves at most six removable targets in the remaining three moves, so that plan cannot meet the goal.',
        'The arithmetic changes if the rules introduce a special action that can remove four pieces. You can then assess whether a setup move creates that action reliably. Keep the setup cost and the later payoff in the same calculation. A large visual effect has value only through what it does toward the stated goal and what it costs to produce.',
      ]],
      ['For a clock, reduce repeated decisions', [
        'A useful timed-round habit is to recognize a small set of reliable actions before the clock starts. If the rules permit inspection before Start, identify the first target and the input it needs. If practice is available, use it to learn how a valid action looks. During the round, return to that action pattern when the board changes.',
        'A simple worked comparison uses two known tasks. One takes two precise swaps to clear a target, while the other takes one swap but requires searching a larger area for the match. Which is faster depends on your ability to spot and enter those actions in that game. Count both decision time and input time when comparing the approaches, and use observations from a short practice attempt.',
      ]],
      ['Plan the next action while the result is visible', [
        'Some games lock input during an animation. Others queue an action or accept another move immediately. Watch a short sequence to find out which applies. If you can see the settled board while waiting, identify the next legal action. If falling pieces can change the destination, wait for a stable position before committing a precise input.',
        'For move-limited play, a stable board often gives you time to compare alternatives. Inspect which targets each legal move guarantees and which opportunities it removes. For timed play, choose an action pattern you can execute consistently within the available interval. The useful comparison is between actual alternatives on that board, including their uncertainty.',
      ]],
      ['Review one failed attempt with a specific question', [
        'After a move-limited failure, ask which action consumed a move without producing enough progress or preserving a useful option. After a timed failure, ask where the longest hesitation occurred and whether a control issue contributed. Keep the review to a moment you can identify. “I need to be faster” gives you less to work on than “I searched the whole board again after every cleared row.”',
        'Change one habit on the next attempt. You might read the goal aloud before starting, prioritize a hard-to-reach target, or identify the next move before an animation finishes. Compare whether the change addresses the failure you observed. A replay becomes informative when you test a clear idea and can tell whether it helped.',
        'For a puzzle with both counters, identify which one ended the attempt. Time expiring with moves unused points you toward decision and input delays. Running out of moves while time remains points you toward the value of each action. Keep the remaining goal beside both counters when reviewing the result.',
      ]],
    ],
  },
  {
    slug: 'accessible-browser-game-settings',
    topic: 'Controls & devices',
    title: 'Which settings make browser games easier to control?',
    description: 'Check target spacing, keyboard navigation, piece labels and motion settings in a short opening round.',
    art: 'family',
    sections: [
      ['Begin with the actions you repeat', [
        'Choose the opening round and identify the actions you will use most. A puzzle might require selecting tiles, confirming a move and undoing a mistake. An arcade game might need movement, pause and restart. Check each frequent action in the control method you plan to use. A menu that feels comfortable can lead to a board with much smaller targets.',
        'Record the specific action that creates an obstacle. For example, two adjacent buttons may be easy to confuse, or a drag may require holding a finger on the screen longer than you want. Look for a setting that changes that exact interaction. A tap-to-select alternative or a remapped key may address it directly when the game provides the option.',
      ]],
      ['Look for more than color', [
        'Inspect whether pieces also use shapes, symbols, textures or labels. W3C’s guidance on color explains why meaning needs another cue when color carries important information. In a sorting puzzle, compare two pieces you must distinguish. If the game provides symbols or patterns, switch them on and check the same pair again.',
        'An effective setting keeps those clues visible during ordinary play. A symbol that appears only in a help panel may leave the board difficult to read. Check selected pieces, available destinations and completed goals as well as the starting board. Each state can introduce a different color-dependent signal. Use a small round to see whether you can follow the full sequence comfortably.',
      ]],
      ['Compare target size and spacing', [
        'Try the most crowded part of the board at your normal viewing size. W3C’s target-size guidance addresses both the size of a clickable area and the space around it, with specific exceptions. For a player, the useful test is whether you can consistently activate the intended control while avoiding its neighbors. A large picture can still have a small active area.',
        'If the game offers a larger board or button setting, compare it before changing browser zoom. When you do use zoom, check that the pause control and the bottom row stay reachable. Rotate the device only if the page supports that layout, then repeat a real move. A layout change helps when it improves access to the controls you actually use.',
      ]],
      ['Check keyboard access across the whole session', [
        'Use Tab to reach Start, enter a move with the documented controls, open Pause and activate Restart. Look for a visible indication of the focused control. If focus moves behind a panel or disappears, note the step where that happens. W3C’s focus guidance treats visibility as part of knowing where the keyboard will act.',
        'Read the remapping options when they exist. Choose keys you can reach consistently, then test the changed action in a practice state. Check whether the setting remains after returning to the menu. Controller support, keyboard support and remappable controls are separate features, so confirm the one you intend to rely on instead of inferring it from an icon.',
      ]],
      ['Check motion, sound and feedback together', [
        'A game may offer reduced effects, screen-shake controls or animation speed. The device’s reduced-motion preference can also be available to websites, although the site must respond to it. MDN documents how that preference is exposed on the web. Check which animations change in the actual game after selecting the preference.',
        'Lower or mute sound and verify that important events still have a visible cue. Then compare the game’s own sound settings with the browser’s tab controls if needed. The goal is to find a combination that keeps wins, errors and turn changes understandable. Keep a note of settings that help, especially if you switch devices or clear site preferences. A brief opening check can establish whether a longer session will give you predictable controls and readable feedback.',
        'A practical check follows one piece through its whole journey. Identify it on the board, select it, move it to a valid destination and observe the result. Repeat once with an invalid destination in a reversible practice state. Look for understandable feedback at each point. If the selected symbol disappears beneath an effect or the invalid move is signaled only by sound, you have found a specific question to raise with the publisher. Describe that state when reporting the issue.',
      ]],
    ],
  },
];

export const ARTICLE_DETAILS = {
  'sorting-puzzles': {
    answer: 'An empty bottle lets you expose a buried color and move it somewhere useful. Before filling the last one, identify that color’s next destination. The first example finishes in three moves with a spare bottle available. The harder example shows how choosing a different top piece blocks every legal move.',
    takeaways: ['Read the container capacity and legal-move rules first.', 'Plan a destination for the piece your move exposes.', 'Keep a spare space when your next two moves are unclear.'],
    sections: [
      ['Check what a move actually transfers', [
        'Some bottle puzzles move one top piece per tap. Others pour a whole matching run until the destination fills. Our worked example explicitly uses single-piece moves, so reproduce its reasoning with those rules. Before applying it to another game, test a bottle that contains two matching pieces on top. Observe whether one or both transfer. The size of the transfer changes the number of spaces you need.',
        'Also check what counts as complete. A game may accept a partly filled single-color bottle, require a full bottle, or lock a completed container. If completed bottles lock, filling one can remove a future destination. Write down that rule before relying on a completed color as temporary storage. A legal move now can change which moves remain legal later.',
      ]],
      ['Try a position where the first choice matters', [
        'This second example uses four three-slot bottles and single-piece moves. A move can place a top piece into an empty bottle or onto the same color when there is room. A full bottle of one color is complete. Read each starting bottle from top to bottom. A holds green, blue and red. B holds red, green and red. C holds green, blue and blue. D is empty.',
        'Move green from A to D, then green from C to D. C now exposes blue, so move the blue from A onto C to complete that bottle. A now holds one red. Move red from B onto A, move the exposed green from B onto D, then move the final red from B onto A. All three colors are complete after six moves, and B is empty.',
        'Now compare moving red from B into D first. B exposes green, and every bottle is occupied. The only legal continuation moves a green from A or C onto B. Either choice fills B while exposing blue in the source bottle. No exposed color then has a matching destination with room. Undo to the first choice and compare what it exposed before spending D again.',
      ]],
    ],
    faq: [
      { question: 'Should I always keep one bottle empty?', answer: 'Keep it when spending it would leave your follow-up unclear. Using the last empty bottle can be correct when you can trace a legal sequence that creates another opening or finishes the puzzle.' },
      { question: 'Does this method apply to water-sort games?', answer: 'The space-planning idea can apply, but check whether the game pours a whole color run and how much capacity the destination needs. Our example uses individual pieces and two-slot bottles.' },
    ],
    references: [],
    related: ['plan-a-puzzle-route', 'match-3-move-budget'],
  },
  'match-3-move-budget': {
    answer: 'Compare legal swaps by guaranteed progress toward the current goal and by what each swap removes from your next choices. With few moves left, a match that clears irrelevant tiles can consume the action you need for a crate or target color. Treat random cascades as uncertain outcomes.',
    takeaways: ['Read the goal and its remaining quantity before choosing a swap.', 'Count setup moves together with their expected payoff.', 'Check whether gravity will remove a match you need next.'],
    sections: [
      ['Put the setup cost in the same calculation', [
        'A worked comparison makes the cost visible. Suppose one immediate swap clears three required tiles. Another swap clears none of the goal tiles but creates a special piece. Activating that special piece costs another move. Compare the two-move sequence with what two ordinary swaps can achieve from the same board. Include which targets the special piece can actually reach under that game’s rules.',
        'A line-clearing piece may have little value if the remaining goal sits outside its row or column. A smaller effect can be more useful when it reaches a blocked target. Follow the stated effect shape and check whether the piece must be moved, matched or tapped to activate. Those differences determine both the cost and the destination of the effect.',
      ]],
      ['Use a failed board to identify a missing priority', [
        'After a round ends, compare the remaining targets with the actions you spent. If ordinary color matches are complete but a protected corner remains, ask when that corner was last reachable. If a move opened it and the next cascade closed it again, the decision worth reviewing is the order of those moves. A final screenshot alone may hide that earlier opportunity.',
        'On the next attempt, choose one change you can evaluate. Try reaching the protected corner before collecting common tiles elsewhere. Keep your expectations tied to visible matches, because a replay can introduce different replacement tiles. Judge whether that priority improves the available actions on the board you receive.',
        'Record the remaining goal count alongside moves left at the decision you review. Those two numbers help you compare whether a setup still has enough room to pay off.',
      ]],
    ],
    faq: [
      { question: 'Is a larger match always the better move?', answer: 'Its value depends on the goal, the effect it creates and the moves required to use it. Count the target progress that the larger match guarantees and compare the next legal actions it leaves.' },
      { question: 'Should I make matches at the bottom first?', answer: 'Bottom matches change more of a board with downward gravity. Use that when you need new options, and consider a smaller change when you already see an important target match you want to preserve.' },
    ],
    references: [],
    related: ['timed-vs-move-limited-puzzles', 'sorting-puzzles'],
  },
  'touch-controls-portrait-vs-landscape': {
    answer: 'Test taps, drags and swipes separately in the opening round. Then compare the reach of frequent controls with your usual grip. Portrait or landscape only helps when the board and its pause, restart and confirmation controls remain readable and easy to activate in that orientation.',
    takeaways: ['Check whether a drag acts immediately or on release.', 'Test the bottom row and screen-edge controls.', 'Repeat a real move after rotating or changing zoom.'],
    sections: [
      ['Check selection and confirmation as a pair', [
        'A control can feel accurate when you select a piece and still be awkward when you confirm its destination. In the first round, select one piece, cancel the selection if possible, then perform a full legal move. Note when the game commits the action. Some games need a second tap, while others place the piece as soon as your finger leaves the screen.',
        'Try a correction before a long session. If your finger covers the destination, can you slide to another square before release? If the action commits immediately, is Undo nearby? A predictable way to correct a small input error matters to repeated play. Use the game’s stated controls and a reversible early move to discover that behavior.',
      ]],
      ['Compare layouts with the same short sequence', [
        'Choose a sequence that includes the most frequent actions, such as selecting a tile, choosing a destination and restarting. Perform it in portrait, rotate when the page permits it, then repeat in landscape. Compare how often you change your grip and whether any instruction or control is hidden. Keep the sequence the same so the comparison concerns layout.',
        'Button spacing also matters. W3C’s target-size guidance explains the role of both active area and separation. You can check the practical result by repeatedly tapping a crowded control in a practice state. If neighboring controls are easy to trigger, look for a larger-controls setting or another supported input method. Rotation helps only when the resulting layout improves the actions you need.',
        'After returning from a pause panel, repeat the sequence once more. An interface that changes its control positions between panels can require a new grip during ordinary play.',
      ]],
    ],
    faq: [
      { question: 'Is landscape always better for a phone game?', answer: 'Check the board and its frequent controls in each supported orientation. Landscape can enlarge one part while reducing space for instructions or moving a control beyond a comfortable reach.' },
      { question: 'Why does the page move when I drag a piece?', answer: 'The browser and the game can both respond to touch movement. Try a drag within the board, read the game’s instructions and use its fullscreen option when offered. Record the device and page if the same drag consistently scrolls instead of moving.' },
    ],
    references: [{ title: 'W3C — Target size and spacing', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html' }],
    related: ['accessible-browser-game-settings', 'keyboard-controls-not-working'],
  },
  'are-free-browser-games-safe': {
    answer: 'Check the page address, identify the game’s own start control and evaluate unexpected permission requests before proceeding. Use the publisher’s help for downloads or account requirements. A browser game can still contain external links, advertising or local saves, so read the controls and storage information that apply to that page.',
    takeaways: ['Identify the publisher page and the intended start control.', 'Read a permission request in the context of the action you took.', 'Understand the save method before clearing website data.'],
    sections: [
      ['Treat an unexpected redirect as a new decision', [
        'If pressing a button opens another page, inspect its address and purpose before interacting. Return to the original tab if you were trying to start a game. Google’s Chrome Help describes persistent pop-ups, unfamiliar redirects and infection alerts among the signs that merit checking unwanted software or site behavior. Follow the browser’s own help when those symptoms persist.',
        'Avoid guessing that two similar-looking buttons serve the same purpose. Read their visible text and the surrounding page. A download prompt should identify the item it is asking you to obtain. If the game publisher provides browser instructions, compare the request with those instructions. A mismatch gives you a reason to stop that action and seek clarification from the publisher.',
      ]],
      ['Review a permission at the site level', [
        'Chrome lets you review permissions for an individual site through its settings. This gives you a place to inspect a permission you previously granted without changing every website’s settings. Start from the actual page address, find the relevant permission and read the browser’s description before changing it. The options depend on the permission and browser version.',
        'For a shared device, make the same check with the person who usually manages the browser. Explain which page caused the request and what you were trying to do. Keep the report concrete, such as a location request after opening a color puzzle. Context helps distinguish a feature you intended to use from a request that appeared unexpectedly.',
        'Retain the original page address when asking for help. A screenshot of a prompt without its address can leave the publisher unable to identify which page generated it.',
      ]],
    ],
    faq: [
      { question: 'Do browser games need an extension?', answer: 'Many games run directly in a supported browser. If an extension prompt appears, compare it with the publisher’s stated requirements and verify what the extension does before choosing whether to install it.' },
      { question: 'Can I undo a site permission?', answer: 'Browsers provide site-permission settings. Open the settings for the actual page address and review the specific permission. The available options depend on the browser and the feature involved.' },
    ],
    references: [
      { title: 'Google Chrome Help — Change site permissions', url: 'https://support.google.com/chrome/answer/114662?hl=en' },
      { title: 'Google Chrome Help — Unwanted pop-ups and redirects', url: 'https://support.google.com/chrome/answer/2765944?hl=en' },
    ],
    related: ['browser-game-save-data', 'a-parents-guide'],
  },
  'how-we-curate-games': {
    answer: 'A useful game description states the source, the input method, the goal and the limits of the available evidence. Zupilo’s guides use clearly described examples and browser documentation where relevant. A constructed example explains a decision under its stated rules, giving readers conditions they can compare with another title.',
    takeaways: ['Identify who publishes the version being described.', 'Keep observed behavior separate from a constructed example.', 'Explain a useful decision with enough rules to reproduce it.'],
    sections: [
      ['Explain the example and the evidence', [
        'An editorial guide should tell readers what kind of evidence it uses. A worked puzzle can define its own starting board and rules so the reader can follow each decision. A browser-support explanation can cite the documentation for the feature involved. A claim about a particular release needs evidence tied to that release, device and context. These different forms of explanation answer different questions.',
        'The examples in this journal describe their rules directly. When a guide uses a four-bottle board or a fixed-length route, the point is to demonstrate the reasoning under those stated conditions. Readers can then compare the conditions with another game. A developer’s name, an appealing image or a familiar genre alone cannot establish that the same rules apply.',
      ]],
      ['Make corrections easy to investigate', [
        'A useful correction includes the article address, the passage involved and the observation or source that changes the conclusion. If a browser menu differs, include the browser and version. If a puzzle sequence has an error, identify the starting state and the first move that fails under the stated rules. That gives an editor a clear point to check.',
        'An update should address the affected explanation and its consequences. Changing a transfer rule may alter every later step in a sorting example. Correcting a keyboard binding may require changing the opening instructions and the answer to a related question. Read those connected parts together so the revised guide remains internally consistent and useful to someone arriving at any section.',
        'Keep the supporting reference close to the explanation it supports. A reader should be able to connect a browser-specific claim with the documentation for that feature.',
      ]],
    ],
    faq: [
      { question: 'Are the example boards taken from a particular game?', answer: 'Our worked examples state their own starting conditions and rules. When an article discusses a specific external product or browser feature, it identifies that context and supplies relevant references.' },
      { question: 'How do I report a factual correction?', answer: 'Use the contact page and include the article address, the passage involved and a reproducible observation or supporting source. For a browser issue, add the browser and device information.' },
    ],
    references: [],
    related: ['sorting-puzzles', 'are-free-browser-games-safe'],
  },
  'a-parents-guide': {
    answer: 'Play the opening round together and inspect the surrounding menus before deciding whether a browser game suits a child. Check the goal, failure behavior, external links, account features and stopping point. Confirm how progress saves so that pausing or sharing a device produces an outcome you both expect.',
    takeaways: ['Check the real first round and the pause menu together.', 'Explain external links, purchases and optional video controls.', 'Agree on an end point and check whether progress is retained.'],
    sections: [
      ['Make the surrounding buttons part of the demonstration', [
        'Once the first move is clear, return to the menu and inspect the controls around the board. Ask the child to identify Start, Pause, Restart and Back. Read any button that opens a profile, shop or external page together. This turns a general instruction about asking first into a concrete set of controls they can recognize in that game.',
        'Check what happens after a round ends. A win panel may include replay, next level or a link to something elsewhere. A loss panel may add optional ways to continue. Explain the specific options on that screen. The surrounding interface can change between the opening menu and the end of a round, so both moments belong in the first-session check.',
      ]],
      ['Try the agreed stopping point once', [
        'Choose a short round and use it to test the stopping plan. At the agreed point, pause or return to the menu using the visible controls. Resume only long enough to check the expected state. If the game offers accounts or several save slots, identify which one is being used before a second person starts playing on the same device.',
        'For browser permissions, use the browser’s site settings to review a request you already accepted. Chrome’s help explains that permissions can be managed for individual sites. Keep changes connected to the page you checked together. A practical first session leaves both of you knowing where the game starts, how to leave it and which controls require another conversation.',
        'Repeat the menu check when an update visibly changes the interface. A previously agreed stopping sequence is easiest to follow when its controls still have the same meaning.',
      ]],
    ],
    faq: [
      { question: 'Can a screenshot tell me whether a game suits my child?', answer: 'A screenshot shows one state. Play the opening round together and inspect menus, end-of-round options and external links to understand the actual session.' },
      { question: 'What should we check before stopping?', answer: 'Find Pause or the return-to-menu control, establish whether progress saves, and agree on a visible end point such as a completed round. Test the stop-and-resume behavior with a short session.' },
    ],
    references: [{ title: 'Google Chrome Help — Manage permissions for a site', url: 'https://support.google.com/chrome/answer/114662?hl=en' }],
    related: ['are-free-browser-games-safe', 'browser-game-save-data'],
  },
  'browser-game-save-data': {
    answer: 'Browser-game progress may live on the device, in a game account, or in both places. Check the publisher’s save instructions, the page address and the browser profile before clearing data or switching devices. Test a small milestone first, and use an official export or recovery option when the game provides one.',
    takeaways: ['Test account synchronization separately from a page refresh.', 'Check the original page, profile and account before diagnosing a loss.', 'Establish the save method before removing site storage.'],
    faq: [
      { question: 'Will my browser save follow me to another device?', answer: 'That depends on the game’s save system. A local save stays in its browser environment. Use the game’s documented account synchronization or export function when it offers one, and verify a small milestone on the second device.' },
      { question: 'Does private browsing retain a local save?', answer: 'MDN documents that private-session localStorage is cleared when the last private tab closes. Other game save systems vary, so check the publisher’s instructions before relying on an ongoing private session.' },
      { question: 'Can a screenshot restore my progress?', answer: 'A screenshot records visible information. It becomes a restoration method only if the game explicitly supports entering that information to reconstruct a save. Prefer the publisher’s export or recovery process.' },
    ],
    references: [{ title: 'MDN — How localStorage persists and differs in private browsing', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage' }],
    related: ['are-free-browser-games-safe', 'browser-game-lag'],
  },
  'keyboard-controls-not-working': {
    answer: 'If arrow keys scroll the page, check whether focus is on the game area, a menu or another page control. Use the documented keys, test one short press and compare the response with a held key. Record the exact action and visible result if the problem persists.',
    takeaways: ['Find the focus indicator before testing movement.', 'Compare a short key press with a held key.', 'Test Start, Pause and Restart as well as board movement.'],
    faq: [
      { question: 'Why do arrow keys scroll instead of moving the game?', answer: 'The page or another control may have keyboard focus. Click or tab to the game’s documented play area, check its focus indicator, and test a single listed movement key.' },
      { question: 'Why does holding a key move several times?', answer: 'Repeat behavior depends on how the game handles a held key. Compare one brief press with a hold in a safe practice state and check the control instructions for tap or hold actions.' },
    ],
    references: [{ title: 'MDN — Keyboard access and focus', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Keyboard' }],
    related: ['touch-controls-portrait-vs-landscape', 'accessible-browser-game-settings'],
  },
  'browser-game-lag': {
    answer: 'Identify whether the delay affects loading, animation, input or an online result. Compare the same short action after changing one relevant setting or closing an unnecessary task. Record the game page, scene and observed response so that each troubleshooting step tests a specific explanation.',
    takeaways: ['Describe when and where the delay begins.', 'Change one condition and repeat the same action.', 'Check save behavior before ending a browser process.'],
    faq: [
      { question: 'Does clearing browser data fix game lag?', answer: 'It can affect several kinds of stored information and may remove local saves. Start by identifying the delay and following the publisher’s troubleshooting instructions. Check save behavior before removing site storage.' },
      { question: 'Should I close a game using Chrome’s task manager?', answer: 'Ending a task can lose unsaved work. Establish how the game saves, then use the task information together with the visible behavior to decide which process, if any, to end.' },
    ],
    references: [{ title: 'Google Chrome Help — Update, tabs, extensions and task management', url: 'https://support.google.com/chrome/answer/1385029?hl=en' }],
    related: ['browser-game-save-data', 'keyboard-controls-not-working'],
  },
  'plan-a-puzzle-route': {
    answer: 'Read the movement, reuse, checkpoint and distance rules before drawing a route. Count the shortest possible distance to the next target, then account for obstacles and used tiles. In an exact-step puzzle, the route must preserve both the current budget and access to later checkpoints.',
    takeaways: ['Count horizontal and vertical separation for an orthogonal lower bound.', 'Carry used tiles forward when planning each later leg.', 'Inspect narrow passages before committing to a region.'],
    faq: [
      { question: 'How do I count the minimum moves on a square grid?', answer: 'With only orthogonal movement, add the horizontal and vertical separation. Obstacles and previously used tiles may require a longer legal route. Diagonal movement changes the calculation.' },
      { question: 'Why can a shortest route still fail the puzzle?', answer: 'It can consume a tile that a later checkpoint needs or enter an exit too early. Check the full sequence of required targets and the game’s reuse rules before choosing the current leg.' },
    ],
    references: [],
    related: ['sorting-puzzles', 'timed-vs-move-limited-puzzles'],
  },
  'timed-vs-move-limited-puzzles': {
    answer: 'A move limit rewards progress per counted action, while a time limit makes decision and input time part of the cost. Check what starts and pauses the clock and which actions consume moves. Compare guaranteed outcomes before depending on a cascade, bonus or setup sequence.',
    takeaways: ['Check the exact rules behind both counters.', 'Include setup and activation in a move-budget calculation.', 'Review the specific hesitation or low-value action after a failed round.'],
    faq: [
      { question: 'Should I plan every move in a timed puzzle?', answer: 'Use whatever inspection or practice the game permits to learn reliable action patterns. During a timed round, compare the value of further planning with the remaining clock and the risk of an incorrect input.' },
      { question: 'Does opening the pause menu always stop a timer?', answer: 'Timer behavior depends on the game. Check the stated rules and observe the counter in a short practice round before relying on the menu or a background tab to pause play.' },
    ],
    references: [],
    related: ['match-3-move-budget', 'plan-a-puzzle-route'],
  },
  'accessible-browser-game-settings': {
    answer: 'Check frequent controls, piece labels, keyboard focus and motion settings in a short opening round. Look for symbols or patterns alongside colors, enough spacing around targets, and a predictable way to pause or restart. Verify each setting in the actual board state where you need it.',
    takeaways: ['Check meaningful shapes or labels alongside color.', 'Test keyboard access through the whole opening sequence.', 'Compare motion and sound settings with visible feedback.'],
    faq: [
      { question: 'Will my device’s reduced-motion setting change every game?', answer: 'A website must respond to the preference for its animations to change. Check the actual game and its own effects settings after changing the device preference.' },
      { question: 'What makes a color-matching puzzle easier to read?', answer: 'Useful options include persistent piece symbols, shapes or patterns, clear selection cues and readable target counts. Compare pieces and completion states after changing the setting.' },
      { question: 'Is keyboard movement enough to establish keyboard access?', answer: 'Test Start, Pause, Restart and any required confirmation too. You need a visible focus indicator and a predictable way through the surrounding controls as well as movement on the board.' },
    ],
    references: [
      { title: 'W3C — Conveying information beyond color', url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html' },
      { title: 'W3C — Target size and spacing', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html' },
      { title: 'W3C — Keeping keyboard focus visible', url: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum' },
      { title: 'MDN — The reduced-motion preference', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion' },
    ],
    related: ['keyboard-controls-not-working', 'touch-controls-portrait-vs-landscape'],
  },
};
