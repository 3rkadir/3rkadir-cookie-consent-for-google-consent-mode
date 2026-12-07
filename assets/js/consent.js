/**
 * 3rkadir Cookie Consent Manager for Google Consent Mode Çerez Yöneticisi - Google Consent Mode v2 (vanilla JS, bağımlılık yok).
 *
 * Saklama (localStorage):
 *   r3cm_consent       = accepted | denied | custom
 *   r3cm_consent_prefs = {"a":1|0,"m":1|0,"t":<zaman damgası ms>}
 *
 * Kategoriler:
 *   Analitik  (a) => analytics_storage
 *   Pazarlama (m) => ad_storage, ad_user_data, ad_personalization
 */
( function () {
	'use strict';

	var STORAGE_KEY = 'r3cm_consent';
	var PREFS_KEY = 'r3cm_consent_prefs';
	var DISMISS_KEY = 'r3cm_dismissed';
	var DAY_MS = 86400000;

	var root = document.getElementById( 'r3cm-root' );
	var banner = document.getElementById( 'r3cm-banner' );
	var modal = document.getElementById( 'r3cm-modal' );

	if ( ! root || ! banner ) {
		return;
	}

	var days = parseInt( root.getAttribute( 'data-days' ), 10 ) || 180;
	var analyticsBox = document.getElementById( 'r3cm-cat-analytics' );
	var marketingBox = document.getElementById( 'r3cm-cat-marketing' );
	var lastFocus = null;

	window.dataLayer = window.dataLayer || [];
	function gtag() {
		window.dataLayer.push( arguments );
	}

	function removeStored() {
		try {
			window.localStorage.removeItem( STORAGE_KEY );
			window.localStorage.removeItem( PREFS_KEY );
		} catch ( e ) {
			/* localStorage kapalıysa sessizce geç. */
		}
	}

	/* Geçerli (süresi dolmamış) tercihi döndürür; yoksa null. Süresi dolmuşsa kaydı siler. */
	function readPrefs() {
		try {
			var raw = window.localStorage.getItem( PREFS_KEY );
			if ( ! raw ) {
				return null;
			}
			var p = JSON.parse( raw );
			if ( p && 'number' === typeof p.t && ( Date.now() - p.t ) < days * DAY_MS ) {
				return { a: !! p.a, m: !! p.m, t: p.t };
			}
			removeStored();
		} catch ( e ) {
			/* Bozuk kayıt: yok say. */
		}
		return null;
	}

	function savePrefs( analytics, marketing ) {
		var label = ( analytics && marketing ) ? 'accepted' : ( ( ! analytics && ! marketing ) ? 'denied' : 'custom' );
		try {
			window.localStorage.setItem( STORAGE_KEY, label );
			window.localStorage.setItem( PREFS_KEY, JSON.stringify( { a: analytics ? 1 : 0, m: marketing ? 1 : 0, t: Date.now() } ) );
		} catch ( e ) {
			/* localStorage kapalıysa sessizce geç. */
		}
	}

	function updateConsent( analytics, marketing ) {
		var a = analytics ? 'granted' : 'denied';
		var m = marketing ? 'granted' : 'denied';
		gtag( 'consent', 'update', {
			ad_storage: m,
			analytics_storage: a,
			ad_user_data: m,
			ad_personalization: m
		} );
	}

	/* Kapat (×): karar kaydedilmez, consent "denied" kalır; banner yalnızca bu oturum için gizlenir. */
	function isDismissed() {
		try {
			return '1' === window.sessionStorage.getItem( DISMISS_KEY );
		} catch ( e ) {
			return false;
		}
	}

	function dismissBanner() {
		try {
			window.sessionStorage.setItem( DISMISS_KEY, '1' );
		} catch ( e ) {
			/* sessionStorage kapalıysa sessizce geç. */
		}
		hideBanner();
	}

	function showBanner() {
		banner.classList.remove( 'is-closing' );
		banner.hidden = false;
	}

	function hideBanner() {
		if ( banner.hidden ) {
			return;
		}
		banner.classList.add( 'is-closing' );
		window.setTimeout( function () {
			banner.hidden = true;
		}, 300 );
	}

	/* ---------- Tercih penceresi ---------- */
	function syncBoxes() {
		var p = readPrefs();
		if ( analyticsBox ) {
			analyticsBox.checked = !! ( p && p.a );
		}
		if ( marketingBox ) {
			marketingBox.checked = !! ( p && p.m );
		}
	}

	function getFocusable() {
		return modal.querySelectorAll( 'button:not([disabled]), a[href], input:not([disabled])' );
	}

	function openModal() {
		if ( ! modal ) {
			return;
		}
		lastFocus = document.activeElement;
		syncBoxes();
		modal.hidden = false;
		var box = modal.querySelector( '.r3cm-modal__box' );
		if ( box ) {
			box.focus();
		}
	}

	function closeModal() {
		if ( ! modal || modal.hidden ) {
			return;
		}
		modal.hidden = true;
		if ( lastFocus && 'function' === typeof lastFocus.focus ) {
			lastFocus.focus();
		}
		lastFocus = null;
	}

	/* ---------- Karar ---------- */
	function commit( analytics, marketing ) {
		savePrefs( analytics, marketing );
		updateConsent( analytics, marketing );
		hideBanner();
		closeModal();
	}

	function handleAction( action ) {
		if ( 'accepted' === action ) {
			commit( true, true );
		} else if ( 'denied' === action ) {
			commit( false, false );
		} else if ( 'save' === action ) {
			commit( !! ( analyticsBox && analyticsBox.checked ), !! ( marketingBox && marketingBox.checked ) );
		} else if ( 'prefs' === action ) {
			openModal();
		} else if ( 'dismiss' === action ) {
			dismissBanner();
		}
	}

	root.addEventListener( 'click', function ( event ) {
		var target = event.target;
		if ( ! target || ! target.closest ) {
			return;
		}
		var actionEl = target.closest( '[data-r3cm-action]' );
		if ( actionEl && root.contains( actionEl ) ) {
			handleAction( actionEl.getAttribute( 'data-r3cm-action' ) );
			return;
		}
		if ( target.closest( '[data-r3cm-close]' ) ) {
			closeModal();
		}
	} );

	/* Tercihleri yeniden açmak için: <a href="#" data-r3cm-open>. */
	document.addEventListener( 'click', function ( event ) {
		var opener = event.target && event.target.closest ? event.target.closest( '[data-r3cm-open]' ) : null;
		if ( opener ) {
			event.preventDefault();
			openModal();
		}
	} );

	document.addEventListener( 'keydown', function ( event ) {
		if ( ! modal || modal.hidden ) {
			return;
		}
		if ( 'Escape' === event.key || 'Esc' === event.key ) {
			closeModal();
			return;
		}
		if ( 'Tab' === event.key ) {
			var items = getFocusable();
			if ( ! items.length ) {
				return;
			}
			var first = items[ 0 ];
			var last = items[ items.length - 1 ];
			if ( event.shiftKey && ( document.activeElement === first || document.activeElement === modal.querySelector( '.r3cm-modal__box' ) ) ) {
				event.preventDefault();
				last.focus();
			} else if ( ! event.shiftKey && document.activeElement === last ) {
				event.preventDefault();
				first.focus();
			}
		}
	} );

	/* Başka sekmede verilen karar bu sekmeye de yansısın. */
	window.addEventListener( 'storage', function ( event ) {
		if ( event.key !== PREFS_KEY ) {
			return;
		}
		var p = readPrefs();
		if ( p ) {
			updateConsent( p.a, p.m );
			hideBanner();
		}
	} );

	/* Geçerli tercih yoksa (ilk ziyaret ya da süre dolmuş) banner gösterilir. */
	if ( ! readPrefs() && ! isDismissed() ) {
		showBanner();
	}
}() );
