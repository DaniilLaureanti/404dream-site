# Book page modules

`main.js` connects the independent parts of the page:

- `pdf-reader.js` manages the paginated reader, navigation, keyboard controls, swipes and responsive sizing.
- `pdfjs-adapter.js` loads PDF.js and renders pages to a canvas.
- `audiobook-tracks.js` is the single source for chapter titles and audio URLs.
- `audio-source-resolver.js` provides source adapters, including Google Drive.
- `audiobook-player.js` manages the playlist, controls, seeking, speed and automatic chapter changes.
- `thoughts.js` provides the optional background animation.

Shared site URLs, including the PDF path, live in `../site/site-config.js`. They are applied by `../site/site-shell.js`. Updating `bookPdf` updates both the reader and download buttons.

The website interface is English. The book remains the original Russian edition until a separate English edition is ready. Keep that distinction explicit in reader and download labels.

