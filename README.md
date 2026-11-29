# ChatGPT Rich Text Copy

Copy ChatGPT responses with formatting preserved into Google Docs, LibreOffice Writer and other rich text editors.

A lightweight Tampermonkey userscript that reconstructs clean HTML when copying selected text. No intermediate files or external dependencies are required.

## Before and after

| Without the userscript | With the userscript |
| --- | --- |
| ![Illustration of ChatGPT copy and paste with formatting lost](screenshots/before.png) | ![Illustration of ChatGPT copy and paste with rich text formatting preserved](screenshots/after.png) |

*Illustrative comparisons, not actual Google Docs screenshots. Results depend on the source content and destination editor.*

### Rich text diff

Red strikethrough marks removed text; green underlining marks additions.

![Illustrative rich text diff with red deletions and green additions](screenshots/rich-text-diff.png)

## The problem

Copying formatted ChatGPT responses into Google Docs can lose text colors, background highlighting and other formatting. Tables may also import with unsuitable widths, borders or spacing. This script addresses these problems using the normal Ctrl+C and Ctrl+V workflow.

## Features

- Bold, italic, strikethrough and underlined text
- Text colors and background highlighting
- Relative font sizes, headings, nested lists and hyperlinks
- Configurable table width, borders, cell alignment and padding
- Configurable paragraph spacing
- Clean HTML without ChatGPT-specific CSS classes
- Plain-text and HTML clipboard representations
- Local processing without external dependencies

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Open [chatgpt-rich-text-copy.user.js](chatgpt-rich-text-copy.user.js) in this repository and click **Raw**.
3. Install the script in Tampermonkey. If the installation prompt does not appear, create a new userscript and paste the source code into the editor.
4. Reload ChatGPT.

## Usage

Select the formatted response in ChatGPT, press Ctrl+C, and paste into Google Docs with Ctrl+V. Do not use Ctrl+Shift+V, which pastes plain text.

## Compatibility

| Application | Status |
| --- | --- |
| Chrome / Chromium | Tested |
| Google Docs | Primary target, tested |
| LibreOffice Writer | Tested with earlier versions; relative font sizes may be ignored |
| Microsoft Word | Not yet tested |
| Firefox | Not yet tested |

## Configuration

Edit the `CONFIG` section at the beginning of the userscript. Table width defaults to 612 pt for US Letter documents without margins in the tested v1.6 script; adjust it for your document layout or use `100%` for portable mode. Paragraph spacing, border color, cell padding and relative font sizes are also configurable.

## How it works

The userscript intercepts the copy event, analyzes the selected DOM content and reconstructs portable HTML while preserving relevant formatting. It writes HTML and plain text to the clipboard. Processing takes place locally in the browser.

## Known limitations

- Fixed table widths may require adjustment for different page layouts.
- Some source font sizes may be indistinguishable.
- Compatibility with other editors and browsers may vary.

## Development and testing

- [Changelog](CHANGELOG.md)
- [Manual clipboard compatibility tests](tests/README.md)
- [Screenshot gallery and capture guide](screenshots/README.md)

## License

See [LICENSE](LICENSE).
