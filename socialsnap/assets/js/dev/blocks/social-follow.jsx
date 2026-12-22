/**
 * Social Follow.
 */

import { ButtonColors, data, field, lineField, NetworkPicker, Preview, Select } from './shared.jsx';

const { __ } = wp.i18n;
const { registerBlockType } = wp.blocks;
const { InspectorControls } = wp.blockEditor;
const { ExternalLink, PanelBody, RangeControl, ToggleControl } = wp.components;

const Edit = ({ attributes, setAttributes }) => {
	const set = (name) => (value) => setAttributes({ [name]: value });
	const toggle = (name) => ({ ...field, checked: attributes[name], onChange: set(name) });

	const settingsLink = data.follow_settings_url && (
		<ExternalLink href={data.follow_settings_url}>{__('Add your profiles', 'socialsnap')}</ExternalLink>
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={__('Networks', 'socialsnap')}>
					<NetworkPicker
						value={attributes.networks}
						onChange={set('networks')}
						networks={data.follow_networks}
						inherited={data.follow_profiles}
						note={(name) => !data.follow_profiles.includes(name) && __('No profile', 'socialsnap')}
						noteHelp={
							<>
								{__('Buttons without a profile lead nowhere.', 'socialsnap')} {settingsLink}
							</>
						}
					/>
				</PanelBody>

				<PanelBody title={__('Design', 'socialsnap')}>
					<RangeControl
						{...lineField}
						label={__('Columns', 'socialsnap')}
						min={1}
						max={5}
						value={Number(attributes.columns)}
						onChange={(value) => setAttributes({ columns: String(value || 1) })}
					/>
					<Select
						label={__('Size', 'socialsnap')}
						options={{
							small: __('Small', 'socialsnap'),
							regular: __('Regular', 'socialsnap'),
							large: __('Large', 'socialsnap'),
						}}
						value={attributes.size}
						onChange={set('size')}
					/>
					<Select
						label={__('Color scheme', 'socialsnap')}
						options={{
							default: __('Default', 'socialsnap'),
							light: __('Light', 'socialsnap'),
							dark: __('Dark', 'socialsnap'),
						}}
						value={attributes.scheme}
						onChange={set('scheme')}
					/>
					<ToggleControl label={__('Text on the buttons', 'socialsnap')} {...toggle('labels')} />
					<ToggleControl label={__('Vertical layout', 'socialsnap')} {...toggle('vertical')} />
					<ToggleControl label={__('Space between buttons', 'socialsnap')} {...toggle('spacing')} />
				</PanelBody>

				<PanelBody title={__('Followers', 'socialsnap')} initialOpen={false}>
					<ToggleControl label={__('On each button', 'socialsnap')} {...toggle('buttonFollowers')} />
					<ToggleControl label={__('Total, above the buttons', 'socialsnap')} {...toggle('totalFollowers')} />
				</PanelBody>

				<ButtonColors
					button={attributes.buttonColor}
					onChangeButton={set('buttonColor')}
					icon={attributes.iconColor}
					onChangeIcon={set('iconColor')}
				/>
			</InspectorControls>

			<Preview
				block='socialsnap/social-follow'
				attributes={attributes}
				title={__('Social Follow', 'socialsnap')}
				empty={
					<div>
						<p>{__('Pick networks in the sidebar, or add your profiles in the settings.', 'socialsnap')}</p>
						{settingsLink}
					</div>
				}
			/>
		</>
	);
};

registerBlockType('socialsnap/social-follow', {
	icon: 'groups',
	edit: Edit,
	save: () => null,
	// New blocks start with the profiles of the settings page. The default in block.json has to
	// stay, for the posts saved with it.
	variations: [
		{
			name: 'profiles',
			title: __('Social Follow', 'socialsnap'),
			isDefault: true,
			attributes: { networks: '' },
		},
	],
});
