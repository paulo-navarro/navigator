import imageRenderer from './renderers/image.js';
import videoRenderer from './renderers/video.js';
import audioRenderer from './renderers/audio.js';
import pdfRenderer from './renderers/pdf.js';

// type -> renderer. Adding a new file type = write a renderer and register it here.
var RENDERERS = {
    image: imageRenderer,
    video: videoRenderer,
    audio: audioRenderer,
    pdf: pdfRenderer
};

/**
 * The lightbox shell: owns the popup, the slideshow navigation (arrows +
 * keyboard) and delegates the actual content to a per-type renderer.
 */
export default function createLightbox(media) {
    var popShow = document.getElementById('popShow');
    var popContent = document.getElementById('popContent');
    var close = document.getElementById('fecharPopShow');
    var prev = document.getElementById('prevMedia');
    var next = document.getElementById('nextMedia');

    var current = -1;
    var active = null; // the currently mounted renderer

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
            index = media.length - 1; // wrap to last
        } else if (index >= media.length) {
            index = 0; // wrap to first
        }
        current = index;
        render(media[current]);
        popShow.style.display = 'block';
        // Hide arrows when there's only a single item.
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

    // Click on the backdrop (outside the media/controls) closes the lightbox.
    // We track the press position so dragging to pan an image never counts as
    // a backdrop click.
    var downX = 0;
    var downY = 0;
    popShow.addEventListener('mousedown', function (event) {
        downX = event.clientX;
        downY = event.clientY;
    });
    popShow.addEventListener('click', function (event) {
        if (event.target !== popShow) {
            return; // clicked the media, an arrow, a zoom button, etc.
        }
        var moved = Math.abs(event.clientX - downX) + Math.abs(event.clientY - downY);
        if (moved < 6) {
            clear();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (current === -1) {
            return; // lightbox closed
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
