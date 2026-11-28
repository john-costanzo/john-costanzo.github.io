// ==UserScript==
// @name         Hide Guardian ads
// @namespace    https://www.theguardian.com/
// @version      2026-09-29_18-28
// @description  Removes aside elements using the dcr-17eqobb class on The Guardian.
// @match        https://www.theguardian.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
(function () {
    'use strict';
    var selectors = [
        'aside.dcr-17eqobb',
        'div.dcr-989uhl',
        'figure.dcr-d9bay7',
    ];
    var selector = selectors.join(', ');
    function hideElement(element) {
        element.style.setProperty('display', 'none', 'important');
    }
    function hideMatchingElements(root) {
        var _a;
        if (root === void 0) { root = document; }
        (_a = root.querySelectorAll) === null || _a === void 0 ? void 0 : _a.call(root, selector).forEach(hideElement);
    }
    function processAddedNode(node) {
        if (node.nodeType !== Node.ELEMENT_NODE) {
            return;
        }
        // Hide the added node itself if it matches.
        if (node.matches(selector)) {
            hideElement(node);
        }
        // Also hide any matching descendants it contains.
        hideMatchingElements(node);
    }
    function startObserver() {
        hideMatchingElements();
        var observer = new MutationObserver(function (mutations) {
            for (var _i = 0, mutations_1 = mutations; _i < mutations_1.length; _i++) {
                var mutation = mutations_1[_i];
                for (var _a = 0, _b = mutation.addedNodes; _a < _b.length; _a++) {
                    var node = _b[_a];
                    processAddedNode(node);
                }
            }
        });
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
        });
    }
    if (document.documentElement) {
        startObserver();
    }
    else {
        document.addEventListener('DOMContentLoaded', startObserver, {
            once: true
        });
    }
})();
// Local Variables:
// time-stamp-line-limit: 20
// time-stamp-format: "%Y-%02m-%02d_%02H-%02M"
// time-stamp-active: t
// time-stamp-start: "^//[ 	]*@version[ 	]+"
// time-stamp-end: "$"
// End:
