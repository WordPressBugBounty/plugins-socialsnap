<?php
/**
 * Handles plugin installation upon activation.
 *
 * @package    Social Snap
 * @author     Social Snap
 * @since      1.0.0
 * @license    GPL-3.0+
 * @copyright  Copyright (c) 2019, Social Snap LLC
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
class SocialSnap_Install {

	/**
	 * Primary class constructor.
	 *
	 * @since 1.0.0
	 */
	public function __construct() {

		// When activated, trigger install method.
		register_activation_hook( SOCIALSNAP_PLUGIN_FILE, array( $this, 'install' ) );

		// Updates do not run the activation hook.
		add_action( 'admin_init', array( $this, 'maybe_upgrade' ) );

		// Watch for new multisite blogs.
		add_action( 'wpmu_new_blog', array( $this, 'new_multisite_blog' ), 10, 6 );
	}

	/**
	 * Let's get the party started.
	 *
	 * @since 1.0.0
	 * @param boolean $network_wide Install on entire network.
	 */
	public function install( $network_wide = false ) {

		// Check if we are on multisite and network activating.
		if ( is_multisite() && $network_wide ) {

			// Multisite - go through each subsite and run the installer.
			if ( function_exists( 'get_sites' ) && class_exists( 'WP_Site_Query' ) ) {

				// WP 4.6+.
				$sites = get_sites( array( 'number' => 0 ) );

				foreach ( $sites as $site ) {

					switch_to_blog( $site->blog_id );
					$this->run_install();
					restore_current_blog();
				}
			} else {

				$sites = wp_get_sites( array( 'limit' => 0 ) ); // phpcs:ignore

				foreach ( $sites as $site ) {

					switch_to_blog( $site['blog_id'] );
					$this->run_install();
					restore_current_blog();
				}
			}
		} else {

			// Normal single site.
			$this->run_install();
		}

		// Abort so we only set the transient for single site installs.
		if ( is_network_admin() || isset( $_GET['activate-multi'] ) ) { // phpcs:ignore
			return;
		}

		// Set our welcome redirect transient.
		set_site_transient( 'socialsnap_activation_redirect', true, 30 );
	}

	/**
	 * Run the actual installer.
	 *
	 * @since 1.0.0
	 */
	public function run_install() {

		$socialsnap_install        = new stdClass();
		$socialsnap_install->stats = new SocialSnap_Stats();

		$socialsnap_install->stats->create_table();

		// Hook for Pro users.
		do_action( 'socialsnap_install' );

		// Set current version, to be referenced in future updates.
		update_option( 'socialsnap_version', SOCIALSNAP_VERSION );

		// Store the date when the initial activation was performed.
		$type      = class_exists( 'SocialSnap' ) ? 'lite' : 'pro';
		$activated = get_option( 'socialsnap_activated', array() );
		if ( empty( $activated[ $type ] ) ) {
			$activated[ $type ] = time();
			update_option( 'socialsnap_activated', $activated );
		}
	}

	/**
	 * After an update, bring the database table up to date.
	 *
	 * @since 1.6
	 */
	public function maybe_upgrade() {

		if ( SOCIALSNAP_VERSION === get_option( 'socialsnap_version' ) || ( defined( 'DOING_AJAX' ) && DOING_AJAX ) || ! current_user_can( 'activate_plugins' ) ) {
			return;
		}

		// Saved first, so that no other request starts the same change.
		update_option( 'socialsnap_version', SOCIALSNAP_VERSION );

		$stats = new SocialSnap_Stats();
		$stats->create_table();

		// Until 1.6 this could hold the plugin's details instead of the update.
		socialsnap_clear_update_cache();
	}

	/**
	 * When a new site is created in multisite, see if we are network activated,
	 * and if so run the installer.
	 *
	 * @since 1.0.0
	 * @param int    $blog_id
	 * @param int    $user_id
	 * @param string $domain
	 * @param string $path
	 * @param int    $site_id
	 * @param array  $meta
	 */
	public function new_multisite_blog( $blog_id, $user_id, $domain, $path, $site_id, $meta ) {

		if ( is_plugin_active_for_network( plugin_basename( SOCIALSNAP_PLUGIN_FILE ) ) ) {

			switch_to_blog( $blog_id );
			$this->run_install();
			restore_current_blog();
		}
	}
}
new SocialSnap_Install();
