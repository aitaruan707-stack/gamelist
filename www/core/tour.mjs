// The alternate HUD icon, chapter names, result copy and loadout share one ordering per game.
function entry(second,route,won,lost,chest,items,theme){
  return {second,chapters:route.split('|').map(x=>[x]),titles:[won,lost],chest,items,theme};
}
export const tour={
  wild:entry('paw','Honey Fields|Old Orchard|Redwood Hill|Amber Bend|Lion Peak','Pack wins!','Regroup!','Acorn stash',[
    ['paw','Recruit a free animal.'],['heal','Heal the pack up to 40%.'],['roar','Faster attacks for 6s.']
  ],[94,62,65,69,72]),
  hoard:entry('pocket','Brass Gate|Echo Mine|Moon Vault|Crystal Well|Dragon Hall','Vault clear!','Vault closed','Gem vault',[
    ['magnet','Wider suction for 8s.'],['portal','Sort your whole bag.'],['bonus','Double sales for 10s.']
  ],[121,58,62,65,70]),
  ping:entry('aim','Dockside|Sea Wall|Marina|Regatta|Harbor Cup','Game won!','Game lost','Harbor chest',[
    ['wide','Wider bat this rally.'],['clock','Slow the next return.'],['spin','Curve your next shot.']
  ],[122,60,64,67,71]),
  padel:entry('aim','Coral Club|Olive Hill|Cliffside|Lemon Court|Riviera Open','Match won!','Match lost','Club chest',[
    ['rush','Move faster this rally.'],['clock','Slow the next return.'],['flash','Boost your next shot.']
  ],[114,65,69,72,76]),
  slice:entry('coin','Bonbon Bar|Candy Arcade|Mint Garden|Fondant Fair|Sugar Castle','Order ready!','Try again','Candy box',[
    ['rush','Double power for 8s.'],['split','Break this sculpture.'],['bonus','Double crystals for 10s.']
  ],[129,60,63,67,70]),
  stunt:entry('heal','Neon Bay|Skybridge|Afterglow|Cloud City|Orbital Run','Finish line!','Wipeout!','Pit prizes',[
    ['turbo','Boost for 5 seconds.'],['shield','Absorb one crash.'],['magnet','Pull in gems for 9s.']
  ],[138,57,60,64,67]),
  tide:entry('heal','Lantern Cay|Frost Shoals|Echo Sound|Moon Reef|Storm Harbor','Port ahoy!','Lost at sea','Sea chest',[
    ['heal','Repair up to 40 hull.'],['shield','Take no damage for 8s.'],['gale','Double shot damage for 9s.']
  ],[90,62,65,69,74]),
  stamp:entry('stamp','First Bloom|Blue Coast|Paper Masks|Sun Prints|Lantern Fest','Fine print!','Ink spill','Ink chest',[
    ['hint','Reveal one next step.'],['undo','Lift the last layer.'],['pass','Print the next layer.']
  ],[80,60,65,69,72]),
  fishing:entry('coin','Reed Pier|Sunny Shoal|Coral Banks|Indigo Shelf|Midnight Bay','Big catch!','Lines up','Pier prizes',[
    ['lure','Attract fish for 10s.'],['net','Hold 3 more this cast.'],['bonus','Double the next sale.']
  ],[93,65,69,72,74]),
  shuttle:entry('aim','Green Court|Sky Arena|Spotlight|Twilight Cup|Grand Finals','Point made!','Match lost','Arena box',[
    ['wide','Extend reach this rally.'],['clock','Slow the next return.'],['blaze','Boost the next smash.']
  ],[126,63,67,70,74]),
  idol:entry('star','Neon Debut|Summer Pop|Moonbeam|Starlight|Encore','Showstopper!','Try again','Fan gifts',[
    ['hint','Style one outfit piece.'],['shield','Save the next two misses.'],['sparkle','Perfect the next 3 notes.']
  ],[120,61,65,68,72]),
  moto:entry('clock','Sunset Run|Copper Road|High Mesa|Sky Ridge|Dust Bowl','Clean ride!','Rider down','Rider stash',[
    ['turbo','Fill your boost tank.'],['shield','Save one rough landing.'],['balance','Level the bike in air.']
  ],[132,57,62,65,69])
};
