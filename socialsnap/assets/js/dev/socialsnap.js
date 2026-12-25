/**
 * The buttons on the site's pages. Loaded only on pages that show them.
 */
( function() {
	"use strict";

	const settings = window.socialsnap_script;
	const shareButtons =
		".ss-social-icons-container > li > a, .ss-popup-networks .ss-popup-network > a, .ss-on-media-container ul.ss-social-icons-container > li > div, .ss-share-all";
	const popupSizes = {
		twitter: [ 739, 506 ],
		threads: [ 600, 640 ],
		mastodon: [ 600, 640 ],
		teams: [ 700, 640 ],
		gmail: [ 700, 640 ],
		outlook: [ 800, 640 ],
		classroom: [ 700, 640 ],
		hatena: [ 600, 640 ],
		snapchat: [ 600, 640 ],
	};
	// These are read and answered in, so they get a tab instead of a small window.
	const assistants = [ "chatgpt", "claude", "perplexity", "googleai", "grok", "mistral" ];

	const all = ( selector, root = document ) => [ ...root.querySelectorAll( selector ) ];
	const one = ( selector ) => document.querySelector( selector );
	const setHTML = ( selector, html ) =>
		all( selector ).forEach( ( el ) => {
			el.innerHTML = html;
		} );

	// IDs are sent as numbers.
	const readId = ( id ) => ( /^-?\d+$/.test( id ) ? Number( id ) : id );

	// Calls back at most every 250 ms, and once more at the end.
	const throttle = ( callback ) => {
		let last = 0;
		let timer;
		return () => {
			clearTimeout( timer );
			const wait = last + 250 - Date.now();
			const run = () => {
				last = Date.now();
				callback();
			};
			if ( wait <= 0 ) {
				run();
			} else {
				timer = setTimeout( run, wait );
			}
		};
	};

	// Lists and objects become name[0], name[key] and so on, as PHP reads them.
	const addParams = ( params, name, value ) => {
		if ( value && typeof value === "object" ) {
			Object.entries( value ).forEach( ( [ key, inner ] ) => addParams( params, name + "[" + key + "]", inner ) );
		} else {
			params.append( name, value );
		}
	};

	// Sends data to the site. Calls back with the answer when it worked.
	const send = ( data, callback ) => {
		const body = new URLSearchParams();
		Object.entries( data ).forEach( ( [ name, value ] ) => addParams( body, name, value ) );

		// A request that began goes on when the visitor leaves the page.
		fetch( settings.ajaxurl, { method: "POST", credentials: "same-origin", keepalive: true, body } )
			.then( ( response ) => response.json() )
			.then( ( answer ) => {
				if ( answer.success && callback ) {
					callback( answer.data || {} );
				}
			} )
			.catch( () => {} ); // Counters are not worth an error
	};

	// --- Sharing ----------------------------------------------------------------------------------

	// The links are read from the page, where authors can place their own markup.
	const isSafeLink = ( url ) => {
		const link = document.createElement( "a" );
		link.href = url;
		return ! /^(javascript|data|vbscript):$/i.test( link.protocol );
	};

	const openWindow = ( url, width, height ) => {
		if ( ! isSafeLink( url ) ) {
			return;
		}

		const left = ( window.innerWidth - width ) / 2 + window.screenLeft;
		const top = ( window.innerHeight - height ) / 2 + window.screenTop;
		const opened = window.open(
			url,
			"Please wait...",
			`scrollbars=1,status=0,menubar=0,personalbar=0,location=1,width=${ width }, height=${ height }, top=${ top }, left=${ left }`
		);

		// Browsers may block it.
		if ( opened ) {
			opened.focus();
		}
	};

	const searchField = ".ss-popup-search input";

	// Shows the networks of the popup that have the typed text in their name or ID (X is also found as
	// Twitter). "ai" finds the assistants, not every name with "mail" in it.
	const filterNetworks = ( field ) => {
		const plain = ( text ) => text.normalize( "NFD" ).replace( /[\u0300-\u036f]/g, "" ).toLowerCase();
		const typed = plain( field.value.trim() );
		const popup = field.closest( ".ss-popup" );
		const content = popup.querySelector( ".ss-popup-content" );
		const message = popup.querySelector( ".ss-popup-no-networks" );

		// The window keeps its height, so nothing jumps while typing.
		if ( ! typed ) {
			content.style.minHeight = "";
		} else if ( ! content.style.minHeight ) {
			content.style.minHeight = `min(${ window.getComputedStyle( content ).height }, 70vh)`;
		}

		const found = all( ".ss-popup-network", popup ).filter( ( network ) => {
			const link = network.querySelector( "a" );
			const { id } = link.dataset;
			const matches =
				typed === "ai" ? assistants.includes( id ) : plain( `${ link.getAttribute( "aria-label" ) } ${ id }` ).includes( typed );
			network.hidden = ! matches;
			return matches;
		} );
		content.scrollTop = 0;
		message.classList.toggle( "ss-only-spoken", found.length > 0 );
		message.textContent = found.length ? "" : message.dataset.text;
		if ( typed && found.length ) {
			message.textContent = message.dataset.found.replace( "%d", found.length );
		}
		return found;
	};

	// Tab goes round in the window, also in Safari, which skips links by default. The arrow keys, Home and
	// End go through the networks, and Space works as on a button.
	const onPopupKey = ( event ) => {
		const { key, shiftKey, target } = event;

		if ( key === "Escape" ) {
			hidePopup();
			return;
		}

		// Copy Link opens a second window on top.
		const popup = all( ".ss-popup-overlay.ss-visible:not( .ss-hide-popup ) .ss-popup" ).pop();
		if ( ! popup || event.altKey || event.ctrlKey || event.metaKey ) {
			return;
		}

		const visible = ( selector ) => all( selector, popup ).filter( ( el ) => el.getClientRects().length );
		let next;

		if ( key === "Tab" ) {
			const stops = visible( "a, input" );
			const at = stops.indexOf( target );
			next = stops[ ( ( shiftKey ? Math.max( at, 0 ) - 1 : at + 1 ) + stops.length ) % stops.length ];
		} else if ( key === " " && target.matches( ".ss-popup a[href='#']" ) ) {
			next = target;
			target.click();
		} else {
			const networks = visible( ".ss-popup-network > a" );
			const at = networks.indexOf( target );
			const last = networks.length - 1;
			const line = ( el ) => Math.round( el.getBoundingClientRect().top );
			const columns = networks.filter( ( el ) => line( el ) === line( networks[ 0 ] ) ).length;
			const forward = getComputedStyle( popup ).direction === "rtl" ? -1 : 1;

			if ( at >= 0 ) {
				const below = Math.floor( at / columns ) < Math.floor( last / columns ) ? Math.min( at + columns, last ) : at;
				next = {
					ArrowRight: networks[ at + forward ],
					ArrowLeft: networks[ at - forward ],
					ArrowDown: networks[ below ],
					ArrowUp: networks[ at - columns ] || popup.querySelector( searchField ),
					Home: networks[ 0 ],
					End: networks[ last ],
				}[ key ];
			} else if ( key === "ArrowDown" ) {
				next = networks[ 0 ];
			}
		}

		if ( next ) {
			event.preventDefault();
			next.focus();
		}
	};

	let opener;

	const showPopup = ( selector ) => {
		const popup = one( selector );
		if ( ! popup ) {
			return;
		}
		if ( ! one( ".ss-popup-overlay.ss-visible" ) ) {
			opener = document.activeElement;
		}
		popup.classList.add( "ss-visible" );
		setTimeout( () => popup.classList.add( "ss-animate-popup" ), 10 );
		document.body.addEventListener( "keydown", onPopupKey );

		const field = popup.querySelector( searchField );
		if ( field ) {
			field.value = "";
			filterNetworks( field );
		}
		// On a phone the keyboard would cover the networks.
		const isPhone = ! window.matchMedia( "(hover: hover) and (pointer: fine)" ).matches;
		( ( ! isPhone && popup.querySelector( "input" ) ) || popup.querySelector( ".ss-popup" ) ).focus( { preventScroll: true } );
	};

	const hidePopup = () => {
		const popups = all( ".ss-popup-overlay.ss-visible" );
		const change = ( action, ...names ) => popups.forEach( ( popup ) => popup.classList[ action ]( ...names ) );

		change( "add", "ss-hide-popup" );
		if ( opener && popups.some( ( popup ) => popup.contains( document.activeElement ) ) ) {
			opener.focus( { preventScroll: true } );
		}
		setTimeout( () => {
			change( "add", "ss-remove-visible" );
			setTimeout(
				() => change( "remove", "ss-remove-visible", "ss-hide-popup", "ss-visible", "ss-animate-popup", "ss-copy-visible" ),
				400
			);
		}, 250 );
		document.body.removeEventListener( "keydown", onPopupKey );
	};

	// Enter opens the first network that was found. Escape empties the field, and then closes the window.
	const onSearchKey = ( event ) => {
		const { key, target } = event;
		if ( ! target.value.trim() || ( key !== "Enter" && key !== "Escape" ) || event.isComposing ) {
			return;
		}
		event.preventDefault();
		event.stopPropagation();
		if ( key === "Escape" ) {
			target.value = "";
		}
		const [ first ] = filterNetworks( target );
		if ( key === "Enter" && first ) {
			first.querySelector( "a" ).click();
		}
	};

	// Google Analytics 4 has an event for this. Sites with Google Tag Manager only get their own.
	const trackClick = ( network ) => {
		if ( ! settings.click_tracking || ! network ) {
			return;
		}
		if ( typeof window.gtag === "function" ) {
			window.gtag( "event", "share", { method: network, content_type: "page", item_id: window.location.pathname } );
		} else if ( Array.isArray( window.dataLayer ) ) {
			window.dataLayer.push( { event: "socialsnap_share", socialsnap_network: network } );
		}
	};

	const refreshTotal = ( postId ) =>
		send(
			{
				action: "ss_social_share_total",
				ss_data: JSON.stringify( { url: window.location.href, post_id: postId } ),
				_ajax_nonce: settings.nonce,
			},
			( { total_count: total } ) => {
				if ( total !== undefined ) {
					setHTML( `.ss-total-shares[data-ss-ss-post-id="${ postId }"] span:first-child`, total );
				}
			}
		);

	// Counts the click, also for networks that don't tell their share counts.
	const countClick = ( button ) => {
		const { ssSsNetworkId: network, ssSsPostId, ssSsLocation, ssSsPermalink, hasApi } = button.dataset;
		const postId = readId( ssSsPostId );

		if ( button.classList.contains( "ss-heart-color" ) ) {
			if ( button.classList.contains( "ss-already-liked" ) ) {
				return;
			}
			button.classList.add( "ss-heart-pulse-animation" );
			all( `.ss-heart-color[data-ss-ss-post-id="${ postId }"]` ).forEach( ( el ) => el.classList.add( "ss-already-liked" ) );
		}

		send(
			{
				action: "ss_social_share_clicks",
				ss_click_data: JSON.stringify( {
					url: window.location.href,
					network,
					post_id: postId,
					location: ssSsLocation,
					permalink: ssSsPermalink,
				} ),
				nonce: settings.nonce,
			},
			() => {
				if ( network && ! hasApi ) {
					const counters = `[data-ss-ss-network-id="${ network }"][data-ss-ss-post-id="${ postId }"] .ss-network-count`;
					if ( one( counters ) ) {
						setHTML( counters, parseInt( one( counters ).innerHTML, 10 ) + 1 );
					}
				}
				refreshTotal( postId );
			}
		);
	};

	const share = ( button ) => {
		const is = ( network ) => button.classList.contains( `ss-${ network }-color` );
		const { ssSsLink: link, ssSsNetworkId: network } = button.dataset;

		trackClick( network );

		if ( is( "print" ) ) {
			window.print();
		} else if ( is( "copy" ) ) {
			// highlight-share.js copies the selected text without a window.
			const popup = button.dataset.ssSsLocation !== "highlight" && one( "#ss-copy-popup" );
			if ( popup && ! popup.classList.contains( "ss-visible" ) ) {
				popup.classList.add( "ss-copy-visible" );
				popup.querySelector( ".ss-copy-action-field" ).value = decodeURIComponent( link );
				showPopup( "#ss-copy-popup" );
			}
		} else if ( button.classList.contains( "ss-share-all" ) ) {
			showPopup( "#ss-all-networks-popup" );
			return;
		} else if ( is( "pinterest" ) && ( link || button.getAttribute( "href" ) ) === "#" ) {
			// Lets the visitor choose an image of the page.
			const script = document.createElement( "script" );
			script.src = "https://assets.pinterest.com/js/pinmarklet.js";
			document.body.append( script );
		} else if ( is( "envelope" ) || is( "viber" ) || is( "sms" ) ) {
			if ( isSafeLink( link ) ) {
				window.location.href = link;
			}
		} else if ( is( "native" ) ) {
			navigator.share( { title: document.title, url: link } ).catch( () => {} ); // The visitor changed their mind
		} else if ( assistants.includes( network ) ) {
			if ( isSafeLink( link ) ) {
				window.open( link, "_blank", "noopener" );
			}
		} else if ( ! is( "heart" ) ) {
			openWindow( link, ...( popupSizes[ network ] || [ 550, 448 ] ) );
		}

		countClick( button );
	};

	const copyLink = ( button ) => {
		const field = one( "#ss-copy-popup .ss-copy-action-field" );
		const done = () => {
			window.getSelection().removeAllRanges();
			button.classList.add( "ss-visible-tooltip" );
			setTimeout( () => button.classList.remove( "ss-visible-tooltip" ), 1500 );
		};

		field.select();

		// Browsers offer the clipboard to secure pages only.
		if ( navigator.clipboard ) {
			navigator.clipboard.writeText( field.value ).then( done, () => {} ); // Else the link stays selected
		} else if ( document.execCommand( "copy" ) ) {
			done();
		}
	};

	const clickToTweet = ( link ) => {
		const url = link.getAttribute( "href" );

		openWindow( url, 739, 253 );
		send( {
			action: "ss_ctt_clicked",
			ss_click_data: JSON.stringify( { post_id: readId( link.parentElement.dataset.ssPostId ), url } ),
			_ajax_nonce: settings.nonce,
		} );
	};

	// What a click on each of these does.
	const clicks = [
		[ shareButtons, share ],
		[ ".ss-ctt-wrapper a", clickToTweet ],
		[ "#ss-copy-popup .ss-copy-action .ss-button", copyLink ],
		[ ".ss-close-modal", hidePopup ],
		[ "#ss-share-hub > a", () => {} ],
		[ "#ss-floating-bar .ss-hide-floating-bar", () => one( "#ss-floating-bar" ).classList.toggle( "ss-hidden" ) ],
	];

	const onClick = ( event ) =>
		clicks.forEach( ( [ selector, action ] ) => {
			const target = event.target.closest( selector );
			if ( target ) {
				event.preventDefault();
				action( target );
			}
		} );

	// --- Counters ---------------------------------------------------------------------------------

	const updateShareCounts = () => {
		const postId = settings.post_id;

		if ( ! postId || Number( window.SocialSnapShareCacheExpired ) !== 1 ) {
			return;
		}

		send(
			{
				action: "ss_social_share_api_counts",
				socialsnap_data: JSON.stringify( {
					url: window.location.href,
					post_id: postId,
					networks: window.SocialSnapShareNetworks,
				} ),
				_ajax_nonce: settings.nonce,
			},
			( { result } ) => {
				Object.entries( result || {} ).forEach( ( [ network, count ] ) =>
					setHTML(
						`.ss-social-icons-container [data-ss-ss-network-id="${ network }"][data-ss-ss-post-id="${ postId }"] .ss-network-count`,
						count
					)
				);
				refreshTotal( postId );
			}
		);
	};

	const updateFollowCounts = () => {
		const counts = window.socialsnap_follow_counts;

		if ( ! counts ) {
			return;
		}

		Object.values( counts.networks ).forEach( ( network ) =>
			send(
				{
					action: "ss_sf_counts",
					sf_networks: JSON.stringify( { network } ),
					security: counts.security,
				},
				( { count } ) => {
					if ( count ) {
						const column = `.ss-follow-column[data-ss-sf-network-id="${ network }"]`;

						setHTML( `${ column } .ss-follow-network-count-number`, count );
						// Hidden while there was no number.
						document.querySelectorAll( `${ column } .ss-follow-network-count` ).forEach( ( element ) => ( element.style.display = "" ) );
					}
				}
			)
		);
	};

	const cacheShortLinks = () => {
		if ( window.SocialSnapUncachedBitlyLinks && window.SocialSnapUncachedBitlySecurity ) {
			send( {
				action: "ss_cache_links",
				ss_ls_arr: window.SocialSnapUncachedBitlyLinks,
				security: window.SocialSnapUncachedBitlySecurity,
			} );
		}
	};

	// --- Looks ------------------------------------------------------------------------------------

	// Makes room for the name and the count while the mouse is over a button.
	const revealLabels = () => {
		all( ".ss-reveal-label .ss-social-icons-container" ).forEach( ( row ) => {
			// The buttons need a moment to shrink.
			row.addEventListener( "mouseleave", () => {
				setTimeout( () => row.matches( ":hover" ) || row.style.removeProperty( "flex-wrap" ), 300 );
			} );
		} );

		all( ".ss-reveal-label .ss-social-icons-container > li > a" ).forEach( ( button ) => {
			const wrap = button.querySelector( ".ss-reveal-label-wrap" );
			if ( ! wrap ) {
				return;
			}

			const row = button.closest( ".ss-inline-share-wrapper:not(.ss-stretched-inline-content) .ss-social-icons-container" );

			button.addEventListener( "mouseenter", () => {
				// A button that grows must not move to another line, away from the mouse.
				if ( row ) {
					const lines = [ ...row.children ].filter( ( item ) => item.offsetWidth ).map( ( item ) => item.offsetTop );
					if ( new Set( lines ).size > 1 ) {
						return;
					}
					row.style.flexWrap = "nowrap";
				}

				const labels = all( ".ss-network-label, .ss-network-count", wrap );
				if ( ! labels.length ) {
					return;
				}

				const width = parseInt(
					labels.reduce( ( sum, label ) => {
						const { marginLeft, marginRight } = getComputedStyle( label );
						return sum + label.getBoundingClientRect().width + parseFloat( marginLeft ) + parseFloat( marginRight );
					}, 0 ),
					10
				);
				button.parentElement.style.flex = `${ 1 + width / button.getBoundingClientRect().width } 1 0%`;
				wrap.style.paddingRight = `${ width }px`;
			} );

			button.addEventListener( "mouseleave", () => {
				wrap.style.paddingRight = "0px";
				button.parentElement.removeAttribute( "style" );
			} );
		} );
	};

	// Pinterest's browser extension puts its own Save button in the top left corner of an image. It adds
	// that button to the page when the pointer is on an image for the first time.
	const makeRoomForPinterest = () => {
		if ( ! one( ".ss-top-left-on-media" ) ) {
			return;
		}

		const observer = new MutationObserver( () => {
			if ( one( 'body > [data-test-id="pinterest-save-button"]' ) ) {
				observer.disconnect();
				document.body.classList.add( "ss-with-pinterest-button" );
			}
		} );
		observer.observe( document.body, { childList: true } );
	};

	// Buttons on images: only on images that are large enough, also when an image loads later or changes its size.
	const showMediaButtons = ( image ) => {
		const buttons = image.closest( ".ss-on-media-container" ).querySelector( ".ss-on-media-wrapper" );
		const isSmall =
			image.offsetHeight < parseInt( settings.on_media_height, 10 ) ||
			image.offsetWidth < parseInt( settings.on_media_width, 10 );

		if ( buttons ) {
			buttons.style.display = isSmall || image.classList.contains( "skip-on-media" ) ? "none" : "block";
		}
	};
	const imageSizes = new ResizeObserver( ( images ) => images.forEach( ( { target } ) => showMediaButtons( target ) ) );

	const initMediaButtons = () =>
		all( "template.ss-on-media-template" ).forEach( ( template ) => {
			const image = template.parentElement.querySelector( "img" );
			template.replaceWith( template.content );
			if ( image ) {
				imageSizes.observe( image );
			}
		} );

	// The bar at the top or the bottom of the window.
	const initStickyBar = () => {
		const bar = one( "#ss-sticky-bar" );
		if ( ! bar ) {
			return () => {};
		}

		const body = document.body.style;
		const isBottom = bar.classList.contains( "ss-bottom-sticky-bar" );
		const afterScroll = parseInt( bar.dataset.afterscroll, 10 ) || 0;
		const height = () => `${ bar.getBoundingClientRect().height }px`;
		let onScroll = null;

		// Always there, or after some scrolling.
		const showAfterScroll = () => {
			if ( window.scrollY > afterScroll ) {
				bar.classList.remove( "ss-initially-hidden" );
				setTimeout( () => bar.classList.add( "ss-animated", "ss-visible" ), 70 );
				if ( isBottom ) {
					body.marginBottom = height();
				}
			} else {
				bar.classList.remove( "ss-animated", "ss-visible" );
				body.marginBottom = "";
			}
		};

		// There while no inline buttons are on the screen.
		const isOnScreen = ( el ) => {
			const { top, right, bottom, left } = el.getBoundingClientRect();
			const { clientWidth, clientHeight } = document.documentElement;
			return el.getClientRects().length > 0 && bottom >= 0 && right >= 0 && top <= clientHeight && left <= clientWidth;
		};
		const showWithoutInline = ( inline ) => {
			const hidden = inline.some( ( wrapper ) => all( ".ss-social-icons-container", wrapper ).some( isOnScreen ) );
			bar.classList.toggle( "ss-hidden", hidden );
			bar.classList.toggle( "ss-animated", ! hidden );
			if ( isBottom ) {
				body.marginBottom = hidden ? "" : height();
			}
		};

		const place = () => {
			onScroll = null;

			if ( ! bar.classList.contains( "ss-sync-inline" ) ) {
				if ( afterScroll ) {
					onScroll = showAfterScroll;
				} else if ( bar.classList.contains( "ss-top-sticky-bar" ) ) {
					body.marginTop = height();
				} else if ( isBottom ) {
					body.marginBottom = height();
				}
			} else if ( one( ".ss-inline-share-wrapper" ) ) {
				// The bar takes the place and the width of the inline buttons, if they all have the same.
				const own = all( ".ss-inline-share-wrapper", bar );
				const inline = all( ".ss-inline-share-wrapper" ).filter( ( wrapper ) => wrapper.parentElement !== bar );
				const boxes = inline.map( ( wrapper ) => wrapper.getBoundingClientRect() );
				const windowWidth = document.documentElement.clientWidth;
				const areAligned =
					boxes.length > 0 && boxes.every( ( box ) => box.left === boxes[ 0 ].left && box.width === boxes[ 0 ].width );

				own.forEach( ( wrapper ) => {
					wrapper.classList.add( "ss-sticky-bar-as-inline" );
					wrapper.removeAttribute( "style" );
					if ( areAligned && windowWidth > 700 ) {
						wrapper.style.width = `${ boxes[ 0 ].width }px`;
						wrapper.style.left = `${ boxes[ 0 ].left + window.scrollX }px`;
						wrapper.style.padding = "0px";
					}
				} );

				if ( areAligned ) {
					onScroll = windowWidth > 700 ? () => showWithoutInline( inline ) : () => bar.classList.add( "ss-animated" );
				}
			}

			if ( onScroll ) {
				onScroll();
			}
		};

		window.addEventListener( "scroll", throttle( () => onScroll && onScroll() ), { passive: true } );
		place();
		return place;
	};

	// --- Start ------------------------------------------------------------------------------------

	const ready = () => {
		initMediaButtons();
		makeRoomForPinterest();
		// The Content Locker shows more of the post after its page has loaded.
		document.addEventListener( "socialsnap_locker_unlocked", initMediaButtons );

		// Not every browser has a share menu.
		if ( ! navigator.share ) {
			all( ".ss-native-color" ).forEach( ( button ) => button.parentElement.remove() );
		}

		revealLabels();
		const placeStickyBar = initStickyBar();
		initCounts();

		document.body.addEventListener( "click", onClick );

		// A click next to the window closes it, unless it began in the window, as when selecting the typed
		// text. Not on the body, because phones don't tell it about clicks on something without a function.
		all( ".ss-popup-overlay" ).forEach( ( overlay ) => {
			let pressed;
			overlay.addEventListener( "pointerdown", ( { target } ) => {
				pressed = target;
			} );
			overlay.addEventListener( "click", ( { target } ) => {
				if ( target === overlay && pressed === overlay ) {
					hidePopup();
				}
			} );
		} );
		all( searchField ).forEach( ( field ) => {
			field.addEventListener( "input", () => filterNetworks( field ) );
			field.addEventListener( "keydown", onSearchKey );
		} );

		let resized;
		window.addEventListener( "resize", () => {
			clearTimeout( resized );
			resized = setTimeout( () => {
				placeStickyBar();
			}, 100 );
		} );
	};

	// The counts beside the page take their color from what is behind them (count-for-any-background in
	// the styles). When the bar or an element around it is see-through, has a filter or keeps its fade-in,
	// the browser hides the page from them, and they would disappear. They get their plain color then.
	const effects = [ "opacity", "filter", "backdropFilter", "clipPath", "maskImage", "mixBlendMode" ];
	const hidesPage = ( el ) => {
		const style = getComputedStyle( el );
		return (
			effects.some( ( name ) => style[ name ] && ! [ "1", "none", "normal" ].includes( style[ name ] ) ) ||
			/opacity|filter|clip-path|mask|blend/.test( style.willChange ) ||
			el
				.getAnimations()
				.some( ( { effect } ) => effect.getKeyframes().some( ( frame ) => effects.some( ( name ) => name in frame ) ) )
		);
	};
	const initCounts = () => {
		if ( ! one( "#ss-floating-bar .ss-total-counter, #ss-share-hub .ss-total-counter" ) ) {
			return;
		}
		// Themes that open pages without a reload replace them.
		const getBars = () => [ "ss-floating-bar", "ss-share-hub" ].map( ( id ) => document.getElementById( id ) ).filter( Boolean );
		// On the root element these effects hide nothing.
		const isPageHidden = ( el ) => el !== document.documentElement && ( hidesPage( el ) || isPageHidden( el.parentElement ) );
		const checkCounts = throttle( () =>
			getBars().forEach( ( bar ) => bar.classList.toggle( "ss-plain-count", isPageHidden( bar ) ) )
		);
		checkCounts();
		window.addEventListener( "load", checkCounts );
		// Preloaders show the page with a class or a style.
		const watch = new MutationObserver( checkCounts );
		[ document.documentElement, document.body ].forEach( ( el ) =>
			watch.observe( el, { attributeFilter: [ "class", "style" ] } )
		);
		[ "animationstart", "animationend", "transitionrun", "transitionend" ].forEach( ( name ) =>
			document.addEventListener( name, ( { target } ) => {
				if ( getBars().some( ( bar ) => target.contains( bar ) ) ) {
					checkCounts();
				}
			} )
		);
	};

	const load = () => {
		all( ".ss-animate-entrance" ).forEach( ( el ) => el.classList.add( "ss-animated" ) );

		// What the visitor sees comes first.
		setTimeout( () => {
			updateShareCounts();
			updateFollowCounts();
			cacheShortLinks();
		}, 250 );
	};

	// Speed plugins may load this script late.
	if ( document.readyState === "loading" ) {
		document.addEventListener( "DOMContentLoaded", ready );
	} else {
		ready();
	}
	if ( document.readyState === "complete" ) {
		load();
	} else {
		window.addEventListener( "load", load );
	}
}() );
