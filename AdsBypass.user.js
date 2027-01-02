// ==UserScript==
// @name         YoutubeAdsBypass
// @namespace    YoutubeQuirks
// @version      1.15
// @description  Blocks Youtube ads without detection.
// @author       YoutubeQuirks
// @homepage     https://github.com/YoutubeQuirks/BypassYoutubeAds
// @updateURL    https://raw.githubusercontent.com/YoutubeQuirks/BypassYoutubeAds/refs/heads/main/AdsBypass.user.js
// @downloadURL  https://raw.githubusercontent.com/YoutubeQuirks/BypassYoutubeAds/refs/heads/main/AdsBypass.user.js
// @supportURL   https://github.com/YoutubeQuirks/BypassYoutubeAds/issues
// @icon         https://raw.githubusercontent.com/YoutubeQuirks/BypassYoutubeAds/refs/heads/main/DisplayIcon.png
// @match        https://www.youtube.com/*
// @match        https://example.net/*
// @run-at       document-start
// @grant        unsafeWindow
// ==/UserScript==

// This script is a perfect solution for you if you are having constant issues with blockers like uBlock Origin or similar! Turning off your main blocker(s) for Youtube is also recommended!
// PLEASE read the readme file if you are interested in how adblocking on Youtube actually works or a deeper explanation/documentation of the methods that this uses
// The code comments here provide minimal explanations, as the full ones are in the readme
// We only rely on reliable server side adblocking methods
// BEFORE REPORTING AN ISSUE, TURN OFF YOUR MAIN ADBLOCKER. IF THAT DOES NOT HELP, CLEAR YOUR COOKIES AND CACHE, SWITCH YOUR ACCOUNT, THEN REPORT AN ISSUE

