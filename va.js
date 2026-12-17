// Vercel Web Analytics (cookieless page counts). Everything after the "#" is dropped before
// anything is sent: shared links carry names, words and results there.
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
window.va("beforeSend", function (e) { e.url = e.url.split("#")[0]; return e; });

// What people do, counted anonymously (no names, words, codes or results: just which game and
// which button). lpTrack(name, data) from any page; the clicks below are caught here once.
window.lpTrack = function (name, data) { try { window.va("event", { name: name, data: data || {} }); } catch (e) {} };
(function () {
  var page = function () { return location.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "") || "/"; };
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("a, button");
    if (!t) return;
    var href = t.getAttribute("href") || "";
    if (/apps\.apple\.com/.test(href)) lpTrack("App Store tapped", { page: page() });
    else if (t.id === "again") lpTrack("Played again", { page: page() });
  }, true);
  addEventListener("appinstalled", function () { lpTrack("Installed", { page: page() }); });
})();
