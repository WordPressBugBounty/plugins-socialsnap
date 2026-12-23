<?php
/**
 * The blocks: Click to Tweet, Social Share and Social Follow.
 *
 * Each block has a folder with its block.json. The editor's side is in
 * assets/js/dev/blocks, and the page's side in the class of each feature.
 *
 * @package    Social Snap
 * @author     Social Snap
 * @since      1.6
 * @license    GPL-3.0+
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the blocks and gives the editor what it needs.
 *
 * @since 1.6
 */
class SocialSnap_Blocks {

	/**
	 * Primary class constructor.
	 *
	 * @since 1.6
	 */
	public function __construct() {

		add_action( 'init', array( $this, 'register' ) );
		add_filter( 'block_categories_all', array( $this, 'add_category' ) );
		add_filter( 'render_block_data', array( $this, 'read_old_attributes' ) );
		add_action( 'enqueue_block_editor_assets', array( $this, 'editor_data' ) );
		add_filter( 'rest_request_before_callbacks', array( $this, 'prepare_preview' ), 10, 3 );
	}

	/**
	 * Register the blocks.
	 *
	 * @since 1.6
	 */
	public function register() {

		wp_register_script(
			'socialsnap-block-editor-js',
			SOCIALSNAP_PLUGIN_URL . 'assets/js/admin-block-editor.js',
			array( 'wp-block-editor', 'wp-blocks', 'wp-components', 'wp-element', 'wp-i18n', 'wp-server-side-render' ),
			SOCIALSNAP_VERSION,
			true
		);

		wp_set_script_translations( 'socialsnap-block-editor-js', 'socialsnap', SOCIALSNAP_PLUGIN_DIR . 'languages' );

		wp_register_style(
			'socialsnap-block-editor-style',
			SOCIALSNAP_PLUGIN_URL . 'assets/css/admin-block-editor.css',
			array( 'wp-edit-blocks' ),
			SOCIALSNAP_VERSION
		);

		$callbacks = array(
			'click-to-tweet' => array( socialsnap_click_to_tweet(), 'block_editor_click_to_tweet' ),
			'social-share'   => array( socialsnap_social_share(), 'block_editor_social_share' ),
			'social-follow'  => array( socialsnap_social_follow(), 'block_editor_social_follow' ),
		);

		foreach ( $callbacks as $name => $callback ) {
			register_block_type( __DIR__ . '/' . $name, array( 'render_callback' => $callback ) );
		}
	}

	/**
	 * Add a group for the blocks to the inserter.
	 *
	 * @since 1.6
	 * @param array $categories Block categories.
	 * @return array
	 */
	public function add_category( $categories ) {

		$categories[] = array(
			'slug'  => 'socialsnap',
			'title' => 'Social Snap',
		);

		return $categories;
	}

	/**
	 * Until 1.6, Click to Tweet kept its design in "style", which WordPress uses
	 * for spacing. The editor renames it once the post is saved again.
	 *
	 * @since 1.6
	 * @param array $block A block of the post.
	 * @return array
	 */
	public function read_old_attributes( $block ) {

		if ( 'socialsnap/click-to-tweet' === $block['blockName'] && isset( $block['attrs']['style'] ) && is_scalar( $block['attrs']['style'] ) ) {
			$block['attrs']['design'] = (string) $block['attrs']['style'];
			unset( $block['attrs']['style'] );
		}

		return $block;
	}

	/**
	 * Data for the editor.
	 *
	 * @since 1.6
	 */
	public function editor_data() {

		$share_networks = array_keys( (array) socialsnap_settings( 'ss_social_share_networks' ) );
		$profiles       = (array) socialsnap_social_follow()->get_configured_networks( array() );
		$icons          = socialsnap()->icons->get_all_svg_icons();
		$names          = socialsnap_get_social_share_networks() + socialsnap_get_social_follow_networks();

		wp_localize_script(
			'socialsnap-block-editor-js',
			'socialsnap_block_editor',
			array(
				'share_networks'         => socialsnap_get_social_share_networks(),
				'share_networks_default' => array_values( array_intersect( $share_networks, array_keys( socialsnap_get_social_share_networks() ) ) ),
				'follow_networks'        => socialsnap_get_social_follow_networks(),
				'follow_profiles'        => array_values( array_diff( array_keys( $profiles ), array( 'order' ) ) ),
				'follow_settings_url'    => current_user_can( 'manage_options' ) ? admin_url( 'admin.php?page=socialsnap-settings#ss_social_follow-ss' ) : '',
				'icons'                  => array_intersect_key( $icons, $names ),
				'ctt'                    => array(
					'design' => (string) socialsnap_settings( 'ss_ctt_preview_style' ),
					'link'   => (bool) socialsnap_settings( 'ss_ctt_include_link' ),
					'via'    => (bool) socialsnap_settings( 'ss_ctt_include_via' ),
					'user'   => (string) apply_filters( 'socialsnap_sanitize_username', socialsnap_settings( 'ss_twitter_username' ) ),
				),
				'is_pro'                 => (bool) socialsnap()->pro,
			)
		);
	}

	/**
	 * The editor's previews come from the REST API, where the page's own setup
	 * of the buttons doesn't happen.
	 *
	 * @since 1.6
	 * @param mixed           $response Response so far.
	 * @param array           $handler  Route handler.
	 * @param WP_REST_Request $request  Request.
	 * @return mixed
	 */
	public function prepare_preview( $response, $handler, $request ) {

		if ( 0 === strpos( $request->get_route(), '/wp/v2/block-renderer/socialsnap/' ) ) {

			$share = socialsnap_social_share();
			$share->init();
			socialsnap_social_follow()->init();

			add_filter( 'socialsnap_display_position_classes', array( $share, 'get_display_position_classes' ), 10, 3 );
		}

		return $response;
	}

	/**
	 * Put what WordPress adds to a block (classes, spacing) on its outer element.
	 *
	 * @since 1.6
	 * @param string $html         The block's HTML. Starts with a div.
	 * @param string $button_color Color of the buttons, instead of each network's.
	 * @param string $icon_color   Color of the icons and texts on the buttons.
	 * @return string
	 */
	public static function wrap( $html, $button_color = '', $icon_color = '' ) {

		$html = trim( (string) $html );

		if ( ! preg_match( '/^<div(?: class="([^"]*)")?/', $html, $start ) ) {
			return $html;
		}

		$class = isset( $start[1] ) ? array( $start[1] ) : array();
		$style = '';
		$color = '/^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([0-9a-z.,%\s\/]+\)|var\(--wp--[a-z0-9-]+\))$/i';

		if ( $button_color && preg_match( $color, $button_color ) ) {
			$class[] = 'ss-custom-button-color';
			$style  .= '--ss-custom-button-color:' . $button_color . ';';
		}

		if ( $icon_color && preg_match( $color, $icon_color ) ) {
			$class[] = 'ss-custom-icon-color';
			$style  .= '--ss-custom-icon-color:' . $icon_color . ';';
		}

		$attributes = get_block_wrapper_attributes(
			array_filter(
				array(
					'class' => implode( ' ', $class ),
					'style' => $style,
				)
			)
		);

		return '<div ' . $attributes . substr( $html, strlen( $start[0] ) );
	}
}
new SocialSnap_Blocks();
