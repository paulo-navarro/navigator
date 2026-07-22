// PDF renderer: the browser's native PDF viewer inside an <iframe>.
// item.path already points at download.php?...&inline=1, served as application/pdf.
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
