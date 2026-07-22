// Audio renderer: native <audio> player, paused/cleaned up on unmount.
var audio = null;

export default {
    type: 'audio',

    mount: function (popContent, item) {
        audio = document.createElement('audio');
        audio.controls = true;
        var source = document.createElement('source');
        source.src = item.path;
        audio.appendChild(source);
        popContent.appendChild(audio);
    },

    unmount: function () {
        if (audio) {
            audio.pause();
            audio.removeAttribute('src');
            audio.load();
            audio = null;
        }
    }
};
