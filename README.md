# Smart100

One hundred long reads on how the world works, by Rupesh Koirala.

Each article is about ten thousand words, an hour of reading. Together they cover the general knowledge that a technical education leaves out: how governments and legal systems work, history, the world today, the big ideas, science outside your own field, the physical economy, how major industries operate, and culture.

The site is static. There is no server, no account and no tracker. Reading progress, quiz answers and your place in each article are kept in the browser.

## Status

93 of 100 published. Articles are added in order.

| Track | Articles | Published |
|---|---|---|
| 1. How America is run | 1 to 10 | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2. The systems you live inside | 11 to 20 | 11 to 20 |
| 3. American history and culture | 21 to 30 | 21 to 30 |
| 4. World history | 31 to 40 | 31 to 40 |
| 5. The world today | 41 to 50 | 41 to 50 |
| 6. Ideas | 51 to 60 | 51 to 60 |
| 7. Science for generalists | 61 to 70 | 61 to 70 |
| 8. The physical stack | 71 to 80 | 71 to 80 |
| 9. Industries and institutions | 81 to 90 | 81 to 90 |
| 10. Culture and craft | 91 to 100 | 91 to 93 |

The full list of titles is in `src/syllabus.js` and on the site's home page.

## Deploy on Vercel

1. In Vercel, choose **Add New, Project** and import this repository.
2. Leave every setting as it is. `vercel.json` already tells Vercel to run `npm ci`, then `npm run build`, and to serve `dist/smart100`.
3. Deploy. Add a custom domain under **Settings, Domains** if you want one.

Every push to `main` redeploys the site.

## Build it on your own computer

You need Node 18 or newer.

```
npm install
npm run build
```

Open `dist/smart100/index.html` in a browser. The site works from a file path, from a subfolder, or from any static host.

## How the repository is laid out

| Path | What it is |
|---|---|
| `src/articles/` | The articles, in Markdown. One article may be split across several files that share a three-digit prefix, such as `003-a.md` to `003-e.md`. They are joined in name order. |
| `src/syllabus.js` | The ten tracks and one hundred titles. An article appears on the site as soon as its source files exist. |
| `build.js` | The generator. Reads the articles and writes the site to `dist/smart100`. |
| `src/figures.js` | Draws the diagrams from short text blocks inside the articles. |
| `src/course.css`, `src/smart100.css`, `src/fonts.css` | Styles. Light and dark themes. |
| `src/app.js` | Progress, quizzes, saved reading position, glossary filter. |
| `tools/smoke.js` | An automated browser test of the built site. Optional. Needs Playwright. |
| `CLAUDE.md` | The writing standard and the working notes used to keep the hundred articles consistent. |

## The format of an article

```
n: 3
title: How laws, budgets and regulations get made
summary: One or two sentences.
updated: 2026-11-30
---
The body, in Markdown. Each "## Heading" becomes an entry in the contents list.

=== quiz
? A question
- a wrong answer
* the right answer
- a wrong answer
! Why the right answer is right.

=== terms
Term: its definition in one sentence.

=== deeper
- **A book** by Its Author. Why it is worth reading.

=== sources
- [Title of the page](https://example.com) What it was used for.
```

The header goes only in the first file of an article. The quiz, terms, reading list and sources go only in the last.

## A note on accuracy

The articles are written with an AI model and checked against sources where facts are current or contested. Each article lists the sources used for its dated facts and shows the month it was last checked. Most background material, the history and the standard explanations, comes from general knowledge and has not been verified line by line. Treat the articles as a well-read friend's explanation, and check anything you intend to rely on. Passages about law, tax, immigration and money are education, not professional advice.

If you find an error, open an issue or correct the Markdown and send a pull request.
