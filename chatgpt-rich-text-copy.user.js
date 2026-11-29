// ==UserScript==
// @name         ChatGPT Rich Text Copy
// @namespace    https://github.com/jurajmichalak1
// @version      1.6.1
// @description  Copy ChatGPT responses with rich text formatting into Google Docs and other editors.
// @author       jurajmichalak1
// @license      MIT
// @homepageURL  https://github.com/jurajmichalak1/chatgpt-rich-text-copy
// @supportURL   https://github.com/jurajmichalak1/chatgpt-rich-text-copy/issues
// @updateURL    https://raw.githubusercontent.com/jurajmichalak1/chatgpt-rich-text-copy/main/chatgpt-rich-text-copy.user.js
// @downloadURL  https://raw.githubusercontent.com/jurajmichalak1/chatgpt-rich-text-copy/main/chatgpt-rich-text-copy.user.js


// ==/UserScript==

(function () {
    'use strict';

    const CONFIG = {
        font: {
            preserveRelativeSize: true,
            baseSize: 16, // Reference source size, CSS px
            sizeMode: 'percent', // 'percent' or 'pt'
            targetBasePt: 11, // Used only in pt mode
            extraSmall: 80, small: 90,
            large: 110, extraLarge: 125,
            boldThreshold: 600,
            normalizeTableFont: true
        },
        paragraph: {
            spacingBefore: '0pt',
            spacingAfter: '4pt',
            listSpacingAfter: '0pt',
            cellSpacingAfter: '0pt'
        },
        table: {
            width: '612pt', // T3: Letter, no margins; '100%' for portable mode
            borders: true,
            borderColor: '#cccccc',
            borderWidth: '1px',
            cellPadding: '2px 6px',
            preserveAlignment: true,
            verticalAlign: 'top',
            unwrapSingleParagraph: true
        },
        highlight: {
            enabled: true,
            includeColoredContainers: true,
            colorThreshold: 20,
            compositeBackground: '#ffffff'
        },
        debug: false
    };

    const HEADINGS = 'h1,h2,h3,h4,h5,h6';
    const BLOCK_TAGS = new Set([
        'P','DIV','BLOCKQUOTE','PRE','H1','H2','H3','H4','H5','H6',
        'UL','OL','LI','TABLE','THEAD','TBODY','TFOOT','TR','TD','TH',
        'CAPTION','DL','DT','DD','HR'
    ]);
    const SKIP_TAGS = new Set([
        'SCRIPT','STYLE','BUTTON','SVG','INPUT','TEXTAREA','NOSCRIPT',
        'SELECT','OPTION','CANVAS','VIDEO','AUDIO','IFRAME'
    ]);
    let cssCache, colorCache, tableFontCache;
    let colorContext;

    function css(el) {
        if (!cssCache.has(el)) cssCache.set(el, getComputedStyle(el));
        return cssCache.get(el);
    }
    function wrap(node, tag, styles = {}) {
        const el = document.createElement(tag);
        for (const [key, value] of Object.entries(styles)) {
            el.style.setProperty(key, value);
        }
        el.appendChild(node);
        return el;
    }
    function isBlockDisplay(display) {
        return ['block','flow-root','flex','grid','list-item'].includes(display);
    }
    function isHidden(el) {
        return css(el).display === 'none' || css(el).visibility === 'hidden';
    }
    function isBlockNode(node) {
        return node.nodeType === Node.ELEMENT_NODE && BLOCK_TAGS.has(node.tagName);
    }

    // Normalize CSS colors, including modern color() and transparent highlights.
    function parseColor(color) {
        if (!color) return null;
        if (colorCache.has(color)) return colorCache.get(color);
        if (!colorContext) {
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 1;
            colorContext = canvas.getContext('2d', {willReadFrequently: true});
        }
        if (!colorContext) return null;
        const ctx = colorContext;
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = 'transparent';
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const rgba = Array.from(ctx.getImageData(0, 0, 1, 1).data);
        colorCache.set(color, rgba);
        return rgba;
    }
    function normalizeColor(color) {
        const rgba = parseColor(color);
        if (!rgba || !rgba[3]) return null;
        const a = rgba[3] / 255;
        const bg = parseColor(CONFIG.highlight.compositeBackground) || [255,255,255,255];
        const out = rgba.slice(0, 3).map((v, i) => Math.round(v*a + bg[i]*(1-a)));
        return `rgb(${out.join(', ')})`;
    }
    function getHighlight(parent) {
        if (!CONFIG.highlight.enabled) return null;
        for (let el = parent; el && el !== document.body; el = el.parentElement) {
            const style = css(el);
            const raw = style.backgroundColor;
            const rgba = parseColor(raw);
            if (rgba && rgba[3]) {
                const [r,g,b] = rgba;
                const colorful = Math.max(r,g,b)-Math.min(r,g,b) > CONFIG.highlight.colorThreshold;
                if (el.tagName === 'MARK' || style.display.startsWith('inline') ||
                    (CONFIG.highlight.includeColoredContainers && colorful)) {
                    return normalizeColor(raw);
                }
            }
            if (el.hasAttribute('data-message-author-role')) break;
        }
        return null;
    }

    // Keep the destination's normal size, and use relative size only for deviations.
    function getTableBaseSize(table) {
        if (tableFontCache.has(table)) return tableFontCache.get(table);
        const counts = new Map();
        for (const cell of table.querySelectorAll('td')) {
            if (cell.closest('table') !== table) continue;
            const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
            let node;
            while ((node = walker.nextNode())) {
                const n = node.data.trim().length;
                if (!n || node.parentElement.closest('table') !== table) continue;
                const size = parseFloat(css(node.parentElement).fontSize);
                if (Number.isFinite(size)) counts.set(size, (counts.get(size) || 0) + n);
            }
        }
        const base = [...counts].sort((a,b) => b[1]-a[1])[0]?.[0] ||
            parseFloat(css(table).fontSize) || CONFIG.font.baseSize;
        tableFontCache.set(table, base);
        return base;
    }
    function relativeFontSize(parent, value) {
        if (!CONFIG.font.preserveRelativeSize || parent.closest(HEADINGS)) return null;
        const table = CONFIG.font.normalizeTableFont && parent.closest('table');
        const base = table ? getTableBaseSize(table) : CONFIG.font.baseSize;
        const source = parseFloat(css(parent).fontSize);
        const ratio = source / base;
        if (!Number.isFinite(ratio)) return null;
        const f = CONFIG.font;
        let percent = 100;
        if (ratio <= .85) percent = f.extraSmall;
        else if (ratio < .95) percent = f.small;
        else if (ratio >= 1.175) percent = f.extraLarge;
        else if (ratio >= 1.05) percent = f.large;
        if (CONFIG.debug && value.trim()) {
            console.debug('[Rich Text Copy] Font', {text: value.slice(0,80), source, base, ratio, percent});
        }
        if (percent === 100) return null;
        if (f.sizeMode === 'pt') return `${Math.round(f.targetBasePt * percent / 10)/10}pt`;
        return `${percent}%`;
    }

    function formatText(node, value, defaultColor) {
        const parent = node.parentElement;
        const style = css(parent);
        let bold = parseInt(style.fontWeight, 10) >= CONFIG.font.boldThreshold;
        let italic = style.fontStyle !== 'normal';
        let underline = false, strike = false;
        for (let el = parent; el; el = el.parentElement) {
            const tag = el.tagName;
            const s = css(el);
            const decoration = s.textDecorationLine || '';
            bold ||= tag === 'B' || tag === 'STRONG';
            italic ||= tag === 'I' || tag === 'EM';
            underline ||= tag === 'U' || decoration.includes('underline');
            strike ||= ['S','DEL','STRIKE'].includes(tag) || decoration.includes('line-through');
            if (BLOCK_TAGS.has(tag) || isBlockDisplay(s.display)) break;
        }
        let result = document.createTextNode(value);
        if (bold) result = wrap(result, 'b', {'font-weight':'700'});
        if (italic) result = wrap(result, 'i');
        if (underline) result = wrap(result, 'u', {'text-decoration':'underline'});
        if (strike) result = wrap(result, 's', {'text-decoration':'line-through'});
        const styles = {};
        const color = normalizeColor(style.color);
        const background = getHighlight(parent);
        const size = relativeFontSize(parent, value);
        if (color && color !== defaultColor) styles.color = color;
        if (background) styles['background-color'] = background;
        if (size) styles['font-size'] = size;
        if (Object.keys(styles).length) result = wrap(result, 'span', styles);
        return result;
    }

    function alignment(value, direction) {
        if (value === 'start') return direction === 'rtl' ? 'right' : 'left';
        if (value === 'end') return direction === 'rtl' ? 'left' : 'right';
        value = value.replace(/^-webkit-/, '');
        return ['left','right','center','justify'].includes(value) ? value : null;
    }
    function getCellAlignment(cell) {
        if (!CONFIG.table.preserveAlignment) return 'left';
        const style = css(cell);
        const base = alignment(style.textAlign, style.direction) || 'left';
        const values = new Set();
        const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
            if (!node.data.trim() || node.parentElement.closest('td,th') !== cell) continue;
            const s = css(node.parentElement);
            const a = alignment(s.textAlign, s.direction);
            if (a) values.add(a);
        }
        return values.size === 1 ? [...values][0] : base;
    }

    // P1: explicit paragraph margins, no change to line height or heading styles.
    function formatParagraph(el, original) {
        const cfg = CONFIG.paragraph;
        el.style.marginTop = cfg.spacingBefore;
        el.style.marginBottom = original.closest('td,th') ? cfg.cellSpacingAfter :
            original.closest('li') ? cfg.listSpacingAfter : cfg.spacingAfter;
        return el;
    }
    function formatTableElement(el, original) {
        const cfg = CONFIG.table;
        const border = `${cfg.borderWidth} solid ${cfg.borderColor}`;
        if (original.tagName === 'TABLE') {
            // T3: CSS-only absolute width; no forced individual column widths.
            if (cfg.width) el.style.width = cfg.width;
            el.style.tableLayout = 'auto';
            el.style.borderCollapse = 'collapse';
            if (cfg.borders) {
                el.setAttribute('border','1');
                el.style.border = border;
            }
        }
        if (['TD','TH'].includes(original.tagName)) {
            if (cfg.borders) el.style.border = border;
            el.style.padding = cfg.cellPadding;
            el.style.verticalAlign = cfg.verticalAlign;
            el.style.wordBreak = 'normal';
            el.style.overflowWrap = 'normal';
            el.style.whiteSpace = 'normal';
            const a = getCellAlignment(original);
            el.style.textAlign = a;
            el.setAttribute('align', a);
            for (const p of el.querySelectorAll('p')) {
                if (p.closest('td,th') !== el) continue;
                p.style.marginTop = '0pt';
                p.style.marginBottom = CONFIG.paragraph.cellSpacingAfter;
                p.style.textAlign = a;
            }
        }
    }
    function simplifyTableCell(fragment) {
        if (!CONFIG.table.unwrapSingleParagraph) return;
        const children = [...fragment.childNodes].filter(n => n.nodeType !== Node.TEXT_NODE || n.data.trim());
        if (children.length === 1 && children[0].nodeType === Node.ELEMENT_NODE && children[0].tagName === 'P') {
            children[0].replaceWith(...children[0].childNodes);
        }
    }
    function genericBlock(fragment, original) {
        const result = document.createDocumentFragment();
        let inlineGroup = document.createDocumentFragment();
        function flush() {
            if (inlineGroup.textContent.trim() || inlineGroup.children.length) {
                result.appendChild(formatParagraph(wrap(inlineGroup,'p'), original));
            }
            inlineGroup = document.createDocumentFragment();
        }
        for (const child of [...fragment.childNodes]) {
            if (isBlockNode(child)) { flush(); result.appendChild(child); }
            else inlineGroup.appendChild(child);
        }
        flush();
        return result;
    }

    function convert(node, range, defaultColor) {
        if (!range.intersectsNode(node)) return null;
        if (node.nodeType === Node.TEXT_NODE) {
            const start = node === range.startContainer ? range.startOffset : 0;
            const end = node === range.endContainer ? range.endOffset : node.length;
            const value = node.data.slice(start,end);
            return value ? formatText(node,value,defaultColor) : null;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return null;
        const tag = node.tagName;
        if (SKIP_TAGS.has(tag) || isHidden(node)) return null;
        if (tag === 'BR' || tag === 'HR') return document.createElement(tag.toLowerCase());
        const fragment = document.createDocumentFragment();
        for (const child of node.childNodes) {
            const out = convert(child,range,defaultColor);
            if (out) fragment.appendChild(out);
        }
        if (!fragment.hasChildNodes() && !['TD','TH'].includes(tag)) return null;
        if (tag === 'DIV') return isBlockDisplay(css(node).display) ? genericBlock(fragment,node) : fragment;
        if (BLOCK_TAGS.has(tag)) {
            const el = document.createElement(tag.toLowerCase());
            for (const attr of ['colspan','rowspan','start','value','reversed']) {
                if (node.hasAttribute(attr)) el.setAttribute(attr,node.getAttribute(attr));
            }
            if (['TD','TH'].includes(tag)) simplifyTableCell(fragment);
            el.appendChild(fragment);
            if (tag === 'P') formatParagraph(el,node);
            if (tag === 'LI') {
                el.style.marginTop = '0pt';
                el.style.marginBottom = CONFIG.paragraph.listSpacingAfter;
            }
            formatTableElement(el,node);
            return el;
        }
        if (tag === 'A' && node.hasAttribute('href') && /^(https?:|mailto:)/i.test(node.href)) {
            const el = document.createElement('a');
            el.href = node.href;
            el.appendChild(fragment);
            return el;
        }
        if (['CODE','SUP','SUB'].includes(tag)) return wrap(fragment,tag.toLowerCase());
        if (isBlockDisplay(css(node).display)) return genericBlock(fragment,node);
        return fragment;
    }

    window.addEventListener('copy', event => {
        const selection = window.getSelection();
        if (!selection || selection.isCollapsed || !selection.rangeCount || !event.clipboardData) return;
        if (event.target.closest?.('input,textarea,[contenteditable]:not([contenteditable="false"])')) return;
        try {
            cssCache = new WeakMap();
            colorCache = new Map();
            tableFontCache = new WeakMap();
            const range = selection.getRangeAt(0);
            let root = range.commonAncestorContainer;
            if (root.nodeType === Node.TEXT_NODE) root = root.parentElement;
            while (root.parentElement && !BLOCK_TAGS.has(root.tagName) &&
                   !isBlockDisplay(css(root).display) && root.tagName !== 'BODY') {
                root = root.parentElement;
            }
            if (['TR','THEAD','TBODY','TFOOT'].includes(root.tagName)) root = root.closest('table') || root;
            const message = root.closest('[data-message-author-role]');
            const defaultColor = normalizeColor(css(message || document.body).color);
            const result = convert(root,range,defaultColor);
            if (!result) return;
            const container = document.createElement('div');
            container.appendChild(result);
            // A partial selection within one paragraph is inline content, not a new paragraph.
            const only = container.firstElementChild;
            if (only && container.childNodes.length === 1 && only.tagName === 'P' &&
                selection.toString().trim() !== (root.innerText || root.textContent).trim()) {
                only.replaceWith(...only.childNodes);
            }
            const html = container.innerHTML;
            if (!html) return;
            if (CONFIG.debug) console.debug('[Rich Text Copy] Generated HTML:',html);
            event.clipboardData.setData('text/html',html);
            event.clipboardData.setData('text/plain',selection.toString());
            event.preventDefault();
            event.stopImmediatePropagation();
        } catch (error) {
            console.error('[Rich Text Copy] Copy failed:',error);
        }
    },true);
})();
