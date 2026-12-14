# Josh’s Classic Gamer

**[Play in your browser](https://jeffgrover.github.io/josh-shmup/)**

A ten-stage arcade shoot ’em up starring Josh, the self-proclaimed Classic Gamer. Upgrade your ship, shoot down incoming missiles, and take apart each boss one weapon at a time. In the final showdown, even Josh’s glasses are fair game.

[![Josh’s Classic Gamer title screen with Josh, a starfighter, and the Start Game and Stage Select buttons](startup.jpg)](https://jeffgrover.github.io/josh-shmup/)

To play offline, download [Classic Gamer.html](Classic%20Gamer.html) and open it in your browser.

## Controls

| Action | Control |
| --- | --- |
| Move | Arrow keys, WASD, or drag |
| Precision movement | Hold Shift |
| Manual fire | Hold Z or Fire |
| Toggle auto-fire | F |
| Switch weapons | X or 1–3 |
| Bomb | Space |
| Pause | P or Esc |
| Sound | M |

Stage Select starts with invulnerability enabled for practice. Uncheck it for a normal run.

## Development

Edit `index.html` and `game.js` for the web version. Run `node build.cjs` to rebuild the standalone HTML file with all images embedded. The browser checks use Playwright and Google Chrome.
