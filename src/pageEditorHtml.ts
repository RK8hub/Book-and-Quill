import {CHARS_PER_LINE, FONT_FAMILY, LINE_HEIGHT_FACTOR, LINES_PER_PAGE, PAGE_PADDING} from './constants';

export type PageEditorOptions = {
  fontSize: number;
  fontUrl: string;
  pageUrl: string;
};

const SHEET_W = 146;
const SHEET_H = 180;

const pctW = (value: number) => `${((value / SHEET_W) * 100).toFixed(4)}%`;
const pctH = (value: number) => `${((value / SHEET_H) * 100).toFixed(4)}%`;

export function buildHtml({fontSize, fontUrl, pageUrl}: PageEditorOptions): string {
  const lineHeight = Math.round(fontSize * LINE_HEIGHT_FACTOR);
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<style>
  @font-face {
    font-family: '${FONT_FAMILY}';
    src: url('${fontUrl}') format('truetype');
  }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: calc(var(--lh, ${lineHeight}px) * ${LINES_PER_PAGE});
    background: transparent;
    overflow: hidden;
  }
  #sheet {
    position: absolute;
    width: ${pctW(256)};
    height: ${pctH(256)};
    left: ${pctW(-20)};
    top: ${pctH(-1)};
    image-rendering: pixelated;
  }
  #page {
    position: absolute;
    left: 0;
    top: 0;
    right: 0;
    bottom: 0;
    box-sizing: border-box;
    padding-left: ${pctW(PAGE_PADDING.left)};
    padding-right: ${pctW(PAGE_PADDING.right)};
    padding-top: ${pctW(PAGE_PADDING.top)};
    padding-bottom: ${pctW(PAGE_PADDING.bottom)};
  }
  .obf {
    position: relative;
    color: transparent !important;
  }
  .obf::before {
    content: attr(data-scramble);
    position: absolute;
    left: 0;
    top: 0;
    white-space: pre;
    color: var(--obf-color, #000);
  }
  #editor {
    font-family: '${FONT_FAMILY}', monospace;
    font-size: var(--fs, ${fontSize}px);
    line-height: var(--lh, ${lineHeight}px);
    color: #000;
    white-space: pre-wrap;
    overflow-wrap: break-word;
    word-break: normal;
    letter-spacing: 0;
    outline: none;
    padding: 0;
    margin: 0;
    width: ${CHARS_PER_LINE}ch;
    height: calc(var(--lh, ${lineHeight}px) * ${LINES_PER_PAGE});
    overflow: hidden;
    caret-color: #000;
  }
</style>
</head>
<body>
<img id="sheet" src="${pageUrl}" alt="" />
<div id="page">
  <div id="editor" contenteditable="true" spellcheck="false" autocorrect="off" autocapitalize="sentences"></div>
