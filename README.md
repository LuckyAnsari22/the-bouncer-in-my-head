# The Bouncer in My Head

**Forty thoughts a second. One very confused bouncer.**

ForgeHacks December 2026 · AI + Education · [Play it](PASTE_YOUR_LINK) · [Watch the demo](PASTE_YOUR_VIDEO)

![Title screen](docs/title.png)

My name is Lucky, I'm 19, and my head is a nightclub. Moss is the bouncer. Friends and worries queue up outside, and the worries dress up as friends. My dad is the DJ inside, playing my favourite song, the one I can never remember.

Moss decides who gets in. He learned the job from a bad rule book, so he keeps locking out the wrong people. You retrain him. Each night you get right brings back one layer of the song.

Moss is a real neural network, learning live in your browser. His mistakes aren't scripted.

**Short on time?** Press **2-minute version** on the title screen. It plays only night 2, the one where Moss learns the wrong rule.

## Why I made it

I had severe anxiety as a kid, and overthinking still takes most of my time. The club, the bouncer and the eels are made up. The rest is me.

What surprised me is that AI goes wrong in the same ways: it fixates on the loudest clue, it fails people it never met, and it believes whatever got written in its book. This game lets you cause those mistakes, see the reason and repair them. It is for students from about 11 up. It is a story, not medical advice.

## Where this matters

The same questions come up wherever AI has to act on its own:

- **Robots** that learned a task from one camera angle and fail when it moves. That is night 2.
- **Any system used by people who weren't in its data.** That is night 3.
- **AI agents** that must know when to act and when to hand over to a person. That is night 5.

## The five nights

| Night | In my head | In real AI | What the player does | You win back |
| --- | --- | --- | --- | --- |
| 1. The new bouncer | Moss knows nothing | Models learn from examples | Choose and label thoughts | Drums |
| 2. Red means danger | Every worry in his first book wore red | [A pneumonia AI could recognise the hospital](https://pmc.ncbi.nlm.nih.gov/articles/PMC6219764) | Add pages that break the shortcut | Bass |
| 3. The ones I never heard | People I never took in aren't in the book | [Gender Shades](https://proceedings.mlr.press/v81/buolamwini18a.html) | Notice who is missing | Chords |
| 4. 3 a.m. | Overthinking writes its own pages | [Poisoning web-scale datasets](https://arxiv.org/abs/2302.10149) | Find the belief, then the pages behind it | Sparkle |
| 5. Brain fog | He can't tell, and neither can I | [AI-supported breast screening](https://pubmed.ncbi.nlm.nih.gov/37541274/) | Decide when he should ask | Melody |

![The X-ray](docs/xray.png)

## How the AI works

No API, no server, no libraries. The network, backpropagation and the optimiser are written from scratch in [`src/brain.js`](src/brain.js) and run in the browser.

```mermaid
flowchart LR
  P[24x24 pixels] --> C1[Convolution<br>10 filters] --> C2[Convolution<br>24 filters] --> M[Strongest match<br>per filter] --> N[10 named concepts<br>red hood, tail shape...] --> J[Judgement<br>learned live] --> D{Friend or worry?}
  B[Your lesson book] -- trains --> J
  J -- beliefs --> X[X-ray and belief bars]
  N --> X
```

- **Eyes (3,194 weights, trained beforehand, frozen).** A small convolutional network that names what it sees. It was trained on random mixes of traits, so it has no idea which one makes a worry.
- **Judgement (11 weights, starts at zero, trained live).** It learns from the player's pages in about two seconds. It only ever sees pixels and the player's labels.
- **Why so few live weights?** This is a [concept bottleneck](https://arxiv.org/abs/2007.04612): every belief has a name, so a 12-year-old can read the model's reasons. An earlier version trained everything live. It learned the shortcut perfectly, but good teaching didn't reliably fix it.
- **More about fairness of the setup:** the "eyes" register a hood more strongly than a tail, because it fills more of the picture. That head start is a design choice. What Moss does with it is learned.
- **X-ray.** We hide one patch of the picture at a time and measure how much evidence Moss loses for the reasons behind his verdict.

### A bug that proved the point

In an early version, the X-ray for the blue-skinned visitors lit up their faces instead of the eel on their belt. The cause was our own training data: every blue-skinned visitor the eyes had seen carried an eel, so they learned a shortcut. We mixed the traits independently and retrained.

## Does it really work?

`npm run balance` plays every night with 20 simulated players and tests each Moss on 200 thoughts he has never seen.

| Lesson book | Worst game | Typical game |
| --- | --- | --- |
| Night 2, the biased book | 42% | 42% |
| Night 2, more of the same examples | 42% | 42% |
| Night 2, examples that break the shortcut | 97% | 100% |
| Night 3, nobody blue in the book | 58% | 58% |
| Night 3, four of them added | 98% | 100% |
| Night 4, four forged pages | 53% | 55% |
| Night 4, forgeries removed | 100% | 100% |

More data doesn't help on night 2. The *right* data does.

## Run it

```bash
npm start          # http://localhost:8080
npm test           # 26 tests, including a numerical check of backpropagation
npm run balance    # the table above
```

Node 20 or newer. There is nothing to install. `tools/pretrain.js` rebuilds the eyes in about a minute.

## For teachers

Classroom mode asks three questions before and after the game and shows both scores. Answers never leave the browser. There is a [30-minute lesson plan](docs/LESSON.md).

## Limits

- The world is simple on purpose: 24x24 pixels and ten concepts. Real models are far harder to read.
- Blue visitors are never worries in this story, so "fins mean friend" would be a shortcut too. That makes a good discussion question.
- Brains are not neural networks. The comparison is a metaphor from my own life, not a claim about anxiety.
- We haven't measured learning with a real class yet.

## Accessibility

Works with a keyboard, a mouse or touch. Every button has a spoken name, story text is announced to screen readers, and reduced motion is respected. Choosing visitors by sight is described in words, but the X-ray itself is visual.

## In the code

`folk: 'river'` means the blue visitors and `mimic` means a worry. The network never sees either word, only pixels.

## Credits

All art, music, sound and the font are generated by code in this repo. Built with AI coding help. MIT licence.
