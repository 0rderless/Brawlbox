# Brawlbox 6.0

A two-thumb platform fighter. All eleven fighters, eight arenas, training, local progression and CPU modes run on a static host. The default multiplayer client uses Firebase Authentication and Realtime Database.

## Getting started

Tap your fighter to change characters. **Play** opens mode selection. **1v1** searches for another player. **Co-op** opens friend invites. **Fighters** also contains HUD settings, bot difficulty and Force Update. **Training** offers Free, Launch and Spike drills. HUD positions are saved separately for landscape and portrait. Tap your name at the top left for mastery, statistics, daily challenges, unlocks and player profiles.

| Input | Touch | Keyboard |
| --- | --- | --- |
| Move | Left stick | WASD or arrows |
| Jump | Jump or assisted up flick | Space or W |
| Fall faster or drop through a ledge | Down | S |
| Light chain | Tap Attack repeatedly | J |
| Heavy | Hold Attack | Hold J |
| Launch / spike | Swipe Attack up / down | U / O |
| Throw or burst | Swipe Attack sideways | I |
| Signature | Tap or hold Special on the ground | K |
| Ultimate | Tap Special at 100% power | K |
| Recovery or dive | Air Special or Down + Air Special | K or S + K |
| Dodge | Dodge | L |
| Pause or forfeit online | Pause button | Esc |

Aim light attacks with the stick. Chase a launcher with Jump. A successful hit opens a short chase dodge window. Dodge just before impact to parry and briefly stun the attacker. Simultaneous facing melee strikes can clash. Dodge in place in midair then attack to cancel into a ground move. Jump during a dash to carry speed, or kick off a wall while sliding.

| Fighter | Weapon | Signature |
| --- | --- | --- |
| Kai | Ember katana | Phoenix rush cuts through a target and hits twice |
| Nyx | Moon scythe | Lunar vortex pulls in nearby opponents |
| Finn | Tide spear | Ghostfire breathes a long narrow flame |
| Bolt | Thunder hammer | Stormbreak calls lightning on both sides |
| Lux | Frost claws | Glacier cage freezes on the second pulse |
| Ontro | Dual pistols | Ricochet storm fires three volleys |
| Necromancer | Twin daggers | Reaper spin sweeps both sides four times |
| Kraken | Iron fists | Magma breath scorches a wide cone |
| Vesper | Pirate cutlass | Black sail launches with a rising sword wave |
| Rune | Sun staff | Sand cyclone draws fighters up into a twister |
| Zuri | Black flame | Void lance channels black magic and launches on the fourth pulse |

At full power, tap Special to use the selected fighter’s ultimate. Open Help to see both of their moves. Kai crosses his dash path twice, Nyx collapses a moon, Finn channels dragon fire, Bolt targets a lightning strike and Lux shatters ice. Ontro fires a five-shot volley, Necromancer closes a ring of knives, Kraken erupts lava, Vesper calls a broadside, Rune raises a sand pillar and Zuri detonates a black star.

## Modes and progression

Arcade has five escalating matches. Survival carries lives, damage and power across endless waves. Tournament simulates the other matches in an eight-fighter bracket. 2v2 gives you a CPU partner. Free-for-all puts you against three bots. Rooms and Ranked are online one-on-one modes.

Coins, cosmetics, mastery, daily rewards and the last 25 matches are saved per profile. Profiles opened locally stay on the device. Signed-in accounts sync progression after changes. Damage increases knockback after 45%. Only crossing the blast zone costs a stock. Surviving fighters fly back down with temporary protection.

## Firebase setup

The default client on static hosting uses the mingchat-e8a29 project. All game database paths are below /brawlbox6.

1. In Firebase Authentication, enable Email/Password. Players enter a unique username and password. The client maps usernames to internal addresses ending in @players.brawlbox.invalid. These addresses cannot receive password resets. Passwords go only to Firebase Authentication.
2. Review the existing Realtime Database rules before publishing. Merge the brawlbox6 entry from [firebase/fragment.json](firebase/fragment.json) inside the existing rules object. This file is a fragment. Preserve unrelated paths. If an ancestor grants broad access, scope those grants to the intended other paths first. Parent permissions cannot be revoked by a child rule. The game blocks sign-in when its profile probe can be read without authentication.
3. Sign in through the profile tile on two devices. Use 1v1 on both for casual play or Play → Ranked to update Elo. For co-op, send and accept a friend request in Friends, invite that friend, then join from their Friends screen. Each team has two players. The opposing bots use Legend difficulty.
4. The first device simulates the match and publishes snapshots while the second sends input. Keep both games in the foreground. Ranked results and progress are client-reported and suitable for casual play only. Monitor database bandwidth before scaling. Active rooms are temporary. Profiles keep coins, match history, mastery and rating.

## Optional standalone Node server

Open the game with ?server=node for the separate legacy room-code and ranked server. It uses separate accounts and does not provide the Firebase friends or co-op features.

Run Node 24 with no extra packages.

```sh
node server/game.cjs
```

Open http://127.0.0.1:8080/ locally. The server serves both the game and its API. For hosting, use a single long-running Node process behind HTTPS, set HOST to the desired bind address, PORT to the service port, and BRAWL_DB to a persistent writable SQLite file. Room state and sign-in sessions are in memory. A restart drops active rooms and requires sign-in again. The default SQLite file is server/players.sqlite. Do not publish the database or expose the project folder through a separate directory server.

Both players must open the same server address. Choose Online rooms or Ranked and press Play. Register a player name and password, then create or join a room by code or find a ranked match. GitHub Pages alone has no Node API. The service worker caches game files only. Force Update fetches published assets and preserves local saves. For iPhone Home Screen use the HTTPS game address.

## Tests

```sh
node tests/smoke.cjs
node tests/offline.cjs
node tests/update.cjs
node tests/server.cjs
```

The simulation tests use a mock canvas and touch events. The server integration test uses two HTTP clients, an ephemeral loopback listener and an in-memory database.

For the local Firebase test install the development dependencies and run a Realtime Database emulator on 127.0.0.1 port 9000 with the fragment inside the rules object in namespace demo-brawlbox. Run npm run test:cloud. It uses isolated browser contexts with mock identities.
