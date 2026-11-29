# Clipboard compatibility tests

These standalone HTML test pages were used during development to compare Google Docs HTML clipboard import variants. The test UI and sample content are in English. No userscript is required: these pages write prepared HTML directly to the clipboard, so they test the destination editor rather than ChatGPT DOM conversion.

| File | Cases | Purpose |
| --- | --- | --- |
| `formatting.html` | 21 | Combined table, paragraph and font-size tests |
| `tables.html` | 9 | Table width and column-width variants |
| `paragraphs-and-fonts.html` | 12 | Paragraph spacing and relative font sizes |

Open `formatting.html` in Chrome, click **Copy all – compatibility mode**, paste into an empty Google document and inspect the result. The other two pages contain subsets of the same tests. Each case also has its own copy control and source preview. If clipboard access is restricted, use the compatibility mode. These are manual diagnostic fixtures, not automated regression tests.

For the tested Google Docs layout, T3 (612pt table width), P1 (0pt before / 4pt after) and F1 (percentage font sizes) were selected for v1.6. The width is specific to US Letter pages with zero margins. To test the userscript itself, enable it on ChatGPT and copy a formatted response with Ctrl+C.
