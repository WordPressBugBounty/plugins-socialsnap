/**
 * The few DOM helpers that the admin scripts share: window.socialsnapDom.
 *
 * $( selector ) returns a list of elements with chainable methods. Selectors are the browser's own
 * (no ":visible" or ":eq()"), and events are real DOM events.
 */
window.socialsnapDom = ( function() {
	"use strict";

	const stored = new WeakMap(); // Values set with .data()
	const listeners = new WeakMap(); // For .off()

	const words = ( text ) => ( text || "" ).split( /\s+/ ).filter( Boolean );
	const isShown = ( el ) => el.getClientRects().length > 0;
	const camelCase = ( name ) => name.replace( /-([a-z])/g, ( match, letter ) => letter.toUpperCase() );

	// "5" is a number, "true" a boolean and "[1]" a list, but "05" and "1e3" stay text.
	const readValue = ( text ) => {
		if ( text === "true" || text === "false" ) {
			return text === "true";
		}
		if ( text === "null" ) {
			return null;
		}
		if ( text !== "" && String( Number( text ) ) === text ) {
			return Number( text );
		}
		if ( /^(\{[^]*\}|\[[^]*\])$/.test( text ) ) {
			return JSON.parse( text );
		}
		return text;
	};

	const parse = ( html ) => {
		const template = document.createElement( "template" );
		template.innerHTML = html;
		return [ ...template.content.childNodes ];
	};

	const toNodes = ( content ) => {
		if ( typeof content === "string" ) {
			return parse( content );
		}
		return content instanceof Node ? [ content ] : [ ...content ];
	};

	// The display that an element has without any styles.
	const defaultDisplay = ( el ) => {
		const probe = document.body.appendChild( document.createElement( el.nodeName ) );
		const { display } = getComputedStyle( probe );
		probe.remove();
		return display === "none" ? "block" : display;
	};

	const hide = ( el ) => {
		if ( el.style.display !== "none" ) {
			stored.set( el, { ...stored.get( el ), "ss-display": el.style.display } );
			el.style.display = "none";
		}
	};

	const show = ( el ) => {
		if ( el.style.display === "none" ) {
			el.style.display = ( stored.get( el ) || {} )[ "ss-display" ] || "";
		}
		if ( el.style.display === "" && el.isConnected && getComputedStyle( el ).display === "none" ) {
			el.style.display = defaultDisplay( el );
		}
	};

	// Opens or closes an element by changing its height.
	const slide = ( el, open, duration ) => {
		el.getAnimations().forEach( ( animation ) => animation.cancel() ); // The user may click fast
		if ( open === isShown( el ) ) {
			return;
		}
		if ( open ) {
			show( el );
		}
		const { height, paddingTop, paddingBottom } = getComputedStyle( el );
		const full = { height, paddingTop, paddingBottom, overflow: "hidden" };
		const closed = { height: 0, paddingTop: 0, paddingBottom: 0, overflow: "hidden" };
		const animation = el.animate( open ? [ closed, full ] : [ full, closed ], { duration } );
		if ( ! open ) {
			animation.onfinish = () => hide( el );
		}
	};

	class List extends Array {

		// Methods such as map() and filter() return normal arrays.
		static get [ Symbol.species ]() {
			return Array;
		}

		each( callback ) {
			this.slice().every( ( el, index ) => callback.call( el, index, el ) !== false );
			return this;
		}

		// --- Finding elements -----------------------------------------------------------------------

		collect( callback ) {
			return $( [ ...new Set( this.flatMap( ( el ) => callback( el ) || [] ) ) ] );
		}

		find( selector ) {
			return this.collect( ( el ) => [ ...el.querySelectorAll( selector ) ] );
		}

		parent() {
			return this.collect( ( el ) => el.parentElement );
		}

		closest( selector ) {
			return this.collect( ( el ) => el.closest( selector ) );
		}

		children() {
			return this.collect( ( el ) => [ ...el.children ] );
		}

		siblings( selector ) {
			return this.collect( ( el ) =>
				[ ...el.parentElement.children ].filter( ( other ) => other !== el && ( ! selector || other.matches( selector ) ) )
			);
		}

		next( selector ) {
			return this.collect( ( el ) => {
				const next = el.nextElementSibling;
				return next && ( ! selector || next.matches( selector ) ) ? next : null;
			} );
		}

		visible() {
			return $( this.filter( isShown ) );
		}

		is( selector ) {
			return this.some( ( el ) => el.matches( selector ) );
		}

		// --- Classes, attributes and values -----------------------------------------------------------

		addClass( names ) {
			return this.each( ( i, el ) => el.classList.add( ...words( names ) ) );
		}

		removeClass( names ) {
			return this.each( ( i, el ) => {
				if ( names === undefined ) {
					el.removeAttribute( "class" );
				} else {
					el.classList.remove( ...words( names ) );
				}
			} );
		}

		toggleClass( names, on ) {
			return this.each( ( i, el ) => words( names ).forEach( ( name ) => el.classList.toggle( name, on ) ) );
		}

		hasClass( name ) {
			return this.some( ( el ) => el.classList.contains( name ) );
		}

		attr( name, value ) {
			if ( value === undefined ) {
				const text = this.length ? this[ 0 ].getAttribute( name ) : null;
				return text === null ? undefined : text;
			}
			return this.each( ( i, el ) => el.setAttribute( name, value ) );
		}

		removeAttr( name ) {
			return this.each( ( i, el ) => el.removeAttribute( name ) );
		}

		prop( name, value ) {
			return this.each( ( i, el ) => {
				el[ name ] = value;
			} );
		}

		data( name, value ) {
			if ( value !== undefined ) {
				return this.each( ( i, el ) => stored.set( el, { ...stored.get( el ), [ name ]: value } ) );
			}
			if ( ! this.length ) {
				return undefined;
			}
			const own = stored.get( this[ 0 ] );
			if ( own && name in own ) {
				return own[ name ];
			}
			const text = this[ 0 ].dataset[ camelCase( name ) ];
			return text === undefined ? undefined : readValue( text );
		}

		val( value ) {
			if ( value === undefined ) {
				return this.length ? this[ 0 ].value : undefined;
			}
			return this.each( ( i, el ) => {
				el.value = value;
			} );
		}

		html( value ) {
			if ( value === undefined ) {
				return this.length ? this[ 0 ].innerHTML : undefined;
			}
			return this.each( ( i, el ) => {
				el.innerHTML = value;
			} );
		}

		text( value ) {
			if ( value === undefined ) {
				return this.map( ( el ) => el.textContent ).join( "" );
			}
			return this.each( ( i, el ) => {
				el.textContent = value;
			} );
		}

		// The fields of a form, the way browsers send them.
		serialize() {
			const fields = new URLSearchParams();
			new FormData( this[ 0 ] ).forEach( ( value, name ) => {
				if ( typeof value === "string" ) {
					fields.append( name, value.replace( /\r?\n/g, "\r\n" ) );
				}
			} );
			return fields.toString();
		}

		// --- Size and visibility ----------------------------------------------------------------------

		// Numbers are pixels.
		css( styles, value ) {
			const all = typeof styles === "string" ? { [ styles ]: value } : styles;
			return this.each( ( i, el ) =>
				Object.entries( all ).forEach( ( [ name, style ] ) => {
					el.style[ camelCase( name ) ] = typeof style === "number" && name !== "opacity" ? style + "px" : style;
				} )
			);
		}

		outerHeight() {
			return this.length ? this[ 0 ].getBoundingClientRect().height : 0;
		}

		outerWidth( withMargin ) {
			if ( ! this.length ) {
				return 0;
			}
			const { marginLeft, marginRight } = getComputedStyle( this[ 0 ] );
			const margin = withMargin ? parseFloat( marginLeft ) + parseFloat( marginRight ) : 0;
			return this[ 0 ].getBoundingClientRect().width + margin;
		}

		show() {
			return this.each( ( i, el ) => show( el ) );
		}

		hide() {
			return this.each( ( i, el ) => hide( el ) );
		}

		toggle( on ) {
			return on ? this.show() : this.hide();
		}

		slideUp( duration ) {
			return this.each( ( i, el ) => slide( el, false, duration ) );
		}

		slideDown( duration ) {
			return this.each( ( i, el ) => slide( el, true, duration ) );
		}

		slideToggle( duration ) {
			return this.each( ( i, el ) => slide( el, ! isShown( el ), duration ) );
		}

		fadeIn( duration ) {
			this.show();
			return this.each( ( i, el ) => el.animate( { opacity: [ 0, 1 ] }, { duration } ) );
		}

		// --- Changing the page ------------------------------------------------------------------------

		append( content ) {
			return this.each( ( i, el ) => el.append( ...toNodes( content ) ) );
		}

		prepend( content ) {
			return this.each( ( i, el ) => el.prepend( ...toNodes( content ) ) );
		}

		appendTo( target ) {
			$( target ).append( this );
			return this;
		}

		replaceWith( content ) {
			return this.each( ( i, el ) => el.replaceWith( ...toNodes( content ) ) );
		}

		remove() {
			return this.each( ( i, el ) => el.remove() );
		}

		// --- Events -----------------------------------------------------------------------------------

		// on( events, handler ), or on( events, selector, handler ) for elements inside, also those added
		// later. A handler that returns false cancels the event.
		on( events, selector, handler ) {
			if ( typeof selector === "function" ) {
				handler = selector;
				selector = null;
			}
			return this.each( ( i, el ) =>
				words( events ).forEach( ( type ) => {
					const enter = type === "mouseenter" || type === "mouseleave";
					const listener = ( event ) => {
						let target = el;
						if ( selector ) {
							const from = event.target;
							target = from.closest && from.closest( selector );
							if ( ! target || target === el || ! el.contains( target ) ) {
								return;
							}
							// Moving inside the element is neither entering nor leaving it.
							if ( enter && target.contains( event.relatedTarget ) ) {
								return;
							}
						}
						if ( handler.call( target, event ) === false ) {
							event.preventDefault();
							event.stopPropagation();
						}
					};
					const real = enter && selector ? { mouseenter: "mouseover", mouseleave: "mouseout" }[ type ] : type;
					// These don't bubble, but can be caught on their way down.
					el.addEventListener( real, listener, Boolean( selector ) && type === "focus" );
					listeners.set( el, [ ...( listeners.get( el ) || [] ), { type, handler, listener } ] );
				} )
			);
		}

		off( type, handler ) {
			return this.each( ( i, el ) => {
				const matches = ( one ) => one.type === type && one.handler === handler;
				const all = listeners.get( el ) || [];
				all.filter( matches ).forEach( ( { listener } ) => el.removeEventListener( type, listener ) );
				listeners.set( el, all.filter( ( one ) => ! matches( one ) ) );
			} );
		}

		trigger( type ) {
			return this.each( ( i, el ) => {
				if ( typeof el[ type ] === "function" ) {
					el[ type ](); // click, focus, select
				} else {
					el.dispatchEvent( new Event( type, { bubbles: true, cancelable: true } ) );
				}
			} );
		}

		// Lets the user drag the elements of a list or a grid into another order. onChange gets the old and
		// the new position.
		sortable( onChange ) {
			return this.each( ( i, list ) => {
				let row, from;
				const position = () => [ ...list.children ].indexOf( row );

				// Fields and links in a row keep their own behavior.
				list.addEventListener( "pointerdown", ( { target } ) => {
					const item = [ ...list.children ].find( ( child ) => child.contains( target ) );
					if ( item && item.matches( "[data-id]" ) ) {
						item.draggable = ! target.closest( "input, textarea, select, button" );
						item.querySelectorAll( "a, img" ).forEach( ( el ) => {
							el.draggable = false;
						} );
					}
				} );
				list.addEventListener( "dragstart", ( event ) => {
					if ( event.target.parentElement !== list ) {
						return;
					}
					row = event.target;
					from = position();
					event.dataTransfer.effectAllowed = "move";
					event.dataTransfer.setData( "text/plain", "" ); // Firefox needs it
					setTimeout( () => row && row.classList.add( "ss-dragged" ) );
				} );
				list.addEventListener( "dragover", ( event ) => {
					if ( ! row ) {
						return;
					}
					event.preventDefault();
					const over = [ ...list.children ].find( ( child ) => child.contains( event.target ) );
					if ( ! over || over === row || ! over.matches( "[data-id]" ) ) {
						return;
					}
					// In a grid, the element takes the place of the one under the pointer.
					const { top, height } = over.getBoundingClientRect();
					const isGrid = getComputedStyle( list ).display === "grid";
					const before = isGrid ? [ ...list.children ].indexOf( over ) < position() : event.clientY < top + height / 2;
					if ( before ? over.previousElementSibling !== row : over.nextElementSibling !== row ) {
						over[ before ? "before" : "after" ]( row );
					}
				} );
				list.addEventListener( "drop", ( event ) => row && event.preventDefault() );
				list.addEventListener( "dragend", () => {
					if ( ! row ) {
						return;
					}
					const to = position();
					row.classList.remove( "ss-dragged" );
					row.removeAttribute( "draggable" );
					row = null;
					if ( to !== from ) {
						onChange.call( list, from, to );
					}
				} );
			} );
		}
	}

	// $( selector ), $( element ), $( list of elements ), $( "<p>html</p>" ), or $( function ) for when the
	// page is ready.
	function $( what ) {
		if ( typeof what === "function" ) {
			if ( document.readyState === "loading" ) {
				document.addEventListener( "DOMContentLoaded", () => what() );
			} else {
				what();
			}
			return;
		}
		let elements = [];
		if ( typeof what === "string" ) {
			elements = what.trim()[ 0 ] === "<" ? parse( what ) : document.querySelectorAll( what );
		} else if ( what === window || what instanceof Node ) {
			elements = [ what ];
		} else if ( what ) {
			elements = what;
		}
		const list = new List();
		list.push( ...elements );
		return list;
	}

	// Lists and objects become name[0], name[key] and so on, as PHP reads them.
	const addParams = ( params, name, value ) => {
		if ( value && typeof value === "object" ) {
			Object.entries( value ).forEach( ( [ key, inner ] ) =>
				addParams( params, name + "[" + ( Array.isArray( value ) && typeof inner !== "object" ? "" : key ) + "]", inner )
			);
		} else {
			params.append( name, value === undefined || value === null ? "" : value );
		}
	};

	// Sends data to the server. Resolves to { ok, body }, also when the request failed.
	$.request = async ( url, data ) => {
		let body = data;
		if ( ! ( data instanceof FormData ) ) {
			body = new URLSearchParams();
			Object.entries( data ).forEach( ( [ name, value ] ) => addParams( body, name, value ) );
		}
		try {
			const response = await fetch( url, { method: "POST", credentials: "same-origin", body } );
			const text = await response.text();
			let answer = text;
			try {
				answer = JSON.parse( text );
			} catch ( error ) {} // Not JSON
			return { ok: response.ok, body: answer };
		} catch ( error ) {
			return { ok: false, body: null };
		}
	};

	// The same, but only calls back when it worked.
	$.post = ( url, data, callback ) =>
		$.request( url, data ).then( ( { ok, body } ) => {
			if ( ok && callback ) {
				callback( body );
			}
		} );

	// Calls back when the user is done resizing the window.
	$.onResize = ( callback ) => {
		let timer;
		window.addEventListener( "resize", () => {
			clearTimeout( timer );
			timer = setTimeout( callback, 100 );
		} );
	};

	return $;
}() );
