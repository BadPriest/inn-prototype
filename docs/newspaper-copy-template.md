# The Town Courier: copy template

How to write pieces for the in-game newspaper so they can go straight into the game. Write in this shape, one file
per batch; anything that doesn't fit the shape is fine too, it just takes a question or two to place.

## The paper in brief

A small provincial newspaper in a cosy inn-keeping game, roughly 19th-century in feel, not strictly historical. The
player reads it each morning. It should be worth reading even on a day when nothing matters to the player.

- **Mostly ordinary life.** Mended wheels, lost cats, disputes over benches, the church clock. Quiet days are the
  norm, not a gap to fill. Humour comes from people and small disputes; sincere accounts of ordinary life are
  welcome too.
- **Not every piece is a hint.** Most aren't. A few can carry something useful (a cooking tip, a busy market day, a
  cold snap coming), written as ordinary news, never flagged as important.
- **Modest headlines.** Short, plain and in sentence case: "The miller's wheel is mended", not "MILL DRAMA!".
- **Plain words, British spelling.** Period terms are fine if they're clear from context (carter, bill of fare).
- **Recurring names are good.** The same baker, verger or council can turn up in several pieces. Keep a name to one
  person.
- **Don't promise what the game doesn't do.** A tip about cooking or keeping warm should be true in general, without
  inventing rules ("garlic doubles a stew's price").

## Sections

Use these headings, exactly. A batch needn't cover all of them.

| Section            | What goes in it                                              | Length                                             |
| ------------------ | ------------------------------------------------------------ | -------------------------------------------------- |
| Around Town        | Local news, happenings, curiosities                          | Headline + 30–80 words, one or two paragraphs      |
| Town Notices       | Public announcements, by order, closures, lost and found     | One sentence, up to 25 words                       |
| The Hearth & Table | Cooking, brewing, keeping a house and a larder, hospitality  | Headline + 60–110 words, two or three paragraphs   |
| Trade & Commerce   | Prices, harvests, merchants, shortages, carters              | Headline + 25–60 words                             |
| Letters            | Readers writing to the editor: complaints, opinions, replies | 15–60 words, starting "Sir," + who it's from       |
| Classifieds        | Small ads: services, wanted, for sale, found                 | One or two lines, starting with a word in capitals |
| The Almanac        | Seasonal wisdom, sayings, customs, folklore                  | 20–40 words                                        |

Lengths matter: the page is a fixed size, and a piece that runs long is dropped from the page.

## The shape

```markdown
## Around Town

### The miller's wheel is mended

when: any
After three weeks of silence the mill is turning again, with a new paddle and a good deal of grease.

Flour should be easier to come by from Monday.

### Ice on the mill pond

when: winter
where: town, hills
The pond froze over in the night. It will not yet bear a person, whatever the boys of the town may think.

## Town Notices

- Dogs are not to be bathed in the public trough. By order.
- The reading room is open from ten till dusk. Quiet is requested, and mostly kept.

## Letters

### On the second bench

from: A. Ratcliffe, Mill Lane
Sir, I read that the council proposes a second bench for the square. May I ask which way it is to face?

## Classifieds

- **COBBLER.** Boots soled and heeled while you wait. T. Harker, under the clock.
- **FOUND,** one glove, brown, left hand. At the Courier office.

## The Almanac

### Winter

Short days now, and the lamps lit by four. A hot dinner at midday and a fire by dusk keep a house cheerful.
```

- `##` is the section, `###` a piece's headline (for letters, a short title; it isn't printed).
- A blank line between paragraphs.
- Notices and classifieds are list items, one per line, with no headline.
- Almanac pieces use the season as their heading.

## When and where (optional)

A line under the headline says when or where a piece belongs. Leave it out and the piece can appear any day,
anywhere.

**`when:`** one or more of:

- a season: `spring`, `summer`, `autumn`, `winter`
- `market day` (the day of the local market) or `not market day`
- weather: `after a storm`, `rain`, `snow`, `hot`, `cold`, read from the day's forecast: `rain` or `snow` when
  any part of the day has it, `hot` when any part is warm or hot, `cold` when any part is cold or freezing. A piece
  with weather waits for a day that brings it, leads its column that day, and isn't printed again for 28 days.
- `bad roads` (the carter is held up by snow or a bad road)
- `first day` (the morning the inn opens)

**`where:`** one or more of the five places the inn can stand:

- `town`: the town centre: high street, square, chapel, mill
- `dockside`: the docks: ferry, quays, fish market, sailors
- `mountainside`: high on a mountain: the pass road, snow, shepherds, miners
- `crossroads`: out at the crossroads: travellers, coaches, the toll
- `hills`: the hill country: farms, orchards, a village green

A piece that mentions a high street or a ferry should say `where:`, so it doesn't turn up somewhere that has none.

The game reads `where:` and the weather words. Seasons work by section (seasonal news and the almanac); `market
day`, `not market day`, `bad roads` and `first day` on an ordinary piece aren't read yet.

## Stories that run

A story told over several days (the council and the bench, say) can be numbered:

```markdown
### The council considers a second bench

story: bench 1

### Disagreement over the bench

story: bench 2
```

Parts appear in order, a few days apart. The game doesn't do this yet; numbering them now means they're ready when
it does.
