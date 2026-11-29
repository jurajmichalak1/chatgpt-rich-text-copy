# ChatGPT Rich Text Copy

**Copy ChatGPT responses with formatting preserved into Google Docs, LibreOffice Writer and other rich text editors.**

A lightweight Tampermonkey userscript that fixes ChatGPT clipboard formatting and generates clean, portable HTML when copying selected text.

## The problem

When copying formatted text from ChatGPT, some formatting may be lost when pasting into Google Docs or other rich text editors.

This can affect text colors, background highlighting, strikethrough, underlining, table formatting, font sizes and paragraph spacing.

This userscript addresses these issues without requiring manual HTML exports or intermediate files.

## Features

- Preserve bold and italic text
- Preserve strikethrough and underlining
- Preserve text colors
- Preserve background highlighting
- Preserve relative font sizes
- Preserve headings and nested lists
- Preserve hyperlinks
- Preserve tables, borders and cell alignment
- Configurable table width
- Configurable paragraph spacing
- Generate clean HTML without ChatGPT-specific CSS classes
- Support rich text diffs and redline markup
- Standard Ctrl+C and Ctrl+V workflow
- No external dependencies

## Installation

1. Install the Tampermonkey browser extension.
2. Open the `chatgpt-rich-text-copy.user.js` file.
3. Install the userscript using Tampermonkey.
4. Reload ChatGPT.

## Usage

Select any formatted response in ChatGPT, press Ctrl+C and paste it into Google Docs using Ctrl+V.

## Compatibility

| Application | Status |
|---|---|
| Google Chrome / Chromium | Tested |
| Google Docs | Primary target, tested |
| LibreOffice Writer | Tested with earlier versions |
| Microsoft Word | Not yet tested |
| Firefox | Not yet tested |

## Configuration

The configuration section at the beginning of the userscript allows customization of:

- Table width
- Table border color
- Cell padding
- Paragraph spacing
- Relative font sizes
- Highlight colors

## Screenshots

Before and after comparison of copying formatted ChatGPT responses into Google Docs.

## How it works

The script intercepts the browser's copy event, analyzes the selected content and reconstructs clean HTML while preserving relevant formatting.

It writes both plain text and HTML representations to the clipboard.

## Privacy

The script processes selected content locally in the browser.

## Known limitations

- Table width may need to be adjusted for different document layouts.
- Some relative font sizes may not be distinguishable in the source content.
- Compatibility with other browsers and editors may vary.

## License

MIT License.
