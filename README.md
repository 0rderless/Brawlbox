# Brawlbox

An original two-thumb platform fighter. Play a three-stock match against the CPU or practice on a resetting target. Runs entirely in a browser, with no build step or external dependencies.

![Ontro and Bolt on Neon Heights, arena preview without controls](art/neon-duel.jpg)

![Summit arena art preview with Kai and Finn, without the interface](art/preview.jpg)

## Play

Serve this directory with a static server (for example, `python3 -m http.server 8000`) and open the server in your browser. For GitHub Pages, use the root of main. Keep the art and src directories beside index.html.

Landscape gives the largest view on a phone. Select a fighter, set the bot difficulty, then choose Play or Training and tap an illustrated arena to start. Increase the opponent's damage so strong hits launch them past the arena boundary.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Move and aim | Drag on the left or use the repositioned stick | WASD or arrows |
| Jump and wall jump | Jump or flick up with Assist | Space or W |
| Drop through a ledge | Drag down | S |
| Light combo | Tap Attack three times | J |
| Heavy attack | Hold Attack for at least 0.32 seconds | Hold J |
| Launcher | Swipe up from Attack, then Jump to follow | U, then Space |
| Spike | Swipe down from Attack | O |
| Weapon throw or Ontro burst | Swipe sideways from Attack | I |
| Signature move | Special | K |
| Aerial recovery or dive | Special or down + Special in air | K or S + K |
| Dash or dodge | Dodge | L |
| Pause and help | Pause button | Esc |

Dodge in midair without moving, then attack immediately to use a grounded move. A thrown weapon can be collected by moving over it, and returns automatically after a short delay. Super Assist turns toward nearby opponents, aims, closes small gaps, buffers early inputs and helps recover offstage.

| Fighter | Weapon | Signature |
| --- | --- | --- |
| Kai | Ember katana | Flash Cut crosses through the target |
| Nyx | Moon scythe | Soul Sweep pulls opponents in |
| Finn | Tide spear | Riptide drives opponents sideways |
| Bolt | Thunder hammer | Quake launches opponents vertically |
| Lux | Frost claws | Blitz briefly stuns the opponent |
| Ontro | Dual pistols | Crossfire fires a paired ranged shot |

## Maps and opponents

Summit, Dusk and Skybridge share the original valley. Neon Heights, Frostfall, Ember Forge, Sunken Crown and Wildspire have their own illustrated backgrounds and platform layouts. Map previews show all six or seven landing surfaces, including the main floor. Choose Rookie, Rival, Ace, Elite or Legend for single-player bot matches.

## Movement and HUD

Jump once from the ground and twice in the air. Jump during a grounded dash to carry momentum. Push down while descending to fast-fall, or jump while touching a wall to kick away.

Tap HUD in fighter selection or while paused. Drag the joystick, individual action buttons, status bar, readout or training drill button. Move bar shifts the editor toolbar out of your way. Save stores positions on your device. Reset and then Save restores the current orientation to defaults. Cancel discards pending edits. Portrait and landscape layouts are independent.

## Checks

Run `node tests/smoke.cjs` from the repository root. The test simulates gameplay with mocked drawing and input surfaces. The arena preview replays drawing commands without HUD elements and is illustrative.

## Vertical attacks and training

Choose Training and tap Drill to cycle between Free, Launch and Spike. Launch sets a target within reach for juggling. Spike holds a target just off the edge and resets after each knockout. Downward spikes pass through upper ledges and bounce off solid ground. The training combo record and sound setting are saved locally.

## Home Screen

The game includes a Kai Home Screen icon, a standalone manifest and an offline cache. Serve it over HTTPS. Open the game in Safari, choose Share → Add to Home Screen, enable Open as Web App and tap Add. Allow the first online load to complete before going offline.

Run `node tests/offline.cjs` to check the manifest and simulate cached launches.

## Force Update

Tap Force Update on the fighter screen while online to refresh the latest published files and reload. This preserves local preferences, records and HUD layouts. The button cannot speed up a pending hosting deployment. Run `node tests/update.cjs` to simulate a successful update and a failed download.
