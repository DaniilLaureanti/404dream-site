# 404DREAM architecture

The site is static and needs no build step. GitHub Pages serves the files directly. Styles and behaviour are separated by responsibility so the site can grow without duplicating them.

## Layers

- `assets/css/site.css`: shared design tokens, fonts, background, content width, header, navigation, buttons, section labels, focus styles and footer.
- `assets/css/hub.css`: reusable hero sections and cards for the hub pages.
- `assets/css/book.css`: book page layout built on the shared header, grid, typography and buttons.
- `concept.html`: the 404DREAM concept, art, clothing and future objects, linked through the `concept` key.
- `assets/css/concept.css`: concept page layout using shared design tokens.
- `assets/js/site/concept.js`: optional switching between four visual error studies; main text and navigation remain available without JavaScript.
- `assets/images/concept-*.svg`: original vector sketches of the artistic principle, rather than photographs of finished products.
- `assets/css/components/`: independent paginated PDF reader and audiobook player styles.
- `assets/js/site/site-config.js`: single registry of site URLs and placeholders.
- `assets/js/site/site-shell.js`: shared link and year initialization.
- `assets/js/site/main.js`: entry point for general pages.
- `assets/js/book/main.js`: entry point for the book page.
- `assets/js/book/pdf-reader.js`: reader state and interface, independent of the PDF library.
- `assets/js/book/pdfjs-adapter.js`: replaceable PDF.js adapter that loads a document and draws one page to a canvas.
- `assets/js/book/audiobook-player.js`: audio player logic independent of file hosting.
- `assets/js/book/audio-source-resolver.js`: replaceable audio source adapters.
- `assets/js/book/audiobook-tracks.js`: audiobook playlist.

All five pages load `site.css` and use `.site-shell`, `.site-header`, `.site-nav` and the shared footer. Navigation uses ordinary links and `aria-current`, so it works without JavaScript. The visual reference is `concept.html`; its illustrations and error studies stay in `concept.css`.

## Extending the site

1. To enable YouTube, Facebook, X or another section, replace the relevant `null` with a URL in `site-config.js`.
2. To replace the book, update `bookPdf` in `site-config.js` and the matching HTML fallback links together.
3. To add audiobook chapters, fill `AUDIOBOOK_TRACKS` in `audiobook-tracks.js` using the example in its comment.
4. Build new section pages with semantic HTML, load `site.css`, then load the page-specific CSS module.
5. Change shared visual values in the `:root` tokens in `site.css`.

Active links are present in HTML as a fallback. Configuration can activate future links and applies appropriate attributes for external URLs.

## Language

All website copy, metadata, accessibility labels and JavaScript-generated messages are English. The downloadable book and its original cover remain in Russian by the author's request. The page labels this clearly as the Russian edition. A separate English edition will be linked when ready.

## Validation

Run `node --test tests/*.test.mjs` for the reader, audio source and shared link checks. Scan HTML text, accessibility labels and runtime strings for untranslated copy while preserving the original PDF URL.

