/* Original examples. Browser observations are reproduced by tests/editorial-evidence.py. */
const bottle = (name, colors) => `<div class="evidence-bottle"><strong>${name}</strong><div class="evidence-tube${colors.length ? '' : ' evidence-tube-empty'}">${colors.length ? colors.map(color => `<span class="evidence-piece evidence-piece-${color}">${color}</span>`).join('') : '<span>Empty</span>'}</div></div>`;
const bottles = (label, values) => `<div class="evidence-bottle-state"><p class="evidence-stage">${label}</p><div class="evidence-bottles">${values.map((colors, index) => bottle('ABCDE'[index], colors)).join('')}</div></div>`;
const method = content => `<details class="evidence-method"><summary>How we checked this</summary>${content}</details>`;

// Render the same level data the player sees, even when the reader disables JS.
import {stages as flights} from '../games/puffin.mjs';
import {stages as songs} from '../games/idol.mjs';
import {stages as races} from '../games/stunt.mjs';

function scorecard(caption, labels, rows) {
  return `<div class="example-table practice-table"><table><caption>${caption}</caption>
    <thead><tr>${labels.map(text=>`<th scope="col">${text}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label,...values])=>`<tr><th scope="row">${label}</th>${values.map(value=>`<td>${value}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

function flightPlan(stage) {
  let total=5;
  return stage.route.map(({lanes},index)=>{
    const [left,right]=lanes.map(value=>value==='×2'?total*2:total+value);
    const side=Number(right>left);
    total=Math.max(left,right);
    const gate=lanes[side];
    return [index+1,side?'Right':'Left',gate==='×2'?gate:gate?'+'+gate:'Safe',total];
  });
}

