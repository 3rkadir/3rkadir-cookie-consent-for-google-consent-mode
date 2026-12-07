/**
 * 3rkadir Cookie Consent Manager for Google Consent Mode - yönetim paneli (vanilla JS): sekmeler, canlı önizleme,
 * renk seçiciler, durum göstergesi ve test modu.
 *
 * Tercih ziyaretçinin tarayıcısında (localStorage) tutulduğu için durum göstergesi
 * ve sıfırlama yalnızca bu tarayıcıdaki kaydı gösterir/siler.
 */
( function () {
	'use strict';

	var STORAGE_KEY = 'r3cm_consent';
	var PREFS_KEY = 'r3cm_consent_prefs';
	var TAB_KEY = 'r3cm_admin_tab';
	var DAY_MS = 86400000;

	var root = document.getElementById( 'r3cm-admin' );
	if ( ! root ) {
		return;
	}

	/* ---------- Sekmeler ---------- */
	function initTabs() {
		var tabs = Array.prototype.slice.call( root.querySelectorAll( '[data-r3cm-tab]' ) );
		if ( ! tabs.length ) {
			return;
		}

		function panelOf( tab ) {
			return document.getElementById( tab.getAttribute( 'aria-controls' ) );
		}

		function activate( slug, setFocus ) {
			var found = false;
			tabs.forEach( function ( tab ) {
				var on = slug === tab.getAttribute( 'data-r3cm-tab' );
				found = found || on;
				tab.setAttribute( 'aria-selected', on ? 'true' : 'false' );
				tab.tabIndex = on ? 0 : -1;
				var panel = panelOf( tab );
				if ( panel ) {
					panel.hidden = ! on;
				}
				if ( on && setFocus ) {
					tab.focus();
				}
			} );
			if ( found ) {
				try {
					window.sessionStorage.setItem( TAB_KEY, slug );
				} catch ( e ) {
					/* sessionStorage kapalıysa sessizce geç. */
				}
			}
			return found;
		}

		root.classList.add( 'r3cm-js' );

		var start = 'general';
		var hash = ( window.location.hash || '' ).replace( '#r3cm-tab-', '' );
		try {
			start = window.sessionStorage.getItem( TAB_KEY ) || start;
		} catch ( e ) {
			/* yok say */
		}
		if ( hash ) {
			start = hash;
		}
		if ( ! activate( start, false ) ) {
			activate( 'general', false );
		}

		tabs.forEach( function ( tab, index ) {
			tab.addEventListener( 'click', function () {
				activate( tab.getAttribute( 'data-r3cm-tab' ), false );
			} );
			tab.addEventListener( 'keydown', function ( event ) {
				var next = null;
				if ( 'ArrowRight' === event.key ) {
					next = tabs[ ( index + 1 ) % tabs.length ];
				} else if ( 'ArrowLeft' === event.key ) {
					next = tabs[ ( index - 1 + tabs.length ) % tabs.length ];
				} else if ( 'Home' === event.key ) {
					next = tabs[ 0 ];
				} else if ( 'End' === event.key ) {
					next = tabs[ tabs.length - 1 ];
				}
				if ( next ) {
					event.preventDefault();
					activate( next.getAttribute( 'data-r3cm-tab' ), true );
				}
			} );
		} );
	}

	/* ---------- Canlı önizleme ---------- */
	function initPreview() {
		var preview = document.getElementById( 'r3cm-preview' );
		if ( ! preview ) {
			return;
		}

		var presets = {};
		try {
			presets = JSON.parse( preview.getAttribute( 'data-presets' ) || '{}' );
		} catch ( e ) {
			presets = {};
		}

		var HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
		var textKeys = [ 'banner_text', 'button_accept', 'button_reject', 'button_prefs', 'policy_text' ];
		var fieldIds = {
			banner_text: 'r3cm-banner-text',
			button_accept: 'r3cm-button_accept',
			button_reject: 'r3cm-button_reject',
			button_prefs: 'r3cm-button_prefs',
			policy_text: 'r3cm-policy_text'
		};

		function theme() {
			var checked = root.querySelector( 'input[name$="[theme]"]:checked' );
			return checked && presets[ checked.value ] ? checked.value : 'dark';
		}

		function colorValue( key, t ) {
			var input = root.querySelector( '[data-r3cm-color="' + key + '"]' );
			var value = input ? input.value.trim() : '';
			return HEX.test( value ) ? value : ( presets[ t ] ? presets[ t ][ key ] : '' );
		}

		function render() {
			var t = theme();
			var style = preview.style;
			style.setProperty( '--pv-bg', colorValue( 'bg_color', t ) );
			style.setProperty( '--pv-text', colorValue( 'text_color', t ) );
			style.setProperty( '--pv-accent', colorValue( 'accent_color', t ) );
			style.setProperty( '--pv-reject', colorValue( 'reject_color', t ) );
			style.setProperty( '--pv-reject-text', 'light' === t ? '#1a1a1a' : '#ffffff' );

			textKeys.forEach( function ( key ) {
				var target = preview.querySelector( '[data-r3cm-pv="' + key + '"]' );
				var field = document.getElementById( fieldIds[ key ] );
				if ( target && field ) {
					target.textContent = field.value.trim() || field.getAttribute( 'placeholder' ) || '';
				}
			} );
		}

		root.addEventListener( 'input', render );
		root.addEventListener( 'change', render );
		render();
		return render;
	}

	/* ---------- Renk seçiciler (WordPress'in yerleşik wp-color-picker bileşeni) ---------- */
	function initColorPickers( onChange ) {
		if ( ! ( window.jQuery && window.jQuery.fn && window.jQuery.fn.wpColorPicker ) ) {
			return;
		}
		window.jQuery( '.r3cm-color' ).wpColorPicker( {
			change: function () {
				if ( onChange ) {
					window.setTimeout( onChange, 0 );
				}
			},
			clear: function () {
				if ( onChange ) {
					window.setTimeout( onChange, 0 );
				}
			}
		} );
	}

	/* ---------- Durum göstergesi ve test modu ---------- */
	function initStatus() {
		var box = document.getElementById( 'r3cm-status' );
		if ( ! box ) {
			return;
		}

		var days = parseInt( box.getAttribute( 'data-days' ), 10 ) || 180;
		var note = document.getElementById( 'r3cm-status-note' );
		var msg = document.getElementById( 'r3cm-reset-msg' );
		var resetBtn = document.getElementById( 'r3cm-reset-consent' );

		function read() {
			try {
				var raw = window.localStorage.getItem( PREFS_KEY );
				if ( ! raw ) {
					return { state: 'none' };
				}
				var p = JSON.parse( raw );
				if ( ! p || 'number' !== typeof p.t ) {
					return { state: 'none' };
				}
				if ( Date.now() - p.t >= days * DAY_MS ) {
					return { state: 'expired' };
				}
				return { state: 'ok', a: !! p.a, m: !! p.m, t: p.t };
			} catch ( e ) {
				return { state: 'none' };
			}
		}

		function setItem( name, granted ) {
			var li = box.querySelector( '[data-status="' + name + '"]' );
			if ( ! li ) {
				return;
			}
			var icon = li.querySelector( '.r3cm-status__icon' );
			if ( icon ) {
				icon.textContent = granted ? '✓' : '✗';
			}
			li.className = granted ? 'is-granted' : 'is-denied';
		}

		function render() {
			var r = read();
			setItem( 'analytics', 'ok' === r.state && r.a );
			setItem( 'marketing', 'ok' === r.state && r.m );

			if ( ! note ) {
				return;
			}
			if ( 'ok' === r.state ) {
				note.textContent = box.getAttribute( 'data-valid-until' ) + ' ' + new Date( r.t + days * DAY_MS ).toLocaleDateString();
			} else if ( 'expired' === r.state ) {
				note.textContent = box.getAttribute( 'data-expired' );
			} else {
				note.textContent = box.getAttribute( 'data-none' );
			}
		}

		if ( resetBtn ) {
			resetBtn.addEventListener( 'click', function () {
				try {
					window.localStorage.removeItem( STORAGE_KEY );
					window.localStorage.removeItem( PREFS_KEY );
				} catch ( e ) {
					/* localStorage kapalıysa sessizce geç. */
				}
				render();
				if ( msg ) {
					msg.textContent = box.getAttribute( 'data-reset-msg' );
				}
			} );
		}

		/* Başka sekmede (ör. site önizlemesi) karar verilince durum güncellensin. */
		window.addEventListener( 'storage', render );
		window.addEventListener( 'focus', render );

		render();
	}

	initTabs();
	initColorPickers( initPreview() );
	initStatus();
}() );
