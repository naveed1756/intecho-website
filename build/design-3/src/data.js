/* INTECHO 2027 events, from misc/dets/INTECHO 2027 Events Summary.pdf. Team sizes and durations are not final yet.
   Dropped from 2026 (scenes kept in stations.js for later): quiz (Quiz Arena), paper (Paper Presentation), chess, hunt (Treasure Hunt), twin (Twin Tactics), quizzard */
const TBA = 'To be announced';
export const EVENTS = [
  { id: 'code', name: 'CodeSpector', kind: 'Technical', theme: 'Coding and debugging', team: TBA, time: TBA,
    blurb: 'Find the bugs fast, then crack five locked coding challenges.',
    about: 'A coding and debugging event in two rounds. First a rapid bug hunt, then a vault of five challenges that test debugging, logic and reverse engineering.',
    rounds: [['Bug Blitz', 'Five minutes of short snippets. Spot the bug in each. Plus ten for a right answer, minus five for a wrong one. The top ten teams go through.'], ['Code Vault', 'Thirty minutes, five challenges: Bug Hunter, The Oracle, Black Box, Missing Piece and Master Cipher. Clues flash on the projector for fifteen seconds at a time.']] },
  { id: 'tender', name: 'TechTender', kind: 'Technical', theme: 'Engineering auction', team: TBA, time: TBA,
    blurb: 'Spot the wrong specs, then bid for parts and design a system.',
    about: 'An engineering auction. Teams first prove they can read a specification, then spend a fixed budget on components and justify the system they would build with them.',
    rounds: [['Specification Hunt', 'Find what is wrong in a set of engineering specifications, like a 10 A motor on a 2 A supply. The top ten teams go through.'], ['Engineering Auction', 'Each team starts with 10,000 credits and bids live for components, then submits a design that uses what it won. No hardware is built.']] },
  { id: 'prompt', name: 'Prompt Clash', kind: 'Technical', theme: 'AI prompt engineering', team: TBA, time: TBA,
    blurb: 'Write the most precise prompt, then solve a real problem with AI.',
    about: 'An AI prompt engineering event. Teams write prompts that get exactly the output asked for, then use AI to solve a real problem under real constraints.',
    rounds: [['Prompt Precision', 'Write prompts that produce a specified output as closely as possible.'], ['AI Challenge', 'Use AI to solve a practical problem, such as cutting the college electricity bill within a fixed budget.']] },
  { id: 'volt', name: 'Volt Stakes', kind: 'Technical', theme: 'Circuit challenge', team: TBA, time: TBA,
    blurb: 'Inspect circuits, then bet your credits on what they do.',
    about: 'A circuit challenge with stakes. Teams inspect circuits for faults and behaviour, then bet credits on their own answers.',
    rounds: [['Circuit Inspection', 'Analyse circuits on paper or on screen and answer questions about them.'], ['Circuit Betting', 'Bet credits on each answer, up to half of your balance at a time. The richest team wins.']] },
  { id: 'law', name: 'LawLeague', kind: 'Technical', theme: 'Applied physics', team: TBA, time: TBA,
    blurb: 'Predict what happens next in a paused physics experiment.',
    about: 'An applied physics event. After a short written round, teams watch experiments paused at the key moment and predict the outcome, name the law and explain it.',
    rounds: [['Physics Quiz', 'Twenty multiple choice questions in ten minutes, with no negative marking. The top six teams go through.'], ['Predict the Outcome', 'Ten paused experiments, twenty points each: ten for the prediction, five for naming the law and five for the explanation.']] },
  { id: 'imposter', name: 'Tech Imposter', kind: 'Non-technical', theme: 'Technical social deduction', team: TBA, time: TBA,
    blurb: 'Everyone knows the word except one team. Find them.',
    about: 'A social deduction game with technical words. Every team gets the secret word except the imposter, who only knows its category. Give clues, then vote.',
    rounds: [['Clue and vote', 'Ten teams. Each stage, every team gives a clue and then everyone votes. One team is eliminated per stage until the imposter is caught or wins.']] },
  { id: 'bluff', name: 'LieAbility', kind: 'Non-technical', theme: 'Deception and guessing', team: TBA, time: TBA,
    blurb: 'Tell the truth from the bluff, then bluff better than everyone else.',
    about: 'A game of deception and guessing. First decide which statements are true, then write fake answers good enough to fool the other teams.',
    rounds: [['Truth or Bluff', 'Decide whether each statement is true or a bluff.'], ['Bluff Battle', 'Write convincing fake answers. Score when other teams pick yours.']] },
  { id: 'uno', name: 'Card Clash-UNO', kind: 'Non-technical', theme: 'Card tournament', team: 'Solo', time: TBA,
    blurb: 'A card tournament: group matches, then a championship table.',
    about: 'A card tournament. Group matches decide who reaches the final table.',
    rounds: [['Group matches', 'Play in groups. The winners go through.'], ['Championship', 'One final table decides the champion.']] },
  { id: 'guess', name: 'TechHint', kind: 'Non-technical', theme: 'Technical word guessing', team: TBA, time: TBA,
    blurb: 'Describe the technical word without saying the obvious ones.',
    about: 'A technical word guessing game. One player describes, the other guesses, and the easy words are off limits.',
    rounds: [['Forbidden Words', 'Ninety seconds to get your partner to guess as many words as you can without the forbidden ones. Plus ten, minus five. The top six teams go through.'], ['Multi-Challenge', 'Silent, Sketch, One-Word and Reverse Hint, sixty seconds each, twenty points a word.']] },
  { id: 'aptitude', name: 'Aptrush', kind: 'Non-technical', theme: 'Speed and logic', team: TBA, time: TBA,
    blurb: 'Rapid aptitude, then maths that falls like rain.',
    about: 'A test of speed and logic. Quick aptitude questions first, then a maths round where the sums keep falling until you solve them.',
    rounds: [['Rapid Aptitude', 'Short aptitude and logic questions against the clock.'], ['Math Rush', 'Solve falling sums before they reach the bottom, like Math Raindrops.']] },
];
/* PLACEHOLDERS, replace with the real values: registration fee in rupees, and team size as [smallest, largest] (1, 1 = solo) */
const ENTRY = {
  code: [100, 2, 3], tender: [100, 2, 4], prompt: [100, 1, 2], volt: [100, 2, 3], law: [100, 2, 3],
  imposter: [100, 2, 2], bluff: [100, 2, 3], uno: [50, 1, 1], guess: [100, 2, 2], aptitude: [100, 1, 2],
};
export const teamLabel = ([lo, hi]) => hi === 1 ? 'Solo' : lo === hi ? `Team of ${lo}` : `Team of ${lo}–${hi}`;
EVENTS.forEach(e => { const [fee, lo, hi] = ENTRY[e.id]; Object.assign(e, { fee, size: [lo, hi], team: teamLabel([lo, hi]) }); });
export const PASSES = [
  { id: 'silver', name: 'Silver', price: 349, n: 2 },
  { id: 'gold', name: 'Gold', price: 499, n: 3 },
  { id: 'diamond', name: 'Diamond', price: 649, n: 4 },
];
export const WORKSHOPS = [
  { id: 'sim', name: 'Simulation software', kind: 'Workshop', team: 'Solo', time: 'To be announced' },
  { id: 'auto', name: 'Hands-on automation', kind: 'Workshop', team: 'Solo', time: 'To be announced' },
];
/* IEA office bearers 2026-27 (from IEA.pdf); photos go in public/team/ as square images */
export const TEAM = [
  ['Chairperson', 'Hemakanth M'], ['General secretary', 'Vaishnavi M', 'long'], ['Program secretary', 'Gurunathan R'], ['Event coordinator', 'Barath T'], ['Treasurer', 'Kathirvel R'],
  ['Vice chairperson', 'Raakesh K R'], ['Head of public relations', 'Manoj Prabakar P'], ['Head of report team', 'Niranjana B', 'long'], ['Joint secretary', 'Gayathri V M', 'long'],
].map(([role, name, look = 'short']) => ({ role, name, look, photo: `${import.meta.env.BASE_URL}team/${name.split(' ')[0].toLowerCase()}.webp` })); // look: 'short' (male figure) or 'long' (female figure: long hair with a plait, slimmer build)
/* the two event stops, in the order the arrows walk through them */
export const EVENT_STOPS = {
  technical: ['code', 'tender', 'prompt', 'volt', 'law'],
  nontechnical: ['imposter', 'bluff', 'uno', 'guess', 'aptitude'],
};
/* INTECHO'26 sponsors, shown until the 2027 ones are confirmed; tier 1 = title, 2 = associate, 3 = supporting. Logos are in public/sponsors/ */
export const SPONSORS = [
  ['IndusAuto Technologies', 1, 'indusauto'], ['Gantner Instruments', 2, 'gantner'], ['Burster', 2, 'burster'], ['PMA', 2, 'pma'], ['Placka', 2, 'placka'],
  ['Alumni, 55th and 56th batch', 3, 'alumnus'], ['Indian Bank', 3, 'indian-bank'], ['Rajams', 3, 'rajams'],
].map(([name, tier, file]) => ({ name, tier, logo: `${import.meta.env.BASE_URL}sponsors/${file}.webp` }));
/* people to call, shown in the contact section */
export const CONTACTS = [
  ['Chairperson', 'Hemakanth M', '93614 42483'], ['Treasurer', 'Kathirvel R', '95005 34645'], ['General secretary', 'Vaishnavi M', '80153 14027'],
  ['Event coordinator', 'Barath T', '97156 78124'], ['Program secretary', 'Gurunathan R', '76393 14243'],
];
/* photo wall, from left to right. Put images in public/photos/ and set src to the file name; an empty src shows a drawn stand-in.
   The twelve places and their shapes are SLOTS in photos.js */
export const PHOTOS = [
  ['', 'School events'], ['', 'Workshop session'], ['', 'Alumni meet'], ['', 'Technical events'], ['', 'Alumni meet'], ['', 'College events'],
  ['', 'Inauguration'], ['', 'Alumni meet'], ['', 'Prize distribution'], ['', 'Workshop session'], ['', 'Non-technical events'], ['', 'The team'],
].map(([src, caption]) => ({ src: src && `${import.meta.env.BASE_URL}photos/${src}`, caption }));
