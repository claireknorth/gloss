# Gloss

Highlight a passage and get a short margin note that explains it.

On this page, select any sentence in the essay, the contract clause, or the letter. A note appears beside the highlight. Those three pieces have prepared notes, so you can try the gesture before you add a key.

With an [xAI](https://console.x.ai/) API key, the same gesture calls Grok. The highlight, a little surrounding text, the page title, and the site are sent to `api.x.ai`. The key stays in your browser. This app does not store it.

## Try the reader

```bash
npm install
npm run dev
```

The reader is served at <http://127.0.0.1:4747>.

1. Select a word, such as “oxidative phosphorylation”, or a whole sentence.
2. Read the note. Esc or a click outside dismisses it.
3. Open **Grok key** if you want live notes. Paste a key from the [xAI console](https://console.x.ai/). Choose Brief or Standard, then highlight again.

Shorter, Deeper, and the question field call Grok when a key is saved.

## Try it on any site

`npm run dev` also builds the extension and writes `public/gloss.zip`.

1. Unzip `public/gloss.zip`. You get a folder named `gloss` with `manifest.json` inside.
2. In Chrome, Edge, Brave, or Arc, open `chrome://extensions`, turn on Developer mode, and choose **Load unpacked**. Select that folder. You can also load `extension/dist` straight from this repo.
3. Pin Gloss, open the toolbar popup, and paste your xAI key.
4. Highlight a sentence on an ordinary web page. The note appears beside it.

Turn off **Explain as soon as I highlight** if you usually highlight in order to copy. An Explain button shows up instead. Alt+G explains the current selection. Esc closes the note.

Google Docs and Chrome’s built-in PDF viewer do not expose a normal text selection, so Gloss cannot see a highlight there.

The extension calls `grok-4.3` with reasoning turned off and asks for a few sentences. Your xAI account is billed for those calls.
