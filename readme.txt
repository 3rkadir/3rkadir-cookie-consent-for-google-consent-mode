=== 3rkadir Cookie Consent Manager for Google Consent Mode ===
Contributors: 3rkadir
Tags: consent mode, google consent mode v2, cookie banner, ga4, gdpr
Requires at least: 7.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.3.5
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A lightweight cookie consent manager compatible with Google Consent Mode v2 for Google Analytics 4, Google Ads and Google Tag Manager.

== Description ==

**3rkadir Cookie Consent Manager for Google Consent Mode** is a lightweight, performance-focused cookie consent manager built for Google Consent Mode v2. It works with Google Analytics 4, Google Ads and Google Tag Manager and manages all four consent signals: `ad_storage`, `analytics_storage`, `ad_user_data` and `ad_personalization`.

= Google Consent Mode v2 =

* All four signals default to "denied".
* The default consent code is printed in `<head>`, before your GA4 / Ads / GTM tags (`wait_for_update: 500`).
* The visitor's choice is sent to Google with `gtag('consent', 'update', ...)`.
* Category mapping: Analytics => `analytics_storage`; Marketing => `ad_storage`, `ad_user_data`, `ad_personalization`; Necessary cookies are always active.

= Features =

* Per-category choices: Necessary, Analytics and Marketing cookies.
* "Accept", "Reject" and "Preferences" buttons, plus a close (x) button that hides the banner for the session without saving a choice.
* An automatic "Cookie Preferences" link at the bottom of the page so visitors can change their decision later (can be turned off in the settings).
* Choice validity period: 30, 90, 180 or 365 days. When it expires, the visitor is asked again.
* Dark and Light themes; colors, texts and the cookie policy URL can be changed from the settings page.
* Settings page with a live preview, a Google Consent Mode status indicator and a "Reset cookie preference" test button.
* Minimal, mobile-first design: a small card at the bottom of the screen and a simple preferences sheet.
* Performance: no jQuery on the front end, vanilla JavaScript, separate CSS and JS files loaded only on the front end.
* Translation ready; translations are managed on translate.wordpress.org.

Google, Google Analytics, Google Ads and Google Tag Manager are trademarks of Google LLC. This plugin is an independent project and is not affiliated with, endorsed by or sponsored by Google.

Important: add your GA4, Google Ads or Google Tag Manager code separately (theme, another plugin or GTM). 3rkadir Cookie Consent Manager for Google Consent Mode only manages the consent state.

= Support =

Developer: 3rkadir. Support: 3rkadir@gmail.com

== Installation ==

1. Upload the `3rkadir-cookie-consent-for-google-consent-mode` folder to `/wp-content/plugins/`, or upload the zip file via Plugins > Add New > Upload Plugin.
2. Activate the plugin from the Plugins screen.
3. Go to Settings > Cookie Consent to adjust the theme, validity period, texts, colors and the cookie policy URL.

== Frequently Asked Questions ==

= Does the plugin add my GA4 / Ads / GTM code? =
No. The plugin only manages the Consent Mode v2 defaults and the visitor's choice. Your tags must load after the default consent code, which the plugin prints in `wp_head` with priority 1.

= Is it compatible with Google Consent Mode v2? =
Yes. The `ad_storage`, `analytics_storage`, `ad_user_data` and `ad_personalization` signals default to "denied" and are updated to "granted" or "denied" according to the visitor's choice.

= How can visitors change their choice later? =
With the "Cookie Preferences" link added to the bottom of the page. If you turn the link off, add `<a href="#" data-r3cm-open>Cookie Preferences</a>` to your own menu.

= What does the "Reset cookie preference" button do? =
The choice is stored in the visitor's browser, so the button only clears the record in the browser you are using. When you open the site again, the banner is shown again. Other visitors' choices are not affected.

= Can I hide the banner on specific pages? =
Yes: `add_filter( 'r3cm_is_active', function ( $active ) { return is_page( 'example' ) ? false : $active; } );`

= How do I translate the plugin into another language? =
Contribute a translation at translate.wordpress.org, or open `languages/3rkadir-cookie-consent-for-google-consent-mode.pot` with a tool such as Poedit.

= What happens when I delete the plugin? =
The plugin settings are removed from the database. The `r3cm_consent` records stay in the visitors' browsers.

= How do I get support? =
Email 3rkadir@gmail.com.

== Changelog ==

= 1.3.2 =
* Readme and plugin description are now in English; Turkish is provided as a translation.
* Set "Requires at least" to 7.0 in both the plugin header and the readme.
* Removed the discouraged `load_plugin_textdomain()` call.
* Renamed the plugin and slug; translation files are no longer bundled.

= 1.3.1 =
* First public release: Google Consent Mode v2 support, per-category cookie choices, dark / light themes, validity period, status indicator and test mode, translation support.
