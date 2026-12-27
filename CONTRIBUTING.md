# Contributing

Thank you for helping. Small fixes are as welcome as big ones, and you do not need to be a programmer: reports of where a child got stuck are especially useful. Please leave out names and other personal details.

## Make a change

1. Edit files in `src/`. Do not edit `index.html`.
2. Run `npm run build`, then `npm test`.
3. Open `index.html` and try what you changed with a keyboard and at phone width.
4. Commit the source and the rebuilt `index.html` together, and open a pull request.

[Architecture](docs/ARCHITECTURE.md) explains where things are.

## Add a question

Add a line to `src/content/questions.js`:

```js
q('8f', 8, 'The question?', 'The right answer', ['Wrong', 'Wrong', 'Wrong'], 'Why the right answer is right.'),
```

- Base wrong answers on mistakes people really make.
- Keep all four answers a similar length. A test checks this across the whole set.
- Test understanding, not the memory of a sentence.

For a problem with changing numbers, add a maker to `src/content/makers.js`. If it is about the J8, let the simulator work out the answer.

## Writing style

- Write for a bright ten-year-old. Use short sentences and everyday words.
- Explain a word before using it, and use only ideas from earlier chapters.
- Do not say something false to make it simple. If you simplify, say so, and list it in the teacher guide.

## Must stay true

- One file that works offline, with no network requests.
- No accounts, tracking or personal information.
- Everything works with a keyboard, and nothing depends on colour alone.
- No characters, logos or artwork belonging to others.

By contributing you agree to the [MIT licence](LICENSE) and the [code of conduct](CODE_OF_CONDUCT.md).