</div>
<script>
(function () {
  var editor = document.getElementById('editor');
  var snapshot = null;

  function textOffset() {
    var sel = window.getSelection();
    if (!sel.rangeCount) return 0;
    var r = sel.getRangeAt(0).cloneRange();
    r.selectNodeContents(editor);
    r.setEnd(sel.focusNode, sel.focusOffset);
    return r.toString().length;
  }

  function setCaret(offset) {
    var walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    var remaining = offset;
    var node = walker.nextNode();
    while (node) {
      if (remaining <= node.textContent.length) {
        var range = document.createRange();
        range.setStart(node, remaining);
        range.collapse(true);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        return;
      }
      remaining -= node.textContent.length;
      node = walker.nextNode();
    }
  }

  function tooTall() {
    return editor.scrollHeight > editor.clientHeight + 1;
  }

  function post() {
    window.ReactNativeWebView.postMessage(
      JSON.stringify({type: 'change', text: editor.textContent})
    );
  }

  function takeSnapshot() {
    snapshot = {text: editor.textContent, offset: textOffset()};
  }

  function insertRaw(str) {
    var sel = window.getSelection();
    if (!sel.rangeCount) return;
    var range = sel.getRangeAt(0);
    range.deleteContents();
    var node = document.createTextNode(str);
    range.insertNode(node);
    range.setStart(node, str.length);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  var FORMAT_COLORS = {
    0: '#000000', 1: '#0000AA', 2: '#00AA00', 3: '#00AAAA',
    4: '#AA0000', 5: '#AA00AA', 6: '#FFAA00', 7: '#AAAAAA',
    8: '#555555', 9: '#5555FF', a: '#55FF55', b: '#55FFFF',
    c: '#FF5555', d: '#FF55FF', e: '#FFFF55', f: '#FFFFFF'
  };

  function isFormatCode(code) {
    return !!FORMAT_COLORS[code] || 'lonmkr'.indexOf(code) >= 0;
  }

  function applyFormatCode(state, code) {
    if (FORMAT_COLORS[code]) {
      state.color = FORMAT_COLORS[code];
      return;
    }
    if (code === 'l') state.bold = true;
    else if (code === 'o') state.italic = true;
    else if (code === 'n') state.underline = true;
    else if (code === 'm') state.strike = true;
    else if (code === 'k') state.obfuscated = true;
    else if (code === 'r') {
      state.color = null;
      state.bold = false;
      state.italic = false;
      state.underline = false;
      state.strike = false;
      state.obfuscated = false;
    }
  }

  function hidesCode(text, index) {
    var j = index;
    while (j < text.length) {
      var c = text.charAt(j);
      if (c === ' ') {
        j++;
        continue;
      }
      if (c === '§') {
        if (j + 1 >= text.length) return false;
        if (isFormatCode(text.charAt(j + 1).toLowerCase())) {
          j += 2;
          continue;
        }
        return true;
      }
      return true;
    }
    return false;
  }

  function buildStyled(text) {
    var fragment = document.createDocumentFragment();
    var state = {color: null, bold: false, italic: false, underline: false, strike: false, obfuscated: false};
    var buffer = '';
    function flush() {
      if (!buffer) return;
      if (state.obfuscated) {
        var obf = document.createElement('span');
        obf.className = 'obf';
        obf.style.setProperty('--obf-color', state.color || '#000');
        if (state.bold) obf.style.fontWeight = 'bold';
        if (state.italic) obf.style.fontStyle = 'italic';
        if (state.underline) obf.style.textDecoration = 'underline';
        if (state.strike) obf.style.textDecoration = 'line-through';
        obf.textContent = buffer;
        obf.setAttribute('data-scramble', scramble(buffer));
        fragment.appendChild(obf);
      } else if (state.color || state.bold || state.italic || state.underline || state.strike) {
        var span = document.createElement('span');
        if (state.color) span.style.color = state.color;
        if (state.bold) span.style.fontWeight = 'bold';
        if (state.italic) span.style.fontStyle = 'italic';
        if (state.underline) span.style.textDecoration = 'underline';
        if (state.strike) span.style.textDecoration = 'line-through';
        span.textContent = buffer;
        fragment.appendChild(span);
      } else {
        fragment.appendChild(document.createTextNode(buffer));
      }
      buffer = '';
    }
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === '§' && i + 1 >= text.length) {
        flush();
        fragment.appendChild(document.createTextNode('§'));
        continue;
      }
      if (ch === '\\n') {
        flush();
        fragment.appendChild(document.createTextNode('\\n'));
        continue;
      }
      if (ch === '§' && i + 1 < text.length) {
        var code = text.charAt(i + 1).toLowerCase();
        if (isFormatCode(code)) {
          flush();
          applyFormatCode(state, code);
          var codeChars = ch + text.charAt(i + 1);
          if (hidesCode(text, i + 2)) {
            var codeSpan = document.createElement('span');
            codeSpan.style.fontSize = '0';
            codeSpan.style.lineHeight = '0';
            codeSpan.textContent = codeChars;
            fragment.appendChild(codeSpan);
          } else {
            var visibleCode = document.createElement('span');
            visibleCode.textContent = codeChars;
            if (state.color) visibleCode.style.color = state.color;
            if (state.bold) visibleCode.style.fontWeight = 'bold';
            if (state.italic) visibleCode.style.fontStyle = 'italic';
            if (state.underline) visibleCode.style.textDecoration = 'underline';
            if (state.strike) visibleCode.style.textDecoration = 'line-through';
            fragment.appendChild(visibleCode);
          }
          i++;
          continue;
        }
      }
      buffer += ch;
    }
    flush();
    return fragment;
  }

  var OBF_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!?#$%&';
  var obfTimer = null;

  function scramble(original) {
    var out = '';
    for (var i = 0; i < original.length; i++) {
      out +=
        original.charAt(i) === ' '
          ? ' '
          : OBF_CHARS.charAt(Math.floor(Math.random() * OBF_CHARS.length));
    }
    return out;
  }

  function refreshObfuscated() {
    var nodes = editor.querySelectorAll('.obf');
    if (!nodes.length) {
      if (obfTimer) {
        clearInterval(obfTimer);
        obfTimer = null;
      }
      return;
    }
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute('data-scramble', scramble(nodes[i].textContent));
    }
    if (!obfTimer) {
      obfTimer = setInterval(refreshObfuscated, 60);
    }
  }

  function normalize(text) {
    editor.textContent = '';
    editor.appendChild(buildStyled(text));
    editor.appendChild(document.createElement('br'));
    refreshObfuscated();
  }

  function caretRect() {
    var sel = window.getSelection();
    if (!sel.rangeCount) return null;
    return sel.getRangeAt(0).getBoundingClientRect();
  }

  function applyEdit() {
    var offset = textOffset();
    var rectAfter = caretRect();
    var text = editor.textContent;
    normalize(text);
    var editorRect = editor.getBoundingClientRect();
    if (
      rectAfter &&
      text.length &&
      text.charAt(text.length - 1) === ' ' &&
      offset === text.length &&
      rectAfter.left >= editorRect.right - 0.5
    ) {
      text = text.slice(0, -1) + '\\n';
      normalize(text);
    }
    if (tooTall()) {
      if (snapshot) {
        normalize(snapshot.text);
        setCaret(snapshot.offset);
      }
      return;
    }
    setCaret(offset);
    post();
  }

  editor.addEventListener('beforeinput', takeSnapshot);

  editor.addEventListener('input', applyEdit);

  editor.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') {
      e.preventDefault();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      takeSnapshot();
      insertRaw('\\n');
      applyEdit();
    }
  });

  editor.addEventListener('paste', function (e) {
    e.preventDefault();
    var clipboard = e.clipboardData || window.clipboardData;
    var pasted = clipboard ? clipboard.getData('text') : '';
    takeSnapshot();
    insertRaw(pasted.replace(/\\r/g, ''));
    applyEdit();
  });

  function handle(event) {
    try {
      var data = JSON.parse(event.data);
      if (data.type === 'setText') {
        normalize(data.text);
        setCaret(0);
      } else if (data.type === 'focus') {
        editor.focus();
      } else if (data.type === 'config') {
        editor.style.setProperty('--fs', data.fontSize + 'px');
        editor.style.setProperty('--lh', data.lineHeight + 'px');
      } else if (data.type === 'readonly') {
        editor.contentEditable = data.value ? 'false' : 'true';
      }
    } catch (err) {}
  }

  document.addEventListener('message', handle);
  window.addEventListener('message', handle);

  editor.focus();
})();
</script>
</body>
</html>`;
}
