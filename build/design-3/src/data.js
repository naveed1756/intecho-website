export const EVENTS = [
  { id: 'prompt', name: 'Prompt Clash', kind: 'Technical', team: 'Solo', time: '45 minutes', blurb: 'Contestants receive the same brief and the same model. The strongest prompt wins the round.' },
  { id: 'code', name: 'Code Craze', kind: 'Technical', team: 'Teams of two', time: '3 hours', blurb: 'A hackathon with a single problem statement, judged on a working build.' },
  { id: 'quiz', name: 'Quiz Arena', kind: 'Technical', team: 'Teams of three', time: '90 minutes', blurb: 'A buzzer quiz across electronics, control systems and computing.' },
  { id: 'guess', name: 'Tech Guess', kind: 'Technical', team: 'Teams of two', time: '40 minutes', blurb: 'One partner describes a technical term without naming it. The other has thirty seconds.' },
  { id: 'paper', name: 'Paper Presentation', kind: 'Technical', team: 'Up to three', time: '10 minutes each', blurb: 'Present original work to a panel of faculty and industry reviewers.' },
  { id: 'chess', name: 'Chess', kind: 'Non-technical', team: 'Solo', time: 'Five rounds', blurb: 'Rapid chess in a Swiss format, so every player completes all five rounds.' },
  { id: 'uno', name: 'Uno Showdown', kind: 'Non-technical', team: 'Solo', time: '60 minutes', blurb: 'A knockout tournament played at tables of four.' },
  { id: 'hunt', name: 'Treasure Hunt', kind: 'Non-technical', team: 'Teams of four', time: '2 hours', blurb: 'A trail of clues across the MIT campus, each leading to the next.' },
  { id: 'twin', name: 'Twin Tactics', kind: 'Non-technical', team: 'Teams of two', time: '45 minutes', blurb: 'Paired challenges that only work when both partners move together.' },
  { id: 'quizzard', name: 'Quizzard', kind: 'Non-technical', team: 'Teams of two', time: '30 minutes', blurb: 'A rapid-fire general knowledge quiz with ten seconds to each question.' },
];
export const PASSES = [
  { id: 'silver', name: 'Silver', price: 349, n: 2 },
  { id: 'gold', name: 'Gold', price: 499, n: 3 },
  { id: 'diamond', name: 'Diamond', price: 649, n: 4 },
];
export const WORKSHOPS = [
  { id: 'plc', name: 'PLC and EtherCAT', kind: 'Workshop', team: 'Solo', time: 'To be announced' },
  { id: 'i40', name: 'Industry 4.0', kind: 'Workshop', team: 'Solo', time: '3 hours' },
];
/* IEA office bearers 2026-27 (from IEA.pdf); photos go in public/team/ as square images */
export const TEAM = [
  ['Chairperson', 'Hemakanth M'], ['Vice chairperson', 'Raakesh K R'], ['General secretary', 'Vaishnavi M'], ['Joint secretary', 'Gayathri V M'], ['Program secretary', 'Gurunathan R'],
  ['Joint treasurer', 'Kathirvel R'], ['Event coordinator', 'Barath T'], ['Head of public relations', 'Manoj Prabakar P'], ['Head of report team', 'Niranjana B'],
].map(([role, name]) => ({ role, name, photo: '' }));
/* the two event stops, in the order the arrows walk through them */
export const EVENT_STOPS = {
  technical: ['code', 'quiz', 'prompt', 'guess', 'paper'],
  nontechnical: ['chess', 'uno', 'hunt', 'twin', 'quizzard'],
};
