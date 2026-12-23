<?php
/**
 * Social Snap settings fields class.
 *
 * This class contains static functions that are common for the fields.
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

class SocialSnap_Fields {

	/**
	 * Build complete HTML output of a field.
	 *
	 * @since 1.0.0
	 * @param array $field
	 * @return string, HTML output of the field
	 */
	public static function build_field( $field ) {

		// Check if the field type is set
		if ( ! isset( $field['type'] ) ) {
			return;
		}

		$field_type       = $field['type'];
		$field_class      = 'SocialSnap_Field_' . $field_type;
		$field_class_file = SOCIALSNAP_PLUGIN_DIR . 'includes/admin/settings/fields/field_' . $field_type . '.php';

		do_action( 'socialsnap_settings_field_class' );

		// Load the class if it wasn't loaded yet
		if ( ! class_exists( $field_class ) && file_exists( $field_class_file ) ) {
			require_once $field_class_file;
		}

		$field_instance = new $field_class( $field );

		return $field_instance->render();
	}

	/**
	 * Get the field value from options or return default
	 *
	 * @since 1.0.0
	 */
	public static function saved_value( $options, $field ) {

		$saved_options = get_option( $options );

		if ( isset( $saved_options[ $field['id'] ] ) ) {
			return $saved_options[ $field['id'] ];
		} elseif ( isset( $field['default'] ) ) {
			return $field['default'];
		} else {
			return '';
		}
	}


	/**
	 * Returns the data attributes of a field that is shown only while other fields have certain values.
	 *
	 * 'element' and 'value' (one, or a list of them) are for one other field. For several:
	 * 'any'  => a list of arrays with 'element' and 'value': one of them is enough, or as many as 'at_least' says.
	 * 'none' => a list of them too: none may be true.
	 * Those can have 'match', a regular expression, in place of 'value': '[1-9]' is any price but 0.
	 * A field that is hidden itself doesn't count, so there's no need to repeat what it depends on.
	 *
	 * @since 1.0.0
	 * @param array $dependency What the field depends on.
	 * @param bool  $echo       Print the attributes, or return them.
	 * @return string|false
	 */
	public static function dependency_builder( $dependency, $echo = true ) {

		// No dependency
		if ( ! isset( $dependency ) || empty( $dependency ) ) {
			return false;
		}

		$output  = isset( $dependency['element'] ) ? ' data-dependency-mother="' . esc_attr( $dependency['element'] ) . '" ' : '';
		$output .= isset( $dependency['value'] ) ? ' data-dependency-value=\'' . esc_attr( wp_json_encode( $dependency['value'] ) ) . '\' ' : '';

		$more = array_intersect_key( $dependency, array_flip( array( 'any', 'at_least', 'none' ) ) );

		if ( $more ) {
			$output .= ' data-dependency-more=\'' . esc_attr( wp_json_encode( $more ) ) . '\' ';
		}

		if ( $echo ) {
			echo $output; // phpcs:ignore
		} else {
			return $output;
		}
	}

}
