import createLightbox from './lightbox.js';

// Openable media types map 1:1 to the CSS class the server assigns each entry.
var SELECTOR = '.image, .video, .audio, .pdf';

function typeOf(el) {
    if (el.classList.contains('video')) return 'video';
    if (el.classList.contains('audio')) return 'audio';
    if (el.classList.contains('pdf')) return 'pdf';
    return 'image';
}

var nodes = document.querySelectorAll(SELECTOR);

// Ordered list of media in the current folder — drives the slideshow.
var media = Array.prototype.map.call(nodes, function (el) {
    return { path: el.dataset.path, type: typeOf(el) };
});

var lightbox = createLightbox(media);

nodes.forEach(function (el, index) {
    var trigger = el.querySelector('div:first-child') || el;
    trigger.addEventListener('click', function () {
        lightbox.show(index);
    });
});
