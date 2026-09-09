var KEY = 'navigator.view';
var GALLERY = 'galleryView';

function stored() {
    try {
        return localStorage.getItem(KEY);
    } catch (error) {
        return null;
    }
}

function remember(view) {
    try {
        localStorage.setItem(KEY, view);
    } catch (error) {
    }
}

function isGallery() {
    return document.documentElement.classList.contains(GALLERY);
}

function addThumb(el) {
    if (!el.dataset.thumb || el.querySelector('.thumb')) {
        return;
    }

    var img = document.createElement('img');
    img.className = 'thumb';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = '';
    img.addEventListener('error', function () {
        img.remove();
    });
    // Must be attached before src: a detached lazy image never loads.
    el.insertBefore(img, el.firstChild);
    img.src = './thumb.php?d=' + encodeURIComponent(el.dataset.id);
}

function apply(view) {
    var gallery = view === 'gallery';
    document.documentElement.classList.toggle(GALLERY, gallery);

    if (gallery) {
        document.querySelectorAll('.list>div[data-thumb]').forEach(addThumb);
        return;
    }

    // Removed, not hidden: hiding aborts a load in flight and leaves it blank.
    document.querySelectorAll('img.thumb').forEach(function (img) {
        img.remove();
    });
}

export default function createGallery() {
    var button = document.getElementById('viewToggle');
    if (!button) {
        return;
    }

    function select(view) {
        remember(view);
        apply(view);
        var label = view === 'gallery' ? 'Ver em lista' : 'Ver em galeria';
        button.title = label;
        button.setAttribute('aria-label', label);
    }

    button.addEventListener('click', function () {
        select(isGallery() ? 'list' : 'gallery');
    });

    select(stored() === 'gallery' || isGallery() ? 'gallery' : 'list');
}
