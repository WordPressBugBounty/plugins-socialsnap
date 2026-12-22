<?php
/**
 * Share Actions.
 *
 * @package    Social Snap
 * @author     Social Snap
 * @since      1.2.0
 * @license    GPL-3.0+
 * @copyright  Copyright (c) 2021, Social Snap LLC
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Exit if accessed directly
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Update share network click counter for a post/page.
 * Cache the values to post meta.
 *
 * @since 1.0.0
 */
function socialsnap_update_share_count_click() {

	// Security check.
	if ( ! isset( $_POST['nonce'] ) ) {
		wp_send_json_error();
	}

	$nonce = sanitize_text_field( wp_unslash( $_POST['nonce'] ) );

	$nonce_verified = wp_verify_nonce( $nonce, 'socialsnap-nonce' );

	if ( false === $nonce_verified ) {
		wp_send_json_error();
	}

	// Data is required.
	if ( ! isset( $_POST['ss_click_data'] ) ) {
		wp_send_json_error();
	}

	// Parse data.
	$click_data = str_replace( '\\', '', sanitize_text_field( $_POST['ss_click_data'] ) );
	$click_data = json_decode( $click_data, true );

	if ( ! is_array( $click_data ) ) {
		wp_send_json_error();
	}

	// Sanitize data.
	$network = isset( $click_data['network'] ) ? sanitize_key( $click_data['network'] ) : '';
	$post_id = isset( $click_data['post_id'] ) ? intval( $click_data['post_id'] ) : 0;

	// Only allow a real share network (plus the "heart" like button). This keeps
	// the network out of the option/meta key below from being attacker chosen.
	$allowed_networks   = array_keys( socialsnap_get_social_share_networks() );
	$allowed_networks[] = 'heart';

	if ( ! in_array( $network, $allowed_networks, true ) ) {
		wp_send_json_error();
	}

	// The counter is stored for the homepage (-1) or a single published post.
	// Reject anything else so counts can't be written to arbitrary IDs.
	if ( -1 !== $post_id && 'publish' !== get_post_status( $post_id ) ) {
		wp_send_json_error();
	}

	// Rebuild the payload from validated values only; never pass through
	// attacker controlled extras such as ip_address or count.
	$click_data = array(
		'network'  => $network,
		'post_id'  => $post_id,
		'type'     => 'heart' === $network ? 'like' : 'share',
		'location' => isset( $click_data['location'] ) ? sanitize_text_field( $click_data['location'] ) : '',
		'url'      => isset( $click_data['url'] ) && is_string( $click_data['url'] ) ? esc_url_raw( $click_data['url'] ) : '',
	);

	// Add to Stats DB. This function will validate and sanitize data.
	$share_count = socialsnap_add_to_stats_db( $click_data );

	if ( is_null( $share_count ) ) {
		wp_send_json_error();
	}

	// Store new share count values.
	if ( -1 == $post_id ) {
		update_option( 'socialsnap_homepage_click_share_count_' . $network, $share_count );
	} else {
		update_post_meta( $post_id, 'ss_ss_click_share_count_' . $network, $share_count );
	}

	wp_send_json_success();
}
add_action( 'wp_ajax_ss_social_share_clicks', 'socialsnap_update_share_count_click' );
add_action( 'wp_ajax_nopriv_ss_social_share_clicks', 'socialsnap_update_share_count_click' );
