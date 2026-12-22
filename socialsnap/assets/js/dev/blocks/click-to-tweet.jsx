/**
 * Click to Tweet: the quote and the button's text are written right in the block.
 */

import { data, field, Icon, Select } from './shared.jsx';

const { __, _n, sprintf } = wp.i18n;
const { createBlock, registerBlockType } = wp.blocks;
const { InspectorControls, RichText, useBlockProps } = wp.blockEditor;
const { PanelBody, TextareaControl } = wp.components;

const LIMIT = 280;
const LINK_LENGTH = 23; // X counts every link as this many characters

const toText = (html) => new DOMParser().parseFromString(html, 'text/html').body.textContent;

const charactersLeft = ({ content, tweet, link, via }) => {
	const isOn = (value, setting) => (value === 'default' ? setting : value === '1');
	let length = [...toText(tweet || content || '')].length;

	if (isOn(link, data.ctt.link)) length += 1 + LINK_LENGTH;
	if (isOn(via, data.ctt.via) && data.ctt.user) length += ` via @${data.ctt.user}`.length;

	return LIMIT - length;
};

const Edit = ({ attributes, setAttributes }) => {
	const { content, tweet, label, design, via, link } = attributes;
	const left = charactersLeft(attributes);
	const shownDesign = design === 'default' ? data.ctt.design : design;
	const yesOrNo = {
		default: __('As in the settings', 'socialsnap'),
		1: __('Yes', 'socialsnap'),
		0: __('No', 'socialsnap'),
	};

	return (
		<>
			<InspectorControls>
				<PanelBody title={__('Post on X', 'socialsnap')}>
					<TextareaControl
						{...field}
						label={__('Text of the post', 'socialsnap')}
						help={
							left < 0
								? sprintf(
										/* translators: %d: number of characters */
										_n('%d character too long for X.', '%d characters too long for X.', -left, 'socialsnap'),
										-left
									)
								: sprintf(
										/* translators: %d: number of characters */
										_n('%d character left.', '%d characters left.', left, 'socialsnap'),
										left
									)
						}
						placeholder={toText(content || '') || __('The same as the quote', 'socialsnap')}
						value={tweet || ''}
						onChange={(value) => setAttributes({ tweet: value })}
					/>
					<Select
						label={__('Add a link to this page', 'socialsnap')}
						value={link}
						options={yesOrNo}
						onChange={(value) => setAttributes({ link: value })}
					/>
					<Select
						label={__('Add “via @username”', 'socialsnap')}
						help={
							data.ctt.user
								? `@${data.ctt.user}`
								: __('Add your X username under Social Identity in the settings first.', 'socialsnap')
						}
						value={via}
						options={yesOrNo}
						onChange={(value) => setAttributes({ via: value })}
					/>
				</PanelBody>
				<PanelBody title={__('Design', 'socialsnap')}>
					<Select
						label={__('Design', 'socialsnap')}
						value={design}
						options={{
							default: __('As in the settings', 'socialsnap'),
							1: __('Style 1', 'socialsnap'),
							2: __('Style 2', 'socialsnap'),
							3: __('Style 3', 'socialsnap'),
							4: __('Style 4', 'socialsnap'),
							5: __('Style 5', 'socialsnap'),
							6: __('Style 6', 'socialsnap'),
						}}
						onChange={(value) => setAttributes({ design: value })}
					/>
				</PanelBody>
			</InspectorControls>

			<div {...useBlockProps({ className: `ss-ctt-wrapper ss-ctt-style-${shownDesign}` })}>
				<RichText
					identifier='content'
					tagName='div'
					className='ss-ctt-tweet'
					aria-label={__('Quote', 'socialsnap')}
					placeholder={__('Write a quote to share…', 'socialsnap')}
					allowedFormats={['core/bold', 'core/italic']}
					value={content || ''}
					onChange={(value) => setAttributes({ content: value })}
				/>
				<div className='ss-ctt-link'>
					<RichText
						identifier='label'
						tagName='span'
						aria-label={__('Text of the button', 'socialsnap')}
						placeholder={__('Click to Tweet', 'socialsnap')}
						allowedFormats={[]}
						disableLineBreaks
						value={label || ''}
						onChange={(value) => setAttributes({ label: toText(value) })}
					/>
					<Icon name='twitter' />
				</div>
			</div>
		</>
	);
};

// "style" was the design until 1.6. WordPress uses that name for spacing now.
const beforeDesign = {
	attributes: {
		content: { type: 'string' },
		tweet: { type: 'string' },
		style: { type: 'string', default: 'default' },
		via: { type: 'string', default: 'default' },
		link: { type: 'string', default: 'default' },
	},
	isEligible: ({ style }) => typeof style === 'string',
	migrate: ({ style, ...attributes }) => ({ ...attributes, design: style }),
	save: () => null,
};

const fromText = (blockName, attribute) => ({
	type: 'block',
	blocks: [blockName],
	transform: (attributes) =>
		createBlock('socialsnap/click-to-tweet', { content: toText(String(attributes[attribute] || '')) }),
});

registerBlockType('socialsnap/click-to-tweet', {
	icon: <Icon name='twitter' />,
	edit: Edit,
	save: () => null,
	deprecated: [beforeDesign],
	transforms: {
		from: [fromText('core/paragraph', 'content'), fromText('core/pullquote', 'value')],
		to: [
			{
				type: 'block',
				blocks: ['core/paragraph'],
				transform: ({ content }) => createBlock('core/paragraph', { content }),
			},
		],
	},
});
