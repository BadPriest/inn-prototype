# Travelling Inn: lofi prototype

You keep a small inn. Each day you wake at six, get the place ready, open the door, and look after whoever comes in: cook, pour, carry, serve, and slowly get to know people. This is a browser prototype for finding out whether that loop is fun. It uses basic shapes, plain menus and emoji, and the art comes later.

Playtest build: https://inn-prototype.vercel.app (password-protected). What changed in each build: [CHANGELOG.md](CHANGELOG.md). Where things stand right now: [docs/status.md](docs/status.md).

## Why it's built this way

- **It's about people, not speed.** Nothing burns, nothing is ruined, and nobody shouts at you. Guests do run out of patience eventually, but the pressure is gentle. The skill is in noticing what people like.
- **Tastes are hidden and learned by watching.** Everyone has likes and dislikes you can't see. You learn them from how a dish lands: delight, pleased, fulfilled, unfinished, complaints. Your journal records what happened, never the answer. Guests come in four kinds, by how readable they are: open, reserved, unformed and veiled.
- **The world drives what people want.** The time of day, the calendar season, the weather, and each guest's hunger, thirst and warmth decide what they order. Each place has its own climate through the year; rain brings passers-by in and soaks them, snow comes in on their coats and melts, and wet guests head for the fire.
- **Believable as well as fun.** Anything that breaks the illusion of a living inn gets fixed, like guests saying "Evening" at breakfast.
- **A prototype, not the game.** The finished game won't run in a browser. This one does so playtesters can open it anywhere. The final view is isometric, and it's the default here. Top-down stays for a while (press **V** to switch).

Design decisions live in [docs/design-session-journal.md](docs/design-session-journal.md) and [docs/design-session-journal_game-start_nov-15.md](docs/design-session-journal_game-start_nov-15.md); the sound design is in [docs/specs/sound.md](docs/specs/sound.md).

## How to play

