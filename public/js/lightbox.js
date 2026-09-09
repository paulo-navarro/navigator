import imageRenderer from './renderers/image.js';
import videoRenderer from './renderers/video.js';
import audioRenderer from './renderers/audio.js';
import pdfRenderer from './renderers/pdf.js';
import textRenderer from './renderers/text.js';

var RENDERERS = {
    image: imageRenderer,
    video: videoRenderer,
    audio: audioRenderer,
    pdf: pdfRenderer,
    text: textRenderer
};

export default function createLightbox(media) {
    var popShow = document.getElementById('popShow');
    var popContent = document.getElementById('popContent');
    var close = document.getElementById('fecharPopShow');
    var prev = document.getElementById('prevMedia');
    var next = document.getElementById('nextMedia');

    var current = -1;
    var active = null;

    function render(item) {
        if (active) {
            active.unmount();
            active = null;
        }
        popContent.textContent = '';

        var renderer = RENDERERS[item.type];
        if (!renderer) {
            return;
        }
        active = renderer;
        renderer.mount(popContent, item);
    }

    function show(index) {
        if (media.length === 0) {
            return;
        }
        if (index < 0) {
            index = media.length - 1;
        } else if (index >= media.length) {
            index = 0;
        }
        current = index;
        render(media[current]);
        popShow.style.display = 'block';
        var visibility = media.length > 1 ? 'block' : 'none';
        prev.style.display = visibility;
        next.style.display = visibility;
    }

    function clear() {
        if (active) {
            active.unmount();
            active = null;
        }
        popShow.style.display = 'none';
        popContent.textContent = '';
        current = -1;
    }

    prev.addEventListener('click', function () { show(current - 1); });
    next.addEventListener('click', function () { show(current + 1); });
    close.addEventListener('click', clear);

    var downX = 0;
    var downY = 0;
    popShow.addEventListener('mousedown', function (event) {
        downX = event.clientX;
        downY = event.clientY;
    });
    popShow.addEventListener('click', function (event) {
        if (event.target !== popShow) {
            return;
        }
        var moved = Math.abs(event.clientX - downX) + Math.abs(event.clientY - downY);
        if (moved < 6) {
            clear();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (current === -1) {
            return;
        }
        if (event.key === 'ArrowRight') {
            show(current + 1);
        } else if (event.key === 'ArrowLeft') {
            show(current - 1);
        } else if (event.key === 'Escape') {
            clear();
        } else if (active && active.onKey) {
            active.onKey(event);
        }
    });

    return { show: show };
}
