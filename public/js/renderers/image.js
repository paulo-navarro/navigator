// Image renderer: <img> with scroll-to-zoom, +/- buttons and drag-to-pan.
var MIN_SCALE = 1;
var MAX_SCALE = 8;

var img = null;
var container = null;
var scale = 1;
var panX = 0;
var panY = 0;
var dragging = false;
var startX = 0;
var startY = 0;

function zoomControls() { return document.getElementById('zoomControls'); }
function zoomInBtn() { return document.getElementById('zoomIn'); }
function zoomOutBtn() { return document.getElementById('zoomOut'); }

function applyTransform() {
    if (!img) {
        return;
    }
    img.style.transform =
        'translate(-50%, -50%) translate(' + panX + 'px, ' + panY + 'px) scale(' + scale + ')';
    img.style.cursor = scale > 1 ? 'grab' : 'default';
}

function setScale(value) {
    scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));
    if (scale === 1) {
        panX = 0;
        panY = 0;
    }
    applyTransform();
}

function onWheel(event) {
    if (!img) {
        return;
    }
    event.preventDefault();
    setScale(event.deltaY < 0 ? scale * 1.15 : scale / 1.15);
}

function onMouseDown(event) {
    if (!img || scale <= 1) {
        return;
    }
    event.preventDefault();
    dragging = true;
    startX = event.clientX - panX;
    startY = event.clientY - panY;
    img.style.cursor = 'grabbing';
}

function onMouseMove(event) {
    if (!dragging) {
        return;
    }
    panX = event.clientX - startX;
    panY = event.clientY - startY;
    applyTransform();
}

function onMouseUp() {
    if (dragging) {
        dragging = false;
        applyTransform();
    }
}

function onZoomIn() { setScale(scale * 1.3); }
function onZoomOut() { setScale(scale / 1.3); }

export default {
    type: 'image',

    mount: function (popContent, item) {
        container = popContent;
        scale = 1;
        panX = 0;
        panY = 0;

        img = document.createElement('img');
        img.src = item.path;
        popContent.appendChild(img);
        applyTransform();

        zoomControls().style.display = 'block';
        popContent.addEventListener('wheel', onWheel, { passive: false });
        popContent.addEventListener('mousedown', onMouseDown);
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
        zoomInBtn().addEventListener('click', onZoomIn);
        zoomOutBtn().addEventListener('click', onZoomOut);
    },

    unmount: function () {
        zoomControls().style.display = 'none';
        if (container) {
            container.removeEventListener('wheel', onWheel);
            container.removeEventListener('mousedown', onMouseDown);
        }
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        zoomInBtn().removeEventListener('click', onZoomIn);
        zoomOutBtn().removeEventListener('click', onZoomOut);
        img = null;
        container = null;
        dragging = false;
    },

    onKey: function (event) {
        if (event.key === '+' || event.key === '=') {
            setScale(scale * 1.3);
        } else if (event.key === '-') {
            setScale(scale / 1.3);
        }
    }
};