1. **Morning.** You wake in your room at 6:00. A new game offers a **tutorial**: a guided first day, one step at a time, each paying a little coin. The newspaper on the desk has the forecast and the town's news. The wardrobe changes the keeper's coat. At the **desk** ("manage your business") you set the **bill of fare** (what's on the menu today), order **supplies**, buy equipment, learn recipes in **Skills**, and arrange the inn. Until you've put up a bill of fare once, it's on a default (ale and cider), and an arrow points to the desk.
2. **Open up.** Light the fire, set out snacks if you like, and open the **front door**. The card under the status card shows the next thing to do (the "Today" checklist on the side lists them all).
3. **Take orders.** Guests sit at tables, on the benches, or at the counter, and order from your bill of fare. Each order becomes a **ticket** along the top of the screen. A matching numbered plaque floats over the guest. Its ring fills as their patience runs down.
4. **Cook and pour.** Cook at the stoves, ovens and prep table, and choose ingredients as you go. Pour ale and cider at the barrels. Make coffee by the pot and tea by the kettle (or the urn). Some dishes are single servings made for one guest; stew, porridge, roasts and bread come by the pot or batch; pies go to the pie safe and are sliced to order. Finished dishes wait where they were made until you pick them up.
5. **Carry and serve.** You have two trays, one in each hand. Walk to the guest and serve. Garnish drinks at the counter (lemon, honey, spice, mint), and dishes at the kitchen's garnish board (herbs, pepper, chives). You can also offer someone something they didn't ask for, which is a gamble on their taste.
6. **Watch how it lands.** Each guest's reaction tells you a little about their tastes. Regulars come back over the days and reward getting to know them. Guests show by their role ("Miller's widow") until they trust you with their name.
7. **Keep the place nice.** Wipe tables, mop spills, keep the fire going and the lamps lit. Wind the gramophone for music.
8. **Close and sleep.** Close the door when you're done, see out the last guests, and turn in. The next day starts with a new paper.

Controls are listed in-game: press **H** (or the touchpad on a controller). A PS5 or Xbox controller works in Chrome and Edge, and prompts show its own buttons (✕ ○ □ △ or A B X Y): left stick walks, ✕ uses, D-pad ↓ puts down (a dish back where it came from, or a tray; hold: empty a pot), hold □ to hurry; in menus the D-pad moves over the cards, ✕ picks a card, □ presses the confirm button, △ the alternative one and ○ cancels (or goes back); L3 takes one off a supply slip (Enter, 1 and Backspace on the keyboard; Delete takes one off). The keyboard and mouse basics:

| | |
| --- | --- |
| Click or tap the floor | walk (double-click runs) |
| Click a thing or person | go and use it |
| WASD / arrows, Shift | walk, run |
| Space | use what's in reach: serve, pick up, pour, cook (hold to hurry cooking or clean) |
| Tab | pick between things in reach, or one part of a stove (a hob, the kettle) |
| F (hold) | hurry what's cooking where you are |
| R (or Q) | put down: a dish back where you picked it up, or a tray on the nearest counter or table |
| X | empty a pot, urn or kettle |
| E · C | garnish · offer something unasked |
| Wheel or [ ] · V · , . | zoom · top-down view · turn the camera |
| J · K · O · P · H | journal · calendar · today's list in the log · pause and settings · all the keys |

## What's in

**Starting.** The game opens on a short note and "Press any key", then a title screen (Continue, New game, Options). A new game says what the game is about, then deals the setup as cards: where the inn stands, which inn, the season you open in, and whether you'd like a guided first day. Each card you play flies to a table; take one back with Backspace or a click; F turns a card over to read its back. A line sums up the hand before you open the inn. The first morning starts with the day's paper and the inn's opening on its front page; the clock waits until it's folded, and the basics follow as cards to keep (or the guided first day starts).

**Your day.** One time of day drives everything. The game has four calendar seasons of 28 days, weekdays and years. At the start you pick where the inn stands (town centre, dockside, mountainside, crossroads or hill country), which reshapes the year, its climate (rain, storms, snow and temperature by calendar season) and who passes by. Rain drives passers-by indoors; a storm or heavy snow thins the street. The room has its own temperature: the outside, barely softened by the old, leaky building, plus the fire, any lit heaters and the crowd, settling over the best part of an hour. The colder it is out, the less far the fire's own heat carries (on a freezing day, about 60% as far), so the tables nearest the hearth matter more; the tiles by the front door are colder still, and flare to the outside temperature as it opens. Open the windows to air the room: the warmth goes out and the draught cools it, which is how you cool down a hot day (and lose your heat in winter). The temperature moves through the day in six steps, from freezing to hot (an upright blue-to-red thermometer on the status card), and when it's cold enough what falls is snow. Then you pick your inn: a small tavern (two tables, a short bar, a used two-hob stove, one barrel; the easiest start, and the one picked unless you choose otherwise) or the big tavern (six tables, a long bar, an oven; busy enough to need staff). A morning newspaper, a two-sided broadsheet that stops the clock while you read it, brings the forecast (a line by the masthead, the full day on the back), market days, town news and standing columns (cooking tips, trade, letters, classifieds), with pieces suited to where the inn stands and some that wait for the right weather; zoom in with Z, L2 or the wheel. There's a calendar screen. The clock stops whenever you're at the desk or in a menu, and the inn is seen blurred behind faint blue stained glass (or only dimmed, under Display). The side panel folds away with the tab on the map's right edge.

**Guests.** There are four kinds of passers-by (dockworkers, scholars, travellers, farmhands) and six named regulars with their own schedules and roles (ten are planned). Guests have hunger, thirst and warmth, and orders grow from those needs. Their tastes are hidden, follow one of four schemas, and shift with the calendar season and the weather (refreshing things on a hot day, warm and hearty ones in the cold). They chat, talk about the weather, the market, today's paper and the place's history (each location has a little written past; regulars bring it up more), and react to what you serve. Each guest likes the room at their own temperature (dockworkers and farmhands are used to the cold, scholars aren't). They walk in colder on a cold day, get colder in a cold room and warm up in a warm one, and shiver when they're cold enough; on a cold day a warm room draws more people in and keeps them longer. Too warm where they sit (a lit fire on a hot day, a heater, a packed room) and they avoid the spot, grumble, lose patience, leave sooner and enjoy their food less. They wait with growing impatience and leave if left too long. Soaked guests seek the fire; snowy ones melt into wet. They leave muddy, wet or snowy prints from the door. When the rain or snow stops, each guest decides whether to stay. You learn their names over time, and a journal keeps notes on regulars and visitors.

**Innsight.** Hold L2 (Alt on the keyboard) to read the room: the camera eases in, the room greys out, and guests, who otherwise wear everyday clothes like yours, show their occupation's colour. A card under each guest gives their name (??? until they tell you) and role, how hungry, thirsty or cold they look, anything they said they fancy, and what you served them and how it went; their tastes stay unknown. Equipment shows what's cooking and how much is left, the tap how much ale, the fire whether it's lit and how warm the room is. The floor is washed blue where it's cold and amber to red where it's warm. R2 (Shift+Alt) adds a debug layer with each guest's true tastes and exact needs.

**Food and drink.**
- Breakfast: scrambled eggs, toast, a fried breakfast, porridge.
- Mains: stew, soup, fried fish, fish cakes, salad, pie, roast, bread, bread pudding.
- Drinks: ale and cider on tap, coffee by the pot, tea by the cup or the urn, with garnishes.
- Snacks in bowls on the tables and the counter: peanuts, olives, pickled eggs, crostini, bread and butter, cheese, pretzels, chestnuts, pickled onions, apple rings.
- The bill of fare can be one all-day bill, or a bill per meal time. Each dish says where it's made (a pot on a hob, a pan, an oven, the kettle…). Dishes your kitchen can't make are greyed out, with what they need. Every card lists what a dish takes and how much of each is in the pantry.
- **Levels and Skills.** A new keeper knows porridge, tea, coffee, stew, and bread and butter. Guests served earn experience (more for a delighted guest); each level up is a point to spend in Skills at the desk, on a new recipe or a knack (Quick hands wipes faster, Charm adds to tips). Levels get further apart.
- **The pantry.** Cooking and pouring use stock, oldest first. Order more at the desk in Buy Supplies (and see what's coming, cancel it, or look back in Deliveries): a slip per supplier (what your bill uses first), sent for the carter (who leaves a crate in a corner of the kitchen; crates pile up until you carry them in; he comes by 8 in the morning; snow, and the mountainside roads in the colder seasons, can make him hours late or put him off till the next morning, and the paper and the slip say so) or fetched yourself. You start with about four busy days' worth.
- **Shelf life.** Everything ages from the morning after it arrives: fish in a day or two, milk sours, meat and greens in a few days, dry goods keep. A dish made only from fresh stock is **fresh** (some guests like it); one made with something stale is day-old (cheaper, and guests notice). On the cook screen each ingredient card says which stage goes in, with the other stages stacked under it: Tab shuffles them. Spoiled food can't be used and stays on the shelves until you clear it at the pantry.
- **The baker's goods.** Pies and bread bought from the baker go in the pie safe and bread case and serve anyone who orders pie or bread: no recipe or oven needed, pleasant but plain.

**Coin.**
- A purse in crowns, shillings and pence (10d = 1s, 10s = 1 crown), on the status card. You start with 2 crowns.
- Guests always pay for what they ordered, when it's served. Tips follow how it went (a Delight tips well, Pleased a little) and build up over the visit; they're paid all at once when the guest leaves (half, if they walk out on an order). Unasked serves are on the house, though a Delight still tips.
- Prices are worked out from what goes in (ingredients, the cook's time, a margin) and never inflate. One house-wide knob at the desk: Cheap, Fair or Dear, which also nudges how many come in.
- Equipment, goods and supplies cost coin. **Upkeep** you can see: firewood for the hearth and stoves (the hearth shows the logs left), lamp oil, sundries for each guest (without them, tips halve), and a weekly licence. A red card under the objective warns when any runs low or out. **Wear**: when you turn in, the day's small mishaps (a fork bitten through, a plate smashed for luck) take a share of the takings and tips, more on days with more messy guests; the Keen eye knack cuts it.
- **Table snacks do things**: some make guests wait longer, some make them hungry or thirsty, some put them at ease. Pickled onions and the cheese board change how a taste lands (sweet tastes bright, bitter tastes rich), shown over the guest's head.

**The kitchen.**
- Equipment to buy at the desk, for coin: order it and the carter brings it the next morning, or fetch it yourself while the inn's shut (you're out about an hour and a half). Delivered pieces wait to be placed; kettles, coffee pots and a Dutch oven go on a stove's small back spots or a hook over the fire, from its Manage tab, and swap there; anything sells back for half. The shop is sorted into Stoves and ovens, Hearth and heating, Pots and pans, Drinks, Storage and Serving, each line from its first tier up. Stoves come in three tiers: a wood stove (one hob, one small spot), a two-hob stove (two and two) and a range stove (two hobs, two small spots and an oven). Also on offer: a bread oven that bakes two at once, a prep table, kettles, a copper kettle, an urn, coffee pots, ale and cider barrels, pie safes, wider trays, seasoned firewood.
- **Heaters.** A brazier (6s, warms the tables round it), a pot-belly stove (2 cr 2s, warms the room and bakes the tables beside it) and a parlour stove (4 cr 8s, warms the whole room evenly) stand on the taproom or entry floor; walk up to one to light it or put it out. They burn firewood.
- **Building work.** At the desk, book the builders for work on the inn itself, in order: draught-proofing (1 cr 5s, done overnight), lath and plaster (6 cr) and storm windows (12 cr), each shutting the inn for a day. Each makes the building snugger, keeping more warmth in and more summer heat out.
- **Hearth cooking.** The fireplace has hooks: one as the inn comes, two with an iron crane, three with a cooking hearth (each bought tier replaces the last). A kettle, a coffee pot, a Dutch oven or a hanging pot (stew, porridge or soup, a little slower than a hob) hangs there and cooks only while the fire's lit, on the fire's own wood. With the fire lit, Space at the fireplace offers to put it out or see to the hooks; Tab picks a hook.
- **Equipment wears in.** Every stove, oven, prep table, kettle, pot and Dutch oven counts the servings made on it and levels up at 100, 250, 500, 900 and 1,500. Each level it picks up a trait: mostly working ones (runs hot, quick to heat, one or two more servings a batch), and from level 4 on, now and then a taste every dish made on it carries, one nothing else gives (a stove might make things comforting, a kettle jolly, an oven yeasty); now and then a guest loves exactly that. A ✦ line says when, and the Manage tab on anything that cooks shows its level, how far to the next, and what it has.
- **Breakdowns.** Equipment loses health as it's used and breaks now and then, more often the more worn it is; a broken piece cooks nothing. From its Manage tab: look it over (some health back, once a day), send for the tinker (a share of its price; he comes in a couple of hours), or mend it yourself with the Handy knack. Gentle hands slows the wear.
- **Tables and seats.** Bought at the desk (Tables and seats) and placed like kitchen equipment, while the room's empty: standing tables, small, square and six-seat tables, chairs, bar stools against the bar, benches and settles, each in quality tiers. More seats, more guests who can stay; a party needs a table with enough chairs.
- **The tinker's cart.** A tab in the equipment shop: three used pieces each week (new lot on Mondays), cheaper and already worn in, with the traits they've picked up, now and then an odd one only used hardware has. Worn pieces break down more often.
- Arrange the inn any time: G (L3), or from the desk. The clock stops, and what's cooking moves with the piece. The view pans at the room's edges; a heater in hand shows how far its warmth reaches.
- Hobs take a pot or a pan. Tended dishes (fish, eggs, toast, a fry-up) need you at the stove, and go straight onto your tray when they're done if there's room. Put back what you picked up by mistake: a serving into any pot of the same dish made the same way, if it has room; a dish onto the shelf it came from. Empty a pot you don't need.

**The inn.** Light changes with the hour, the time of year and the weather, and the temperature colours it: blue and frosty when it's cold, golden when it's hot. Snow drifts past the windows and whitens the sills. The keeper lights the lamps when it gets gloomy and carries a candle at night. The other parts of the inn:
- a fire to light and keep going
- a gramophone with records and a spring that runs down (wound again, it carries on where it stopped)
- background music when the gramophone has been quiet a while
- crumbs and spills to clean
- a counter flap behind the bar
- a coat hall

**Sound.** Every action and event has a cue. Rain, wind, thunder, the street, the fire, the kettle and the stew all have their own sounds. The crowd's murmur follows the headcount, records play on the gramophone, and background music fills long silences (in the menus, after a moment's quiet). The title and the setup have their own: hovers, a chord and a latch, cards dealt, played, landing and taken back. Most short sounds have several takes, so they never quite repeat. Volume sliders cover effects, music and background, and the sound fades in as the keeper wakes.

**Screen and settings.**
- Isometric view (top-down with V), with zoom and a turnable camera.
- Order tickets, readable speech plates, and a side panel with orders, trays and a log.
- A UI size slider, touch controls with a toolbar, controller support (PS5, Xbox or similar), and a keys screen (H).
- A debug view (`) for spawning guests and skipping time.

## Run it

**Easiest: double-click `standalone.html`.** Everything is packed into that one file. No install, no server. Good for sending to playtesters. It isn't kept in git (it's ~50 MB with the music): make it with `npm run build`, or download it from the playtest site at `/standalone.html`.

**From the source** (needs [Node.js](https://nodejs.org)):

```sh
npm install      # once: installs TypeScript
npm run dev      # builds, then serves at http://localhost:3000
```

Other commands:

| Command | Does |
| --- | --- |
| `npm run build` | Bumps the build number (shown in-game), compiles `src/` to `dist/`, and regenerates `standalone.html` |
| `npm run build -- --no-bump` | Same, but keeps the current build number |
| `npm start` | Serves the folder without rebuilding |
| `npm run deploy` | Builds, then deploys to Vercel production. Pushing to `main` deploys too. The site is password-protected via `middleware.js`; the password is the `SITE_PASSWORD` env var on Vercel. Add `-- --no-bump` to keep the build number |

The built `dist/` folder is committed, so a fresh clone runs with `npm start` without building; `standalone.html` isn't (Vercel builds its own on each deploy). Rebuild after changing anything in `src/`.

## Where things are

| Path | What |
| --- | --- |
| `data/` | **Game data in JSON, checked by every build** (schemas in `data/schemas/`): dishes, ingredients, equipment, suppliers, locations, spoilage, economy, the tutorial's steps and rewards, and the recipe book (skills). Edit these to tune. |
| `src/data.ts` | The rest of the authored content and tuning: the map, tags, archetypes, regulars, weather, light, sound choices, pacing |
| `src/core.ts` | Organic randomness (centre + spread) and the event bus |
| `src/world.ts` | Tiles, furniture, equipment placement, seats, pathfinding (8-direction A* with smoothing, routing round guests) |
| `src/game.ts` | Shared state and types |
| `src/tastes.ts` | Scoring and the taste schemas (open, reserved, unformed, veiled) |
| `src/patrons.ts` | Arrivals, regulars, ordering, chatter, names, waiting, mess, leaving |
| `src/needs.ts` | Hunger, thirst and warmth |
| `src/warmth.ts` | The room's temperature: the fire, heaters, the door, open windows, insulation; how warm each spot is and how guests feel it |
| `src/building.ts`, `src/ui/building.ts` | Building work: upgrades to the inn itself, booked at the desk |
| `src/weather.ts` | Weather states, rain and snow, temperature, the wet ground, and what guests walk in from |
| `src/worldtags.ts` | World tags: facts about the world (now, happenings, history) that tastes, talk and the hot-day fire read |
| `src/tracks.ts` | Prints from the front door, and snow blown in |
| `src/calendar.ts` | Dates, calendar seasons, weekdays |
| `src/newspaper.ts` | The morning paper |
| `src/crafting.ts` | Stations and their slots, cooking, pots, shelves, putting back, emptying |
| `src/serving.ts` | Trays, pickup, pouring, garnishing, delivery |
| `src/objectives.ts` | The "Today" checklist |
| `src/ui/dayend.ts` | The end-of-day tally: the purse, the guests, what was learned |
| `src/ui/innsight.ts` | Innsight: hold L2 (Alt) to read the room, R2 (Shift+Alt) for the debug layer |
| `src/walkthrough.ts` | The tutorial: its steps, rewards, the first guest, and what the guide points at |
| `src/skills.ts` | Levels, the recipe book and knacks |
| `src/money.ts`, `src/upkeep.ts`, `src/wear.ts`, `src/roads.ts` | Coin, prices and tips; upkeep (firewood, lamp oil, sundries, the licence); wear, the mishaps paid at turn-in; the roads, which can hold the carter up |
| `src/shop.ts`, `src/used.ts` | Buying equipment (order or fetch), the hearth's upgrades; the tinker's cart of used pieces |
| `src/seasoning.ts`, `src/breakdowns.ts` | Equipment wearing in (levels and traits by servings made); health, breaking down, the tinker's repairs, mending and looking over |
| `src/stock.ts`, `src/supplies.ts` | The pantry, and slips to the suppliers |
| `src/door.ts` | The front door |
| `src/day.ts` | Clock, meal times, open and close, turning in, saving |
| `src/interact.ts` | What Space (and R, X) do on each thing; crafting and journal menus |
| `src/sound.ts`, `src/sound/` | What plays when; the engine (loudness, placement, walls), loops, footsteps, crowd, fire, weather, gramophone, background music |
| `src/ui/render.ts` | The top-down view |
| `src/ui/render-iso.ts` | The isometric view (blocks sorted by depth, clicks that allow for height) |
| `src/ui/proj.ts` | Tiles to screen and back for both views, camera turning |
| `src/ui/menu.ts`, `src/ui/cards.ts` | The two shapes of menu (a list, and a card screen with at most confirm, alternative and cancel), and the cards themselves; see [docs/specs/ui.md](docs/specs/ui.md) |
| `src/ui/deal.ts` | The start: "press any key", the title screen, the new game dealt as cards onto a table, and spreads of cards (what the game is about, the basics) |
| `src/ui/labels.ts` | Names drawn on the map, wrapped to fit the piece |
| `src/ui/stove.ts` | The Manage tab on anything that cooks: its wear, its spots or hooks, the shelf |
| `src/ui/` (others) | Light, tickets, side panel, the card screens (desk, bill of fare, shop, supplies, cooking, larder, trays, skills), arranging the inn, calendar, newspaper |
| `src/gamepad.ts` | The controller: read each frame and turned into the same keys and clicks as the keyboard and mouse |
| `src/main.ts` | Input, settings, the pause and keys screens, the welcome screen and the main loop |
| `tools/` | The build (`build.mjs`), the standalone packer (`standalone.mjs`), the deploy (`deploy.mjs`), the autopilot keeper that plays a week and reports the money, guests, Delights and equipment wear (`sim/run.mjs`), and headless checks: screenshots and the controller crawl (`check/`, see [tools/check/README.md](tools/check/README.md)) |
| `assets/sounds/` | Sound files (all .opus), packed into `standalone.html` by the build; `originals/` (sources), `questionable/` (parked) and `music/` (song originals) are left out |

Systems talk through the event bus in `core.ts` rather than calling each other directly where possible.

## Saving

Progress (day count, regulars, journal, daily history, bill of fare, kitchen layout) is kept in the browser's localStorage under `travelling-inn-proto-v3`. Settings (volumes, UI size, view, zoom) are kept separately. The debug view has a reset button.