export const EVIDENCE = {
  'puffin-rush-guide': {
    heading:'Check your count at each gate',
    summary:'Start with five birds. Read left and right as you face the lighthouse. A safe route through the clouds leaves the flock unchanged.',
    html:scorecard('Level 1 without boosters',['Gate','Side','Effect','Birds'],flightPlan(flights[0]))
  },
  'nova-encore-guide': {
    heading:'Rehearse the chorus on three keys',
    summary:'Times start when the show begins. Press as each heart crosses the line. Use the seconds to find your place if you lose the beat.',
    html:scorecard('Level 1 at '+songs[0].bpm+' BPM',['Note','Seconds','Lane','Key'],
      songs[0].notes.map(({time,lane},i)=>[i+1,time.toFixed(2),['Left','Middle','Right'][lane],'ASD'[lane]]))
  },
  'nitro-skyline-guide': {
    heading:'Find all the ramps in the first race',
    summary:'Count the rows of gems and obstacles from the start. The approach column shows the gem to aim for in the row immediately before each jump.',
    html:scorecard('Level 1 ramp sequence',['Row','Approach','Ramp'],
      races[0].rows.flatMap((row,i,rows)=>row.ramp?[[i+1,...[rows[i-1],row].map(r=>['Left','Center','Right'][r.preferred+1])]]:[]))
  },
  'sunbay-express-guide': {
    heading:'Compare two ways to collect $120',
    summary:'Both runs use ordinary cars and manual gates. Buy the fare increase just after the third car. Each later crossing earns an extra $3.',
    html:scorecard('Total earnings before upgrade costs',['Cars','Base fare','Raised fare'],
      [3,6,12,16,17,24].map(n=>[n,'$'+5*n,n>17?'Finished':'$'+(15+8*(n-3))]))
  },
  'finfolk-bay-guide': {
    heading:'What do the remaining casts need to earn?',
    summary:'After your first trip back to the boat, check the sales total. Aim for at least the rounded average below on each of your last three casts.',
    html:scorecard('Level 1 sales plan',['Sold','Still needed','Per cast'],[21,25,29,33,37].map(sold=>['$'+sold,'$'+(110-sold),'$'+Math.ceil((110-sold)/3)]))
  },
  'sorting-puzzles': {
    heading: 'One spare bottle, two very different openings',
    summary: 'This original five-bottle example has a four-move solution. Splitting an already finished pair first spends two moves without opening any of the mixed bottles.',
    references: [],
    html: `<p>Use five bottles with two slots each. Read every bottle from top to bottom. A move transfers exactly one top piece into an empty bottle or onto the same color, with room remaining. The goal is a full, single-color bottle for each pair. This is a constructed example with explicit rules.</p>
<figure class="evidence-figure evidence-sort-figure">
${bottles('Starting position · top piece first', [['red','blue'],['blue','green'],['green','red'],['gold','gold'],[]])}
<div class="evidence-stage-divider" aria-hidden="true">↓</div>
${bottles('After four moves · every pair complete', [['blue','blue'],['green','green'],[],['gold','gold'],['red','red']])}
<figcaption>Each color also has a written label. D stays complete throughout; E is the only bottle that starts empty.</figcaption></figure>
<h3>The four-move route</h3>
<ol class="evidence-steps">
<li><strong>A → E, red.</strong> Blue becomes reachable in A, which now has room for its matching piece.</li>
<li><strong>B → A, blue.</strong> A is complete. This exposes the green piece in B.</li>
<li><strong>C → B, green.</strong> B is complete. Red becomes reachable in C.</li>
<li><strong>C → E, red.</strong> The red pair is complete and C becomes the new empty bottle.</li>
</ol>
<div class="evidence-callout"><h3>The tempting detour</h3><p>Moving gold from D to E is legal. It leaves one gold in each bottle, while A, B and C remain full. Their top colors cannot land on gold. The only legal moves now join those gold pieces again. Returning E → D restores the exact starting position after two moves; joining D → E restores the same useful arrangement with the spare bottle renamed.</p></div>
<p>The lesson is to inspect the piece a move exposes. Here, moving red frees blue and starts a chain. Moving gold exposes another gold and interrupts access to the only spare bottle.</p>
${method('<p>Checked on November 20, 2026 with an independent state-search script. It verifies every transfer, bottle capacity and color count, and finds four moves as the shortest solution. After the gold-first opening, it confirms that the two gold-merging moves are the only legal choices. No particular commercial game or whole-run pouring rule was tested.</p>')}`,
  },
  'browser-game-save-data': {
    heading: 'What a saved value follows in a browser',
    summary: 'An isolated browser check shows why another path can retain local progress while another site or browser session cannot see it. A retained value is evidence about that storage area, rather than proof of cloud synchronization.',
    references: [
      { title: 'MDN — localStorage and website origins', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage' },
      { title: 'MDN — sessionStorage and page sessions', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage' },
    ],
    html: `<p>We saved one test value, <strong>level-4</strong>, using localStorage and sessionStorage, then compared a reload, another path and a new tab. Changing one condition at a time shows which storage area still held the same value. Use the table to distinguish these situations before changing your own browser data.</p>
<figure class="evidence-figure"><div class="evidence-storage-map">
<div class="evidence-origin evidence-origin-shared"><span class="evidence-diagram-label">Same origin · same isolated browser context</span><strong>localStorage</strong><div class="evidence-paths"><span>/start <b>level-4</b></span><span>/another-path <b>level-4</b></span><span>New tab <b>level-4</b></span></div></div>
<div class="evidence-origin evidence-origin-separate"><span class="evidence-diagram-label">Different origin</span><strong>Separate storage area</strong><span class="evidence-empty-value">No test value</span></div>
</div><figcaption>A path change kept the origin unchanged. Changing the host created a different origin in this check.</figcaption></figure>
<p class="evidence-scroll-hint">Scroll sideways for all columns <span aria-hidden="true">→</span></p>
<div class="evidence-table-wrap" role="region" aria-label="Observed browser storage results" tabindex="0"><table class="evidence-table"><caption>Observed in both tested browser engines</caption><thead><tr><th scope="col">One change at a time</th><th scope="col">localStorage</th><th scope="col">sessionStorage</th></tr></thead><tbody>
<tr><th scope="row">Reload the original tab</th><td>level-4 retained</td><td>level-4 retained</td></tr>
<tr><th scope="row">Open another path, same tab and origin</th><td>level-4 retained</td><td>level-4 retained</td></tr>
<tr><th scope="row">Open a new tab without an opener</th><td>level-4 retained</td><td>No test value</td></tr>
<tr><th scope="row">Open a different origin</th><td>No test value</td><td>Not measured</td></tr>
<tr><th scope="row">Open a fresh isolated browser context</th><td>No test value</td><td>Not measured</td></tr>
</tbody></table></div>
<h3>Turn the observation into a useful check</h3>
<p>Record the original game address and browser profile before comparing another session. A matching title or a similar-looking board cannot establish that two pages share storage. Likewise, progress surviving a reload does not tell you whether the game uses localStorage, a different local database, a server, or a combination.</p>
<p>The new-tab result has a specific boundary: the tab had no opener. A tab opened by another page can initially receive a copy of that page’s sessionStorage, as <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage" rel="noopener noreferrer">MDN’s sessionStorage documentation explains</a>. Follow the game’s own export or account-sync instructions when moving progress between environments.</p>
${method('<p>Reproduced November 20, 2026 in headless Chromium 148.0.7778.96 and WebKit 26.4. Test pages were fulfilled inside disposable browser contexts, with two different test hostnames. No real game save, account or user browser profile was involved. The new-tab check explicitly verified that no opener existed. This measured a browser storage mechanism; it did not test browser restarts, long-term retention, storage eviction or any game’s cloud-save service.</p>')}`,
  },
  'keyboard-controls-not-working': {
    heading: 'Follow the key to the control that received it',
    summary: 'In a controlled page, the same keyboard can type into a text field, address a focused target, or reach the document. The visible target and the page’s handling of the key explain different parts of the result.',
    references: [
      { title: 'MDN — keydown event targets and focus', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event' },
      { title: 'MDN — KeyboardEvent.key and default actions', url: 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key' },
    ],
    html: `<p>We compared three starting points: a text field, a target reached with Tab, and empty page space. We pressed one key at a time and checked both the visible response and the element that received it. In this example, the focused target was set up to respond to Arrow Down.</p>
<figure class="evidence-figure"><div class="evidence-focus-path">
<div class="evidence-focus-stop"><span class="evidence-step-number">1</span><strong>Text field</strong><span>Letters go here while it has focus.</span></div>
<span class="evidence-focus-arrow" aria-hidden="true">→</span>
<div class="evidence-focus-stop evidence-focus-selected"><span class="evidence-step-number">2</span><strong>Focused target</strong><span>Tab moved here. Arrow Down was handled.</span></div>
<span class="evidence-focus-arrow" aria-hidden="true">→</span>
<div class="evidence-focus-stop"><span class="evidence-step-number">3</span><strong>Following button</strong><span>The next Tab left the target.</span></div>
</div><figcaption>Observed order in this fixture. A different page or browser keyboard-navigation setting can produce a different tab order.</figcaption></figure>
<p class="evidence-scroll-hint">Scroll sideways for all columns <span aria-hidden="true">→</span></p>
<div class="evidence-table-wrap" role="region" aria-label="Observed keyboard event results" tabindex="0"><table class="evidence-table"><caption>Same inputs, different active targets</caption><thead><tr><th scope="col">Action</th><th scope="col">Observed event target</th><th scope="col">Visible result</th></tr></thead><tbody>
<tr><th scope="row">Type A in the text field</th><td>The text field</td><td>The field contains “a”.</td></tr>
<tr><th scope="row">Tab, then press Arrow Down</th><td>The focusable region</td><td>One handled response; no page scroll in either engine.</td></tr>
<tr><th scope="row">Click empty page space, then Arrow Down</th><td>The document body</td><td>Uncancelled event in both engines; Chromium scrolled, WebKit did not in this check.</td></tr>
</tbody></table></div>
<h3>Separate the target from the action</h3>
<p>A focus outline tells you where to investigate first. It does not prove that the page implements the key you pressed. Conversely, an arrow that scrolls can indicate a default browser action rather than an instruction reaching the intended game control. The two questions are: which element received the key, and did that element handle it? MDN describes <a href="https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event" rel="noopener noreferrer">how focus determines the keydown target</a> and <a href="https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key" rel="noopener noreferrer">how a handler can cancel the default key action</a>.</p>
<p>For your own report, describe the visible focus location, the documented key and one resulting action. Compare a single press before holding the key. If Tab never reaches the intended control, record that boundary instead of assuming that clicking somewhere nearby gives it keyboard focus.</p>
${method('<p>Reproduced November 20, 2026 with headless Chromium 148.0.7778.96 and WebKit 26.4 at a 1280 × 720 viewport. We recorded the keydown target, whether the event’s default action was cancelled, the active element after Tab, and whether the page scrolled. The WebKit default-scroll difference is reported rather than treated as a universal browser rule. This was an isolated browser check, not a compatibility result for a particular game.</p>')}`,
  },
};
