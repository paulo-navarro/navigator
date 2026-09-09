export default {
    type: 'pdf',

    mount: function (popContent, item) {
        var iframe = document.createElement('iframe');
        iframe.className = 'pdfFrame';
        iframe.src = item.path;
        popContent.appendChild(iframe);
    },

    unmount: function () {}
};
