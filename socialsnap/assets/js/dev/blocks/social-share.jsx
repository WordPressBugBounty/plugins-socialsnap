/**
 * Social Share.
 */

import { ButtonColors, data, field, lineField, NetworkPicker, Preview, Select } from './shared.jsx';

const { __ } = wp.i18n;
const { registerBlockType } = wp.blocks;
const { BlockControls, InspectorControls } = wp.blockEditor;
const { PanelBody, TextareaControl, TextControl, ToggleControl, ToolbarButton, ToolbarGroup } = wp.components;

const ALIGNMENTS = [
	['left', 'editor-alignleft', __('Align left', 'socialsnap')],
	['center', 'editor-aligncenter', __('Align center', 'socialsnap')],
	['right', 'editor-alignright', __('Align right', 'socialsnap')],
	['stretched', 'editor-justify', __('Stretch', 'socialsnap')],
];

const Edit = ({ attributes, setAttributes }) => {
	const set = (name) => (value) => setAttributes({ [name]: value });
	const toggle = (name) => ({ ...field, checked: attributes[name], onChange: set(name) });
	const choice = (name) => ({ value: attributes[name], onChange: set(name) });
	const text = (name) => ({ value: attributes[name] || '', onChange: set(name) });

	return (
		<>
			<BlockControls>
				<ToolbarGroup>
					{ALIGNMENTS.map(([align, icon, title]) => (
						<ToolbarButton
							key={align}
							icon={icon}
							label={title}
							isPressed={attributes.align === align}
							onClick={() => setAttributes({ align })}
						/>
					))}
				</ToolbarGroup>
			</BlockControls>

			<InspectorControls>
				<PanelBody title={__('Networks', 'socialsnap')}>
					<NetworkPicker
						value={attributes.networks}
						onChange={set('networks')}
						networks={data.share_networks}
						inherited={data.share_networks_default}
					/>
					<ToggleControl
						label={__('“More” button', 'socialsnap')}
						help={__('Opens a list of all networks.', 'socialsnap')}
						{...toggle('all_networks')}
					/>
				</PanelBody>

				<PanelBody title={__('What is shared', 'socialsnap')} initialOpen={false}>
					<TextareaControl
						{...field}
						label={__('Text', 'socialsnap')}
						help={__('Leave it empty to use the title of the page.', 'socialsnap')}
						{...text('share_text')}
					/>
					{data.is_pro && (
						<TextControl
						{...lineField}
							type='url'
							label={__('Another page', 'socialsnap')}
							help={__('The address of a page on this site. Leave it empty to share the page with the block.', 'socialsnap')}
							{...text('share_target')}
						/>
					)}
				</PanelBody>

				<PanelBody title={__('Design', 'socialsnap')}>
					<TextControl
						{...lineField}
						label={__('Text above the buttons', 'socialsnap')}
						{...text('share_label')}
					/>
					<Select
						label={__('Shape', 'socialsnap')}
						options={{
							rounded: __('Rounded', 'socialsnap'),
							circle: __('Circle', 'socialsnap'),
							rectangle: __('Rectangle', 'socialsnap'),
							slanted: __('Slanted', 'socialsnap'),
						}}
						value={attributes.shape === 'rectanble' ? 'rectangle' : attributes.shape} // Misspelled until 1.6
						onChange={set('shape')}
					/>
					<Select
						label={__('Size', 'socialsnap')}
						options={{
							small: __('Small', 'socialsnap'),
							regular: __('Regular', 'socialsnap'),
							large: __('Large', 'socialsnap'),
						}}
						{...choice('size')}
					/>
					<Select
						label={__('On the buttons', 'socialsnap')}
						options={{
							none: __('Only the icon', 'socialsnap'),
							label: __('Name of the network', 'socialsnap'),
							count: __('Number of shares', 'socialsnap'),
							both: __('Name and number of shares', 'socialsnap'),
						}}
						{...choice('labels')}
					/>
					{data.is_pro && (
						<Select
							label={__('Hover animation', 'socialsnap')}
							options={{
								'ss-hover-animation-fade': __('Fade', 'socialsnap'),
								'ss-hover-animation-1': __('Slide background', 'socialsnap'),
								'ss-reveal-label': __('Reveal label', 'socialsnap'),
							}}
							{...choice('hover_animation')}
						/>
					)}
					<ToggleControl label={__('Space between buttons', 'socialsnap')} {...toggle('spacing')} />
					<ToggleControl label={__('Hide on mobile', 'socialsnap')} {...toggle('hide_on_mobile')} />
				</PanelBody>

				<PanelBody title={__('Total shares', 'socialsnap')} initialOpen={false}>
					<ToggleControl label={__('Show the total', 'socialsnap')} {...toggle('total')} />
					{attributes.total && data.is_pro && (
						<>
							<Select
								label={__('Style', 'socialsnap')}
								options={{
									none: __('Number only', 'socialsnap'),
									icon: __('With an icon', 'socialsnap'),
									separator: __('With a separator', 'socialsnap'),
									both: __('With an icon and a separator', 'socialsnap'),
								}}
								{...choice('inline_total_style')}
							/>
							<Select
								label={__('Position', 'socialsnap')}
								options={{ left: __('Left', 'socialsnap'), right: __('Right', 'socialsnap') }}
								{...choice('total_share_placement')}
							/>
						</>
					)}
				</PanelBody>

				<ButtonColors
					button={attributes.button_color}
					onChangeButton={set('button_color')}
					icon={attributes.icon_color}
					onChangeIcon={set('icon_color')}
				/>
			</InspectorControls>

			<Preview
				block='socialsnap/social-share'
				attributes={attributes}
				title={__('Social Share', 'socialsnap')}
				empty={__('Add a network in the sidebar.', 'socialsnap')}
			/>
		</>
	);
};

registerBlockType('socialsnap/social-share', { icon: 'share', edit: Edit, save: () => null });
