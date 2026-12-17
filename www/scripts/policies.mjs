// Static notices remain readable with scripts or optional storage disabled.
export function privacyPolicy(video) {
  const demo = video.provider === 'demo';
  return `
<section class="privacy-controls" id="privacy-choices" aria-labelledby="privacy-heading">
  <h2 id="privacy-heading">Privacy &amp; cookie settings</h2>
  <p>You can play all games with optional analytics turned off. Changing this choice keeps your progress, coins and settings.</p>
  <div id="analytics-controls" hidden>
    <p id="analytics-status" role="status" aria-live="polite"></p>
    <div class="privacy-buttons">
      <button type="button" data-analytics-choice="off" aria-pressed="false">Keep analytics off</button>
      <button type="button" data-analytics-choice="on" aria-pressed="false">Allow analytics</button>
    </div>
  </div>
  <noscript><p>Analytics is off while JavaScript is disabled.</p></noscript>
  <p class="choice-note">Your selection applies in this browser on this site. Return here from the footer to change it at any time. Clearing site data resets analytics to off.</p>
</section>
<nav class="policy-nav" aria-label="Privacy sections">
  <a href="#saves">Game saves</a><a href="#measurement">Analytics</a><a href="#advertising">Ads &amp; videos</a><a href="#messages">Comments &amp; contact</a>
</nav>
<section id="saves"><h2>Game saves and browser storage</h2>
<p>You can play without an account. This browser stores your levels, scores, stars, coins, boosters, daily rewards, game settings and configuration using IndexedDB or local storage. It also keeps local counts of reward offers, cancellations and completed videos. Those counts stay on this device.</p>
<p>Use the same browser profile to continue. Removing site data can erase your game saves, private notes and preferences. Reloading may restart an unfinished round. <a href="/guides/browser-game-save-data.html">Check a save before you clear data</a>.</p>
<p>Games and guides are searched in your browser. Search terms can appear in the page address, browser history and server requests, so leave out private information.</p></section>
<section id="measurement"><h2>Site delivery and optional analytics</h2>
<p>When you load a page, our hosting provider receives network information such as your IP address, browser type and the address requested to deliver the site and troubleshoot errors. See <a href="https://vercel.com/legal/privacy-policy">Vercel’s privacy policy</a>.</p>
<p>If you allow analytics, Google Analytics loads on the home page, game directory, collections, guides, topics and About page. It can use first-party cookies and identifiers to measure visits, device information and page interactions. Google receives network data, including your IP address, when your browser contacts its services. See <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a>.</p>
<p>We store your choice locally. Turning analytics off stops future measurement from this site. It does not erase information already sent. Allowing analytics does not give permission for personalized ads.</p></section>
<section id="advertising"><h2>Advertising and optional video rewards</h2>
<p>${demo ? 'The reward video currently plays a five-second Zupilo demonstration. It is not a paid ad. We do not serve live ads in this version.' : 'When available, a rewarded ad plays only after you choose to watch it.'} You can dismiss the offer and continue playing. Finishing the video earns the items shown in the offer. Closing early leaves your existing rewards unchanged.</p>
<h3>How advertising cookies work</h3>
<p>If advertising is enabled, third-party vendors, including Google, may use cookies to serve ads based on previous visits to Zupilo or other websites. Google and its partners may use advertising cookies to personalize ads based on visits here and elsewhere on the internet. Ad providers may receive your IP address, device information and identifiers to deliver ads, measure performance and prevent fraud.</p>
<p>To turn off personalized Google ads, visit <a href="https://myadcenter.google.com/">My Ad Center</a>. For participating third-party vendors, visit <a href="https://optout.aboutads.info/">YourAdChoices</a>. Read more about <a href="https://policies.google.com/technologies/ads">Google’s advertising cookies</a> and <a href="https://support.google.com/admanager/answer/9012903">Google’s ad technology providers</a>.</p></section>
<section id="messages"><h2>Comments and contact</h2>
<p>When the comments box says your notes are private to this browser, they stay in local storage. They are not automatically made public. If shared comments are available, your chosen nickname, message and posting time are visible to others. A browser cookie lets you remove your own posts for up to 180 days. Leave out personal details.</p>
<p>When you email us, we receive your address and message so we can reply. For privacy questions or help removing a comment, <a href="/contact.html">contact Zupilo</a> with the relevant page address. Never send a password.</p></section>`;
}

export const termsOfUse = `
<section><h2>Playing on Zupilo</h2>
<p>Games and guides are available for personal use. You can play without a subscription or a purchase. Progress is tied to your browser and may be lost if you clear site data. See <a href="/privacy-policy.html#saves">how saves work</a>.</p></section>
<section><h2>Coins, boosters and video bonuses</h2>
<p>Coins and boosters are virtual items to use in the game that awarded them. They have no cash value and cannot be sold, transferred or exchanged for money. Bonus videos are optional. Check the offer for the reward and remaining daily limit. Skipping a video does not take away your normal level rewards.</p></section>
<section><h2>Comments and fair play</h2>
<p>Use a nickname and keep comments about the game. Do not post personal details, abusive messages or spam, or interfere with the games or other players. To report a problem, <a href="/contact.html">send the page address and a description</a>.</p></section>
<section><h2>Reading and linking</h2><p>You may link to games and guides. Writing, software, music and artwork belong to their respective owners. Reuse beyond applicable exceptions requires permission.</p></section>
<section><h2>Examples and corrections</h2><p>Some guides use a specific Zupilo level. Others demonstrate a puzzle rule or browser setting that may differ on your device. The <a href="/editorial-policy.html">editorial policy</a> explains our examples, sources and updates.</p></section>`;
