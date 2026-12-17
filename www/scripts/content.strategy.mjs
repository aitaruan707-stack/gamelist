// Examples refer to the playable English campaign. See strategy.test.mjs for level fixtures.
const lessons = {
  prism: {
    title:'How to clear a full tray in Prism Parade',
    link:'Free a tray slot before the next lap',
    caption:'Read the outer edge of the heart first. A tile hidden behind another color cannot take a charge from that direction.',
    description:'Plan a lap around the heart mosaic, count returning gliders and keep a spare tray slot for a three-star clear.',
    answer:'Wait for the track to empty. Hold a stored gem to preview its lap. Look for one that can spend every remaining charge. Relaunching that gem frees a slot for good. If no color can hit anything and the tray is full, the run can end.',
    takeaways:['Level 1 gives you three launch columns and four tray spaces.', 'Count gliders still on the track as possible returns.', 'Aim for a clear without boosters for three stars.'],
    sections:[
      ['Read the heart from four sides', ['Imagine sliding a ruler down the picture from the top. In each column, stop at the first colored square. Now do the same from the bottom and both sides. Those are the faces a passing glider can reach. A big patch in the middle can be useless on the first pass.']],
      ['Compare two launches with one space left', ['Suppose three gems are parked and one is still circling. A fresh launch that spends only part of its charge could leave two gliders fighting over one space. Instead, let the first one finish and check the new edge. A stored gem with one charge and one visible hit is a good candidate to send next.', 'The board changes during a lap. A red hit can expose yellow on the next side. If the preview looks poor, slide off the gem before releasing.']],
      ['When to chase a chain', ['Hits less than half a second apart build the chain, with 25 points for every five. Try overlapping launches when both colors have a long exposed edge. Near the end, a lone square can matter more than the bonus.']]
    ],
    faq:[['Does a second lap refill a glider?', 'It carries its unused charges back onto the track. Check the number before sending it again.'],['Can I add a tray space?', 'Pocket gives you one extra slot. Using it rules out a three-star finish on that attempt.']],
    related:['petal-press-guide','plan-a-puzzle-route']
  },
  velvet: {
    title:'Velvet Eight pool guide to called shots and the black 8',
    link:'Call the eight and avoid a scratch',
    caption:'The white ring marks first contact. Read the object ball’s path from that point toward the called pocket.',
    description:'Line up a cut, choose a bank off the cushion and check where the cue ball will finish before you shoot the eight.',
    answer:'Clear your group first. Select the eight, tap the intended pocket and check the gold marker before shooting. The eight must fall in that pocket on a legal shot. A scratch on the same stroke loses the rack.',
    takeaways:['Break with a pot or send four object balls to rails.', 'A legal called pot after the break assigns the groups.', 'Solids run from 1 to 7 and stripes from 9 to 15.'],
    sections:[
      ['A stripe dropped on the break. What now?', ['The table is still open. Suppose the 12 fell and the 3 now has a clear path to a corner. Call the 3 and that corner. If you make the shot legally, you take solids. Check the path to your next solid before adding power.']],
      ['Practice the cut in two steps', ['Tap a legal ball and its pocket. Trace a line back from the pocket through the center of that ball. The white contact ring belongs on the far side of the ball along that line. Fine-tune with the arrows if the projected path clips a neighbor.', 'Now follow the white ball. A nearly straight shot toward a pocket can send it in behind the target. Try a lower strike on the spin dial for draw and compare the exit with a center hit. Slide the cue forward to cancel a pull.']],
      ['When a direct shot is blocked', ['Tap a lit rail marker to set a bank. Check both legs of the route, especially the short stretch just after the cushion. If the angle is poor and you still have group balls, consider Safety. Hit a legal ball first, then make a pot or send a ball to a rail to avoid conceding ball in hand.']]
    ],
    faq:[['What if the eight drops on the break?', 'Choose to spot the eight or play the rack again. The break has its own ruling.'],['Where can I place the cue ball after a scratch?', 'After a normal foul, drag it to a clear spot. A break scratch limits placement to behind the head string.']],
    related:['spin-harbor-guide','touch-controls-portrait-vs-landscape']
  },
  puffin: {
    title:'Puffin Rush level 1 route for 31 birds or more',
    link:'Fly the ten gates to the lighthouse',
    caption:'Watch the leading bird as you cross the hoop. The number above the flock includes that bird.',
    description:'Follow the first ten gate choices, check the flock after each turn and see how an early loss affects the multiplier.',
    answer:'From the starting five birds, fly right, right, left, right, right, left, right, left, right, left. With no misses or boosters this route brings 47 birds home, sixteen above the level 1 target.',
    takeaways:['First five counts after crossing are 8, 11, 11, 14 and 28.', 'Last five counts are 32, 32, 38, 44 and 47.', 'Steer the leader through the opening.'],
    sections:[
      ['Build the flock before the double', ['Take both +3 hoops on the right. The gap on the left of the first storm costs nothing. Cross back to the right for another +3. You should have 14 when the purple hoop arrives. Choose ×2 on the right to take 28 into the second half.', 'If you picked +1 instead of +3 at the second gate, the same double gives 24. That early difference of two birds has become four.']],
      ['Make the two storm crossings', ['After the multiplier, fly left for +4. The next clear path is on the right. Start moving back as soon as the leader crosses the hoop. Take +6 on the left, +6 on the right, then +3 on the left. The lighthouse checks the final flock against 31.']],
      ['Practice a late change of direction', ['Tap a hoop to follow it, then drag toward the inside edge if the next safe opening is across the water. Look at the bright arcs to confirm the selected path. On later islands a moving pair can drift while you approach.']]
    ],
    faq:[['Why did two birds disappear between the hoops?', 'Missing both openings costs two birds. Watch the leader rather than the width of the flock.'],['Can I finish below 31?', 'Yes. A surviving flock can finish below the three-star target. Running out of birds ends the flight.']],
    related:['nitro-skyline-guide','touch-controls-portrait-vs-landscape']
  },
  glowcap: {
    title:'Glowcap Grove survival guide for a 70-light finish',
    link:'Route fireflies around a wisp crowd',
    caption:'The circle around the mushroom shows how far you can see. Watch for wisps crossing the dotted route.',
    description:'Choose a firefly route around stumps, save Dash for a blocked exit and pick a spark upgrade that fits the crowd.',
    answer:'Keep an exit open as you walk to each firefly. One pickup restores up to 18 light, while each cleared wisp gives 2. For three stars you need at least 70 light when the night ends.',
    takeaways:['Tap a firefly to plot a path around stumps.', 'Drag to leave a dangerous route immediately.', 'Space or Shift triggers a short protected dash.'],
    sections:[
      ['Look beyond the dotted line', ['The path bends around wood, but a wisp can walk across it. Before following the route, find a second way out of the clearing. If enemies approach from both sides, drag sideways into open ground. Tap the firefly again once the group turns.']],
      ['Decide whether a detour is worth it', ['At 56 light a full pickup could take you to 74. Seven wisp clears would only take you to 70 before any fading. If a firefly is just beyond a single group, keep Dash ready and take the shorter route. A distant pickup behind several stumps may cost much of that margin.']],
      ['Choose the upgrade by watching the last fight', ['If sparks start too late, take reach. If several wisps stay inside the glow while you circle, try faster sparks. A repeating moon ring is useful when a group closes from several directions. Keep moving while your mushroom fires.']]
    ],
    faq:[['Can I keep steering while I dash?', 'On a phone, hold a direction with one finger and tap Dash with another.'],['Does reaching 70 light lock in three stars?', 'The finish check uses the light you have left at the end. Keep collecting after crossing 70.']],
    related:['tempest-tails-guide','keyboard-controls-not-working']
  },
  sunbay: {
    title:'Sunbay Express level 1 toll upgrades and the $120 goal',
    link:'Choose a fare increase or another lane',
    caption:'Look at the number of cars waiting behind each gate before spending the next payout.',
    description:'Compare the first fare increase with automation and an extra lane. Work out how many cars you need before the gold timer runs out.',
    answer:'Open the first gate manually. At $15 you can raise the standard fare from $5 to $8. When cars arrive one at a time, the higher fare earns more from each arrival. If the lines keep growing, improve collection speed or add a lane.',
    takeaways:['Level 1 asks for $120 in 29 seconds for gold.', 'Upgrades spend cash but leave total earnings intact.', 'Gold cars pay three times the current fare.'],
    sections:[
      ['Count crossings instead of watching the clock', ['At $5 a car, a road with no gold vehicles needs 24 crossings. Collect three ordinary fares, buy the first increase and the counter still reads $15 earned. Fourteen more ordinary cars at $8 add $112. That clears the target in 17 crossings.']],
      ['What a long queue tells you', ['Swipe across occupied booths or press Space to open the gates together. A tap just before a car arrives reserves an opening. If the next sweep always finds cars waiting, the first automation upgrade costs $25. Speed shortens the automated cycle.', 'The first additional lane costs $48. Check how much of the target remains before saving up. Near the finish, opening the existing gate a few more times can be quicker.']],
      ['Read a sudden spike', ['The rate averages the previous five seconds. A single gold car at the upgraded fare brings $24 and can briefly exaggerate the rate. Watch a second interval before deciding that the queue has settled.']]
    ],
    faq:[['Can I finish after 29 seconds?', 'Yes. Keep serving cars to finish the level. The early deadline is for gold.'],['What does Pass do?', 'It collects from waiting cars. Save it for a queue with several paying drivers.']],
    related:['finfolk-bay-guide','vault-vortex-guide']
  },
  wild: {
    title:'Wildheart Valley opening formation and merge guide',
    link:'Spend six fruit and protect your back row',
    caption:'Follow the path from the nearest rival to the deer. Put a bear in the way before pressing Play.',
    description:'Spend the first six fruit, decide when two animals should merge and keep enough teammates standing for three stars.',
    answer:'A bear and a fox cost three fruit each. With the opening six fruit you can recruit both. Place the bear toward the nearest threat and give the fox room to attack from the side. If a deer is on your board, leave it behind the bear.',
    takeaways:['Two animals must match in both kind and rank to merge.', 'Z takes back a setup move before battle.', 'Tap a rival to focus the team once combat begins.'],
    sections:[
      ['Budget for the square you need to fill', ['Level 1 faces you with two bears and a fox. Count your exposed squares before buying. A new deer costs four fruit, leaving only two from the initial six. That is too little for a new bear, so check whether you already have a front line.']],
      ['Try a merge, then inspect the gap', ['Drag one rank-one bear onto another. Look at the square you just emptied. Would a rival now have a short route to your healer? If so, undo the move and swap positions first. You can also drag a recruit card straight onto its rank-one match.']],
      ['Time Guard at normal speed', ['Focus the closest threat to the healer and watch Guard for the gold flash. Tap it or press G to soften the incoming hits. For a starting group of four, three survivors leave you at 75%. Two leave you at 50%, below the three-star requirement of 70%.']]
    ],
    faq:[['Can two foxes of different ranks combine?', 'No. Match their ranks first. You can still change their positions.'],['Why did Space speed up the battle?', 'Space starts combat during setup. During a fight it switches between normal and double speed.']],
    related:['corgi-crystal-guard-towers','glowcap-grove-guide']
  },
  hoard: {
    title:'Vault Vortex level 1 treasure routes and tank upgrades',
    link:'Bank 35 pieces without a wasted trip',
    caption:'The colored ring shows cargo. Route each color through its matching chest to make space.',
    description:'Plan a short sweep through four piles, unload a mixed tank and choose between suction and an extra eight spaces.',
    answer:'On level 1 you have 35 pieces and a 14-space tank. Draw a short curve through a dense pile and finish at a matching chest. Watch the ring empty before steering back out. Every piece has to reach a chest.',
    takeaways:['The opening gold time is 24 seconds.', 'Sort plots a trip to the chests for the colors on board.', 'Tap a new destination to take over from Sort.'],
    sections:[
      ['Work backward from the chest', ['Pick the closest pile with a clear path to its matching chest. Drag through the thick part of the pile and lift to send the cleaner along the dotted line. Turn toward the chest while the last nearby gems are still being drawn in.']],
      ['Why the tank still looks full', ['Consider a load with nine pieces of one color and five of another. Crossing the first chest can leave five aboard. The next sweep has room for just nine. If the second chest is on the way, cross it before taking the next pile. Otherwise try Sort and interrupt it once the route is clear.']],
      ['Buy space only if it saves a trip', ['Without an upgrade, 14 + 14 + 7 covers the vault in three full or partial loads. The first tank upgrade costs 24 and raises capacity to 22. Even if you bank 14 first, the remaining 21 can fit together. If you keep missing gems at the edges, stronger suction for 18 may save more time.']]
    ],
    faq:[['Does collecting the last gem finish the vault?', 'Bank the last piece in its matching chest to finish.'],['What happens if the timer passes gold?', 'You can continue sweeping and clear the vault with a slower time.']],
    related:['sunbay-express-guide','sorting-puzzles']
  },
  ping: {
    title:'Spin Harbor table tennis serves, spin and short returns',
    link:'Move to the bounce and brush for spin',
    caption:'Watch the bounce marker on the table and bring the paddle to the same depth as the ball.',
    description:'Practice the two bounces of a serve, get the paddle into position and use backspin to follow a deep drive with a short ball.',
    answer:'Move to the landing marker before the ball arrives. Let it bounce once on your half and meet it at that depth. Brush sideways for curve, push toward the net for topspin or draw the paddle toward you for backspin.',
    takeaways:['Tap or press Space to start the toss.', 'A legal serve bounces on your side and then across the net.', 'The first opponent is Milo. Play to 11 with a two-point lead.'],
    sections:[
      ['Watch the first two marks', ['Serve once without a large sideways motion. Follow the ball down to your own half and across to Milo’s. Next time pull back as the ball rises. Compare how far the second bounce lands from the net. If the serve brushes the net and still lands correctly, replay it.']],
      ['Separate footwork from spin', ['A paddle directly below the ball on screen can still be too close to your end of the table. Use the shadow and bounce marker to adjust forward or back. Get one plain return in, then add a small sideways movement at contact on the following ball.']],
      ['Build a deep and short rally', ['Push the first return deep. If Milo retreats, bring the next ball down short with a pull toward you. Stay close enough to cover a short reply. If he barely moved on the first drive, send another deep ball before trying the change of length.']]
    ],
    faq:[['Can I volley a rally ball?', 'Wait for one bounce on your side. Meeting the ball early can leave the paddle out of position.'],['Is 11–4 worth three stars?', 'It wins the game, but the top rating requires holding the opponent to three points or fewer.']],
    related:['riviera-tennis-guide','feather-flight-guide']
  },
  padel: {
    title:'Riviera Tennis tie-break guide for clay and padel',
    link:'Serve safely and return off the glass',
    caption:'Use the inner sidelines for a singles drive. After serving, recover before the next bounce.',
    description:'Choose a first and second serve, read the diagonal service box and adjust your return when switching from tennis to padel.',
    answer:'Select a mode before serving. In Tennis, aim inside the gold service box and let the returner play after the bounce. A rally volley is legal after the service return. In Padel you can also play a rebound off the glass before the second bounce.',
    takeaways:['The tie-break starts with a target of seven.', 'At 6–6 you need two consecutive points to finish immediately.', 'Keep your rival to two points or fewer for three stars.'],
    sections:[
      ['Use the second serve to find your range', ['Try Flat on the first delivery. If it misses, aim farther inside the highlighted box on your second try. Practice Kick and Slice from the same serving side so you can compare their paths against the same line.']],
      ['Give yourself space after a drive', ['Drag on your half to get behind the bounce. Tap a spot inside the far singles line as the ball approaches. After sending your opponent wide, move back toward the middle. If they rush forward, press K for a lob over the space behind them.']],
      ['Read the back wall in Padel', ['When a deep shot lands inside your half and travels toward the glass, step out of its direct path. Turn toward the rebound and drive before it bounces again. On clay you need to intercept that same shot on its first trip past you.']]
    ],
    faq:[['Can I take a serve in the air?', 'Allow the serve to land first in either mode.'],['Which keys select a shot?', 'Space or J drives, K lobs and L plays a tennis slice. Move with WASD or the arrow keys.']],
    related:['spin-harbor-guide','feather-flight-guide']
  },
  slice: {
    title:'Sugar Shatter charged swipes and the five-piece order',
    link:'Save a full swipe for the next candy',
    caption:'A swipe through the center of the candy splits it once all six charge bars are lit.',
    description:'Build six charges, carry a full swipe into a fresh sculpture and choose a first upgrade for the 17-second opening order.',
    answer:'Hold the candy until the sixth charge lights up. Drag across the middle in one long stroke and release. If the current sculpture is almost gone, chip it apart with one more tap and use the stored swipe on the fresh piece.',
    takeaways:['The first order contains five sculptures.', 'Power starts at $10, Crit at $14 and Auto at $17.', 'A full cut removes the remaining strength of the current piece.'],
    sections:[
      ['Turn a hold into a slice', ['Start near one side of the figure. Stay still while the charge bars fill, then slide past the center toward the opposite edge. You can keep the same finger down. A tiny flick along the outline can leave all six bars lit because the stroke missed the middle.']],
      ['Spend the swipe where it saves work', ['Imagine a sculpture one tap from breaking. Using a full cut there saves just that tap. Tap once instead and start a long stroke across the next intact piece. Compare the time left after the second break.']],
      ['Race the first clock', ['The gold time on level 1 is 17 seconds. That leaves about 3.4 seconds per piece including transitions. Keep holding or tap as the fragments scatter to queue the next piece. Try Power first for stronger manual taps. If you often pause to reposition, save for Auto.']]
    ],
    faq:[['Can I use a keyboard to chip?', 'Press Space to chip. Use a pointer or finger to draw the charged cut.'],['Does missing gold end the order?', 'You can keep breaking the remaining candy and finish with a slower time.']],
    related:['jelly-orchard-slicing','timed-vs-move-limited-puzzles']
  },
  stunt: {
    title:'Nitro Skyline racing guide to barrel rolls and drafting',
    link:'Take the first ramp and time a pass',
    caption:'The orange car rotates above the bridge. Look down the road for a clear landing lane.',
    description:'Find the first ramp, refill nitro in a rival’s slipstream and complete a roll before crossing the line ahead.',
    answer:'In the opening race, follow the center gem and move left for the first ramp. Tap as the car lifts to start a roll. After landing, follow the blue arrows behind the rival, move into a clear lane and use Nitro to pass.',
    takeaways:['Start with 60% charge. Nitro costs 50%.', 'A road gem adds 18 percentage points and a landed roll adds 25, up to a full tank.', 'Win the race with at least one stunt for three stars.'],
    sections:[
      ['Separate steering from the stunt', ['Tap the ramp while it is still ahead to take its lane. Wait for the car to lift and the roll prompt to appear before the next tap. Watch the roll counter after landing. If it stays at zero, take the next ramp and start the rotation earlier.']],
      ['Calculate a second burst', ['Suppose you spend the opening boost immediately. You have 10% left. One gem brings it to 28%, then a landed roll takes it to 53%. That is enough for another burst even without drafting. Save it if the lane ahead is blocked.']],
      ['Use the rival as a moving guide', ['Close the gap on a straight and settle behind the rival while both cars are on the ground. Watch for the blue arrows and a rising tank. Move out before spending the charge. Each burst lasts 2.2 seconds, so find clear road first. Check that the distance turns positive.']]
    ],
    faq:[['Can I use the keyboard for the roll?', 'Use Up or Down for a stunt. Left and Right steer, and Space activates Nitro.'],['Why can’t I spend a second boost immediately?', 'Wait for the current burst to end. Nitro and Turbo cannot run together.']],
    related:['mesa-moto-guide','puffin-rush-guide']
  },
  tide: {
    title:'Tempest Tails cannon angles and the route back to port',
    link:'Line up a broadside and bring stars home',
    caption:'The shaded arcs extend from the sides of the striped ship. Let a ghost enter one before firing a volley.',
    description:'Turn a chase into a broadside, collect the first three stars and chart a return route that protects your hull.',
    answer:'Sail across a ghost ship’s path so it enters a side arc. The cannons fire automatically at targets in range. Tap Volley or press E for an extra burst. Collect the floating stars, then follow the return arrow to the starting port.',
    takeaways:['Level 1 needs three stars in the hold.', 'M opens the chart and pauses the action.', 'Dock with at least 70 hull for a three-star result.'],
    sections:[
      ['Turn before you reach the ghost', ['A ship coming straight at your bow can sit between the two firing arcs. Tap open water to one side of it. As your ship turns, watch the arc sweep across the target. Maintain a sideways pass long enough for the cannonballs to travel.']],
      ['Separate a hit from a pickup', ['Watch the sea after a ghost disappears. Approach the floating star until the cargo counter changes. If a second ghost is closing, plot a line past the star that keeps the next enemy off your side. Save Volley until a target is inside the arc.']],
      ['Plan the trip back while paused', ['Once the third star is aboard, open the chart. Locate the harbor and check the route around islands. Tap the return arrow to head home. At 72 hull even a single six-point hit on level 1 can cost the top rating, so steer around the next fight.']]
    ],
    faq:[['Why is the level still running after three pickups?', 'You must bring the cargo back to the starting harbor.'],['How do I stop near a pickup?', 'Tap your ship to drop anchor or use S to brake. Open the map if you need time to plan.']],
    related:['glowcap-grove-guide','finfolk-bay-guide']
  },
  stamp: {
    title:'Petal Press stamp order for First light and taped prints',
    link:'Print the sun behind the mountain',
    caption:'Compare the overlap in the sample with your own print. The topmost ink tells you which stamp came later.',
    description:'Solve the first two-color print, use overlaps to work backward and decide when to peel the tape on later cards.',
    answer:'On level 1, First light, print the round sun first and the triangular mountain second. The peak covers the lower part of the sun. In the initial tray that means the second stamp followed by the first.',
    takeaways:['Drag a stamp over the paper to see its position.', 'Release outside the paper to cancel the preview.', 'Slide across the sample to compare the two prints.'],
    sections:[
      ['Find the one patch that proves the order', ['Look where the mountain slope crosses the circle. The rest of the sky looks the same in either order. A round edge cutting through the peak means the sun went down last. Reset and reverse those two impressions.']],
      ['Read a three-color sample backward', ['On Little fox, compare the cheeks with the orange face. The cheeks must sit above the face where they overlap. Look for the smallest dark marks and check which color surrounds them. Write down the top layer first, then reverse your list before pressing any stamps.']],
      ['Track what the tape protects', ['Tape appears after level 20. Look at the stripe across the example. An earlier color can show through where a later layer was masked. Print any base that should remain visible, apply tape before the ink it blocks, then peel before adding any detail that crosses the stripe uninterrupted.']]
    ],
    faq:[['Do I have to drag every stamp?', 'A tap places it in its registered position. Dragging helps you check the layer first.'],['How do I earn three stars?', 'Match the sample without boosters or a wrong proof. You can reset a print for free and retry.']],
    related:['prism-parade-guide','bamboo-mist-mahjong-pairs']
  },
  fishing: {
    title:'Finfolk Bay fishing guide for $110 in four casts',
    link:'Plan four casts and upgrade the hook',
    caption:'Lead the swimming fish with the hook. Start reeling once your catch is secure.',
    description:'Aim ahead of a school, decide when to reel early and compare Line, Hook and Bait for the opening sales goal.',
    answer:'Level 1 needs $110 within four casts for gold. Aim for roughly $28 per cast. Tap the water on the side you want, wait for the splash, then steer just ahead of a fish so it turns toward the hook.',
    takeaways:['The starting hook holds three fish.', 'A full hook returns automatically.', 'The catch becomes sales only when it reaches the boat.'],
    sections:[
      ['Let the fish swim into the hook', ['Watch the heads of the fish before casting. If a school is heading right, put the hook a little ahead of it. Drag gently after the splash to hold your chosen depth. Watch for a turn toward the hook before changing direction.']],
      ['Check the value of the first haul', ['Three ordinary fish from the top row pay $7 each. Four identical hauls would give $84, leaving you $26 short. After a $21 first cast you need $89 from three more trips. Try a deeper line or leave a slot open for a rare fish.']],
      ['Choose the upgrade you can use next', ['Line costs $17 initially and lets you reach deeper water. Hook costs $23 and adds a fourth space. Bait starts at $21 and improves the value of each fish. If you keep returning with empty slots, work on your route or value first.', 'Tap Reel to end a poor descent early. Hold it on the return to wind faster. On touchscreens you can keep steering with one finger and reel with another.']]
    ],
    faq:[['Does a fifth cast end the trip?', 'You can still reach the sales goal after four casts. The extra trip costs the gold finish.'],['How do I cast with the keyboard?', 'Space casts, Left and Right steer, Down recalls the hook, and holding Space speeds up the return.']],
    related:['sunbay-express-guide','tempest-tails-guide']
  },
  shuttle: {
    title:'Feather Flight badminton serves, drops and jump smashes',
    link:'Read the green and gold shot cues',
    caption:'The ring by the player shows whether the shuttle is reachable. A high contact point opens up the smash.',
    description:'Choose a diagonal serve, move into range for a smash and pull a deep opponent forward with a soft drop.',
    answer:'Get under the incoming shuttle first. A green ring means a return is in reach. When the shuttle is high and the cue turns gold, tap Smash or press L. If the opponent is waiting deep, a drop into the front court can win the same rally.',
    takeaways:['Serve from the right on an even score and the left on an odd score.', 'The receiver stands diagonally opposite.', 'J plays Clear, K plays Drop and L plays Smash.'],
    sections:[
      ['Start with a short match', ['Choose seven points for practice. At 0–0, watch the diagonal target from the right service court. Try High to move the receiver back. If you win the point, the next serve comes from the left. Use the same target check before a Short or Flick serve.']],
      ['Make the opponent change direction', ['Clear deep and watch where the other player stops. If they stay near the back, aim inside the far singles sideline and drop short. If they run forward and lift the shuttle, move under it and wait for gold. A low return calls for another setup shot.']],
      ['Keep the aiming hand free', ['On a phone, keep one finger on movement and use a second for the shot. On a keyboard, move with A and D, aim with W and S and choose a shot with the other hand. Try Space for an automatic choice while learning the range cue.']]
    ],
    faq:[['Does 7–6 win a short match?', 'Play on for a two-point lead. From 6–6 the quickest finish is 8–6.'],['How many points can I concede for three stars?', 'Allow at most two in a short match or seven in a full 21-point match.']],
    related:['riviera-tennis-guide','spin-harbor-guide']
  },
  idol: {
    title:'Nova Encore level 1 outfit and rhythm notes',
    link:'Match the lilac outfit and play the opening beats',
    caption:'The three lanes line up with the left, middle and right keys. Tap when the heart meets the bright line.',
    description:'Find Petal, Phones and Lilac in the wardrobe, then practice the eleven hearts in the first stage show at 91 BPM.',
    answer:'Choose Petal under Outfits and Phones under Extras. Select Lilac while in either of those tabs. Check for 3/3 style before starting. The first four notes are middle, left, middle, right, or S A S D on the keyboard.',
    takeaways:['Use Z to check the look up close.', 'Turn on Music before the performance with M.', 'Aim for at least ten credited hits and at most two stray taps in level 1.'],
    sections:[
      ['Why the third request stays empty', ['Hair dye and fabric color have separate controls. If the outfit and accessory match but the color is still missing, open Outfits again and tap the lilac swatch. Check the third request before returning to Hair.']],
      ['Practice the eleven-note pattern', ['Rest three fingers on A, S and D. Read the first four as S A S D, the next four as A D A D, then finish S A D. On touch, think middle–left–middle–right, alternate the outside lanes twice, then play middle–left–right.', 'At 91 beats per minute each beat lasts about two thirds of a second. Watch the line for the first note. Use the Early or Late feedback to shift the next press rather than tapping twice to catch up.']],
      ['Read the results', ['Three stars require all three requests and at least 85% of the notes. Nine of eleven is about 82%, while ten is about 91%. Extra taps also matter. On this chart a third stray tap takes you above the top-rating limit.']]
    ],
    faq:[['Can I change my hairstyle and still match?', 'Yes. The first show checks the dress, accessory and fabric color.'],['Can I use numbers instead of letters?', 'Keys 1, 2 and 3 play the left, middle and right lanes.']],
    related:['sugar-shatter-guide','keyboard-controls-not-working']
  },
  moto: {
    title:'Mesa Moto jump timing and two-wheel landings',
    link:'Preload a jump and land Sunset Run',
    caption:'Look past the front wheel to the angle of the landing. Tilt the bike to match the ground before contact.',
    description:'Use the suspension on Sunset Run, judge a landing by its slope and turn one clean flip into a nitro burst.',
    answer:'Hold Gas on the climb. Hold Fwd to compress the suspension, then release Fwd near the crest for extra lift. Once airborne, ease the bike toward the angle of the landing. A red landing marker is a warning to adjust.',
    takeaways:['Sunset Run has two checkpoint flags and a gold time of 22 seconds.', 'A clean flip fills half the tank.', 'B or Shift spends half a tank for a 2.45-second burst.'],
    sections:[
      ['Ride the first jump without a trick', ['Hold W for gas. Climb with D held down and release D just before leaving the ramp. Compare that jump with one made using only gas. Watch where the tires touch down relative to the slope. Keep the more predictable takeoff for your timed run.']],
      ['Match the slope before touchdown', ['On a downhill landing the front wheel should sit a little lower than the rear. On a rising slope it should sit higher. Use short taps of A or D as you descend. If you are still rotating quickly, press the opposite lean early enough to slow the rotation.']],
      ['Spend the boost on a clear stretch', ['On a jump with enough height, hold a lean through one rotation and steady the wheels before landing. Check the tank after touchdown. Wait for a section where you can use the burst without overshooting the next ramp. A clean ride inside the gold time needs no flip.']]
    ],
    faq:[['Where do I restart after crashing?', 'The last checkpoint flag gives you a place to resume. Replay from the beginning for a crash-free attempt.'],['Can I use the arrow keys?', 'Up and Down control gas and brake. Left and Right lean back and forward.']],
    related:['nitro-skyline-guide','puffin-rush-guide']
  }
};

export function strategyGuides(games) {
  return games.flatMap(game => {
    const lesson = lessons[game.id];
    if (!lesson) return [];
    return [{
      ...lesson, gameId:game.id, slug:game.id === 'padel' ? 'riviera-tennis-guide' : game.slug+'-guide',
      topic:'Game strategy', shortTitle:lesson.link, updated:'2026-12-17',
      faq:lesson.faq.map(([question,answer])=>({question,answer})), references:[]
    }];
  });
}
