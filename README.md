# Level 3 Lesson Site

The student lessons for Level 3: one page per class day, built on the same
code as the Prometheus break site, with Boris's Level 3A lesson format.

Open `index.html` in a browser to try it. There's nothing to install or build.

## What's here

| Folder or file | What it is |
| --- | --- |
| `index.html` | The home page: the lesson list, by week |
| `week-1` to `week-6` | One folder for each week: `day-1.html` to `day-5.html`, and `project.html`. Week 3 also has `tailwind.html`, which is optional |
| `playground.html` | A place to try code: JavaScript with a console, or React with a live page |
| `assets` | What every page shares: `app.js`, `styles.css`, `playground.js` and the logo |
| `downloads` | The pet pictures for Week 2, Day 5 |

## The lesson format

Each lesson is a list of steps, shown one at a time. Most steps are one
"level" in Boris's format:

- **Goal**: what students will see when the step is done
- **Do this**: the instructions
- **Check**: how students know it worked
- **Show me** (hidden): help for when they're stuck
- **Learn more** (hidden): optional extra reading

Other step types: **Predict** (a quiz before running code), **Break It on
Purpose**, **Puzzle** (put the lines in order), **Practice** and **Challenge**
(code the page checks), and **Completion** (a "before you leave" checklist and
self-check questions).

Each block is plain HTML. Copy one from `week-1/day-1.html` and change the words.

## Adding a lesson

Lessons are made by scripts kept outside this repo. See **Build scripts** below.

Don't rename a lesson file, its `data-lesson`, or a step's `id` once students
have started. Their links and saved progress depend on them.

## Progress

Progress, typed code and checklists are saved in each student's browser with
`localStorage`. They don't carry over to another browser or device, and you
can't see them. The keys start with `level3-`, so they don't mix with
Prometheus if both sites share a GitHub Pages address.

## The Playground

React mode loads React and Babel from the internet (`esm.sh` and `unpkg.com`),
pinned to React 19.3.1 and Babel 8.1.8. Student code runs in a sandboxed
frame, so it can't touch the rest of the site. Node-only code (`npm`,
`process`, reading files) won't run there. Students use their terminal for
that.

## Hosting

Like Prometheus, this can go on GitHub Pages: push the folder to a repo, then
**Settings → Pages → Deploy from a branch**. Then link to it from Moodle.

Tested on December 17, 2026 in Microsoft Edge: the lesson steps, quiz,
puzzle, code checks, checklist, saved progress, and both Playground modes.

## Build scripts

The home page and everything in the week folders are made by
`../course-site-tools/build_site.py`, which isn't in this repo. Run it from the
folder above this one:

```sh
python course-site-tools/build_site.py course-site
```

It **overwrites** those pages, so change the scripts, not the HTML. The scripts
use short names, like `w1-d1.html`, and `organize.py` moves each page into its
week's folder at the end.

`assets` and `playground.html` are edited directly. The pet pictures are drawn by
`make_pet_images.py`.
