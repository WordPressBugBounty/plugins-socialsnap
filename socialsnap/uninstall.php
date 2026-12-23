<?php
/**
 * Uninstall Social Snap.
 *
 * Deletes all the plugin data.
 *
 * @package    Social Snap
 * @author     Social Snap
 * @since      1.0.0
 * @license    GPL-3.0+
 * @copyright  Copyright (c) 2019, Social Snap LLC
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) || ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

// Load Social Snap file.
require_once 'socialsnap.php';

/**
 * Remove Social Snap data.
 *
 * @since 1.0.0
 */
function socialsnap_uninstall() {

	global $wpdb;

	/** Delete all the Plugin Options */
	delete_option( 'socialsnap_settings' );
	delete_option( 'socialsnap_settings_version' );
	delete_option( 'socialsnap_version' );
	delete_option( 'socialsnap_activated' );
	delete_option( 'socialsnap_bitly_access_token' );
	delete_option( 'socialsnap_bitly_user_data' );
	delete_option( 'socialsnap_bitly_username' );
	delete_option( 'socialsnap_cached_bitly_links' );
	delete_option( 'socialsnap_authorized_networks' );
	delete_option( 'socialsnap_follow_counts' );
	delete_option( 'socialsnap_authorized_networks' );
	delete_option( 'socialsnap_license_updates' );
	delete_option( 'socialsnap_license' );
	delete_option( 'socialsnap_rating' );
	delete_option( 'widget_socialsnap-ctt-widget' );
	delete_option( 'widget_socialsnap-social-followers-widget' );
	delete_option( 'widget_socialsnap-popular-posts-widget' );
	delete_site_transient( 'ss_facebook_token' );

	// Remove all database tables.
	$wpdb->query( 'DROP TABLE IF EXISTS ' . $wpdb->prefix . 'socialsnap_stats' );

	$wpdb->query( "DELETE FROM $wpdb->options WHERE option_name LIKE 'socialsnap\_share\_count\_%'" );
	$wpdb->query( "DELETE FROM $wpdb->options WHERE option_name LIKE 'socialsnap\_homepage\_share\_count\_%'" );
	$wpdb->query( "DELETE FROM $wpdb->options WHERE option_name LIKE 'socialsnap\_homepage\_click\_share\_count\_%'" );
	$wpdb->query( "DELETE FROM $wpdb->options WHERE option_name LIKE 'socialsnap\_follow\_count\_%'" );
	$wpdb->query( "DELETE FROM $wpdb->options WHERE option_name LIKE '\_socialsnap\_addons%'" );
	$wpdb->query( "DELETE FROM $wpdb->options WHERE option_name LIKE 'widget\_socialsnap-popular-posts-widget%'" );

	// Remove post meta.
	$wpdb->query( "DELETE FROM $wpdb->postmeta WHERE meta_key LIKE 'ss\_view\_count'" );
	$wpdb->query( "DELETE FROM $wpdb->postmeta WHERE meta_key LIKE 'ss\_ss\_share\_count\_%'" );
	$wpdb->query( "DELETE FROM $wpdb->postmeta WHERE meta_key LIKE 'ss\_ss\_click\_share\_count\_%'" );
	$wpdb->query( "DELETE FROM $wpdb->postmeta WHERE meta_key LIKE 'ss\_total\_share\_count'" );
	$wpdb->query( "DELETE FROM $wpdb->postmeta WHERE meta_key LIKE 'ss\_bitly\_link'" );
	$wpdb->query( "DELETE FROM $wpdb->postmeta WHERE meta_key LIKE 'ss\_smt\_title'" );
	$wpdb->query( "DELETE FROM $wpdb->postmeta WHERE meta_key LIKE 'ss\_smt\_description'" );
	$wpdb->query( "DELETE FROM $wpdb->postmeta WHERE meta_key LIKE 'ss\_smt\_image'" );
	$wpdb->query( "DELETE FROM $wpdb->postmeta WHERE meta_key LIKE 'ss\_share\_recovery\_url'" );
	$wpdb->query( "DELETE FROM $wpdb->postmeta WHERE meta_key LIKE 'ss\_social\_share\_disable'" );

	foreach ( array( 'socialsnap_share_count_timestamp', 'ss_ss_custom_tweet', 'ss_ss_button_target', 'ss_ss_button_target_editor', 'ss_smt_video', 'ss_image_pinterest', 'ss_pinterest_description', 'ss_no_pin' ) as $meta_key ) {
		delete_post_meta_by_key( $meta_key );
	}

	delete_metadata( 'user', 0, 'ss_twitter_author', '', true );
	delete_metadata( 'user', 0, 'ss_facebook_author', '', true );

	// Remove any transients we've left behind.
	$wpdb->query( "DELETE FROM $wpdb->options WHERE option_name LIKE '\_transient\_socialsnap\_%'" );
	$wpdb->query( "DELETE FROM $wpdb->options WHERE option_name LIKE '\_site\_transient\_socialsnap\_%'" );
	$wpdb->query( "DELETE FROM $wpdb->options WHERE option_name LIKE '\_transient\_timeout\_socialsnap\_%'" );
	$wpdb->query( "DELETE FROM $wpdb->options WHERE option_name LIKE '\_site\_transient\_timeout\_socialsnap\_%'" );
}

/**
 * Check if the owner of the current site chose to delete the data.
 * The settings are read here because the plugin is not running at this point.
 *
 * @since 1.6
 * @return bool
 */
function socialsnap_uninstall_enabled() {

	$settings = get_option( 'socialsnap_settings' );

	return is_array( $settings ) && ! empty( $settings['ss_uninstall_delete'] );
}

/**
 * Check if another copy of Social Snap is installed (the free or a paid one).
 * It uses the same data, so the data has to stay.
 *
 * @since 1.6
 * @return bool
 */
function socialsnap_uninstall_other_copy() {

	$copies = glob( WP_PLUGIN_DIR . '/*/socialsnap.php' );
	$copies = is_array( $copies ) ? $copies : array();

	foreach ( $copies as $copy ) {
		if ( basename( dirname( $copy ) ) !== basename( dirname( WP_UNINSTALL_PLUGIN ) ) ) {
			return true;
		}
	}

	return false;
}

if ( ! socialsnap_uninstall_other_copy() ) {

	// Check if we are on multisite.
	if ( function_exists( 'is_multisite' ) && is_multisite() ) {

		// Multisite - go through each subsite and run the uninstaller.
		if ( function_exists( 'get_sites' ) && class_exists( 'WP_Site_Query' ) ) {

			$sites = get_sites( array( 'number' => 0 ) );

			foreach ( $sites as $site ) {
				switch_to_blog( $site->blog_id );
				if ( socialsnap_uninstall_enabled() ) {
					socialsnap_uninstall();
				}
				restore_current_blog();
			}
		} else {

			$sites = wp_get_sites( array( 'limit' => 0 ) ); // phpcs:ignore

			foreach ( $sites as $site ) {
				switch_to_blog( $site['blog_id'] );
				if ( socialsnap_uninstall_enabled() ) {
					socialsnap_uninstall();
				}
				restore_current_blog();
			}
		}
	} elseif ( socialsnap_uninstall_enabled() ) {
		// Normal single site.
		socialsnap_uninstall();
	}

	// Clear any cached data that has been removed.
	wp_cache_flush();
}
