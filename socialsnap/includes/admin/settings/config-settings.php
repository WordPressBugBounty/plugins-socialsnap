<?php
// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$config = array(
	'ss_social_sharing'     => array(
		'type'   => 'group',
		'id'     => 'ss_social_sharing',
		'name'   => esc_html__( 'Social Sharing', 'socialsnap' ),
		'icon'   => 'share',
		'fields' => array(
			'ss_social_share_networks_display' => array(
				'id'          => 'ss_social_share_networks_display',
				'type'        => 'subgroup',
				'name'        => __( 'Manage Networks', 'socialsnap' ),
				'parent_name' => __( 'Social Sharing', 'socialsnap' ),
				'desc'        => __( 'Add the networks you want and drag them into order. For each one you can change its label, and choose whether it shows on computers, phones or both.', 'socialsnap' ),
				'fields'      => array(
					'ss_social_share_networks'          => array(
						'id'      => 'ss_social_share_networks',
						'name'    => esc_html__( 'Networks', 'socialsnap' ),
						'type'    => 'social_share_networks',
						'default' => array(
							'order'   => 'twitter;chatgpt;claude',
							'twitter' => array(
								'text'               => __( 'X', 'socialsnap' ),
								'desktop_visibility' => 'on',
								'mobile_visibility'  => 'on',
							),
							'chatgpt' => array(
								'text'               => 'ChatGPT',
								'desktop_visibility' => 'on',
								'mobile_visibility'  => 'on',
							),
							'claude'  => array(
								'text'               => 'Claude',
								'desktop_visibility' => 'on',
								'mobile_visibility'  => 'on',
							),
						),
					),
					'ss_ss_ai_prompt'                   => array(
						'id'          => 'ss_ss_ai_prompt',
						'name'        => esc_html__( 'Question for AI Assistants', 'socialsnap' ),
						'desc'        => esc_html__( 'What the ChatGPT, Claude, Perplexity, Google AI, Grok and Mistral buttons ask. Use {url} for the address of the page and {title} for its title.', 'socialsnap' ),
						'type'        => 'textarea',
						'rows'        => 2,
						'placeholder' => socialsnap_get_default_ai_share_prompt(),
						'default'     => socialsnap_get_default_ai_share_prompt(),
					),
					'ss_ss_force_refresh_cache'         => array(
						'id'     => 'ss_ss_force_refresh_cache',
						'name'   => esc_html__( 'Share Count Cache', 'socialsnap' ),
						'text'   => __( 'Force Refresh Now', 'socialsnap' ),
						'type'   => 'button',
						'action' => 'socialsnap_ss_cache_refresh',
					),
					'ss_ss_facebook_count_provider'     => array(
						'id'      => 'ss_ss_facebook_count_provider',
						'name'    => esc_html__( 'Facebook Share Count Provider', 'socialsnap' ),
						'desc'    => esc_html__( 'Facebook gives its share counts only with a key of your own, from Facebook or from SharedCount.com.', 'socialsnap' ),
						'type'    => 'dropdown',
						'options' => array(
							'authorize'   => socialsnap()->pro ? __( 'No key, count clicks', 'socialsnap' ) : __( 'No key, no counts', 'socialsnap' ),
							'token'       => __( 'Facebook Graph API', 'socialsnap' ),
							'sharedcount' => __( 'SharedCount.com', 'socialsnap' ),
						),
						'default' => 'authorize',
					),
					'ss_ss_facebook_shared_count_api'   => array(
						'id'          => 'ss_ss_facebook_shared_count_api',
						'name'        => esc_html__( 'SharedCount.com API Key', 'socialsnap' ),
						'type'        => 'text',
						'placeholder' => esc_html__( 'API Key goes here...', 'socialsnap' ),
						'default'     => '',
						'dependency'  => array(
							'element' => 'ss_ss_facebook_count_provider',
							'value'   => 'sharedcount',
						),
					),
					'ss_ss_facebook_access_token'       => array(
						'id'          => 'ss_ss_facebook_access_token',
						'name'        => esc_html__( 'Facebook Access Token', 'socialsnap' ),
						'type'        => 'text',
						'placeholder' => esc_html__( 'Access Token goes here...', 'socialsnap' ),
						'default'     => '',
						'dependency'  => array(
							'element' => 'ss_ss_facebook_count_provider',
							'value'   => 'token',
						),
					),
					'ss_ss_fb_setup_note'               => array(
						'id'   => 'ss_ss_fb_setup_note',
						'name' => esc_html__( 'Note:', 'socialsnap' ),
						// translators: %1$s is the opening anchor tag, %2$s is the closing anchor tag.
						'desc' => sprintf( __( 'Our %1$sstep-by-step guide%2$s shows where to get the key.', 'socialsnap' ), '<a href="https://socialsnap.com/help/features/how-to-setup-facebook-share-provider/">', '</a>' ),
						'type' => 'note',
						'dependency' => array(
							'element' => 'ss_ss_facebook_count_provider',
							'value'   => array( 'token', 'sharedcount' ),
						),
					),
					'ss_ss_share_click_tracking'        => array(
						'id'      => 'ss_ss_share_click_tracking',
						'name'    => esc_html__( 'Count Clicks as Shares', 'socialsnap' ),
						'desc'    => esc_html__( 'Most networks don\'t give share counts. With this on, Social Snap counts the clicks on their buttons instead.', 'socialsnap' ),
						'type'    => 'toggle',
						'pro'     => true,
						'default' => true,
					),
					'ss_ss_pinterest_browser_extension' => array(
						'id'      => 'ss_ss_pinterest_browser_extension',
						'name'    => esc_html__( 'Pinterest Browser Extension', 'socialsnap' ),
						'desc'    => esc_html__( 'When a visitor saves your page with Pinterest\'s browser extension, it offers the Pinterest image of the post.', 'socialsnap' ),
						'type'    => 'toggle',
						'pro'     => true,
						'default' => true,
					),
				),
			),
			'ss_social_share_floating_sidebar' => array(
				'id'          => 'ss_social_share_floating_sidebar',
				'name'        => esc_html__( 'Floating Sidebar', 'socialsnap' ),
				'parent_name' => __( 'Social Sharing', 'socialsnap' ),
				'type'        => 'subgroup',
				'fields'      => array(

					'ss_ss_sidebar_enabled'            => array(
						'id'      => 'ss_ss_sidebar_enabled',
						'name'    => esc_html__( 'Enable Sidebar', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => true,
					),
					'ss_ss_sidebar_post_types'         => array(
						'id'         => 'ss_ss_sidebar_post_types',
						'name'       => esc_html__( 'Display on', 'socialsnap' ),
						'desc'       => esc_html__( 'With nothing checked, the buttons don\'t show anywhere.', 'socialsnap' ),
						'type'       => 'checkbox_group',
						'source'     => array( 'post_type', 'taxonomies' ),
						'options'    => array(
							'home' => array(
								'title' => __( 'Home', 'socialsnap' ),
							),
							'blog' => array(
								'title' => __( 'Posts Page', 'socialsnap' ),
							),
							'post' => array(
								'title' => __( 'Post', 'socialsnap' ),
							),
							'page' => array(
								'title' => __( 'Page', 'socialsnap' ),
							),
						),
						'default'    => array(
							'home' => 'on',
							'post' => 'on',
						),
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_position'           => array(
						'id'         => 'ss_ss_sidebar_position',
						'name'       => esc_html__( 'Position', 'socialsnap' ),
						'type'       => 'radio',
						'options'    => array(
							'left'  => __( 'Left Sidebar', 'socialsnap' ),
							'right' => __( 'Right Sidebar', 'socialsnap' ),
						),
						'default'    => 'left',
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_position_offset'    => array(
						'id'         => 'ss_ss_sidebar_position_offset',
						'name'       => esc_html__( 'Vertical Offset (in px)', 'socialsnap' ),
						'desc'       => esc_html__( 'Moves the sidebar down. Use a negative number to move it up.', 'socialsnap' ),
						'type'       => 'text',
						'pro'        => true,
						'default'    => '0',
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_hide_on_mobile'     => array(
						'id'         => 'ss_ss_sidebar_hide_on_mobile',
						'name'       => esc_html__( 'Hide on Mobile', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_button_shape'       => array(
						'id'         => 'ss_ss_sidebar_button_shape',
						'name'       => esc_html__( 'Button Shape', 'socialsnap' ),
						'type'       => 'radio',
						'options'    => array(
							'rounded'   => __( 'Rounded', 'socialsnap' ),
							'circle'    => __( 'Circle', 'socialsnap' ),
							'rectangle' => __( 'Rectangle', 'socialsnap' ),
						),
						'default'    => 'rounded',
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_button_size'        => array(
						'id'         => 'ss_ss_sidebar_button_size',
						'name'       => esc_html__( 'Button Size', 'socialsnap' ),
						'type'       => 'radio',
						'options'    => array(
							'large'   => __( 'Large', 'socialsnap' ),
							'regular' => __( 'Regular', 'socialsnap' ),
							'small'   => __( 'Small', 'socialsnap' ),
						),
						'default'    => 'regular',
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_button_spacing'     => array(
						'id'         => 'ss_ss_sidebar_button_spacing',
						'name'       => esc_html__( 'Button Spacing', 'socialsnap' ),
						'desc'       => esc_html__( 'Adds space between the buttons.', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_label_tooltip'      => array(
						'id'         => 'ss_ss_sidebar_label_tooltip',
						'name'       => esc_html__( 'Network Label Tooltips', 'socialsnap' ),
						'desc'       => esc_html__( 'Shows the name of the network when a visitor points at a button.', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => true,
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_all_networks'       => array(
						'id'         => 'ss_ss_sidebar_all_networks',
						'name'       => esc_html__( 'All Networks Button', 'socialsnap' ),
						'desc'       => esc_html__( 'Adds a button that opens a list of every network, so visitors can also share to the ones you didn\'t add.', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => true,
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_share_count'        => array(
						'id'         => 'ss_ss_sidebar_share_count',
						'name'       => esc_html__( 'Share Counts', 'socialsnap' ),
						'desc'       => esc_html__( 'Shows on each button how many times the page was shared there. Not shown on archive pages.', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_total_count'        => array(
						'id'         => 'ss_ss_sidebar_total_count',
						'name'       => esc_html__( 'Total Share Count', 'socialsnap' ),
						'desc'       => esc_html__( 'Shows the shares from all networks added together.', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_view_count'         => array(
						'id'         => 'ss_ss_sidebar_view_count',
						'name'       => esc_html__( 'View Count', 'socialsnap' ),
						'desc'       => esc_html__( 'Shows how many times the post or page was opened. Only on single posts and pages.', 'socialsnap' ),
						'type'       => 'toggle',
						'pro'        => true,
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_min_count'          => array(
						'id'         => 'ss_ss_sidebar_min_count',
						'name'       => esc_html__( 'Min Share Count', 'socialsnap' ),
						'desc'       => esc_html__( 'Counts below this number stay hidden. This applies to each button\'s count and to the total.', 'socialsnap' ),
						'type'       => 'text',
						'pro'        => true,
						'value_type' => 'number',
						'default'    => '0',
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
							'any'     => array(
								array(
									'element' => 'ss_ss_sidebar_share_count',
									'value'   => 'true',
								),
								array(
									'element' => 'ss_ss_sidebar_total_count',
									'value'   => 'true',
								),
							),
						),
					),
					'ss_ss_sidebar_light_counter'      => array(
						'id'         => 'ss_ss_sidebar_light_counter',
						'name'       => esc_html__( 'Light Text', 'socialsnap' ),
						'desc'       => esc_html__( 'Keeps the total share count and the view count light. Most browsers match them to your page anyway, but Firefox can\'t yet. Turn this on only if your whole site is dark.', 'socialsnap' ),
						'type'       => 'toggle',
						'pro'        => true,
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
							'any'     => array(
								array(
									'element' => 'ss_ss_sidebar_total_count',
									'value'   => 'true',
								),
								array(
									'element' => 'ss_ss_sidebar_view_count',
									'value'   => 'true',
								),
							),
						),
					),
					'ss_ss_sidebar_entrance_animation' => array(
						'id'         => 'ss_ss_sidebar_entrance_animation',
						'name'       => esc_html__( 'Entrance Animation', 'socialsnap' ),
						'type'       => 'dropdown',
						'pro'        => true,
						'options'    => array(
							'none'   => __( 'None', 'socialsnap' ),
							'fade'   => __( 'Fade In', 'socialsnap' ),
							'slide'  => __( 'Slide In', 'socialsnap' ),
							'bounce' => __( 'Bounce In', 'socialsnap' ),
							'flip'   => __( 'Flip In', 'socialsnap' ),
						),
						'default'    => 'fade',
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_hover_animation'    => array(
						'id'         => 'ss_ss_sidebar_hover_animation',
						'name'       => esc_html__( 'Button Hover Animation', 'socialsnap' ),
						'type'       => 'dropdown',
						'pro'        => true,
						'options'    => array(
							'ss-hover-animation-fade' => __( 'Fade', 'socialsnap' ),
							'ss-hover-animation-1'    => __( 'Slide Background', 'socialsnap' ),
							'ss-hover-animation-2'    => __( 'Slide Icon', 'socialsnap' ),
							'ss-hover-animation-1 ss-hover-animation-2' => __( 'Slide Icon & Background', 'socialsnap' ),
						),
						'default'    => 'ss-hover-animation-fade',
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_sidebar_custom_colors'      => array(
						'id'         => 'ss_ss_sidebar_custom_colors',
						'name'       => esc_html__( 'Custom Colors', 'socialsnap' ),
						'desc'       => esc_html__( 'Use your own colors instead of each network\'s colors.', 'socialsnap' ),
						'type'       => 'toggle',
						'pro'        => true,
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_sidebar_enabled',
							'value'   => 'true',
						),
					),
				),
			),
			'ss_social_share_inline_content'   => array(
				'id'          => 'ss_social_share_inline_content',
				'name'        => esc_html__( 'Inline Buttons', 'socialsnap' ),
				'parent_name' => __( 'Social Sharing', 'socialsnap' ),
				'type'        => 'subgroup',
				'fields'      => array(

					'ss_ss_inline_content_enabled'         => array(
						'id'      => 'ss_ss_inline_content_enabled',
						'name'    => esc_html__( 'Enable Inline Buttons', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => true,
					),
					'ss_ss_inline_content_post_types'      => array(
						'id'         => 'ss_ss_inline_content_post_types',
						'name'       => esc_html__( 'Display on', 'socialsnap' ),
						'desc'       => esc_html__( 'With nothing checked, the buttons don\'t show anywhere.', 'socialsnap' ),
						'type'       => 'checkbox_group',
						'source'     => array( 'post_type', 'taxonomies' ),
						'options'    => array(
							'home' => array(
								'title' => __( 'Home', 'socialsnap' ),
							),
							'blog' => array(
								'title' => __( 'Posts Page', 'socialsnap' ),
							),
							'post' => array(
								'title' => __( 'Post', 'socialsnap' ),
							),
							'page' => array(
								'title' => __( 'Page', 'socialsnap' ),
							),
						),
						'default'    => array(
							'post' => 'on',
						),
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_full_content'    => array(
						'id'         => 'ss_ss_inline_content_full_content',
						'name'       => esc_html__( 'Blog Shows Full Posts', 'socialsnap' ),
						'desc'       => esc_html__( 'Turn this on if your blog page shows whole posts and the buttons are missing there.', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_location'        => array(
						'id'         => 'ss_ss_inline_content_location',
						'name'       => esc_html__( 'Position', 'socialsnap' ),
						'type'       => 'dropdown',
						'options'    => array(
							'above' => __( 'Above Content', 'socialsnap' ),
							'below' => __( 'Below Content', 'socialsnap' ),
							'both'  => __( 'Above + Below', 'socialsnap' ),
						),
						'default'    => 'below',
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_position'        => array(
						'id'         => 'ss_ss_inline_content_position',
						'name'       => esc_html__( 'Alignment', 'socialsnap' ),
						'type'       => 'dropdown',
						'options'    => array(
							'left'      => __( 'Left', 'socialsnap' ),
							'center'    => __( 'Center', 'socialsnap' ),
							'right'     => __( 'Right', 'socialsnap' ),
							'stretched' => __( 'Stretched', 'socialsnap' ),
						),
						'default'    => 'left',
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_hide_on_mobile'  => array(
						'id'         => 'ss_ss_inline_content_hide_on_mobile',
						'name'       => esc_html__( 'Hide on Mobile', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_button_shape'    => array(
						'id'         => 'ss_ss_inline_content_button_shape',
						'name'       => esc_html__( 'Button Shape', 'socialsnap' ),
						'type'       => 'radio',
						'options'    => array(
							'rounded'   => __( 'Rounded', 'socialsnap' ),
							'circle'    => __( 'Circle', 'socialsnap' ),
							'rectangle' => __( 'Rectangle', 'socialsnap' ),
							'slanted'   => __( 'Slanted', 'socialsnap' ),
						),
						'default'    => 'rounded',
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_button_size'     => array(
						'id'         => 'ss_ss_inline_content_button_size',
						'name'       => esc_html__( 'Button Size', 'socialsnap' ),
						'type'       => 'radio',
						'options'    => array(
							'small'   => __( 'Small', 'socialsnap' ),
							'regular' => __( 'Regular', 'socialsnap' ),
							'large'   => __( 'Large', 'socialsnap' ),
						),
						'default'    => 'small',
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_button_spacing'  => array(
						'id'         => 'ss_ss_inline_content_button_spacing',
						'name'       => esc_html__( 'Button Spacing', 'socialsnap' ),
						'desc'       => esc_html__( 'Adds space between the buttons.', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => true,
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_share_label'     => array(
						'id'         => 'ss_ss_inline_content_share_label',
						'name'       => esc_html__( 'Share Label', 'socialsnap' ),
						'desc'       => esc_html__( 'The text above the buttons. Leave it empty for none.', 'socialsnap' ),
						'type'       => 'text',
						'default'    => __( 'Share via:', 'socialsnap' ),
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_button_label'    => array(
						'id'         => 'ss_ss_inline_content_button_label',
						'name'       => esc_html__( 'Button Labels', 'socialsnap' ),
						'desc'       => esc_html__( 'Share counts aren\'t shown on archive pages.', 'socialsnap' ),
						'type'       => 'radio',
						'options'    => array(
							'none'  => __( 'None', 'socialsnap' ),
							'label' => __( 'Network Label', 'socialsnap' ),
							'count' => __( 'Share Count', 'socialsnap' ),
							'both'  => __( 'Both', 'socialsnap' ),
						),
						'default'    => 'label',
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_all_networks'    => array(
						'id'         => 'ss_ss_inline_content_all_networks',
						'name'       => esc_html__( 'All Networks Button', 'socialsnap' ),
						'desc'       => esc_html__( 'Adds a button that opens a list of every network, so visitors can also share to the ones you didn\'t add.', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => true,
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_all_networks_label' => array(
						'id'         => 'ss_ss_inline_content_all_networks_label',
						'name'       => esc_html__( 'All Networks Button Label', 'socialsnap' ),
						'type'       => 'text',
						'default'    => __( 'More', 'socialsnap' ),
						'dependency' => array(
							'element' => 'ss_ss_inline_content_all_networks',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_total_count'     => array(
						'id'         => 'ss_ss_inline_content_total_count',
						'name'       => esc_html__( 'Total Share Count', 'socialsnap' ),
						'desc'       => esc_html__( 'Shows the shares from all networks added together.', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_total_share_style' => array(
						'id'         => 'ss_ss_inline_content_total_share_style',
						'name'       => esc_html__( 'Total Share Count Style', 'socialsnap' ),
						'type'       => 'dropdown',
						'pro'        => true,
						'options'    => array(
							'none'      => __( 'Default', 'socialsnap' ),
							'icon'      => __( 'With Icon', 'socialsnap' ),
							'separator' => __( 'With Separator', 'socialsnap' ),
							'both'      => __( 'With Icon + Separator', 'socialsnap' ),
						),
						'default'    => 'separator',
						'dependency' => array(
							'element' => 'ss_ss_inline_content_total_count',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_total_share_placement' => array(
						'id'         => 'ss_ss_inline_content_total_share_placement',
						'name'       => esc_html__( 'Total Share Count Placement', 'socialsnap' ),
						'type'       => 'dropdown',
						'pro'        => true,
						'options'    => array(
							'left'  => __( 'Left', 'socialsnap' ),
							'right' => __( 'Right', 'socialsnap' ),
						),
						'default'    => 'left',
						'dependency' => array(
							'element' => 'ss_ss_inline_content_total_count',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_min_count'       => array(
						'id'         => 'ss_ss_inline_content_min_count',
						'name'       => esc_html__( 'Min Share Count', 'socialsnap' ),
						'desc'       => esc_html__( 'Counts below this number stay hidden. This applies to each button\'s count and to the total.', 'socialsnap' ),
						'type'       => 'text',
						'pro'        => true,
						'value_type' => 'number',
						'default'    => '0',
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
							'any'     => array(
								array(
									'element' => 'ss_ss_inline_content_button_label',
									'value'   => array( 'count', 'both' ),
								),
								array(
									'element' => 'ss_ss_inline_content_total_count',
									'value'   => 'true',
								),
							),
						),
					),
					'ss_ss_inline_content_light_counter'   => array(
						'id'         => 'ss_ss_inline_content_light_counter',
						'name'       => esc_html__( 'Light Text', 'socialsnap' ),
						'desc'       => esc_html__( 'Makes the share label and the total share count light, for a dark background.', 'socialsnap' ),
						'type'       => 'toggle',
						'pro'        => true,
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_hover_animation' => array(
						'id'         => 'ss_ss_inline_content_hover_animation',
						'name'       => esc_html__( 'Button Hover Animation', 'socialsnap' ),
						'type'       => 'dropdown',
						'pro'        => true,
						'options'    => array(
							'ss-hover-animation-fade' => __( 'Fade', 'socialsnap' ),
							'ss-hover-animation-1'    => __( 'Slide Background', 'socialsnap' ),
							'ss-reveal-label'         => __( 'Reveal Label', 'socialsnap' ),
						),
						'default'    => 'ss-hover-animation-fade',
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_inline_content_custom_colors'   => array(
						'id'         => 'ss_ss_inline_content_custom_colors',
						'name'       => esc_html__( 'Custom Colors', 'socialsnap' ),
						'desc'       => esc_html__( 'Use your own colors instead of each network\'s colors.', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => false,
						'pro'        => true,
						'dependency' => array(
							'element' => 'ss_ss_inline_content_enabled',
							'value'   => 'true',
						),
					),
				),
			),

			'ss_social_share_on_media'         => array(
				'id'          => 'ss_social_share_on_media',
				'name'        => 'On Media',
				'parent_name' => __( 'Social Sharing', 'socialsnap' ),
				'type'        => 'subgroup',
				'fields'      => array(
					'ss_ss_on_media_enabled'          => array(
						'id'      => 'ss_ss_on_media_enabled',
						'name'    => esc_html__( 'Enable On Media', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => false,
					),
					'ss_ss_on_media_post_types'       => array(
						'id'         => 'ss_ss_on_media_post_types',
						'name'       => esc_html__( 'Display on', 'socialsnap' ),
						'desc'       => esc_html__( 'With nothing checked, the buttons don\'t show anywhere.', 'socialsnap' ),
						'type'       => 'checkbox_group',
						'source'     => array( 'post_type', 'taxonomies' ),
						'options'    => array(
							'home' => array(
								'title' => __( 'Home', 'socialsnap' ),
							),
							'blog' => array(
								'title' => __( 'Posts Page', 'socialsnap' ),
							),
							'post' => array(
								'title' => __( 'Post', 'socialsnap' ),
							),
							'page' => array(
								'title' => __( 'Page', 'socialsnap' ),
							),
						),
						'default'    => array(
							'post' => 'on',
							'page' => 'on',
						),
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_on_media_minwidth'         => array(
						'id'         => 'ss_ss_on_media_minwidth',
						'name'       => esc_html__( 'Min Image Width (in px)', 'socialsnap' ),
						'desc'       => esc_html__( 'Smaller images get no buttons.', 'socialsnap' ),
						'type'       => 'text',
						'value_type' => 'number',
						'min'        => '0',
						'default'    => '250',
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_on_media_minheight'        => array(
						'id'         => 'ss_ss_on_media_minheight',
						'name'       => esc_html__( 'Min Image Height (in px)', 'socialsnap' ),
						'desc'       => esc_html__( 'Smaller images get no buttons.', 'socialsnap' ),
						'type'       => 'text',
						'value_type' => 'number',
						'min'        => '0',
						'default'    => '250',
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_on_media_hover'            => array(
						'id'         => 'ss_ss_on_media_hover',
						'name'       => esc_html__( 'Visibility', 'socialsnap' ),
						'type'       => 'radio',
						'desc'       => '',
						'options'    => array(
							'always' => __( 'Always Visible', 'socialsnap' ),
							'hover'  => __( 'On Hover', 'socialsnap' ),
						),
						'default'    => 'always',
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_on_media_hide_on_mobile'   => array(
						'id'         => 'ss_ss_on_media_hide_on_mobile',
						'name'       => esc_html__( 'Hide on Mobile', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_on_media_type'             => array(
						'id'         => 'ss_ss_on_media_type',
						'name'       => esc_html__( 'Button Type', 'socialsnap' ),
						'desc'       => esc_html__( 'Pinterest Button adds a Save button to your images. Share Buttons adds the networks from Manage Networks.', 'socialsnap' ),
						'type'       => 'radio',
						'options'    => array(
							'pin_it'        => __( 'Pinterest Button', 'socialsnap' ),
							'share_buttons' => __( 'Share Buttons', 'socialsnap' ),
						),
						'default'    => 'pin_it',
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_on_media_position'         => array(
						'id'         => 'ss_ss_on_media_position',
						'name'       => esc_html__( 'Position', 'socialsnap' ),
						'type'       => 'dropdown',
						'desc'       => '',
						'options'    => array(
							'top-left'     => __( 'Top Left', 'socialsnap' ),
							'top-right'    => __( 'Top Right', 'socialsnap' ),
							'center'       => __( 'Center', 'socialsnap' ),
							'bottom-left'  => __( 'Bottom Left', 'socialsnap' ),
							'bottom-right' => __( 'Bottom Right', 'socialsnap' ),
						),
						'default'    => 'top-left',
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_on_media_button_shape'     => array(
						'id'         => 'ss_ss_on_media_button_shape',
						'name'       => esc_html__( 'Button Shape', 'socialsnap' ),
						'type'       => 'radio',
						'desc'       => '',
						'options'    => array(
							'rounded'   => __( 'Rounded', 'socialsnap' ),
							'circle'    => __( 'Circle', 'socialsnap' ),
							'rectangle' => __( 'Rectangle', 'socialsnap' ),
						),
						'default'    => 'circle',
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_on_media_button_size'      => array(
						'id'         => 'ss_ss_on_media_button_size',
						'name'       => esc_html__( 'Button Size', 'socialsnap' ),
						'type'       => 'radio',
						'desc'       => '',
						'options'    => array(
							'large'   => __( 'Large', 'socialsnap' ),
							'regular' => __( 'Regular', 'socialsnap' ),
							'small'   => __( 'Small', 'socialsnap' ),
						),
						'default'    => 'regular',
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_on_media_button_spacing'   => array(
						'id'         => 'ss_ss_on_media_button_spacing',
						'name'       => esc_html__( 'Button Spacing', 'socialsnap' ),
						'desc'       => esc_html__( 'Adds space around the buttons.', 'socialsnap' ),
						'type'       => 'toggle',
						'default'    => true,
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_pinterest_image_src'       => array(
						'id'         => 'ss_ss_pinterest_image_src',
						'name'       => esc_html__( 'Pinterest Image Source', 'socialsnap' ),
						'desc'       => esc_html__( 'The image that\'s pinned from the button on an image. Custom uses the Pinterest image from the post\'s Social Snap options.', 'socialsnap' ),
						'pro'        => true,
						'type'       => 'dropdown',
						'options'    => array(
							'image'  => __( 'The image under the button', 'socialsnap' ),
							'custom' => __( 'Custom, from the post\'s options', 'socialsnap' ),
						),
						'default'    => 'image',
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_pinterest_description_src' => array(
						'id'         => 'ss_ss_pinterest_description_src',
						'name'       => esc_html__( 'Pinterest Description Source', 'socialsnap' ),
						'desc'       => esc_html__( 'From the Media Library uses the description of the image there. Custom uses the Pinterest description from the post\'s Social Snap options.', 'socialsnap' ),
						'pro'        => true,
						'type'       => 'dropdown',
						'options'    => array(
							'image'  => __( 'From the Media Library', 'socialsnap' ),
							'custom' => __( 'Custom, from the post\'s options', 'socialsnap' ),
						),
						'default'    => 'image',
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
					'ss_ss_on_media_custom_colors'    => array(
						'id'         => 'ss_ss_on_media_custom_colors',
						'name'       => esc_html__( 'Custom Colors', 'socialsnap' ),
						'desc'       => esc_html__( 'Use your own colors instead of each network\'s colors.', 'socialsnap' ),
						'type'       => 'toggle',
						'pro'        => true,
						'default'    => false,
						'dependency' => array(
							'element' => 'ss_ss_on_media_enabled',
							'value'   => 'true',
						),
					),
				),
			),

			'ss_social_share_share_hub'        => array(
				'id'          => 'ss_social_share_share_hub',
				'name'        => 'Share Hub',
				'parent_name' => __( 'Social Sharing', 'socialsnap' ),
				'type'        => 'subgroup',
				'pro'         => true,
				'fields'      => array(),
			),

			'ss_social_share_sticky_bar'       => array(
				'id'          => 'ss_social_share_sticky_bar',
				'name'        => esc_html__( 'Sticky Bar', 'socialsnap' ),
				'parent_name' => __( 'Social Sharing', 'socialsnap' ),
				'type'        => 'subgroup',
				'pro'         => true,
				'fields'      => array(),
			),
		),
	),
	'ss_social_follow'      => array(
		'type'                    => 'group',
		'id'                      => 'ss_social_follow',
		'name'                    => esc_html__( 'Social Followers', 'socialsnap' ),
		'icon'                    => 'followers',
		'fields'                  => array(

			'ss_social_follow_networks_display' => array(
				'id'          => 'ss_social_follow_networks_display',
				'type'        => 'subgroup',
				'name'        => __( 'Manage Networks', 'socialsnap' ),
				'parent_name' => __( 'Social Followers', 'socialsnap' ),
				'desc'        => __( 'Set up the networks for your follow buttons, and drag them into order.', 'socialsnap' ),
				'fields'      => array(
					'ss_social_follow_connect_networks' => array(
						'id'      => 'ss_social_follow_connect_networks',
						'name'    => esc_html__( 'Networks', 'socialsnap' ),
						'type'    => 'social_follow_networks',
						'default' => array(
							'facebook'  => array(
								'profile'          => array(
									'username' => '',
									'url'      => '',
								),
								'label'            => __( 'Follow us on Facebook', 'socialsnap' ),
								'manual_followers' => '',
							),
							'twitter'   => array(
								'profile'          => array(
									'username' => '',
									'url'      => '',
								),
								'label'            => __( 'Follow us on X', 'socialsnap' ),
								'manual_followers' => '',
							),
							'pinterest' => array(
								'profile'          => array(
									'username' => '',
									'url'      => '',
								),
								'label'            => __( 'Follow us on Pinterest', 'socialsnap' ),
								'manual_followers' => '',
							),
							'instagram' => array(
								'profile'          => array(
									'username' => '',
									'url'      => '',
								),
								'label'            => __( 'Follow us on Instagram', 'socialsnap' ),
								'manual_followers' => '',
							),
							'tumblr'    => array(
								'profile'          => array(
									'username' => '',
									'url'      => '',
								),
								'label'            => __( 'Follow us on Tumblr', 'socialsnap' ),
								'manual_followers' => '',
							),
						),
					),
					'ss_follow_update_info'             => array(
						'id'   => 'ss_follow_update_info',
						'name' => esc_html__( 'Note:', 'socialsnap' ),
						'desc' => __( 'Follower counts are updated once a day.', 'socialsnap' ),
						'type' => 'note',
					),
				),
			),

			'ss_social_follow_default_settings' => array(
				'id'          => 'ss_social_follow_default_settings',
				'type'        => 'subgroup',
				'name'        => __( 'Default Settings', 'socialsnap' ),
				'parent_name' => __( 'Social Followers', 'socialsnap' ),
				'desc'        => __( 'How your follow buttons look, unless a shortcode, block or widget has its own settings.', 'socialsnap' ),
				'fields'      => array(
					'ss_sf_button_size'      => array(
						'id'      => 'ss_sf_button_size',
						'name'    => esc_html__( 'Button Size', 'socialsnap' ),
						'type'    => 'radio',
						'desc'    => '',
						'options' => array(
							'large'   => __( 'Large', 'socialsnap' ),
							'regular' => __( 'Regular', 'socialsnap' ),
							'small'   => __( 'Small', 'socialsnap' ),
						),
						'default' => 'regular',
					),
					'ss_sf_button_columns'   => array(
						'id'      => 'ss_sf_button_columns',
						'name'    => esc_html__( 'Button Columns', 'socialsnap' ),
						'type'    => 'dropdown',
						'desc'    => '',
						'options' => array(
							'1' => __( '1 Column', 'socialsnap' ),
							'2' => __( '2 Columns', 'socialsnap' ),
							'3' => __( '3 Columns', 'socialsnap' ),
							'4' => __( '4 Columns', 'socialsnap' ),
							'5' => __( '5 Columns', 'socialsnap' ),
						),
						'default' => '1',
					),
					'ss_sf_button_spacing'   => array(
						'id'      => 'ss_sf_button_spacing',
						'name'    => esc_html__( 'Button Spacing', 'socialsnap' ),
						'desc'    => esc_html__( 'Adds space between the buttons.', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => false,
					),
					'ss_sf_button_vertical'  => array(
						'id'      => 'ss_sf_button_vertical',
						'name'    => esc_html__( 'Vertical Layout', 'socialsnap' ),
						'desc'    => esc_html__( 'Shows the icon above the text on each button.', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => false,
					),
					'ss_sf_total_followers'  => array(
						'id'      => 'ss_sf_total_followers',
						'name'    => esc_html__( 'Total Followers', 'socialsnap' ),
						'desc'    => esc_html__( 'Shows the followers from all networks added together.', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => false,
					),
					'ss_sf_button_followers' => array(
						'id'      => 'ss_sf_button_followers',
						'name'    => esc_html__( 'Network Followers', 'socialsnap' ),
						'desc'    => esc_html__( 'Shows the follower count on each button, for networks that give one.', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => true,
					),
					'ss_sf_button_labels'    => array(
						'id'      => 'ss_sf_button_labels',
						'name'    => esc_html__( 'Network Labels', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => true,
					),
					'ss_sf_button_scheme'    => array(
						'id'      => 'ss_sf_button_scheme',
						'name'    => esc_html__( 'Color Scheme', 'socialsnap' ),
						'type'    => 'radio',
						'desc'    => '',
						'options' => array(
							'default' => __( 'Network Colors', 'socialsnap' ),
							'light'   => __( 'Light', 'socialsnap' ),
							'dark'    => __( 'Dark', 'socialsnap' ),
						),
						'default' => 'default',
					),
				),
			),
		),

		'ss_social_follow_widget' => array(
			'type'   => 'subgroup',
			'id'     => 'ss_social_follow_widget',
			'name'   => esc_html__( 'Widget', 'socialsnap' ),
			'fields' => array(),
		),
	),
	'ss_click_tweet'        => array(
		'id'     => 'ss_click_tweet',
		'name'   => esc_html__( 'Click to Tweet', 'socialsnap' ),
		'desc'   => esc_html__( 'How your Click to Tweet boxes look and what they share, unless a box has its own settings.', 'socialsnap' ),
		'icon'   => 'twitter-outline',
		'fields' => array(
			'ss_ctt_include_via'   => array(
				'id'      => 'ss_ctt_include_via',
				'name'    => esc_html__( 'Include via @username', 'socialsnap' ),
				'desc'    => esc_html__( 'Adds "via @username" to the end of the post. Enter your X username in Social Identity, X.', 'socialsnap' ),
				'type'    => 'toggle',
				'default' => true,
			),
			'ss_ctt_include_link'  => array(
				'id'      => 'ss_ctt_include_link',
				'name'    => esc_html__( 'Include Page Link', 'socialsnap' ),
				'desc'    => esc_html__( 'Adds the address of the page to the post.', 'socialsnap' ),
				'type'    => 'toggle',
				'default' => true,
			),
			'ss_ctt_related'       => array(
				'id'      => 'ss_ctt_related',
				'name'    => esc_html__( 'Related Accounts', 'socialsnap' ),
				'desc'    => esc_html__( 'Up to two X @usernames. X might suggest following them after a visitor posts.', 'socialsnap' ),
				'type'    => 'ctt_related',
				'default' => true,
			),
			'ss_ctt_hide_mobile'   => array(
				'id'      => 'ss_ctt_hide_mobile',
				'name'    => esc_html__( 'Hide on Mobile', 'socialsnap' ),
				'type'    => 'toggle',
				'default' => false,
			),
			'ss_ctt_preview_style' => array(
				'id'      => 'ss_ctt_preview_style',
				'name'    => esc_html__( 'Default Style', 'socialsnap' ),
				'desc'    => esc_html__( 'A single Click to Tweet box can use another style.', 'socialsnap' ),
				'type'    => 'radio',
				'options' => array(
					'1' => __( 'Style 1', 'socialsnap' ),
					'2' => __( 'Style 2', 'socialsnap' ),
					'3' => __( 'Style 3', 'socialsnap' ),
					'4' => __( 'Style 4', 'socialsnap' ),
					'5' => __( 'Style 5', 'socialsnap' ),
					'6' => __( 'Style 6', 'socialsnap' ),
				),
				'default' => '1',
			),
		),
	),
	'ss_meta_tags'          => array(
		'id'       => 'ss_meta_tags',
		'name'     => esc_html__( 'Social Meta', 'socialsnap' ),
		'desc'     => esc_html__( 'Tells Facebook, X, LinkedIn and others which title, description and image to show when your pages are shared.', 'socialsnap' ),
		'pro'      => true,
		'pro_info' => esc_html__( 'Control how your posts look when shared on social media. Specify custom images, titles and descriptions.', 'socialsnap' ),
		'icon'     => 'api',
		'fields'   => array(),
	),
	'ss_social_identity'    => array(
		'id'     => 'ss_social_identity',
		'name'   => esc_html__( 'Social Identity', 'socialsnap' ),
		'icon'   => 'social-id',
		'type'   => 'group',
		'fields' => array(
			'ss_social_identity_twitter' => array(
				'id'          => 'ss_social_identity_twitter',
				'name'        => __( 'X', 'socialsnap' ),
				'parent_name' => __( 'Social Identity', 'socialsnap' ),
				'desc'        => __( 'Your X account, for posts that visitors share.', 'socialsnap' ),
				'fields'      => array(
					'ss_twitter_username' => array(
						'id'          => 'ss_twitter_username',
						'name'        => esc_html__( 'X Username', 'socialsnap' ),
						'desc'        => esc_html__( 'Added as "via @username" when visitors share to X, and in Click to Tweet.', 'socialsnap' ),
						'type'        => 'text',
						'placeholder' => '@username',
					),
				),
			),
		),
	),
	'ss_advanced_settings'  => array(
		'id'     => 'ss_advanced_settings',
		'name'   => esc_html__( 'Advanced', 'socialsnap' ),
		'icon'   => 'general',
		'type'   => 'group',
		'fields' => array(
			'ss_analytics_tracking'   => array(
				'id'          => 'ss_analytics_tracking',
				'name'        => esc_html__( 'Analytics Tracking', 'socialsnap' ),
				'desc'        => __( 'See in your analytics which buttons visitors click, and which visits come from shared links.', 'socialsnap' ),
				'pro'         => true,
				'parent_name' => __( 'Advanced Settings', 'socialsnap' ),
				'fields'      => array(),
			),
			'ss_share_count_recovery' => array(
				'id'          => 'ss_share_count_recovery',
				'name'        => esc_html__( 'Share Count Recovery', 'socialsnap' ),
				'desc'        => __( 'After you change your domain, switch to https or change your permalinks, networks still count shares for your old addresses. Describe the old addresses here, and Social Snap adds those shares to your counts.', 'socialsnap' ),
				'parent_name' => __( 'Advanced Settings', 'socialsnap' ),
				'type'        => 'subgroup',
				'pro'         => true,
				'fields'      => array(),
			),
			'ss_link_shortening'      => array(
				'id'          => 'ss_link_shortening',
				'name'        => esc_html__( 'Link Shortening', 'socialsnap' ),
				'desc'        => __( 'Shortens the links that visitors share.', 'socialsnap' ),
				'pro'         => true,
				'parent_name' => __( 'Advanced Settings', 'socialsnap' ),
				'type'        => 'subgroup',
				'fields'      => array(),
			),
			'ss_plugin_data'          => array(
				'id'          => 'ss_plugin_data',
				'name'        => __( 'Plugin Data', 'socialsnap' ),
				'parent_name' => __( 'Advanced', 'socialsnap' ),
				'type'        => 'subgroup',
				'fields'      => array(
					'ss_remove_signature'        => array(
						'id'      => 'ss_remove_signature',
						'name'    => esc_html__( 'Remove "Powered by Social Snap" Link', 'socialsnap' ),
						'desc'    => esc_html__( 'The link shows at the bottom of the All Networks and Copy Link windows.', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => true,
					),
					'ss_remove_notices'          => array(
						'id'      => 'ss_remove_notices',
						'name'    => esc_html__( 'Hide Plugin Announcements', 'socialsnap' ),
						'desc'    => esc_html__( 'Hides Social Snap\'s rating request and add-on notices in your dashboard.', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => false,
					),
					'ss_uninstall_delete'        => array(
						'id'      => 'ss_uninstall_delete',
						'name'    => esc_html__( 'Delete All Data When the Plugin Is Deleted', 'socialsnap' ),
						'desc'    => esc_html__( 'When you delete Social Snap on the Plugins page, its settings, statistics, share counts and view counts are deleted too. Deactivating the plugin deletes nothing.', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => false,
					),
					'ss_uninstall_complete_note' => array(
						'id'      => 'ss_uninstall_complete_note',
						'name'    => esc_html__( 'Warning:', 'socialsnap' ),
						'desc'    => esc_html__( 'This can\'t be undone. If you want to keep your settings, export them first in Import / Export.', 'socialsnap' ),
						'type'    => 'note',
						'default' => false,
						'dependency' => array(
							'element' => 'ss_uninstall_delete',
							'value'   => 'true',
						),
					),
				),
			),
			'ss_gdpr'                 => array(
				'id'          => 'ss_gdpr',
				'name'        => __( 'GDPR Compliance', 'socialsnap' ),
				'parent_name' => __( 'Advanced', 'socialsnap' ),
				'fields'      => array(
					'ss_remove_cookies'   => array(
						'id'      => 'ss_remove_cookies',
						'name'    => esc_html__( 'Disable the View Count Cookie', 'socialsnap' ),
						'desc'    => esc_html__( 'Social Snap sets a cookie, so that a visitor\'s views of a post are counted once per visit. With this on, there\'s no cookie and every page load counts as a view.', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => false,
					),
					'ss_remove_user_data' => array(
						'id'      => 'ss_remove_user_data',
						'name'    => esc_html__( 'Don\'t Store IP Addresses', 'socialsnap' ),
						'desc'    => esc_html__( 'Social Snap saves a visitor\'s IP address with each share click and like, to count that visitor once. With this on, no new addresses are saved. Repeated clicks are all counted, and the Like button doesn\'t remember who liked.', 'socialsnap' ),
						'type'    => 'toggle',
						'default' => false,
					),
				),
			),

		),
	),
	'ss_import'             => array(
		'id'     => 'ss_import',
		'name'   => esc_html__( 'Import / Export', 'socialsnap' ),
		'icon'   => 'import',
		'fields' => array(
			array(
				'id'   => 'ss_ie_export',
				'name' => esc_html__( 'Export Settings', 'socialsnap' ),
				'desc' => '',
				'type' => 'export',
			),
			array(
				'id'   => 'ss_ie_import',
				'name' => esc_html__( 'Import Settings', 'socialsnap' ),
				'desc' => '',
				'type' => 'import',
			),
			array(
				'id'   => 'ss_ie_restore',
				'name' => esc_html__( 'Reset Settings', 'socialsnap' ),
				'desc' => __( 'Reset Social Snap settings to default values.', 'socialsnap' ),
				'type' => 'restore',
			),
			array(
				'id'   => 'ss_ie_info',
				'name' => esc_html__( 'Note:', 'socialsnap' ),
				'desc' => __( 'The export file contains your settings, not your statistics. It includes any keys you entered, so don\'t share it with anyone.', 'socialsnap' ),
				'type' => 'note',
			),
		),
	),
	'ss_social_login'       => array(
		'id'     => 'ss_social_login',
		'name'   => esc_html__( 'Social Login', 'socialsnap' ),
		'type'   => 'subgroup',
		'desc'   => __( 'Allow your visitors to log in using their favorite social accounts.', 'socialsnap' ),
		'pro'    => true,
		'icon'   => 'login',
		'fields' => array(
			'ss_social_login_note' => array(
				'id'   => 'ss_social_login_note',
				'name' => esc_html__( 'Note:', 'socialsnap' ),
				// translators: %1$s and %2$s are opening and closing anchor tags.
				'desc' => sprintf( __( 'Install Social Login from %1$sAddons%2$s.', 'socialsnap' ), '<a href="' . admin_url( 'admin.php?page=socialsnap-addons' ) . '">', '</a>' ),
				'type' => 'note',
			),
		),
	),
	'ss_content_locker'     => array(
		'id'     => 'ss_content_locker',
		'name'   => esc_html__( 'Content Locker', 'socialsnap' ),
		'type'   => 'subgroup',
		'desc'   => __( 'Give readers some pages free, then ask them to pay or sign up to read on.', 'socialsnap' ),
		'pro'    => true,
		'icon'   => 'locker',
		'fields' => array(
			'ss_content_locker_note' => array(
				'id'   => 'ss_content_locker_note',
				'name' => esc_html__( 'Note:', 'socialsnap' ),
				// translators: %1$s and %2$s are opening and closing anchor tags.
				'desc' => sprintf( __( 'Install Content Locker from %1$sAddons%2$s.', 'socialsnap' ), '<a href="' . admin_url( 'admin.php?page=socialsnap-addons' ) . '">', '</a>' ),
				'type' => 'note',
			),
		),
	),
	'ss_boost_old_posts'    => array(
		'id'     => 'ss_boost_old_posts',
		'name'   => esc_html__( 'Boost Old Posts', 'socialsnap' ),
		'desc'   => __( 'Revive your old posts by automatically sharing them on Facebook, X, LinkedIn, Threads, Bluesky and more.', 'socialsnap' ),
		'icon'   => 'analytics',
		'pro'    => true,
		'fields' => array(
			'ss_bop_note' => array(
				'id'   => 'ss_bop_note',
				'name' => esc_html__( 'Note:', 'socialsnap' ),
				// translators: %1$s and %2$s are opening and closing anchor tags.
				'desc' => sprintf( __( 'Install Boost Old Posts from %1$sAddons%2$s.', 'socialsnap' ), '<a href="' . admin_url( 'admin.php?page=socialsnap-addons' ) . '">', '</a>' ),
				'type' => 'note',
			),
		),
	),
	'ss_social_auto_poster' => array(
		'id'     => 'ss_social_auto_poster',
		'name'   => esc_html__( 'Social Auto-Poster', 'socialsnap' ),
		'desc'   => __( 'Automatically share your new posts to Facebook, X, LinkedIn, Threads, Bluesky and more.', 'socialsnap' ),
		'icon'   => 'plus',
		'pro'    => true,
		'fields' => array(
			'ss_bop_note' => array(
				'id'   => 'ss_bop_note',
				'name' => esc_html__( 'Note:', 'socialsnap' ),
				// translators: %1$s and %2$s are opening and closing anchor tags.
				'desc' => sprintf( __( 'Install Social Auto-Poster from %1$sAddons%2$s.', 'socialsnap' ), '<a href="' . admin_url( 'admin.php?page=socialsnap-addons' ) . '">', '</a>' ),
				'type' => 'note',
			),
		),
	),
);

if ( ! socialsnap()->pro ) {
	// Only the paid version counts views, so there is no cookie to turn off.
	unset( $config['ss_advanced_settings']['fields']['ss_gdpr']['fields']['ss_remove_cookies'] );

	$config['ss_social_follow']['fields']['ss_social_follow_networks_display']['fields']['ss_follow_update_pro_notice'] = array(
		'id'   => 'ss_follow_update_pro_notice',
		'name' => esc_html__( 'Go Premium', 'socialsnap' ),
		'desc' => __( 'Social Snap Pro adds 44 more follow networks and automatic follower counts for some of them.', 'socialsnap' ),
		'type' => 'info',
	);
}

return apply_filters( 'socialsnap_settings_config', $config );
