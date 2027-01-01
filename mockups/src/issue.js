// The sample issue every mockup page shows: Sunday, January 3, 2027.
// Real news, looked up on or before January 1, 2027. The text is the mockups’ own summary of it.
// DATA and PAGES are text because they are written into each page as its script.
const DATA = String.raw`const TOPICS = {
  giants: { id: 'giants', name: 'Giants', short: 'Giants', fill: '#0b2265', tint: '#e2e7f3', ink: '#0b2265', onFill: '#ffffff', accent: '#a71930' },
  sports: { id: 'sports', name: 'Sports', short: 'Sports', fill: '#f08a45', tint: '#fde4d3', ink: '#863a07' },
  nyc: { id: 'nyc', name: 'New York', short: 'New York', fill: '#3fb0a0', tint: '#d8f0ec', ink: '#0d564c' },
  tcgs: { id: 'tcgs', name: 'TCGs', short: 'TCGs', fill: '#a78de9', tint: '#e9e2fb', ink: '#47299a' }
};
const TOPIC_ORDER = ['giants', 'sports', 'nyc', 'tcgs'];
const MARKS = {
  lead: { label: 'Lead story', d: 'M8 0.8 L10.2 5.6 L15.4 6.2 L11.5 9.7 L12.6 14.9 L8 12.2 L3.4 14.9 L4.5 9.7 L0.6 6.2 L5.8 5.6 Z' },
  major: { label: 'Major story', d: 'M8 1 L15 8 L8 15 L1 8 Z' },
  small: { label: 'Small story', d: 'M8 3 A5 5 0 1 0 8 13 A5 5 0 1 0 8 3 Z' }
};
const SOURCES = {
  pfr: { name: 'Pro Football Rumors', kind: 'RSS feed', topic: 'giants', read: 15, used: 7 },
  nfltr: { name: 'NFL Trade Rumors', kind: 'RSS feed', topic: 'giants', read: 9, used: 4 },
  nflcom: { name: 'NFL.com', kind: 'Web page', topic: 'sports', read: 0, used: 0 },
  hoops: { name: 'Hoops Rumors', kind: 'RSS feed', topic: 'sports', read: 15, used: 4 },
  phr: { name: 'Pro Hockey Rumors', kind: 'RSS feed', topic: 'sports', read: 15, used: 2 },
  mlbtr: { name: 'MLB Trade Rumors', kind: 'RSS feed', topic: 'sports', read: 14, used: 0 },
  scores: { name: 'Scores service', kind: 'Data', topic: 'sports', read: 0, used: 0 },
  secret: { name: 'Secret NYC', kind: 'RSS feed', topic: 'nyc', read: 10, used: 2 },
  sixsqft: { name: '6sqft', kind: 'RSS feed', topic: 'nyc', read: 5, used: 1 },
  nerd: { name: 'Nerdsnack calendar', kind: 'Web page', topic: 'tcgs', read: 0, used: 0 },
  wizards: { name: 'Magic news page', kind: 'Web page', topic: 'tcgs', read: 0, used: 0 },
  cubesite: { name: 'The Pauper Cube', kind: 'RSS feed, no change', topic: 'tcgs', read: 0, used: 0 },
  cobra: { name: 'Cube Cobra, Amonkhet', kind: 'RSS feed', topic: 'tcgs', read: 0, used: 0 },
  war: { name: 'Wargamer', kind: 'RSS feed', topic: 'tcgs', read: 64, used: 0 },
  pokebeach: { name: 'PokéBeach', kind: 'Web page', topic: 'tcgs', read: 0, used: 0 },
  pokenews: { name: 'Pokémon’s own site', kind: 'Web page', topic: 'tcgs', read: 0, used: 0 }
};
const SUGGESTED = {
  giants: [{ name: 'Big Blue View', why: 'Would add Giants analysis. Not tested from your server yet.' }],
  sports: [{ name: 'Posting and Toasting', why: 'Knicks coverage. Not tested yet.' }, { name: 'ESPN NFL news', why: 'League-wide headlines. Not tested yet.' }],
  nyc: [{ name: 'MTA service alerts', why: 'Would catch strikes and changes that affect your plans.' }, { name: 'Gothamist', why: 'Broader city news. Needs a test from your server.' }],
  tcgs: [{ name: 'Star City Games', why: 'Magic news and strategy. Not tested yet.' }]
};
const STORIES = [
  { id: 'winston', topic: 'giants', size: 'lead', title: 'Winston takes over after McCarthy breaks his thumb', line: 'J.J. McCarthy broke his throwing thumb at Detroit, so Jameis Winston starts the rest of the regular season.',
    fig: '2 games', cap: 'left in the regular season, both now Winston’s to start', photo: 'Photo: Jameis Winston', full: 3,
    body: ['J.J. McCarthy broke a bone in his throwing thumb in Monday’s 17–10 loss at Detroit. Surgery isn’t expected, and he could return for the playoffs.', 'Jameis Winston starts until then. Jake Haener is the only other healthy quarterback, so the Giants expect to add someone.', 'Jaxson Dart probably won’t be back. John Harbaugh says he isn’t close, and that a playoff return would be a stretch.'],
    from: [{ id: 'pfr', posts: 3, gave: ['The injury and the recovery outlook', 'Winston starting, and who else is healthy', 'Harbaugh on Dart'] }, { id: 'nfltr', posts: 1, gave: ['McCarthy’s possible playoff return'] }] },
  { id: 'jones', topic: 'giants', size: 'major', title: 'Daniel Jones talked with the Giants, then stayed in Atlanta', line: 'The Giants explored bringing Daniel Jones back, but he signed to Atlanta’s active roster instead.',
    fig: 'Week 17', cap: 'when Jones is expected to start for the Falcons', photo: 'Photo: Daniel Jones', full: 2,
    body: ['The Giants held extended talks with Daniel Jones about a return. He chose the Falcons, who moved him from their practice squad to the active roster.', 'Jones is expected to start for Atlanta in Week 17. With the Giants, he would have backed up Winston.'],
    from: [{ id: 'pfr', posts: 1, gave: ['The talks, and Harbaugh’s openness to any available quarterback'] }, { id: 'nfltr', posts: 1, gave: ['Atlanta’s roster move', 'That he would have been the backup'] }] },
  { id: 'newsome', topic: 'giants', size: 'small', title: 'Greg Newsome could return Sunday', line: 'The cornerback practiced fully on Wednesday and could play at Dallas.',
    fig: 'Week 11', cap: 'when Newsome hurt his ankle', photo: 'Photo: Greg Newsome', full: 1,
    body: ['Greg Newsome has been cleared to practice again after an ankle injury in Week 11. He took a full practice on Wednesday.', 'Harbaugh says a return at Dallas on Sunday is feasible. The Giants have three weeks to activate him.'],
    from: [{ id: 'pfr', posts: 1, gave: ['The return to practice and the three-week window'] }] },
  { id: 'towns', topic: 'sports', league: 'nba', size: 'major', title: 'Towns signs for four more years', line: 'Karl-Anthony Towns and the Knicks agreed to a $220 million extension that starts next season.',
    fig: '$220M', cap: 'over four years, through 2030–31', photo: 'Photo: Karl-Anthony Towns', full: 2,
    body: ['Karl-Anthony Towns and the Knicks have finalized a four-year, $220 million extension. It starts next season, and the last year is his option.', 'He turned down a $61 million option to sign it, and took roughly $56 million less than the most he could have earned.', 'The deal also means he can’t be traded this season.'],
    from: [{ id: 'hoops', posts: 4, gave: ['The contract and its yearly pay', 'What he gave up to sign', 'That he can’t be traded this season'] }] },
  { id: 'race', topic: 'sports', league: 'nfl', size: 'major', title: 'Cincinnati is in, and six playoff spots are left', line: 'Ten teams are chasing them. The Giants can win the NFC East this weekend.',
    fig: '6 spots', cap: 'left, with ten teams still chasing them', photo: 'Photo: Bengals, 11–5', full: 2,
    body: ['The Bengals beat Baltimore 37–30 in overtime on Thursday and won the AFC North. Eight teams are now in, and ten are chasing the last six spots.', 'The Giants win the NFC East this weekend if they beat Dallas and Washington loses or ties at Jacksonville.', 'Chicago and Detroit are both 12–3 and meet on Sunday. The winner takes the NFC North.'],
    from: [{ id: 'nfltr', posts: 1, gave: ['Who was in and who was alive before Thursday'] }, { id: 'scores', posts: 0, gave: ['Thursday’s result and the standings'] }, { id: 'nflcom', posts: 0, gave: ['What each team needs this weekend'] }] },
  { id: 'gms', topic: 'sports', league: 'nfl', size: 'small', title: 'Arizona is looking for a new general manager', line: 'The Cardinals fired Monti Ossenfort this week.',
    fig: '3 names', cap: 'getting early mention: Gray, Cook and Radicevic', photo: 'Photo: Cardinals facility', full: 1,
    body: ['The Cardinals fired general manager Monti Ossenfort this week and have started looking for a replacement.', 'Buffalo’s Terrance Gray is seen as a leading candidate for this year’s openings. Cleveland’s Glenn Cook and Cincinnati’s Steven Radicevic are also expected to be considered.'],
    from: [{ id: 'nfltr', posts: 1, gave: ['The firing and the search'] }, { id: 'pfr', posts: 1, gave: ['The likely candidates'] }] },
  { id: 'willis', topic: 'sports', league: 'nfl', size: 'small', title: 'Miami shuts down quarterback Malik Willis', line: 'He has core muscle surgery next week. The 1–14 Dolphins will pick near the top of the draft.',
    fig: '1–14', cap: 'Miami’s record, the worst in the league', photo: 'Photo: Malik Willis', full: 1,
    body: ['Miami is ending quarterback Malik Willis’s season. He has core muscle surgery next week, and the team hopes he’ll be ready for offseason work.', 'His contract is for three years and $67.5 million, with $45 million guaranteed. At 1–14, the Dolphins will pick near the top of April’s draft.'],
    from: [{ id: 'pfr', posts: 1, gave: ['The surgery, the contract and the draft position'] }] },
  { id: 'scores', topic: 'sports', league: 'nba', size: 'small', title: 'Knicks win at Utah, Islanders lose to Washington', line: 'Knicks 115–111 at Utah. Islanders 2–4 against Washington.',
    fig: '115–111', cap: 'Knicks at Utah on Wednesday', photo: 'Photo: Knicks at Utah', full: 1,
    body: ['The Knicks won 115–111 at Utah on Wednesday and are 17–16.', 'The Islanders lost 4–2 to Washington the same day, after beating Ottawa 2–1 on Sunday. The Yankees are off until spring.'],
    from: [{ id: 'scores', posts: 0, gave: ['Results and records'] }] },
  { id: 'horvat', topic: 'sports', league: 'nba', size: 'small', title: 'Bo Horvat is out four to six weeks', line: 'The Islanders’ captain has a lower-body injury.',
    fig: '4–6 weeks', cap: 'announced December 20', photo: 'Photo: Bo Horvat', full: 1,
    body: ['Islanders captain Bo Horvat was hurt late in the win over Vegas. On December 20 the team said he would miss four to six weeks.', 'He is on injured reserve, and Joshua Kotai was called up in his place.'],
    from: [{ id: 'phr', posts: 2, gave: ['The injury and the timeline', 'The call-up'] }] },
  { id: 'ibx', topic: 'nyc', size: 'major', title: 'Brooklyn to Queens by rail, without Manhattan', line: 'The study for the 14-mile Interborough Express is out, with 2035 as a placeholder for opening.',
    fig: '14 miles', cap: 'and 18 stations, from Sunset Park to Jackson Heights', photo: 'Picture: route map', full: 3,
    body: ['The MTA has published its draft study for the Interborough Express, a 14-mile line with 18 stations between Sunset Park and Jackson Heights.', 'Trains would run every five minutes or less at rush hour, and connect with 17 subway lines.', 'The 2035 date is a placeholder, because construction alone would take about eight years. Hearings run January 25 to 27, and comments close February 8.'],
    disagree: 'Trip time: Secret NYC says about 32 minutes. 6sqft says under 40.',
    from: [{ id: 'secret', posts: 1, gave: ['That 2035 is only a placeholder', 'The 32-minute trip time', 'The fare matching the subway’s'] }, { id: 'sixsqft', posts: 1, gave: ['Hearing times and places', 'Trees and properties affected', 'The final study due in mid-2027'] }] },
  { id: 'broadway', topic: 'nyc', size: 'small', title: 'Two-for-one Broadway tickets go on sale Wednesday', line: 'Broadway Week runs January 19 to February 11. Sales open January 6 at 10 a.m.',
    fig: '2 for 1', cap: 'on sale January 6 at 10 a.m.', photo: 'Photo: Broadway at night', full: 1,
    body: ['Broadway Week runs January 19 to February 11, with two tickets for the price of one, fees included.', 'Sales open at 10 a.m. on January 6, when the list of shows is announced.'],
    from: [{ id: 'secret', posts: 1, gave: ['Dates, price and the on-sale time'] }] },
  { id: 'nauctis', topic: 'tcgs', size: 'major', title: 'Nauctis, Magic’s next set, arrives February 5', line: 'Prereleases for Nauctis: The Sunken Realm start January 29.',
    fig: 'Feb 5', cap: 'with prereleases from January 29', photo: 'Art: Nauctis key image', full: 1,
    body: ['Magic’s next set, Nauctis: The Sunken Realm, comes out Friday, February 5. Prereleases run January 29 to February 4.', 'Marvel: Darkhold Destiny follows on April 9, with prereleases from April 2 to 8.'],
    from: [{ id: 'wizards', posts: 0, gave: ['Release and prerelease dates'] }, { id: 'nerd', posts: 0, gave: ['The set that follows it'] }] },
  { id: 'fists', topic: 'tcgs', size: 'major', title: 'Pokémon’s Flowing Fists arrives February 6', line: 'Prereleases start January 23, and it reaches the online game on February 4.',
    fig: 'Feb 6', cap: 'with prereleases from January 23 to 31', photo: 'Art: Flowing Fists logo', full: 2,
    body: ['Pokémon’s next English set, Flowing Fists, comes out Saturday, February 6. Prereleases run January 23 to 31.', 'Players of the online game, Pokémon TCG Live, get it on February 4.', 'The set has more than 110 cards.'],
    from: [{ id: 'pokebeach', posts: 0, gave: ['The prerelease dates'] }, { id: 'pokenews', posts: 0, gave: ['The release dates', 'The size of the set'] }] },
  { id: 'lore', topic: 'tcgs', size: 'small', title: 'Magic’s Nauctis story starts Monday', line: 'New chapters go up on Magic’s own site from January 4.',
    fig: 'Jan 4', cap: 'when the story begins', photo: 'Art: Nauctis story', full: 1,
    body: ['Magic starts posting the story behind Nauctis on January 4. It’s the game’s first set on an undersea world.'],
    from: [{ id: 'wizards', posts: 0, gave: ['The story date and the setting'] }] },
{ id: 'league', topic: 'tcgs', size: 'small', title: 'New Pokémon League kits reach stores this month', line: 'Prizes include standees of Groudon, Kyogre and Rayquaza.',
    fig: 'January', cap: 'when stores start getting the kits', photo: 'Photo: League kit prizes', full: 1,
    body: ['Stores that run Pokémon League start getting new kits this month, with sticker sheets and acrylic standees of Groudon, Kyogre and Rayquaza as prizes.', 'The standees go at random to players who reach the month’s maximum activity points. Each kit also has an activity with new ways to play the card game.'],
    from: [{ id: 'pokenews', posts: 0, gave: ['What the kits hold', 'How the standees are won'] }] },
  { id: 'after', topic: 'tcgs', size: 'small', title: 'Pokémon has no set dated after Flowing Fists', line: 'From that set on, English releases move to Saturdays.',
    fig: 'Saturday', cap: 'is the new release day for English sets', photo: 'Art: Pokémon TCG logo', full: 1,
    body: ['No English set has been announced to follow Flowing Fists.', 'Starting with that one, new English sets come out on Saturdays. Last year’s came out on Fridays.'],
    from: [{ id: 'pokenews', posts: 0, gave: ['The set’s date and the move to Saturdays'] }] }
];
const byId = (id) => STORIES.find((story) => story.id === id);
const feeds = (sourceId, topicId) => SOURCES[sourceId].topic === topicId || STORIES.some((story) => story.topic === topicId && story.from.some((entry) => entry.id === sourceId));
const SITE_STATE = { story: null, panel: null, votes: {}, reasons: {}, sourceVotes: {}, added: {}, draft: '', note: '' };
`;

