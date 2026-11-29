# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Naivexyz/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Naivexyz/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A make.fun entry for the **u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95**
bounty, “Lullock: the bedtime puzzle that dims you to sleep”.

One session is one slow evening. Nine tiles of a night sky — moon, stars,
sleepy hills, one lit window — start a little turned and settle back toward
upright over four unhurried minutes. While they settle, the room itself
grows darker and the sound grows quieter, smoothly, with no step you can
feel. The session closes with three slow breaths (four seconds in, six
seconds out) and a good night.

There is no score, no timer on screen, no way to fail, and nothing fast to
do. It is a wind-down, not a game.

## How to open

No install, no network, no build step. Double-click `index.html` and open it
in desktop Chrome. Everything — the picture, the sound — is made locally by
the page itself.

- `index.html` — the page: puzzle canvas, controls, breathing close.
- `style.css` — the dusk palette and the breathing circle.
- `app.js` — the whole evening: tile settling, dimming, WebAudio ambience,
  breathing prompts.
- `LICENSE` — MIT.

## How it works

- **Slowly turning puzzle:** the night scene is painted once on an offscreen
  canvas and cut into nine tiles. Each tile starts turned by up to 28° and
  eases back to upright over the four-minute session, with a faint sway on
  top. Dragging a tile turns it by hand; letting go lets it drift home on
  its own over four seconds.
- **Dimming:** a full-screen dusk veil deepens from transparent to 62% dark
  across the session on a smooth ease curve, then to 78% at good night.
- **Getting quieter:** optional ambience is synthesized live with WebAudio —
  low-passed brown noise plus a low sine pad (110 / 164.81 / 220 Hz). Its
  volume fades to a whisper as the light fades, and to silence at the end.
  The Sound button toggles it; it starts off.
- **Breathing close:** when the session ends, the puzzle dims and three
  breaths are guided by an expanding circle and words — breathe in for
  four seconds, breathe out for six — then “Good night.”

## License

MIT — see `LICENSE`.
