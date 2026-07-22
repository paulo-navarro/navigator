// Video renderer: native <video> player, paused/cleaned up on unmount.
var video = null;

export default {
    type: 'video',

    mount: function (popContent, item) {
        video = document.createElement('video');
        video.controls = true;
        var source = document.createElement('source');
        source.src = item.path;
        video.appendChild(source);
        popContent.appendChild(video);
    },

    unmount: function () {
        if (video) {
            video.pause();
            video.removeAttribute('src');
            video.load();
            video = null;
        }
    }
};
