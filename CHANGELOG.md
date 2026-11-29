# Changelog

Notable changes to ChatGPT Rich Text Copy are documented here. Versions before the first public release describe development iterations; they are not necessarily published GitHub releases.

## [1.6.1]

- Confirmed the complete formatting workflow in Google Docs, including full-width tables, compact paragraphs, nested lists, colors and highlighting.
- Recommended black table borders (`#000000`) instead of light gray. This is a configuration-only change; set it in the published script if adopting this version.

## [1.6]

- Use a configurable absolute table width (default: `612pt`, US Letter without margins) after testing Google Docs HTML import.
- Set normal paragraph spacing to 0 pt before and 4 pt after; use compact spacing in lists and table cells.
- Retain percentage-based font sizes (80%, 90%, 110%, 125%; normal text inherits the destination size).
- Improve handling of partially selected formatted text.

## [1.5]

- Normalize modern CSS colors to portable RGB and composite translucent colors over a configurable background.
- Preserve visually separate text blocks, including elements with block-level CSS display.
- Remove redundant layout wrappers and single-paragraph wrappers in table cells.
- Normalize table font sizes independently of body text.
- Improve cell alignment detection and reduce cell padding.
- Add configurable fixed table width and diagnostic logging.

## [1.4]

- Introduce configurable relative font size categories.
- Add table borders, full-width tables, cell padding and alignment.
- Preserve colored backgrounds as inline text highlighting.

## [1.3]

- Reconstruct clean, portable HTML instead of copying ChatGPT-specific DOM attributes and styles.
- Preserve headings, lists, tables, links and selected text formatting.
- Omit source font families and unnecessary default styles.

## [1.2]

- Normalize semibold and bold text to CSS font weight 700 for Google Docs compatibility.
- Remove source font-family declarations.

## [1.1]

- Generate formatted HTML on copy; restore explicit strikethrough, underline, bold and italic styling.

## [1.0]

- Restore native browser copy behavior for selected text on ChatGPT.

## Known limitations

- Google Docs is the primary tested target. LibreOffice Writer was tested with earlier versions; relative font sizes were not preserved reliably there. Microsoft Word and Firefox have not been verified.
- Two visually identical source font sizes cannot always be distinguished.
- A fixed table width may need adjustment for the destination page size and margins.
- Partial-selection behavior has not been exhaustively tested in the live application.
