import { loadHighlighter, loadMarkdown } from '../vendor-loader.js';

// Extensions whose hljs language name differs from the extension itself.
var LANGUAGES = {
    js: 'javascript',
    mjs: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    py: 'python',
    rb: 'ruby',
    rs: 'rust',
    sh: 'bash',
    zsh: 'bash',
    yml: 'yaml',
    md: 'markdown',
    markdown: 'markdown',
    htm: 'xml',
    html: 'xml',
    vue: 'xml',
    svelte: 'xml',
    h: 'c',
    hpp: 'cpp',
    cs: 'csharp',
    kt: 'kotlin',
    pl: 'perl',
    cfg: 'ini',
    conf: 'ini',
    env: 'ini',
    patch: 'diff',
    text: 'plaintext',
    txt: 'plaintext',
    log: 'plaintext'
};

var MARKDOWN_EXTENSIONS = ['md', 'markdown'];

var state = null;

function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
        node.className = className;
    }
    if (text !== undefined) {
        node.textContent = text;
    }
    return node;
}

/** Icon-only button; the label lives in the tooltip and in aria-label. */
function button(icon, label, onClick) {
    var node = el('span', 'textBtn ' + icon);
    node.setAttribute('role', 'button');
    node.title = label;
    node.setAttribute('aria-label', label);
    node.addEventListener('click', onClick);
    return node;
}

function setIcon(node, icon, label) {
    node.className = 'textBtn ' + icon + (node.classList.contains('on') ? ' on' : '');
    node.title = label;
    node.setAttribute('aria-label', label);
}

function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
    }
    // Plain http (the usual case on a LAN) has no Clipboard API.
    return new Promise(function (resolve, reject) {
        var area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(area);
        ok ? resolve() : reject(new Error('copy failed'));
    });
}

function fillGutter(gutter, content) {
    // A trailing newline does not open a new line on screen.
    var lines = content.replace(/\n$/, '').split('\n').length;
    var numbers = [];
    for (var i = 1; i <= lines; i++) {
        numbers.push(i);
    }
    gutter.textContent = numbers.join('\n');
}

function highlight(code, content, ext) {
    code.textContent = content;
    return loadHighlighter().then(function (hljs) {
        if (!hljs) {
            return;
        }
        var language = LANGUAGES[ext] || ext;
        if (language && hljs.getLanguage(language)) {
            code.className = 'language-' + language;
            hljs.highlightElement(code);
        } else {
            var result = hljs.highlightAuto(content);
            code.innerHTML = result.value;
            code.classList.add('hljs');
        }
    });
}

function toggleWrap() {
    if (!state) {
        return;
    }
    var on = state.viewer.classList.toggle('wrap');
    // Keep the button's pressed look in sync, including the "w" shortcut.
    state.wrapBtn.classList.toggle('on', on);
}

function showSource() {
    if (!state) {
        return;
    }
    state.preview.style.display = 'none';
    state.body.style.display = '';
    setIcon(state.viewMode, 'iconPreview', 'Ver renderizado');
    state.wrapBtn.style.display = '';
}

function showPreview() {
    if (!state) {
        return;
    }
    var current = state;
    loadMarkdown().then(function (libs) {
        if (state !== current) {
            return;
        }
        if (!current.previewRendered) {
            current.preview.innerHTML = libs.purify.sanitize(libs.marked.parse(current.content));
            current.previewRendered = true;
        }
        current.body.style.display = 'none';
        current.preview.style.display = '';
        setIcon(current.viewMode, 'iconSource', 'Ver fonte');
        current.wrapBtn.style.display = 'none';
    });
}

export default {
    type: 'text',

    mount: function (popContent, item) {
        var viewer = el('div', 'textViewer');
        var toolbar = el('div', 'textToolbar');
        var name = el('span', 'textName', item.name || '');
        var actions = el('span', 'textActions');

        var copyBtn = button('iconCopy', 'Copiar', function () {
            if (!state) {
                return;
            }
            var target = state.copyBtn;
            copy(state.content).then(function () {
                setIcon(target, 'iconCopied', 'Copiado!');
            }, function () {
                setIcon(target, 'iconCopy', 'Não foi possível copiar');
            });
            setTimeout(function () { setIcon(target, 'iconCopy', 'Copiar'); }, 1500);
        });
        var wrapBtn = button('iconWrap', 'Quebra de linha', toggleWrap);

        actions.appendChild(copyBtn);
        actions.appendChild(wrapBtn);

        var isMarkdown = MARKDOWN_EXTENSIONS.indexOf(item.ext) !== -1;
        var viewMode = null;
        if (isMarkdown) {
            viewMode = button('iconPreview', 'Ver renderizado', function () {
                if (state && state.preview.style.display === 'none') {
                    showPreview();
                } else {
                    showSource();
                }
            });
            actions.appendChild(viewMode);
        }

        toolbar.appendChild(name);
        toolbar.appendChild(actions);

        var body = el('div', 'textBody');
        var gutter = el('div', 'textGutter');
        var pre = el('pre', 'textCode');
        var code = el('code');
        pre.appendChild(code);
        body.appendChild(gutter);
        body.appendChild(pre);

        var preview = el('div', 'mdPreview');
        preview.style.display = 'none';

        viewer.appendChild(toolbar);
        viewer.appendChild(body);
        viewer.appendChild(preview);
        popContent.appendChild(viewer);

        var controller = new AbortController();
        state = {
            viewer: viewer,
            body: body,
            gutter: gutter,
            code: code,
            preview: preview,
            previewRendered: false,
            copyBtn: copyBtn,
            wrapBtn: wrapBtn,
            viewMode: viewMode,
            content: '',
            controller: controller
        };
        var current = state;

        code.textContent = 'Carregando…';

        fetch('./text.php?d=' + encodeURIComponent(item.id), { signal: controller.signal })
            .then(function (response) {
                return response.json().then(function (data) {
                    return { ok: response.ok, data: data };
                });
            })
            .then(function (result) {
                if (state !== current) {
                    return;
                }
                if (!result.ok) {
                    code.textContent = result.data.error === 'binary'
                        ? 'Arquivo binário — use o download.'
                        : 'Não foi possível abrir este arquivo.';
                    return;
                }

                current.content = result.data.content;
                fillGutter(gutter, current.content);
                if (result.data.truncated) {
                    var warning = el('div', 'textWarning', 'Arquivo grande: exibindo apenas os primeiros 2 MB. Baixe o arquivo para ver o restante.');
                    viewer.insertBefore(warning, body);
                }
                return highlight(code, current.content, result.data.ext || item.ext || '');
            })
            .catch(function (error) {
                if (error.name === 'AbortError' || state !== current) {
                    return;
                }
                code.textContent = 'Não foi possível abrir este arquivo.';
            });
    },

    unmount: function () {
        if (state) {
            state.controller.abort();
            state = null;
        }
    },

    onKey: function (event) {
        if (event.key === 'w' || event.key === 'W') {
            toggleWrap();
        }
    }
};
