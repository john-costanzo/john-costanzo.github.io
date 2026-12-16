// ==UserScript==
// @name         Dismiss ads
// @version      2026-12-16_17-15
// @description  Automatically dismiss the ads from various sites, based on a <button> with specified aria-labels
// @author       John Costanzo
// @match        https://quora.com/*
// @match        https://www.quora.com/*
// @match        https://www.nytimes.com/*
// @match        https://cooking.nytimes.com/*
// @match        https://assets.mailerlite.com/*
// @match        https://*.youtube.com/*
// @exclude      https://studio.youtube.com/*
// @match        https://*.substack.com/*
// @match        https://www.millsriverbrewingco.com/*
// @match        https://highlandbrewing.com/*
// @match        https://www.signupgenius.com/*
// @match        https://www.snopes.com/*
// @match        https://www.wunderground.com/*
// @match        https://www.perplexity.ai/*
// @match        https://medium.com/*
// @match        https://www.delish.com/*
// @match        https://www.theguardian.com/*
// @match        https://www.makeuseof.com/*
// @match        https://www.howtogeek.com/*
// @updateURL    https://github.com/john-costanzo/john-costanzo.github.io/raw/refs/heads/master/lib/TamperMonkey/dismiss-ads.user.js
// @downloadURL  https://github.com/john-costanzo/john-costanzo.github.io/raw/refs/heads/master/lib/TamperMonkey/dismiss-ads.user.js
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @grant        none
// ==/UserScript==
// FYI: https://assets.mailerlite.com/* is the iFrame that pops up in pages in the https://www.dailycartoonist.com site
(function () {
    'use strict';
    var scriptName = "dismiss-ads";
    var Severities;
    (function (Severities) {
        Severities[Severities["debug"] = 0] = "debug";
        Severities[Severities["log"] = 1] = "log";
        Severities[Severities["warn"] = 2] = "warn";
        Severities[Severities["error"] = 3] = "error";
    })(Severities || (Severities = {}));
    ;
    function message(msg, severity) {
        if (severity === void 0) { severity = Severities.debug; }
        var debug = true;
        switch (severity) {
            case Severities.debug:
                if (debug) {
                    console.log(scriptName + ": " + msg);
                }
                break;
            case Severities.log:
                console.log(scriptName + ": " + msg);
                break;
            case Severities.warn:
                console.warn(scriptName + ": " + msg);
                break;
            case Severities.error:
                console.error(scriptName + ": " + msg);
                break;
            default:
                console.error(scriptName + ": No such logging level (" + severity + ")");
        }
    }
    // Target criteria (normalized to lowercase for case-insensitive matching)
    var targetClasses = new Set([
        "adblock-close",
        "adblock-img-wrapper"
    ].map(function (c) { return c.toLowerCase(); }));
    var targetAriaLabels = new Set([
        "Dismiss",
        "Button to subscription page",
        "Button to collapse the message",
        "Button to expand the message",
        "Button to close this message",
        "Close Privacy Disclosure",
        "Dismiss Become a VIP Prompt",
        "Close"
    ].map(function (l) { return l.toLowerCase(); }));
    var targetTexts = new Set([
        "Turn Off Adblocker",
        "No thanks",
        "Skip"
    ].map(function (t) { return t.toLowerCase(); }));
    // Track clicked elements to ensure each is clicked exactly once
    var clickedElements = new WeakSet();
    function hideAdDivs() {
        var adImages = document.querySelectorAll('img[alt="Ad"]');
        adImages.forEach(function (img) {
            var parentDiv = img.closest('div');
            if (parentDiv) {
                parentDiv.style.display = 'none';
                message("hiding ad for parentDiv " + parentDiv);
            }
        });
        var adDivs = document.querySelectorAll('div.dcr-lomca2');
        adDivs.forEach(function (div) {
            div.style.display = 'none';
            message("hiding ad for div " + div);
        });
    }
    /**
     * Determines whether an element has name="StickyBottomBanner", irrespective of case, whitespace, or GPT naming conventions.
     */
    function isStickyBottomBanner(el) {
        var nameAttr = el.getAttribute("name");
        if (typeof nameAttr === "string") {
            var lower = nameAttr.trim().toLowerCase();
            if (lower === "stickybottombanner" || lower.replace(/[-_]/g, "").includes("stickybottombanner")) {
                return true;
            }
        }
        var nameProp = el.name;
        if (typeof nameProp === "string") {
            var lower = nameProp.trim().toLowerCase();
            if (lower === "stickybottombanner" || lower.replace(/[-_]/g, "").includes("stickybottombanner")) {
                return true;
            }
        }
        return false;
    }
    /**
     * Assigns style visibility="collapse" to an element.
     */
    function applyCollapse(el) {
        if (el instanceof HTMLElement) {
            if (el.style.visibility !== "collapse") {
                el.style.visibility = "collapse";
                message("assigned style visibility=collapse to StickyBottomBanner element: " + el, Severities.log);
            }
        }
    }
    /**
     * Assigns a "visibility: collapse" style to any element with a "name" = "StickyBottomBanner".
     */
    function collapseStickyBottomBanner(root) {
        if (root === void 0) { root = document; }
        if (root instanceof Element && isStickyBottomBanner(root)) {
            applyCollapse(root);
        }
        var namedElements = root.querySelectorAll('[name="StickyBottomBanner" i], [name*="StickyBottomBanner" i], [name*="sticky-bottom-banner" i]');
        namedElements.forEach(function (el) {
            applyCollapse(el);
        });
        var allNamed = root.querySelectorAll('[name]');
        allNamed.forEach(function (el) {
            if (isStickyBottomBanner(el)) {
                applyCollapse(el);
            }
        });
        var iframes = root.querySelectorAll('iframe');
        iframes.forEach(function (iframe) {
            if (isStickyBottomBanner(iframe)) {
                applyCollapse(iframe);
            }
            try {
                if (iframe.contentDocument) {
                    collapseStickyBottomBanner(iframe.contentDocument);
                }
            }
            catch (_a) {
                // Cross-origin iframe security restriction; ignore
            }
        });
    }
    /**
     * Checks if a candidate element matches any of the criteria, irrespective of case.
     */
    function matchesCriteria(el) {
        // 1. Element is a member of either "adblock-close" or "adblock-img-wrapper" class
        var matchesClass = Array.from(el.classList).some(function (c) { return targetClasses.has(c.toLowerCase()); });
        if (matchesClass) {
            return true;
        }
        // 2. Element has an "aria-label" attribute matching one of the target values
        var ariaLabel = el.getAttribute("aria-label");
        if (ariaLabel !== null && targetAriaLabels.has(ariaLabel.trim().toLowerCase())) {
            return true;
        }
        // 3. Element's descendants' text matches one of the target text values
        var textContent = el.textContent ? el.textContent.replace(/\s+/g, ' ').trim().toLowerCase() : '';
        if (targetTexts.has(textContent)) {
            return true;
        }
        return false;
    }
    /**
     * Simulates a click on the element exactly once if it matches the criteria.
     */
    function checkAndClick(el) {
        if (clickedElements.has(el)) {
            return;
        }
        if (matchesCriteria(el)) {
            clickedElements.add(el);
            message("Clicking on element with textContent \"".concat(el.textContent ? el.textContent.trim() : '', "\""), Severities.log);
            el.click();
        }
    }
    /**
     * Scans a subtree root (defaulting to document) for button or anchor elements and applies transformations.
     */
    function scanElements(root) {
        if (root === void 0) { root = document; }
        hideAdDivs();
        collapseStickyBottomBanner(root);
        var candidates = root.querySelectorAll('button, a');
        candidates.forEach(checkAndClick);
    }
    /**
     * Observer callback handling dynamically added DOM nodes and attribute mutations.
     */
    function handleMutations(mutations) {
        for (var _i = 0, mutations_1 = mutations; _i < mutations_1.length; _i++) {
            var mutation = mutations_1[_i];
            if (mutation.type === "attributes" && mutation.target instanceof Element) {
                if (isStickyBottomBanner(mutation.target)) {
                    applyCollapse(mutation.target);
                }
            }
            for (var _a = 0, _b = Array.from(mutation.addedNodes); _a < _b.length; _a++) {
                var node = _b[_a];
                if (node.nodeType === Node.ELEMENT_NODE) {
                    var element = node;
                    if (isStickyBottomBanner(element)) {
                        applyCollapse(element);
                    }
                    if (element.matches('button, a')) {
                        checkAndClick(element);
                    }
                    scanElements(element);
                }
            }
        }
    }
    // 1. Initial scan on existing DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { return scanElements(); });
    }
    else {
        scanElements();
    }
    window.addEventListener('load', function () { return scanElements(); });
    // 2. Observe dynamic changes to the DOM (child additions and attribute modifications)
    var observer = new MutationObserver(handleMutations);
    function startObserver() {
        var targetRoot = document.documentElement || document;
        if (targetRoot) {
            observer.observe(targetRoot, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ["name"]
            });
        }
    }
    if (document.documentElement) {
        startObserver();
    }
    else {
        document.addEventListener('DOMContentLoaded', startObserver, {
            once: true
        });
    }
    // 3. Periodic fallback poll during initial load to catch asynchronously initialized ad slots
    var pollCount = 0;
    var pollInterval = setInterval(function () {
        pollCount++;
        collapseStickyBottomBanner(document);
        if (pollCount >= 60) {
            clearInterval(pollInterval);
        }
    }, 500);
})();
// Local Variables:
// time-stamp-line-limit: 20
// time-stamp-format: "%Y-%02m-%02d_%02H-%02M"
// time-stamp-active: t
// time-stamp-start: "^//[ 	]*@version[ 	]+"
// time-stamp-end: "$"
// jinx-local-words: "https lightblue lightyellow nh oq rgba"
// End:
