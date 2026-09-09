import createLightbox from './lightbox.js';
import createGallery from './gallery.js';

var SELECTOR = '.image, .video, .audio, .pdf, .text';

function typeOf(el) {
    if (el.classList.contains('video')) return 'video';
    if (el.classList.contains('audio')) return 'audio';
    if (el.classList.contains('pdf')) return 'pdf';
    if (el.classList.contains('text')) return 'text';
    return 'image';
}

var nodes = document.querySelectorAll(SELECTOR);

var media = Array.prototype.map.call(nodes, function (el) {
    return {
        path: el.dataset.path,
        id: el.dataset.id,
        name: el.dataset.name,
        ext: el.dataset.ext,
        type: typeOf(el)
    };
});

var lightbox = createLightbox(media);

nodes.forEach(function (el, index) {
    el.addEventListener('click', function (event) {
        if (event.target.closest('a')) return;
        lightbox.show(index);
    });
});

createGallery();
