// Vercel Web Analytics (cookieless page counts). Everything after the "#" is dropped before
// anything is sent: shared links carry names, words and results there.
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
window.va("beforeSend", function (e) { e.url = e.url.split("#")[0]; return e; });
