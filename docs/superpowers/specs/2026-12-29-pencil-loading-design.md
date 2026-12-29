# Pencil sketch loading, arrival description and polished front page

Status: approved by PK and built into the game on 2026-12-29. How it is built: `CLAUDE.md`, sections on the loading screen and on landing.
Demo film: `views/loading-to-walking.mp4` (real game footage, loading time shortened to 6 seconds).

## Why
Loading took 10 to 18 seconds in the three worlds measured (heaven 1, heaven 4 and the red city, on this Mac in a test browser). PK wants that wait to have an identity of its own: the place is drawn in pencil, line by line, then coloured, until it becomes the real view. PK wants this at every loading moment. The original front page layout stays; it is only polished.

## Where it appears
| Moment | What is drawn | What follows |
| --- | --- | --- |
| Opening or refreshing the site | Heaven 1 | Front page of heaven 1 |
| Choosing another heaven at the right edge | That heaven | Its front page |
| Pressing the red or white city in heaven 1 | That city | Wide view of the city with "Enter the city" |
| Walking through the gate of Mount Meru | Tavatimsa | The camera flies in and you walk on |
| Back to overview from a city | Heaven 1 | The view where you choose a city |

Pressing "Enter the heaven" is not a loading moment: the world is ready, so the camera flies down to the entrance in about 4 seconds and you walk. The same goes for Mount Meru and the green and blue cities inside heaven 1.

## How it looks
1. Before a new drawing starts, the current view fades to blank paper.
2. 0 to 55%: guide lines, then the palace, garden and details, line by line.
3. 45 to 65%: shading in the dark parts.
4. 60 to 100%: coloured pencils, from the palace outwards to the sky.
5. Ready: the drawing fades away and the live 3D view is behind it, in exactly the same position. Then the button appears.

Name, Thai name, percentage and a short step text stand at the bottom left. They are dark on paper and turn ivory when the view is ready. The percentage follows the real loading steps and never runs backwards.

## Description on arrival
Demo film: `views/arrival-blended.mp4` (real time, heaven 6, then the white city). Mockup code: `arrival/`. This replaces the first version on a slip of paper (`views/arrival-description.mp4`), because PK wants the words to blend into the city.

- The English and Thai descriptions leave the front page and appear when you land in a heaven or city.
- There is no panel, frame, picture or time line. The words stand on the view itself. Behind them the city softens and deepens in its own colour (violet in heaven 6, blue in the white city), with no visible edge.
- The lines come into focus one after the other, stay 13 to 16 seconds depending on the length of the text (5 seconds plus 0.07 seconds for each Thai character), then blur away.
- You can walk and look around meanwhile. The time stops while the menu is open or a place is being inspected.
- Desktop: centred at the bottom. Phone: above the walking stick; a tap closes it.
- Readability, measured on landing views of all six heavens and both cities: average contrast is 4.6 to 1 or better. Even on the brightest spots the body text keeps 4.8 to 1; the large names drop to 3.5 to 1 at worst (white city, phone). The usual minimum is 4.5 for body text and 3 for large text.
- Thai lines break only between phrases, never inside a word, unless a phrase is wider than the screen.
- The large place name that now appears at the top on landing is left out, because the words already carry the name. It still appears when you walk into other areas.
- To test in the build: the softened area is an extra cost for the graphics card. If it slows the walk, use a plain colour fade in the same shape.

### Controls panel
- The panel stays hidden from the start. A small "H Controls" button sits at the bottom left.
- Pressing H or the button opens the panel; pressing again hides it. If it is opened while the words are showing on a narrow window, the words fade out first.
- Phone: unchanged, the panel is never shown there.

### Texts
- Texts for the six heavens are PK's own, unchanged. The two cities had no text, so these are drafts for PK to check:
  - City of the South: "The red city of King Virulhaka, Great King of the South, with ruby roofs, golden palaces, a great arched gate, lotus waters, and islands of scarlet trees." / "เป็นเมืองสีแดงของท้าววิรุฬหก มหาราชผู้รักษาทิศใต้ มีวิมานทองหลังคาแดง ประตูทองบานใหญ่ สระบัว และหมู่เกาะที่เต็มไปด้วยต้นไม้ดอกสีแดง"
  - City of the West: "The white city of King Virupakkha, Great King of the West, with palaces of silver and white marble, a lotus plaza guarded by two giants, turquoise water, and white blossom." / "เป็นเมืองสีขาวของท้าววิรูปักษ์ มหาราชผู้รักษาทิศตะวันตก มีวิมานเงินและหินอ่อนขาว ลานบัวที่มียักษ์สองตนเฝ้าอยู่ ผืนน้ำสีเทอร์ควอยซ์ และต้นไม้ดอกสีขาว"

## Small map while walking
Demo film: `views/small-map.mp4` (white city, then heaven 6). Mockup code: `map/`.

- A round map, 184 px on desktop at the bottom right, 112 px on phones at the top left. Its edge fades into the view, with no frame.
- The picture is the real city photographed from straight above in the game, so it always matches the place. It must be taken again when a city is rebuilt.
- You are the red arrow in the middle; it turns the way you look, with a soft cone of sight. The map moves under you and always keeps the same side up, so the main palace is at the top.
- Small diamonds are the places to inspect. They fill with gold once visited.
- Clicking or tapping the map, or pressing N, opens the whole city large; doing it again closes it.
- The map hides during the flight in, in the wide view and while the menu is open.
- Tested so far: white city, heaven 6 and Tusita. The other places still need their pictures. Where storeys lie above each other, the map shows only the top one.
- Size, as built: the eight maps take 1.2 MB as WebP, the drawings with their pictures 3.3 MB.

## Approaches
- **Chosen: draw stored pencil lines in the browser.** Follows the real progress, stays small, and works for all eight worlds. Needs one picture per world, taken from the game's opening camera.
- Prepared video: looks the same every time, but is much larger and cannot follow the real loading speed.
- Pencil filter over the live 3D view: needs no pictures, but the 3D view does not exist yet while loading.

## Build notes
- Pictures and lines for eight worlds (1 to 6, `south`, `west`) are made by a script in `tools/`, to be run again whenever a world changes its look.
- The drawing runs in a separate thread (web worker) where the browser supports it, so that it keeps moving while the 3D world is being built. Otherwise it runs on the page itself and moves in steps.
- The opening camera starts at the same point as the picture, so the change to 3D has no jump. Wide and portrait screens are scaled by the camera's field of view.
- Front page polish as in the mockup: smaller names, text at the bottom left, slim panel with numbered heavens, phone version with numbers 1 to 6.
- People who ask their system for less motion get the finished drawing, then a simple fade.

## Not included
Green and blue cities, any change to the 3D worlds, GitHub and Vercel.

## Risks
- Smoothness during real loading has not been tested yet. It is the first thing to build and measure.
- The file grew from 15.1 MB to 21.4 MB.

## Done when
All five moments use the drawing on desktop and phone, the change to 3D shows no jump in any of the eight worlds, loading is not noticeably slower than before, and the walk tests still pass.
