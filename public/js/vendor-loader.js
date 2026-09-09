// Vendored libraries are plain (non-module) scripts that publish globals, so
// they are injected on demand: the listing page never pays for them.
var cache = {};

function loadScript(src) {
    if (cache[src]) {
        return cache[src];
    }
    cache[src] = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = function () { reject(new Error('failed to load ' + src)); };
        document.head.appendChild(script);
    });
    return cache[src];
}

function loadStyle(href) {
    if (cache[href]) {
        return cache[href];
    }
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
    cache[href] = Promise.resolve();
    return cache[href];
}

/** Resolves with window.hljs. */
export function loadHighlighter() {
    loadStyle('./js/vendor/github.min.css');
    return loadScript('./js/vendor/highlight.min.js').then(function () {
        return window.hljs;
    });
}

/** Resolves with { marked, purify }. */
export function loadMarkdown() {
    return Promise.all([
        loadScript('./js/vendor/marked.min.js'),
        loadScript('./js/vendor/purify.min.js')
    ]).then(function () {
        return { marked: window.marked, purify: window.DOMPurify };
    });
}
