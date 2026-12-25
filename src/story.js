// All the words in the game, in one place, so they are easy to change.
export const INTRO = [
  [['lucky', "Hi. I'm Lucky, I'm 19, and my head is a nightclub."], ['lucky', 'On a bad day it feels like 40 thoughts turn up in one second. They all want in.'], ['lucky', "My dad's a DJ. He's in there playing my favourite song. I can never remember how it goes."], ['lucky', 'This is Moss, my bouncer. He picks who gets in. He has had no training at all.'], ['moss', 'I will protect your brain with my whole rock.'], ['lucky', 'Friends are good for me. Worries dress up as friends. But a worry always drags a tail behind it.'], ['lucky', "Moss won't listen to rules. He only learns from examples. Show him who is who."]],
  [['lucky', 'When I was a kid, my anxiety was severe. That is when Moss got his first rule book.'], ['lucky', 'In it, every worry wore red. Every friend wore something else.'], ['moss', 'Red means danger. I got every page right. I am a genius.']],
  [['lucky', 'See the blue ones with the eels? They are all the people who talked to me while I was lost in my own world.'], ['lucky', "I never took in a word. So Moss doesn't know they exist."], ['moss', 'Not in the book? I am sure that is fine.']],
  [['lucky', "It's 3 a.m. This is when my overthinking finds a pen."], ['lucky', 'It added pages to the book. It says anyone in a gold hood is only here to help.'], ['moss', 'It was in the book. The book would not lie to me.']],
  [['lucky', "Some nights it's all fog. Someone asks what I think, and I have nothing."], ['moss', 'When I am not sure, I could ring you. You could come and look.'], ['lucky', "Deal. Asking is allowed. But I can only get up 6 times."]],
];
// The two-minute version jumps straight to night 2.
export const SHORT = [
  ['lucky', "I'm Lucky, I'm 19, and my head is a nightclub. 40 thoughts turn up in one second. They all want in."],
  ['lucky', 'Moss is my bouncer. Friends are good for me. Worries dress up as friends, but they always drag a tail.'],
  ['lucky', 'When I was a kid, my anxiety was severe. In his first rule book, every worry wore red.'],
  ['moss', 'Red means danger. I got every page right. I am a genius.'],
];
export const MORNING = [
  'Moss only knows what was in his book. What did it teach him to fear?',
  'Every page was true, and he still learned the wrong thing. Red is louder than a tail.',
  'They were friends all along. He had just never met them.',
  'Overthinking taught him a secret password. Which belief looks wrong?',
  'In fog, he guesses. Which guesses should he check?',
];
export const TASK = [
  'Pick 8 thoughts. Friend or worry?',
  "Add 6 pages. Show him red isn't the clue.",
  'Add 4 pages. Who did I never let in?',
  'Tear out bad pages. Glowing ones puzzle Moss.',
];
export const LAYERS = ['the drums', 'the bass', 'the chords', 'the sparkle', 'the melody'];
export const WON = [
  "That's the drums! I know those drums.",
  "There's the bass. I was scared of the wrong thing.",
  'Chords. They were outside the whole time.',
  "The sparkle's back. Overthinking lost its pen.",
  "That's it. That's the melody. That's my song.",
];
// Each fact was checked against the source it links to.
export const REAL = [
  { head: 'Examples, not rules', body: "Nobody writes a rule for what a cat looks like. Photo apps learn it from huge piles of labelled pictures, the way Moss learned from your book.", idea: 'Examples shape the mind.', link: null },
  { head: 'The X-ray shortcut', body: 'In 2018, researchers tested an AI that looks for pneumonia in chest X-rays. It could tell which hospital a scan came from over 99.9% of the time, and could lean on that instead of the illness.', idea: 'Right answer, wrong reason.', link: ['PLOS Medicine, 2018', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6219764'] },
  { head: 'Faces left out', body: 'A 2018 study tested three commercial face systems. For lighter-skinned men the error rate was at most 0.8%. For darker-skinned women it reached 34.7%.', idea: 'Ask who never got into the book.', link: ['Gender Shades, 2018', 'https://proceedings.mlr.press/v81/buolamwini18a.html'] },
  { head: 'Poison for $60', body: 'In 2023, researchers showed they could have changed 0.01% of a giant public image collection, one used to train AI, for about $60. They warned the owners instead.', idea: 'Check who wrote the page.', link: ['Carlini and others, 2023', 'https://arxiv.org/abs/2302.10149'] },
  { head: 'Working together', body: 'In a Swedish breast screening trial, doctors working with an AI found a similar rate of cancers as two doctors reading every scan, with 44% less reading work.', idea: 'Not sure? Asking is allowed.', link: ['Lancet Oncology, 2023', 'https://pubmed.ncbi.nlm.nih.gov/37541274/'] },
];
export const QUIZ = [
  { q: 'An AI learns to spot wolves. In every wolf photo there was snow. Now it sees a pet husky in the snow. What will it probably say?', a: ['Wolf', 'Dog', 'It will refuse to answer'], ok: 0 },
  { q: 'A door camera works for most people but keeps failing for people from one island. What is the most likely reason?', a: ['The camera is broken', 'Few islanders were in its examples', 'It decided to be unfair'], ok: 1 },
  { q: 'An AI is 55% sure about something important. What is the best plan?', a: ['Trust it, 55 is more than half', 'Never use AI again', 'Have a person check that one'], ok: 2 },
];
