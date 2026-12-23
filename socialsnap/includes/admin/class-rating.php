<?php
/**
 * Ask for some love.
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

class SocialSnap_Rating {

	/**
	 * Where people write a review.
	 *
	 * @since 1.7.1
	 */
	const REVIEWS = 'https://wordpress.org/support/plugin/socialsnap/reviews/#new-post';

	/**
	 * Primary class constructor.
	 *
	 * @since 1.0.0
	 */
	public function __construct() {

		// Ask for a review: under the header of our pages, in the bottom bar of the settings page, and
		// in a notice of WordPress.
		add_action( 'in_admin_header', array( $this, 'admin_header' ), 110 );
		add_action( 'admin_notices', array( $this, 'admin_notice' ) );
		add_action( 'wp_ajax_socialsnap_review_answered', array( $this, 'save_answer' ) );

		// Admin footer text.
		add_filter( 'update_footer', array( $this, 'filter_update_footer' ), 999 );
		add_filter( 'admin_footer_text', array( $this, 'filter_admin_footer_text' ), 999 );
	}

	/**
	 * Check if we can ask for a review: only people who manage Social Snap, once it had time to be
	 * useful, and never again after an answer.
	 *
	 * @since 1.7.1
	 * @return bool
	 */
	public static function can_ask() {

		$rating = (array) get_option( 'socialsnap_rating', array() );

		// The transient is the answer to the request of the versions before 1.1.7.
		if ( ! empty( $rating['answered'] ) || get_site_transient( 'socialsnap_notice_request-review-notice' ) ) {
			return false;
		}

		if ( socialsnap_settings( 'ss_remove_notices' ) || ! current_user_can( apply_filters( 'socialsnap_manage_cap', 'manage_options' ) ) ) {
			return false;
		}

		$activated = array_filter( array_map( 'intval', (array) get_option( 'socialsnap_activated', array() ) ) );
		$can_ask   = $activated && min( $activated ) < time() - 3 * WEEK_IN_SECONDS;

		/**
		 * Filter if Social Snap asks for a review.
		 *
		 * @since 1.7.1
		 * @param bool $can_ask True when Social Snap was first activated three weeks ago or earlier.
		 */
		return (bool) apply_filters( 'socialsnap_ask_for_review', $can_ask );
	}

	/**
	 * Ask on our pages. The settings page has it in its bottom bar.
	 *
	 * @since 1.7.1
	 */
	public function admin_header() {

		$page = isset( $_GET['page'] ) ? sanitize_key( $_GET['page'] ) : '';

		if ( 0 === strpos( $page, 'socialsnap-' ) && 'socialsnap-settings' !== $page && self::can_ask() ) {
			self::request();
		}
	}

	/**
	 * Ask in a notice of WordPress, on the first page of the dashboard and in the list of plugins. Not
	 * where people write or work with something else.
	 *
	 * @since 1.7.1
	 */
	public function admin_notice() {

		$screen = get_current_screen();

		if ( ! $screen || ! in_array( $screen->id, array( 'dashboard', 'plugins' ), true ) || ! self::can_ask() ) {
			return;
		}
		?>
		<div id="ss-review-notice" class="notice notice-info is-dismissible">
			<p>
				<strong><?php esc_html_e( 'Is Social Snap working well for you?', 'socialsnap' ); ?></strong>
				<?php esc_html_e( 'A short review on WordPress.org helps other people find it.', 'socialsnap' ); ?>
			</p>
			<p style="display: flex; align-items: center; gap: 16px">
				<a href="<?php echo esc_url( self::REVIEWS ); ?>" class="button" target="_blank" rel="noopener"><?php esc_html_e( 'Write a review', 'socialsnap' ); ?></a>
				<button type="button" class="button-link"><?php esc_html_e( 'No thanks', 'socialsnap' ); ?></button>
			</p>
		</div>
		<?php
		self::script( 'ss-review-notice' );
	}

	/**
	 * Output the request for our pages.
	 *
	 * @since 1.7.1
	 */
	public static function request() {
		?>
		<div id="ss-review-request" class="ss-review-request" role="region" aria-labelledby="ss-review-title">
			<p>
				<strong id="ss-review-title"><?php esc_html_e( 'Is Social Snap working well for you?', 'socialsnap' ); ?></strong>
				<span><?php esc_html_e( 'A short review on WordPress.org helps other people find it.', 'socialsnap' ); ?></span>
			</p>
			<a href="<?php echo esc_url( self::REVIEWS ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Write a review', 'socialsnap' ); ?></a>
			<button type="button"><?php esc_html_e( 'No thanks', 'socialsnap' ); ?></button>
		</div>
		<?php
		self::script( 'ss-review-request' );
	}

	/**
	 * Output the script that saves the answer: a click on the link, the button or the X of a notice.
	 *
	 * @since 1.7.1
	 * @param string $id ID of the element with the request.
	 */
	private static function script( $id ) {
		?>
		<script>
			( function () {
				var request = document.getElementById( <?php echo wp_json_encode( $id ); ?> );

				request.addEventListener( 'click', function ( event ) {

					if ( ! event.target.closest( 'a, button' ) ) {
						return;
					}

					fetch( <?php echo wp_json_encode( admin_url( 'admin-ajax.php' ) ); ?>, {
						method: 'POST',
						credentials: 'same-origin',
						keepalive: true,
						body: new URLSearchParams( {
							action: 'socialsnap_review_answered',
							_ajax_nonce: <?php echo wp_json_encode( wp_create_nonce( 'socialsnap_review_answered' ) ); ?>,
						} ),
					} );

					// The bottom bar of the settings page has its usual text again.
					var tip = document.querySelector( '.ss-bottom-bar > p' );
					if ( tip ) {
						tip.hidden = false;
					}
					request.remove();
				} );
			}() );
		</script>
		<?php
	}

	/**
	 * Remember the answer. Both mean that we don't ask again.
	 *
	 * @since 1.7.1
	 */
	public function save_answer() {

		check_ajax_referer( 'socialsnap_review_answered' );

		if ( ! current_user_can( apply_filters( 'socialsnap_manage_cap', 'manage_options' ) ) ) {
			wp_send_json_error();
		}

		update_option( 'socialsnap_rating', array( 'answered' => time() ), false );
		wp_send_json_success();
	}

	/**
	 * Filter WordPress footer right text to display our text.
	 *
	 * @since 1.0.0
	 */
	public function filter_update_footer( $old ) {

		// Only do this if we are on one of our plugin pages
		if ( strpos( get_current_screen()->base, 'socialsnap' ) !== false ) {
			return false;
		} else {
			return $old;
		}
	}

	/**
	 * Filter WordPress footer left text to display our text.
	 *
	 * @since 1.0
	 */
	public function filter_admin_footer_text( $text ) {

		// Only do this if we are on one of our plugin pages
		if ( strpos( get_current_screen()->base, 'socialsnap' ) !== false ) {

			$url = 'https://wordpress.org/support/plugin/socialsnap/reviews/';

			// translators: %s = review link.
			$text = sprintf( __( 'If you like <strong>Social Snap</strong> please leave us a <a href="%s" target="_blank" rel="noopener">&#9733;&#9733;&#9733;&#9733;&#9733;</a> rating to help us spread the word. Thank you!', 'socialsnap' ), $url );
		}

		return $text;
	}
}
new SocialSnap_Rating();
