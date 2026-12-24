# gabepierce.com

Personal site for Gabe Pierce, hosted on GitHub Pages. **Currently the site is a small collection of browser games**: the homepage is a game menu, and each game lives in its own folder (`/snake/`, `/space/`, `/golf/`). The site may grow beyond games later, so don't assume that's permanent when making changes.

> **Keep this file updated.** Whenever a future session makes a meaningful change to the site (features, deploy setup, DNS, third-party services, etc.), update the relevant section below before finishing.

## Repo / deploy

- Local path: `/Users/gabepierce/Developer/gabepierce25.github.io`
- GitHub repo: `gabepierce25/gabepierce25.github.io` (this is a GitHub user-pages repo, so the repo name must stay exactly `<username>.github.io`). It was originally created as `gabepierce.github.io` and got renamed — the git remote here is already updated to the new URL, no action needed.
- Hosting: GitHub Pages, deployed straight from the `main` branch root (no build step, plain static files).
- Push workflow: `git add -A` → check `git status` for anything unexpected (a `.gitignore` already excludes `.DS_Store`) → commit → `git pull origin main --rebase` → `git push origin main`. Pages usually redeploys within 30-90s; confirm with `curl -s https://www.gabepierce.com | grep <something-new>` before telling the user it's live.
- Local testing: no build needed. `cd` into the repo and run `python3 -m http.server 8765`, then visit `http://localhost:8765/`.

## Domain / DNS — read before touching any of this

The domain `gabepierce.com` is registered with **Squarespace**, not GitHub or a "normal" DNS host. This caused a real headache — full context so nobody re-breaks it:

- DNS records (managed in Squarespace's DNS panel) are the standard GitHub Pages setup: four `A` records on `@` pointing to GitHub's IPs (`185.199.108-111.153`), and a `CNAME` on `www` pointing to `gabepierce25.github.io`.
- There used to be a Squarespace *website* ("Gabe Pierce") connected to this domain. That subscription is **canceled**, but Squarespace has a platform bug/limitation: you cannot fully disconnect a canceled site from a domain via their UI, and you can't delete the site while a domain is attached to it. Support could probably fix this manually, but we found a workaround instead.
- **The workaround (currently live, and load-bearing — don't undo it without understanding why):** Squarespace's servers still intercept requests to the bare apex domain (`gabepierce.com`) and 301-redirect to `https://www.gabepierce.com/`. Rather than fight that, the site's GitHub Pages `CNAME` file is set to `www.gabepierce.com` (**not** the apex). So: `gabepierce.com` → Squarespace redirect → `www.gabepierce.com` → GitHub Pages. Both URLs work correctly as a result.
- **If this ever breaks again** (e.g. Squarespace finally fully removes the connection and the apex redirect disappears, or starts behaving differently): `www.gabepierce.com` should still work regardless since that part doesn't depend on Squarespace at all. Diagnose with `curl -sIL https://gabepierce.com` and `curl -sIL https://www.gabepierce.com` and trace where the redirect chain breaks.
- HTTPS: a Let's Encrypt cert is issued and working for the custom domain. "Enforce HTTPS" (repo Settings → Pages) is being turned on by Gabe manually — once it's on, all `http://` requests redirect to `https://`.

## Site structure

- `index.html` — the homepage: a menu with one card per game. Every page has its own favicon links and Open Graph / Twitter Card meta tags.
- `snake/index.html`, `snake/snake.js` — Gabe Snake (was the homepage until the menu was added).
- `space/index.html`, `space/space.js` — Grayson's Spaceship Adventure.
- `golf/index.html`, `golf/course.js`, `golf/golf.js` — Goofy Golf.
- **Adding a game:** make a new folder with its own `index.html` + JS, reference shared images as `../assets/...`, include the "All games" back link, and add a card to the homepage.
- Each game page loads its JS with a `?v=N` cache-busting query string — **bump this number any time that game's JS changes**. Without it, returning visitors' browsers can keep serving a stale cached copy of the JS against the new HTML, causing mismatched-version bugs (this happened once: an old cached JS referenced a removed leaderboard input field and threw mid-`init()`, leaving the board blank after clicking Start).
- `assets/`
  - `gabe.jpg` — Gabe's face, square-cropped, used as the snake's head (circle-clipped in canvas) and in favicons/OG image.
  - `lea.jpg` — Lea's face, square-cropped, used as the food the snake eats (circle-clipped in canvas).
  - `favicon-16.png`, `favicon-32.png` — circular transparent-background crops of `gabe.jpg`, browser tab icon.
  - `apple-touch-icon.png` — square (no transparency, per Apple's guidance — iOS applies its own mask) crop of `gabe.jpg`.
  - `og-image.jpg` (1200×630) — link-preview image for iMessage/Slack/etc: Gabe's face + "gabepierce.com" text on the site's dark background. Regenerated with a small Python/Pillow script (not checked in) if it ever needs updating — same technique: `PIL.Image`, circular mask via `ImageDraw.ellipse`, composited onto a `#1a1a2e` background.
- `CNAME` — contains `www.gabepierce.com` (see DNS section above for why it's `www` not the apex).
- `.gitignore` — excludes `.DS_Store`.

## Snake details (`/snake/`)

- Canvas-based, no dependencies/build step.
- Desktop: 16×16 grid, 50px cells, 800×800 square board. CSS shrinks it to fit short laptop windows.
- Mobile (`pointer: coarse` media query, checked in both CSS and JS via `matchMedia`): 8×12 grid, 60px cells, 480×720 portrait board — deliberately shaped and sized differently from desktop, tuned down a couple times from an initial "too zoomed in" 6×9 grid.
- Mobile controls: swipe gestures on the canvas only (an on-screen D-pad was tried and removed — it only responded once a game was already running, felt broken, and ate screen space). Desktop: arrow keys or WASD.
- The global keydown handler skips movement keys when `e.target.tagName === "INPUT"` — defensive leftover from when there was a name-entry field (see Leaderboard history below); harmless to keep, no INPUT elements exist on the page currently.
- Start screen requires clicking "Start Game" (doesn't auto-start on load). Shows a preview of both faces.
- Score + best score (best persisted in `localStorage`, per-device only). Speed ramps up slightly as score increases; mobile starts and caps slightly slower than desktop.

## Grayson's Spaceship Adventure details (`/space/`)

- Made for Gabe's nephew, who plays on a Chromebook: check changes at about 1366×625 (a Chromebook window at 100% zoom) as well as phone size.
- Files: `space.js` (game), `sound.js` (music and effects), `skins.js` (ship skins), `backgrounds.js` (one painted background per level: 7 for normal levels and 9 for boss levels, each set repeating), `index.html`. Each script has its own `?v=N` to bump.
- **Board size:** always 720 units tall; the width follows the window shape (`layout()` in `space.js`, aspect 0.56 to 2), so it's wide on laptops and tall on phones, and always fits without scrolling. The shape is only picked between games; resizing or zooming mid-game just scales the board. Asteroid rate and monster cap depend on the width.
- **Levels:** one every 20 seconds (except boss levels). Speeds and spawn rates top out at level 6, after which everything still speeds up 5% per level (max 50%).
- **Per-level tuning:** `LEVEL_TUNING` in `space.js` makes single levels easier or harder. Levels 1 to 3 are eased and 4 and 5 toughened, by request after play-testing.
- **Monsters** (the `MONSTERS` table): cyclops (aimed shots) and bat (swoops, fan of shots) from level 1, ghost (homing shot) from level 2, dragon (ring of fire) from level 3. All of them evolve together each level up to form 5, including any already on screen: new colors, fangs, spikes, extra eyes, a crown, more shots, more health.
- **Boss:** every 3rd level (`BOSS_EVERY`), meant to be intense. The first is a giant cyclops with laser eyes. The level lasts until it's beaten; other monsters leave and asteroids halve. It cycles rest (shots) → charge (thin red warning line that locks on just before firing) → beam. Three phases, at two thirds and one third health: each clears the shots, gives a heart and two ammo crates, then the boss gets faster and adds an attack (fan, ring, homing). Health is 40, plus 15 per later boss and 10 per ship upgrade. Beams go 1, 2, 2, then 3, plus one in the last phase. Named health bar, screen shake (off for people who prefer reduced motion), and rock music. Winning gives 100 points, 20 tokens and one heart back. Balance target: a basic ship wins about a third of the time.
- **Each galaxy has its own boss** (`BOSS_ORDER`, by request; after the last one they repeat, so add new ones to the end): the Laser Cyclops (Galaxy 1) described above, the Space Frog (Galaxy 3), Space Kraken (4), Mecha Rex (5), Ice Dragon (6), Space Spider (7), Ghost Pirate Ship (8) and Space Sea Urchin (9) described below, and the Space Sunflower super boss (Galaxy 2, `flower` in the code), a sunflower in an astronaut helmet, designed by Gabe's nephew. The flower fires bat balls (green fans) and ghost balls (blue, homing), rings of both, and a spinning spray after its petals glow. It has 1.4 times the health a cyclops would, no beam, and the same three phases. It was eased after play-testing (fewer shots): it should be tougher than the cyclops but not a wall.
- **Space Frog** (`frog`, by request): green with yellow dots, on a flying lily pad. Hops around firing the sunflower's laser balls, then aims its tongue: a dotted line follows the ship and locks 0.4 seconds before the lick. If it catches the ship it eats it (one heart, "GULP!") and spits it out where it was caught. A shield blocks the tongue. Each phase adds a lick in a row. The ship can't move, shoot, stab or be hurt while eaten (`inFrog`).
- **Space Kraken** (`kraken`): a giant space octopus. Squirts ink balls (fans and rings), then its tentacles burst up from the bottom of the board, one always under where the ship was, after a second of bubbles and red columns. Angry, it grabs twice in a row and squirts see-through ink clouds that hide part of the board.
- **Mecha Rex** (`rex`): a living, scaly T. rex riding an asteroid with two Gatling guns strapped on (a fully robotic look was changed by request), firing many bullets a second by request. Bursts aimed at the ship (the guns turn slowly while firing), then the barrels glow and a bullet storm sweeps the board, with gaps between bursts. Then the guns overheat for 2.4 seconds: no shots, and double damage. The last phase adds homing missiles to the storm.
- **Ice Dragon** (`icedragon`): ice shards, icicles that shake at the top before falling, and a cone of frost breath, shown first, that takes a heart and slows the ship (`slowTimer`).
- **Space Spider** (`spider`): venom, webs that slow the ship without taking a heart, and drops onto the ship on its thread after a warning column, once per phase in a row.
- **Ghost Pirate Ship** (`ghostship`): cannonballs, rows of them raining down with a glowing safe lane, and a vanishing trick: it can't be hit (`hidden`) while little ghosts chase the ship.
- **Space Sea Urchin** (`urchin`, by request): dark and serious-looking, by request (narrow glaring eyes, shut beak). It shoots spines, swells up and fires rings of them, and throws itself at the ship (a red path shows where), bouncing off the walls before floating back up.
- **Later monsters:** by request they keep getting stronger after form 5 (`veteran`): 1 more health every two levels (up to 10), faster shooting, new colors every three levels, and from level 7 lasers from their eyes. A thin line warns for 0.9 seconds and locks for the last 0.4. One monster fires at a time, two from level 13.
- **Testing a level:** `/space/?level=3` starts at that level; best scores aren't saved in that mode, but tokens are.
- **Developer mode:** the Developer Mode button on the start and game-over screens asks for a password (once per tab; Gabe knows it, only a salted hash is in `space.js`), then offers any level. It plays like the normal game, but hits never take a heart, ammo never runs out and nothing is saved: no tokens, best score, checkpoints, account levels or boss pilots (`developing`). A button in the board's corner goes back to the level list. To change the password, replace `DEV_SALT` and `DEV_HASH` (PBKDF2, SHA-256, 100,000 rounds, password in lowercase). It keeps kids out, not hackers.
- **Shooting:** hold Space, or the on-screen FIRE button on touch screens. Start with 20 ammo, max 30. Green crates give 15 and float in when ammo is 12 or less; killed monsters always drop one. Big asteroids split in two when shot.
- **Galaxies and account level:** by request, beating a boss sends the ship through a black hole (`startWarp`, `updateWarp`, `enterGalaxy`) into a new galaxy, with full hearts and topped-up ammo. `level` still counts up forever inside the game (difficulty, bosses and `?level=` all use it); players see it as galaxies of 3 levels (`levelName`). The score carries on. The account level (`spaceAccount`) goes up by one for every boss beaten in any run, except in `?level=` mode.
- **Checkpoints:** every 2 levels (`CHECKPOINT_EVERY`), plus the start of each galaxy. The furthest one is saved with its score (`spaceCheckpoint`) and offered as a Continue button, with full hearts and starting ammo. Off in `?level=` mode.
- **Hearts:** float down like ammo crates, only while hearts are missing (every 9 seconds, 15 in boss fights), and 25% of killed monsters drop one.
- **Shields:** float down every 7 seconds, in boss fights only. One blocks the next hit of any kind (they don't stack) and is gone once the fight is over.
- **Password lock:** set under the username in the inventory (`spaceLock`, a salted hash). Asked for once per tab. It only keeps other people on the same device out, since everything is in `localStorage`. If the password is forgotten, opening `/space/?reset-password` once removes the lock and keeps the save.
- **Touch controls:** drag anywhere in the board area, 1.7 times the finger's movement. Shoot with the FIRE button or a second finger anywhere. Shooting automatically while dragging was tried and made phones too easy.
- **Gold pickups:** 1 heart in 30 is gold and gives 5 lives, even past the usual most (shown as 💛). 1 ammo crate in 10 is gold and gives 20 ammo plus crate upgrades, also past the usual most.
- **Fonts:** Orbitron (titles) and Oxanium (everything else), loaded from Google Fonts in one bold weight each, for a space look (they replaced Bungee and Righteous by request). Canvas text uses `TITLE_FONT` and `TEXT_FONT`.
- **Tokens and upgrades:** tokens are gold coins with a G for Grayson. Every monster drops a token, the boss drops 10, and 30% of shot asteroids drop one. They're saved per device (`spaceTokens`, `spaceUpgrades` in `localStorage`) and spent on the start and game-over screens: Upgrades has its own button, and the Shop has Ship Skins, Pilots and Trails sections. Ammo crates and guns have three steps (10, 25, 50 tokens); the spaceship goes to level 10, each step costing more (10 up to 400); see `UPGRADES`. Each spaceship upgrade is a new ship (see `SHIPS`), but its hit area never grows. Every ship upgrade adds a heart, up to 12, shown in two rows past 6. Gun upgrades add barrels.
- **Skins:** `skins.js` has the list and the drawing code; adding one is a new entry with a `name`, `cost` and `paint`. Bought with tokens in the shop, looks only, and drawn in the current ship's colors so each ship level still looks different (rainbow is the exception). The Grayson skin is the legendary one: `legendary` adds the aura, sparkles and glitter trail, and `until` is a real cutoff (January 31, 2027) after which it can't be bought, though owners keep it. `sale: { cost, ends }` on a skin is a flash sale that ends by itself. Saved in `localStorage` (`spaceSkins`).
- **Pilots:** `pilots.js` has the faces. Seven are free; the ones with a `cost` are sold in the shop (`spacePilots`), and the ones with a `boss` are won by beating that boss (not in `?level=` mode). The inventory shows the ones you have, and the pick is saved in `spacePilot`. Until one is picked, the first ship has the smiley and upgraded ships the cool one.
- **Gifts:** `GIFTS` in `space.js` gives pilots or tokens to certain usernames, once per device (`spaceGifts`). Grayson gets the Cat, Laser Cyclops, Space Sunflower and Alien pilots and 100 tokens. To give another, add an entry with a new `id`. By request, gifts are announced by a full-screen pop-up saying they're from Claude, once each (`spaceGiftsUnwrapped`), after the password if there is one, and stay listed in the inventory.
- **Inventory:** username (up to 14 characters, `spaceName`), stats and owned skins. The name shows on the start screen, in the game and at game over. It stays in `localStorage` and is never sent anywhere.
- **Trails:** `trails.js` has them, as particles or ribbons along the ship's path; adding one is a new entry. Bought in the shop's Trails section, looks only, saved in `spaceTrails`.
- **Spikes:** from ship level 2. They stab monsters in reach (the ship can fly up to them once it has spikes; without spikes it stays in the lower part) and launch one meteor at a time, then recharge (3.2 seconds, down to 0.5 at level 10). A launched meteor glows, can't hurt the player, ricochets off the walls 5 times and damages monsters and the boss. Ship level 5 up they aim at the nearest monster and pierce it, level 8 up spikes also block monster shots. They never affect boss beams or iron meteors.
- **Iron meteors:** dark with glowing cracks. Spikes do nothing to them; they take 8 laser hits, and give 10 points and 3 tokens. They appear from level 4, or from level 1 once the ship has spikes.
- **Difficulty follows the ship too:** by request, higher ship levels mean more asteroids (`meteorRate`), tougher and faster-shooting monsters, and a healthier boss. A basic ship still gets gentle early levels.
- **Ship style:** calm, by request: no glow or big spinning spikes. The spikes show as short points and only shoot out to their full reach (`SPIKE_REACH`) when used. sleek jets with a smiling pilot in sunglasses: cool but friendly. A shark-teeth version was too mean and a round one with hearts and stars was too cute, so stay between the two.
- **Scoring:** asteroid dodged 1, asteroid shot 2, monster outlasted 5, monster killed 10. 3 lives, 2 seconds of safety after a hit. Best score in `localStorage` (`spaceBest`), per-device only.
- 30% of asteroids are aimed at the ship's column so sitting still doesn't work.
- Fly with arrow keys/WASD, or drag anywhere on the board (the ship moves relative to the finger).
- **Sound:** everything is generated with Web Audio, no audio files, and the tune is original. Starts on the Start Game click (browsers block it earlier), speeds up with levels, pauses when the tab is hidden. Mute is saved in `localStorage` (`spaceMuted`).
- After game over, Enter restarts but Space deliberately doesn't, so a player still firing doesn't skip the score screen.
- Everything is drawn in canvas code, no image files. The pilot is a generic smiling astronaut, since there's no photo of Grayson. `paintShip` draws the ship in the game, the shop and the start screen. The homepage card has its own inline SVG copy of the starting ship (yellow, by request), so change that too if the starting ship changes.

## Goofy Golf details (`/golf/`)

- Meant to stay very simple: 9 holes, one control (drag back anywhere on the board, let go to putt).
- `course.js` has the holes (`HOLES`) and ball physics, with no drawing, so it can be run in Node to check that holes are beatable. `golf.js` has input, drawing, sound and scoring. Each has its own `?v=N` to bump.
- Holes are laid out upright on a 480×720 board. In wide windows the drawing is rotated a quarter turn (tee on the left), so physics and hole layouts never depend on the screen.
- Hole pieces: `blocks`, `bumpers`, `sand`, `water` (1 extra stroke, ball goes back), `slider` (moving block), `mill` (spinning blades). Leave more than a ball's width (18) between moving pieces and walls so the ball can't get squashed.
- The ball only drops if it's going slower than 450, so full-power shots skip over the cup.
- `/golf/?hole=7` starts at that hole for testing; best scores aren't saved in that mode.
- Best total in `localStorage` (`golfBest`), mute in `golfMuted`, per-device only.

## Leaderboard — tried and removed, don't re-attempt the same approach

A shared high-score leaderboard was built using **dreamlo.com** (a free, no-account API for arcade-style leaderboards) and shipped briefly, then **removed** after proving unreliable. Context so this isn't re-attempted the same way:

- dreamlo's free tier only serves plain `http://`, not `https://` (confirmed by testing — the `https://` version of their endpoints returns `"ERROR:SSL not enabled for this leaderboard."` with a `200` status, so status code alone is misleading). Since gabepierce.com is HTTPS, calling `http://dreamlo.com` directly was blocked by browsers as mixed content.
- Worked around that by routing calls through `https://api.allorigins.win/get?url=...`, a free public CORS/HTTPS proxy. This worked in initial testing (both read and write), but **the proxy itself turned out to be unreliable** — it started intermittently returning Cloudflare `520`/`522` errors within the same day, breaking score submission and leaderboard viewing for the user with no code-level fix available (it's third-party infra we don't control).
- Rather than depend on a flaky free proxy (or pay dreamlo ~$5 for real SSL just to remove the proxy layer), the whole feature was pulled out. All leaderboard UI (score name-entry field, submit button, "View Leaderboard" buttons/modal) and JS (dreamlo calls, proxy wrapper) were removed from the Snake page and `snake.js`.
- **If a leaderboard is wanted again**, don't just re-add the same dreamlo+allorigins combo expecting it to hold up — either pay for dreamlo's SSL upfront (removes the proxy dependency entirely), pick a different backend with native HTTPS support (Firebase/Supabase — more setup but far more reliable), or accept a `localStorage`-only per-device leaderboard (no setup, but not shared across visitors).
- The dreamlo keys that were in use (public `6a8407818f40bb13506aaddf`, private `PFnobKwHlkeGIYXbaTkgmgDuRmmyqOaEabai_kAEXpKw`) still exist and still work if the dreamlo route is ever revisited — no need to regenerate them.

## Things intentionally decided against

- **Firebase/Supabase for the leaderboard** — real backends, more setup (account, project, security rules) than felt worth it at the time. Went with dreamlo instead, which then had to be removed (see above).
- **True background removal ("cutout") on the face photos** — no lightweight tool available for that (`rembg` needs a big ML model download). Used square-crop + circular canvas/CSS clipping instead, which achieves basically the same visual effect without the complexity.
- **On-screen D-pad for mobile** — replaced with swipe-only controls (see Snake details above).
