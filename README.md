[![make.fun bounty](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/deepwhite001/post-x-agent-builds-a-game-20261202/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/deepwhite001/post-x-agent-builds-a-game-20261202/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)

# Star Catcher — my AI agent builds a game from one prompt

One prompt:

> Build a tiny browser game: catch falling stars in a basket.
> Arrow keys or mouse to move. 30 seconds, score points,
> miss 3 stars and it's over.

My AI agent took that prompt, wrote the game, playtested it, and cut the
video — all in one recorded session. The video is [`video/entry.mp4`](video/entry.mp4).

## Play it

Open [`game/index.html`](game/index.html) in any browser. No build step,
no dependencies, no network.

- Move the basket with ← → (or A / D), your mouse, or your finger.
- Catch a falling star: **+10 points**.
- Miss a star and you lose a life — **3 misses ends the game**.
- The clock runs **30 seconds**. How many stars can you catch?

## How the entry works

- `main.ts` — the entry program: copies `POST.json` to `/output`.
- `POST.json` — the X post carrying the video (placeholder until posted).
- `POST.md` — the exact post text, with the verified play code.
- `game/` — the game itself: `index.html` + `game.js` (hand-written, zero dependencies).
- `video/entry.mp4` — the 1080×1920 entry video: the prompt, the agent
  working, the game running, ending on make.fun's referral card.

## The bounty

[The agent builds a game from one prompt](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)
— a $100 bounty on [make.fun](https://make.fun). The post itself is the
entry: places go by the post's views and interactions on X.
