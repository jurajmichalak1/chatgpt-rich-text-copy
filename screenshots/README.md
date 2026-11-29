# Screenshot guide

Use genuine screenshots of the same ChatGPT response pasted into Google Docs. Keep the browser zoom, document font, page margins, and selected content identical in both tests. Crop to the document content; exclude account details, tabs and private material. PNG is recommended.

The included `before.png` and `after.png` are illustrative reconstructions, not genuine Google Docs captures. Replace them with actual screenshots using the steps below before presenting them as verified results.

## Preview

| Without the userscript | With the userscript |
| --- | --- |
| ![Illustrative before comparison](before.png) | ![Illustrative after comparison](after.png) |

![Illustrative rich text diff](rich-text-diff.png)

## `before.png`

Disable the userscript in Tampermonkey and reload ChatGPT. Select a response containing colored insertions/deletions, bold, italic, underlining, highlighting and a small table. Copy with Ctrl+C and paste into an empty Google document with Ctrl+V. Capture the result. Do not artificially remove formatting: show the actual result without the script.

## `after.png`

Enable the userscript, reload ChatGPT and repeat the exact same selection and paste into an equivalent empty document. Capture the same area at the same zoom. The comparison should show the actual improvements in colors, highlights and tables.

## `rich-text-diff.png`

The included PNG is an illustrative English rendering of a rich text diff, not an actual Google Docs screenshot. Replace it with a genuine capture if you want to demonstrate verified editor output.

Suggested English sample: “Users must may enter their name.” (mark “must” red and struck through, and “may” green and underlined). “Passwords must contain at least 6 characters 12 characters.” (mark the old and new values accordingly).

## README embedding

The following links work with the included illustrative images. Label them as illustrations until replaced with genuine screenshots:

```markdown
### Before and after (illustrative)

| Without the userscript | With the userscript |
| --- | --- |
| ![ChatGPT copy paste into Google Docs without the script](screenshots/before.png) | ![ChatGPT copy paste with rich text formatting preserved](screenshots/after.png) |

### Rich text diff

![Red strikethrough deletions and green underlined additions in Google Docs](screenshots/rich-text-diff.png)
```

Replace the illustrative files with actual screenshots when available.