(function () {
    "use strict";

    // Configure which method you would like to use to remove ads (learn more about these in the README file)
    let config = {
        method: "params", // The valid values are: "params" or "embeddedPlayerIdentity", the default value is "params"
        hidePageAds: "no" // The valid values are: "yes" or "no", the default value is "no"
        // More methods or options in the future!
    }

    // The server does not generate ads when this params value is present
    let trustedAdFreeParamsValue = "eAFgAQ";
    // The server does not generate ads when the client is the embedded player with a referrer that is not a partnered or verified site
    let trustedAdFreeClient = "WEB_EMBEDDED_PLAYER";

    // Get the page window
    let pageWindow = null;
    if (typeof unsafeWindow !== "undefined") {
        pageWindow = unsafeWindow;
    }
    else {
        pageWindow = window;
    }

    // If we are using the client identity spoofing
    if (config.method === "embeddedPlayerIdentity") {
        // If we are running inside the ad bypass proxy (required to set the embedded player‘s referrer to example.net)
        if (window.location.href.includes("?YoutubeAdsBypassProxy=1")) {
            let iframe = document.createElement("iframe");
            iframe.src = "https://www.youtube.com/embed/?YoutubeAdsBypassEmbed=1&LightWorkIgnore=1";
            iframe.width = "0";
            iframe.height = "0";
            iframe.style.display = "none";
            document.documentElement.appendChild(iframe);
            return;
        }

        // Otherwise, if we are running inside the embedded iframe itself, get the host flags and Google visitor id (also seems to have the referrer)
        else if (window.location.href.includes("?YoutubeAdsBypassEmbed=1")) {
            extractEncryptedHostFlags();
            return;
        }
    }

    // Extract the encrypted host flags from an inline script without loading a video, then resolve the promise on the parent window and remove the iframe
    function extractEncryptedHostFlags() {
        let html = [...document.scripts].map(s => s.textContent).join("\n");
        let hostFlagsMatch = html.match(/"encryptedHostFlags"\s*:\s*("(?:\\.|[^"\\])*")/);
        let visitorDataMatch = html.match(/"VISITOR_DATA"\s*:\s*("(?:\\.|[^"\\])*")/);
        if (!hostFlagsMatch || !visitorDataMatch) {
            setTimeout(extractEncryptedHostFlags, 10);
            return;
        }
        window.parent.parent.extractingHostFlagsComplete([JSON.parse(hostFlagsMatch[1]), JSON.parse(visitorDataMatch[1])]);
        window.parent.parent.document.querySelector("#YoutubeAdsBypass_ProxyIframe").remove();
    }

    // Indicates if we are on a watch page
    function isWatchPage() {
        return window.location.href.includes("watch?v") || window.location.href.includes("/watch/") || window.location.href.includes("/live/");
    }

    // Loads a video in the watch player
    function loadVideo(videoId) {
        let player = document.querySelector("#movie_player");
        if (!player || typeof player.loadVideoById !== "function") {
            setTimeout(() => loadVideo(videoId), 10);
            return;
        }
        if (player.getVideoData().video_id === videoId) {
            player.loadVideoById(videoId);
        }
    }

    // Hides page ads and other annoying elements (makes the script a fully working Youtube adblocker)
    function hidePageAds() {
        let style = document.createElement("style");
        style.textContent = `
            .ytp-ad-progress-list,
            .ytd-search ytd-shelf-renderer,
            ytd-reel-shelf-renderer,
            ytd-merch-shelf-renderer,
            ytd-action-companion-ad-renderer,
            ytd-display-ad-renderer,
            ytd-video-masthead-ad-advertiser-info-renderer,
            ytd-video-masthead-ad-primary-video-renderer,
            ytd-in-feed-ad-layout-renderer,
            ytd-ad-slot-renderer,
            ytd-statement-banner-renderer,
            ytd-banner-promo-renderer-background ytd-ad-slot-renderer,
            ytd-in-feed-ad-layout-renderer,
            .ytwPanelAdHeaderImageLockupViewModelHost,
            ytd-ads-engagement-panel-content-renderer,
            #content.ytd-ads-engagement-panel-content-renderer,
            ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-ads"],
            ytd-rich-item-renderer:has(> #content > ytd-ad-slot-renderer),
            .ytd-video-masthead-ad-v3-renderer,
            div#root.style-scope.ytd-display-ad-renderer.yt-simple-endpoint,
            div#sparkles-container.style-scope.ytd-promoted-sparkles-web-renderer,
            div#main-container.style-scope.ytd-promoted-video-renderer,
            div#player-ads.style-scope.ytd-watch-flexy,
            #clarify-box,
            ytm-rich-shelf-renderer,
            ytm-search ytm-shelf-renderer,
            ytm-button-renderer.icon-avatar_logged_out,
            ytm-companion-slot,
            ytm-reel-shelf-renderer,
            ytm-merch-shelf-renderer,
            ytm-action-companion-ad-renderer,
            ytm-display-ad-renderer,
            ytm-video-masthead-ad-advertiser-info-renderer,
            ytm-video-masthead-ad-primary-video-renderer,
            ytm-in-feed-ad-layout-renderer,
            ytm-ad-slot-renderer,
            ytm-statement-banner-renderer,
            ytm-banner-promo-renderer-background ytm-ad-slot-renderer,
            ytm-in-feed-ad-layout-renderer,
            ytm-rich-item-renderer:has(> #content > ytm-ad-slot-renderer) .ytm-video-masthead-ad-v3-renderer,
            div#root.style-scope.ytm-display-ad-renderer.yt-simple-endpoint,
            div#sparkles-container.style-scope.ytm-promoted-sparkles-web-renderer,
            div#main-container.style-scope.ytm-promoted-video-renderer,
            div#player-ads.style-scope.ytm-watch-flexy,
            ytm-pivot-bar-item-renderer:has(> .pivot-shorts),
            ytd-compact-movie-renderer,
            yt-about-this-ad-renderer,
            masthead-ad,
            ad-slot-renderer,
            yt-mealbar-promo-renderer,
            statement-banner-style-type-compact,
            ytm-promoted-sparkles-web-renderer,
            tp-yt-iron-overlay-backdrop,
            #masthead-ad {
                display: none !important;
            }

            .style-scope[page-subtype="channels"] ytd-shelf-renderer,
            .style-scope[page-subtype="channels"] ytm-shelf-renderer {
                display: block !important;
            }
        `
        document.documentElement.appendChild(style);
    }

    if (config.hidePageAds === "yes") {
        hidePageAds();
    }

    // Save the original fetch
    let originalFetch = pageWindow.fetch;

    // Monkey patch the global fetch used by the player and intercept some of the requests
    pageWindow.fetch = function (...args) {
        let request = args[0];
        // Get the fetched url
        let url = String(request?.url || request);

        // If we are not on a shorts page and it is either the player endpoint or watch endpoint
        if ((url.includes("youtubei/v1/player") || url.includes("youtubei/v1/get_watch")) && !window.location.href.includes("/shorts")) {
            return request.clone().arrayBuffer().then(async (originalBody) => {
                // Decompress the request (gzip)
                let decompressed = new Response(
                    new Blob([originalBody]).stream().pipeThrough(
                        new DecompressionStream("gzip")
                    )
                );

                // Get the body
                let body = await decompressed.json();
                let headers = null;

                // If its a special playlist request, which causes errors, prevent it so the player will use the normal video load path
                if (body.playlistId && body.playlistIndex && isWatchPage()) {
                    return Promise.reject(new Error("Fetch error"));
                }

                // If its a valid, non-shorts player request
                if ((body.videoId || body.playerRequest.videoId) && body.context?.client && !body?.playbackContext?.contentPlaybackContext?.currentUrl?.includes("/shorts")) {
                    // If we are using the params method, set the ad free params value on the body
                    if (config.method === "params") {
                        if (url.includes("youtubei/v1/player")) {
                            body.params = trustedAdFreeParamsValue;
                        }
                        else {
                            body.playerRequest.params = trustedAdFreeParamsValue;
                        }
                    }

                    // Otherwise, if we are using the embedded player identity spofing, override the request on the player endpoint and prepare a valid embedded request
                    else if (config.method === "embeddedPlayerIdentity") {
                        // We can‘t actually do this directly on the watch request, as it results in an invalid player response
                        if (url.includes("youtubei/v1/player")) {
                            body.context.client.clientName = trustedAdFreeClient;
                            body.context.thirdParty ??= {};
                            body.context.thirdParty.embedUrl = "https://example.net/";
                            // The encrypted host flags and the Google visitor id include the referrer, which is required for the request to return valid video data
                            let [encryptedHostFlags, visitorData] = await pageWindow.extractedHostFlags;

                            body.playbackContext.contentPlaybackContext.encryptedHostFlags = encryptedHostFlags;
                            headers = new Headers(request.headers);
                            headers.set("x-goog-visitor-id", visitorData);
                            // On watch pages, this also results in an invalid referrer error, so remove it
                            headers.delete("x-goog-eom-visitor-id");
                        }
                    }

                    let modifiedBody = new TextEncoder().encode(
                        JSON.stringify(body)
                    );

                    // Compress it back via gzip and send it
                    let compressedBody = await new Response(
                        new Blob([modifiedBody]).stream().pipeThrough(
                            new CompressionStream("gzip")
                        )
                    ).arrayBuffer();

                    args[0] = new Request(request, {
                        body: compressedBody,
                        ...(headers && { headers })
                    });
                }

                // When the response arrives, load the video again to make the player load it using the player endpoint, so we can override the request
                if (config.method === "embeddedPlayerIdentity") {
                    return originalFetch.apply(this, args).then(async response => {
                        if (url.includes("youtubei/v1/get_watch")) {
                            setTimeout(() => {
                                let currentVideoId = new URLSearchParams(window.location.search).get("v") || window.location.pathname.match(/^\/(?:watch|live)\/([^/]+)/)?.[1];
                                loadVideo(currentVideoId);
                            }, 100)
                            return response;
                        }
                        return response;
                    });
                }
                return originalFetch.apply(this, args);
            });
        }

        return originalFetch.apply(this, args);
    };

    // Create the proxy iframe, which will be used to extract the encrypted host flags for the embedded player request
    if (config.method === "embeddedPlayerIdentity") {
        pageWindow.extractedHostFlags = new Promise(resolve => {
            pageWindow.extractingHostFlagsComplete = resolve;
        });
        let iframe = document.createElement("iframe");
        iframe.src = "https://example.net/?YoutubeAdsBypassProxy=1";
        iframe.id = "YoutubeAdsBypass_ProxyIframe";
        iframe.width = "0";
        iframe.height = "0";
        iframe.style.display = "none";
        document.documentElement.appendChild(iframe);
    }

    // When we modify the params on the get watch request, the video starts muted for some reason
    // This patches JSON.parse to unmute the video, which is more lightweight than modifying it after the response arrives
    if (config.method === "params") {
        let originalParse = JSON.parse;

        JSON.parse = function (...args) {
            let result = originalParse.apply(this, args);

            // If it contains the start muted path, override it
            if (result?.playerResponse?.playerConfig?.audioConfig?.muteOnStart === true) {
                result.playerResponse.playerConfig.audioConfig.muteOnStart = false;
            }

            return result;
        };
    }

    // If the initial page is a watch page, load the video by using loadVideoById, as we cannot override the initial player request
    if (isWatchPage()) {
        let currentVideoId = new URLSearchParams(window.location.search).get("v") || window.location.pathname.match(/^\/(?:watch|live)\/([^/]+)/)?.[1];
        if (currentVideoId) {
            loadVideo(currentVideoId);
        }
    }

})();