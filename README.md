<div align="center">

<img src="docs/logo.svg" width="860" alt="The Bouncer in My Head. Moss, a mossy stone bouncer in a bow tie, throws a worry out of a nightclub.">

### Forty thoughts a second. One very confused rock.

**A pixel-art game where you teach a real neural network who gets into my head,<br>then find out what it *actually* learned.**

## [▶ Play it in your browser](https://luckyansari22.github.io/the-bouncer-in-my-head/)

[![tests](https://github.com/LuckyAnsari22/the-bouncer-in-my-head/actions/workflows/test.yml/badge.svg)](https://github.com/LuckyAnsari22/the-bouncer-in-my-head/actions/workflows/test.yml)
![dependencies: 0](https://img.shields.io/badge/dependencies-0-1fc77c)
![live weights: 11](https://img.shields.io/badge/weights_you_train-11-ffd23f)
![API calls: 0](https://img.shields.io/badge/API_calls-0-3f8cff)
![worries thrown out: lots](https://img.shields.io/badge/worries_thrown_out-lots-ff3b4e)

[Meet Moss](#-meet-the-staff) · [The five nights](#-the-five-nights) · [His brain](#-inside-the-rock) · [The proof](#-does-the-rock-really-learn) · [Run it](#-open-the-doors)

ForgeHacks December 2026 · AI + Education

</div>

---

My name is Lucky. I'm 19, and my head is a nightclub.

Friends and worries queue up outside, and the worries **dress up as friends**. My dad is the DJ inside. He's playing my favourite song, the one I can never remember.

On the door is **Moss**. Moss is a rock.

Moss learned the job from a bad rule book, so he keeps locking out the wrong people. You retrain him. Every night you get right brings back one layer of the song.

<div align="center">
<img src="docs/demo.gif" width="640" alt="Moss throws out friends for wearing red. An X-ray shows he was looking at the hood. The player adds six pages, he retrains live, and he judges the door correctly.">

*Moss bans everyone in red. We X-ray him. We fix his book. He is insufferable about it.*
</div>

> [!TIP]
> **Judge in a hurry?** [Open the game](https://luckyansari22.github.io/the-bouncer-in-my-head/) and press **2-minute version**. It plays the best night: the one where Moss gets every page right and still learns the wrong thing.

## 🪨 Meet the staff

| | Name | Job | Known issues |
| :-: | --- | --- | --- |
| 🪨 | **Moss** | Bouncer. 11 trainable weights and a bow tie. | Thinks he is a genius. |
| 🎧 | **Lucky** | Owner of the head. That's me. | Can only get out of bed 6 times a night. |
| 🎛️ | **Dad** | DJ | None. He's great. |
| 🙂 | **Friends** | Good for me | Sometimes wear red. Sometimes carry an eel. |
| 😈 | **Worries** | Pretend to be friends | They always drag a tail. |
| 🌙 | **Overthinking** | Unpaid night shift | Found a pen. Is writing in the rule book. |

## 🌃 The five nights

Nobody scripts Moss's mistakes. I only choose what's in his book. The training does the rest.

| Night | In my head | In real AI | You do this | You win back |
| :-: | --- | --- | --- | --- |
| **1** | Moss knows nothing | Models learn from examples | Pick thoughts and label them | 🥁 Drums |
| **2** | Every worry in his first book wore red | **Shortcuts.** [A pneumonia AI could recognise the hospital](https://pmc.ncbi.nlm.nih.gov/articles/PMC6219764) | Add pages that break the shortcut | 🎸 Bass |
| **3** | People I never took in aren't in the book | **Missing data.** [Gender Shades](https://proceedings.mlr.press/v81/buolamwini18a.html) | Notice who isn't there | 🎹 Chords |
| **4** | 3 a.m. Overthinking adds its own pages | **Poisoned data.** [Poisoning web-scale datasets](https://arxiv.org/abs/2302.10149) | Find the bad belief, tear out its pages | ✨ Sparkle |
| **5** | Brain fog. He can't tell, and neither can I | **Knowing when to ask.** [AI-supported breast screening](https://pubmed.ncbi.nlm.nih.gov/37541274/) | Decide when he should wake me | 🎶 Melody |

## 🩻 "Moss, why did you do that?"

Most AI can't tell you. Moss can, because we hide one patch of the picture at a time and measure how much of his reasoning falls over.

<div align="center"><img src="docs/xray.png" width="640" alt="The X-ray screen. Bright spots cover the red hood, and Moss says: I saw a red hood. My book says that means worry."></div>

He threw out a friend because of **a hat**. Every page in his book was true, and he still got it wrong.

That's the whole lesson, and you don't read it. You *cause* it, then you have to fix it.

## 🧠 Inside the rock

No API. No server. No libraries. The convolutions, the backpropagation and the Adam optimiser are written by hand in [`src/brain.js`](src/brain.js), and they run in your browser.

```mermaid
flowchart LR
  P["👤 24x24 pixels"] --> C1["Convolution<br>10 filters"] --> C2["Convolution<br>24 filters"] --> M["Strongest match<br>per filter"] --> N["10 named concepts<br>red hood, tail shape..."] --> J["⚖️ Judgement<br>learned live"] --> D{"Friend<br>or worry?"}
  B["📖 Your lesson book"] -- trains --> J
  J -- beliefs --> X["🩻 X-ray and<br>belief bars"]
  N --> X
```

| Part | Weights | Trained | What it knows |
| --- | :-: | --- | --- |
| **Eyes** | 3,194 | Beforehand, then frozen | How to *see* hoods, tails and lanterns. Not which one matters. |
| **Judgement** | 11 | Live, by you, in about 2 seconds | Nothing. It starts at zero. |

**Why only 11?** So you can read his mind. This is a [concept bottleneck model](https://arxiv.org/abs/2007.04612): every belief has a name, so a 12-year-old can point at the bar that's wrong. An earlier version trained everything live. It learned the shortcut perfectly, but good teaching didn't reliably fix it.

**Is it rigged?** A little, and I'd rather tell you. His eyes register a hood more strongly than a tail, because it fills more of the picture. That head start is a design choice. What he does with it is learned.

<details>
<summary><b>🐛 The bug that proved the point</b> (my favourite part)</summary>
<br>

In an early version, the X-ray for the blue-skinned visitors lit up their *faces* instead of the eel on their belt.

The cause was my own training data. Every blue visitor the eyes had ever seen was carrying an eel, so they learned that a blue face *is* an eel.

**I was building a game about AI learning shortcuts, and my AI learned a shortcut.** I mixed the traits independently and retrained. There's a test for it now.

</details>

## 📊 Does the rock really learn?

`npm run balance` plays every night with 20 simulated players, then tests each Moss on 200 thoughts he has never met.

| What's in the book | Worst game | Typical game | |
| --- | :-: | :-: | --- |
| 🔴 **Night 2:** the biased book | 42% | 42% | Worse than a coin |
| 🔴 **Night 2:** *more of the same examples* | 42% | 42% | Still worse than a coin, now with more pages |
| 🟢 **Night 2:** six examples that break the shortcut | 97% | 100% | Oh. **Oh.** |
| 🔴 **Night 3:** nobody blue in the book | 58% | 58% | He never met them |
| 🟢 **Night 3:** four blue friends added | 98% | 100% | Now he has |
| 🔴 **Night 4:** four forged pages | 53% | 55% | Gold hood = free entry |
| 🟢 **Night 4:** forgeries torn out | 100% | 100% | Pen confiscated |

**More data doesn't fix him. The *right* data does.**

## 🚪 Open the doors

The quickest way in is [the live game](https://luckyansari22.github.io/the-bouncer-in-my-head/). To run it yourself:

```bash
npm start          # http://localhost:8080
npm test           # 27 tests, including a numerical check of backpropagation
npm run balance    # the table above, from scratch
```

You need Node 20 or newer. There is no `npm install`, because there is nothing to install.

<details>
<summary>More commands, and a map of the code</summary>
<br>

| File | What's inside |
| --- | --- |
| [`src/brain.js`](src/brain.js) | The network, training and the X-ray |
| [`src/levels.js`](src/levels.js) | The five nights, made only by choosing who is in the book |
| [`src/visitors.js`](src/visitors.js) | The 24x24 people. Moss gets these pixels and nothing else |
| [`src/art.js`](src/art.js), [`font.js`](src/font.js), [`sound.js`](src/sound.js) | Every picture, letter and note, made in code |
| [`tools/pretrain.js`](tools/pretrain.js) | Retrains the eyes in two or three minutes. You get the exact same eyes back, byte for byte |
| [`tools/play.py`](tools/play.py) | A robot that plays the whole game in a real browser |
| [`tools/logo.js`](tools/logo.js) | Paints the logo up there with the game's own art code |

In the code, `folk: 'river'` means the blue visitors and `mimic` means a worry. The network never sees either word.

</details>

## 🍎 For teachers

**Classroom mode** asks three questions before and after the game and shows both scores. Answers never leave the browser: no accounts, no tracking. There's a [30-minute lesson plan](docs/LESSON.md) for ages 11 and up.

The same problems come up wherever AI acts on its own:

- A **robot** that learned from one camera angle, and fails when it moves. *That's night 2.*
- **Any system** used by people who weren't in its data. *That's night 3.*
- An **AI agent** that has to know when to stop and ask a person. *That's night 5.*

## ♿ Everyone gets in

Play with a keyboard, a mouse or touch. Every button has a spoken name, story text is announced to screen readers, and reduced motion is respected. Visitors are described in words, but the X-ray picture itself is still visual. <kbd>Esc</kbd> takes you back to the title.

## 🧾 What this doesn't do

- **It's a small world on purpose.** 24x24 pixels and ten concepts. Real models are far harder to read.
- **There's a shortcut left in.** Blue visitors are never worries here, so "fins mean friend" would be wrong too. Good question for a class.
- **Brains aren't neural networks.** It's a metaphor from my own life, not a claim about anxiety, and not medical advice.
- **We haven't measured learning with a real class yet.**

## 💗 Why I made it

I had severe anxiety as a kid, and overthinking still takes most of my time. The club, the bouncer and the eels are made up. The rest is me.

What surprised me is that AI goes wrong in the same ways. It fixates on the loudest clue. It fails people it never met. It believes whatever got written in its book.

But you can open the book.

<div align="center">
<br>

**Worries still queue up. They just don't run the door.**

<img src="docs/icon.svg" width="72" alt="Moss">

<sub>All art, music, sound and the font are generated by code in this repo. Built with AI coding help. <a href="LICENSE">MIT licence</a>.</sub>

</div>