// What each section page shows around its stories.
const PAGES = String.raw`  pages() { return {
    giants: { facts: [['8–6–1', 'First in the NFC East'], ['Lost 17–10', 'At Detroit, Monday'], ['At Dallas next', 'Sunday, 1 p.m.']], box: 'NFC East', rows: [['Giants', '8–6–1'], ['Commanders', '7–7–1'], ['Cowboys', '5–10'], ['Eagles', '4–11']],
      next: [['Sunday, January 3', 'At Dallas, 1 p.m.'], ['Sunday, January 10', 'Eagles at home, end of the regular season']] },
    sports: { facts: [['Knicks 17–16', 'Won 115–111 at Utah'], ['Islanders', 'Lost 4–2 to Washington'], ['Yankees', 'Off until spring']], box: 'Last results', rows: [['Knicks at Utah', 'W 115–111'], ['Knicks, Nets', 'W 115–106'], ['Knicks, Spurs', 'L 93–91'], ['Islanders, Capitals', 'L 4–2'], ['Islanders, Senators', 'W 2–1']],
      next: [['Monday, January 4', 'Knicks at Portland, 10 p.m.'], ['Tuesday, January 5', 'Islanders at Vancouver, 9 p.m.'], ['Wednesday, January 6', 'Knicks at Golden State, 10 p.m.'], ['Thursday, January 7', 'Islanders at Calgary, 8 p.m.']] },
    nyc: { facts: [['38° Sunday', 'Clear, low 27°'], ['January 6', 'Broadway tickets on sale'], ['February 8', 'Rail comments close']], box: 'Weather', rows: [['Sunday', '38° / 27°'], ['Monday', '45° / 30°'], ['Tuesday', '43° / 31°'], ['Wednesday', '46° / 35°'], ['Thursday', '48° / 42°']],
      next: [['Wednesday, January 6', 'Broadway tickets on sale, 10 a.m.'], ['Tuesday, January 19', 'Broadway Week starts'], ['Monday, January 25', 'First rail hearing, Brooklyn College'], ['Monday, February 8', 'Rail comments close']] },
    tcgs: { facts: [['33 days', 'From Sunday to Nauctis'], ['34 days', 'From Sunday to Flowing Fists']], box: 'Sets ahead', rows: [],
      // Name, prerelease, release. A date nobody has announced says so; it is never estimated.
      sets: [['Pokémon: Flowing Fists', 'Jan 23 to 31', 'Feb 6'], ['Magic: Nauctis', 'Jan 29 to Feb 4', 'Feb 5'], ['Magic: Darkhold Destiny', 'Apr 2 to 8', 'Apr 9'], ['Magic: Titanbreach', 'Not announced', 'Jun 4']],
      next: [['Monday, January 4', 'Magic’s Nauctis story starts'], ['Saturday, January 23', 'Flowing Fists prereleases, through January 31'], ['Friday, January 29', 'Nauctis prereleases, through February 4'], ['Friday, February 5', 'Nauctis comes out, with Flowing Fists the next day']] }
  }; }`;

module.exports = { DATA, PAGES };
