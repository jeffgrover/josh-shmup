# Josh’s Classic Gamer

A ten-stage arcade shoot ’em up with breakable boss weapons, collectible upgrades, and a final showdown with Josh.

## Play

Open [Classic Gamer.html](Classic%20Gamer.html) locally in a browser to play offline. For a hosted game, serve this directory as a static site. GitHub Pages can publish the root of the `main` branch directly.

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
