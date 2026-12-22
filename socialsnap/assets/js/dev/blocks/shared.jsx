/**
 * Parts that the blocks share.
 */

const { __, sprintf } = wp.i18n;
const { useState } = wp.element;
const { PanelColorSettings, useBlockProps } = wp.blockEditor;
const { Button, ComboboxControl, Disabled, Placeholder, SelectControl } = wp.components;
const ServerSideRender = wp.serverSideRender;

export const data = window.socialsnap_block_editor;

// The current look of WordPress's fields: all of them, and those with a single line.
export const field = { __nextHasNoMarginBottom: true };
export const lineField = { ...field, __next40pxDefaultSize: true };

export const Icon = ({ name }) => (
	<i aria-hidden='true' dangerouslySetInnerHTML={{ __html: data.icons[name] || '' }} />
);

/**
 * A list of choices. The options are an object: value and label.
 */
export const Select = ({ options, ...props }) => (
	<SelectControl
		{...lineField}
		{...props}
		options={Object.entries(options).map(([value, label]) => ({ value, label }))}
	/>
);

/**
 * The networks of a block: add, remove, and reorder by dragging or with the arrows.
 *
 * They are saved as one text, with a network on each line. An empty text means the networks of
 * the settings page (inherited). note() returns a remark about a network, and noteHelp explains it.
 */
export const NetworkPicker = ({ value, onChange, networks, inherited, note, noteHelp }) => {
	const [dragged, setDragged] = useState(null);

	const chosen = value
		.toLowerCase()
		.split('\n')
		.map((name) => name.replace(/\s/g, ''))
		.filter((name, index, all) => networks[name] && all.indexOf(name) === index);
	const list = value.trim() ? chosen : inherited.filter((name) => networks[name]);

	const save = (names) => onChange(names.join('\n'));

	const move = (from, to) => {
		const names = [...list];
		names.splice(to, 0, names.splice(from, 1)[0]);
		save(names);
	};

	return (
		<div className='ss-network-picker'>
			<ComboboxControl
				{...lineField}
				label={__('Add a network', 'socialsnap')}
				placeholder={__('Search networks…', 'socialsnap')}
				value={null}
				options={Object.keys(networks)
					.filter((name) => !list.includes(name))
					.map((name) => ({ value: name, label: networks[name] }))}
				onChange={(name) => name && save([...list, name])}
			/>

			{list.length > 0 && (
				<ul>
					{list.map((name, index) => (
						<li
							key={name}
							draggable
							className={dragged === index ? 'is-dragged' : undefined}
							onDragStart={(event) => {
								event.dataTransfer.effectAllowed = 'move';
								event.dataTransfer.setData('text/plain', networks[name]);
								setDragged(index);
							}}
							onDragOver={(event) => dragged !== null && event.preventDefault()}
							onDrop={(event) => {
								event.preventDefault();
								if (dragged !== null && dragged !== index) move(dragged, index);
								setDragged(null);
							}}
							onDragEnd={() => setDragged(null)}
						>
							<span className='ss-network-picker-handle dashicons dashicons-menu' aria-hidden='true' />
							<span
								className='ss-network-picker-icon'
								aria-hidden='true'
								dangerouslySetInnerHTML={{ __html: data.icons[name] || '' }}
							/>
							<span className='ss-network-picker-name'>
								{networks[name]}
								{note?.(name) && <small>{note(name)}</small>}
							</span>
							<Button
								isSmall
								icon='arrow-up-alt2'
								/* translators: %s: name of a social network */
								label={sprintf(__('Move %s up', 'socialsnap'), networks[name])}
								disabled={index === 0}
								onClick={() => move(index, index - 1)}
							/>
							<Button
								isSmall
								icon='arrow-down-alt2'
								/* translators: %s: name of a social network */
								label={sprintf(__('Move %s down', 'socialsnap'), networks[name])}
								disabled={index === list.length - 1}
								onClick={() => move(index, index + 1)}
							/>
							<Button
								isSmall
								icon='no-alt'
								/* translators: %s: name of a social network */
								label={sprintf(__('Remove %s', 'socialsnap'), networks[name])}
								disabled={list.length === 1}
								onClick={() => save(list.filter((other) => other !== name))}
							/>
						</li>
					))}
				</ul>
			)}

			{note && list.some(note) && <p className='ss-network-picker-help'>{noteHelp}</p>}

			{value.trim() ? (
				<Button variant='link' onClick={() => onChange('')}>
					{__('Use the networks from the settings page', 'socialsnap')}
				</Button>
			) : (
				<p className='ss-network-picker-help'>{__('These are the networks from the settings page.', 'socialsnap')}</p>
			)}
		</div>
	);
};

/**
 * Colors of the buttons, in place of each network's own.
 */
export const ButtonColors = ({ button, onChangeButton, icon, onChangeIcon }) => (
	<PanelColorSettings
		title={__('Button colors', 'socialsnap')}
		initialOpen={false}
		colorSettings={[
			{ value: button, onChange: onChangeButton, label: __('Button', 'socialsnap') },
			{ value: icon, onChange: onChangeIcon, label: __('Icon and text', 'socialsnap') },
		]}
	/>
);

/**
 * The block as visitors see it: made by the same code as on the page.
 */
export const Preview = ({ block, attributes, title, empty }) => {
	// The editor adds these two to the block itself.
	const { style, className, ...shown } = attributes;

	return (
		<div {...useBlockProps()}>
			<Disabled>
				<ServerSideRender
					block={block}
					attributes={shown}
					EmptyResponsePlaceholder={() => <Placeholder label={title}>{empty}</Placeholder>}
				/>
			</Disabled>
		</div>
	);
};
