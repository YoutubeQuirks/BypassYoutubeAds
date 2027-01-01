
# Youtube AdBlocking
## Introduction
In this repository, you will learn how Youtube adblocking works, what to avoid and what to actually use. If you‘ve been having trouble with your adblocker recently, then this is for you. If you are only looking for a quick fix, skip to [Download](#Download).

## How does adblocking on Youtube work?
There are two main ways you can block ads on Youtube. Client side or server side blocking. Both of them result in ad-free playback, but one is unreliable, breaks often and easily detectable, while the other one is the exact opposite. Below, you will learn multiple ways on how to do both.

### Client side adblocking
The first way to block ads is called "Client side", because you remove or manipulate the ad on the client after the server had already generated them. After the player makes a request to the endpoint, the server looks at it and decides whether this playback session should have ads or not.  
It then sends the response back to the client, which contains video data and more importantly, the ad fields. Depending on the ad removing method, the ad blocker then strips the ad related fields before it reaches the player. The player sees no ads data, so it loads the video ad-free.
#### Types of client side ad blocking
There are several ways you can remove or skip the ads on the client. The three main ways include: removing ad related fields from the player response, speeding up the ad by changing its playback rate or skipping it directly after it loads.
#### Problems of client side blocking and why its unreliable
The main problem is that its easily detectable by Youtube. When Youtube generates ads for the initial player request on their backend, they remember that the session contains ads. Later, when you request video playback, the server sends back ad related information, which cannot be easily removed due to how Google video servers send the response body.  
The player then sees that it should have had ads, but has none loaded, and immediately flags it as an adblocker behavior, resulting in detection. If you skip the ad or speed it up directly, the player simply checks the time elapsed from its start and if its too low, it flags it. Client side ad blockers constantly try to fight this by confusing the player in many ways, such as reloading the video, changing video data, etc. but this results in them breaking often and being unreliable.

### Server side ad blocking
The second way is called "Server side", because you prevent the server from generating the ads in the first place. When the client is about to send a request to the server, you override the payload with certain values that result in ad-free playback. Note that this is not related to server side ad delivery.
#### Types of server side ad blocking
There are two main ways you can do this. The first one is changing a special player field called "params", which sends additional configuration to the backend request. There are certain values for the "params" field that result in ad free playback. One of them is "eAFgAQ". When this value is passed to the field, the server does not generate any ads and also does not flag this as adblocking. This method is also used by the Adguard browser extension, which is why it works better than other blockers.  
The second way is changing the client identity to "WEB_EMBEDDED_PLAYER". The embedded player is a little more complicated however. The backend responds with ad free playback only if the loader referrer is a site that is not considered "reviewed", "brand safe" or "partnered" by Youtube. On such "random" sites, the server therefore responds with completely ad-free playback and obviously does not flag it as an adblocker detection. There are some other required fields for this to work, which are explained in a different part of the readme.   
The only limitation with the second approach is that some videos have embedding disabled or have trademarks (like FIFA) and cannot be played in the player.

### Ad blockers examples
uBlock Origin: Client side ad blocking (via ad fields removal)  
AdGuard (browser extension): Server side ad blocking (via params)

### Adblocking no longer works for me on Youtube. Is it an ad blocker specific issue?

Very likely, yes. Unfortunately, Firefox + uBlock Origin is no longer the most reliable way to block ads on Youtube. It breaks often (at least for most people). If by some miracle it works for you, then good. But it does not work for the majority of people. Switch to more reliable blockers or use the script in this repository.

## Script download and documentation
If you are getting detected with your current adblocker, turn it off, clear your cookies and cache, then download the script using the steps below.
### Download
1. Download a UserScript manager, such as TamperMonkey. [TamperMonkey for Chrome](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo), [TamperMonkey for Firefox](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/)
2. If you are using Chrome, follow the steps below to allow UserScripts (skip this on Firefox):
  - Paste this url into your browser: `about:extensions`
  - Toggle `Developer Mode` on
  - Click the TamperMonkey extension and scroll down a bit. Toggle the `Allow UserScripts` option on and restart your browser  
  3. Install the YoutubeAdsBypass script: [YoutubeAdsBypass](https://raw.githubusercontent.com/YoutubeQuirks/BypassYoutubeAds/refs/heads/main/AdsBypass.user.js)
  4. Make sure your ad blocker is disabled, then reload the Youtube page.

### Issues
If you are having any issues with the script, make sure to disable any ad block related extensions on Youtube, clear your cookies and cache, then reload the page. If it still persists, report an issue on Github.

### Contribution
Contribution is highly welcomed. If you have any new ideas or things that I am missing in the readme or code, create a pull request. However, please don‘t use AI to do so. Any pull request that contains code or text which was AI generated will immediately be closed.

### Configuration
You can configure the script by opening it, allowing edits and changing the values in the config block near the top. The config documentation is below:

### Config: Methods
#### Params
This ad blocking method overrides the player request before its sent and appends a params field to it. The params field in a Youtube player request is used to pass additional, base64 encoded configuration to the endpoint. The "eAFgAQ" configuration value results in the endpoint generating no ads and also isn‘t flagged as an adblocker. This value is the default in config.method.
#### EmbeddedPlayerIdentity
This ad blocking method also overrides the player request before its sent, but instead of passing additional configuration, it sets the client identity to "WEB_EMBEDDED_PLAYER", which is the identifier for a player that appears when you play a Youtube video on a different site. The endpoint does not generate ads for the embedded player when the embedding site is considered "not brand safe" or "not partnered" by Google. The required fields for this request to succeed are a valid loaderUrl, which can‘t be Youtube itself and a valid encryptedHostFlags field which needs to be manually extracted from an actual embedded iframe. It contains the referrer site in it, which needs to match the one in the loaderUrl. Because its encrypted, we can‘t directly modify it without invalidating it. Except from these, the endpoint does not check anything else for the request.

### Config: HidePageAds
This config field supports two values: "yes" or "no" and the default value is "no" (off by default). When enabled, the script will also hide ads on the home screen or in search results. Recommended to be turned on when you disable your ad blocker.

### Updates
The script does not update automatically. If you want to update it, you will have to manually do so via your UserScript manager. However, based on your manager settings, it may also update automatically if not modified.

## Copyright
The script is free to be modified by anyone for both public or personal use. You only need to link the original repository by a comment at the top of the file.