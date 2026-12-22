/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ 273
(__unused_webpack_module, __unused_webpack___webpack_exports__, __webpack_require__) {

/* harmony import */ var _shared_jsx__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(328);
/**
 * Click to Tweet: the quote and the button's text are written right in the block.
 */


const {
  __,
  _n,
  sprintf
} = wp.i18n;
const {
  createBlock,
  registerBlockType
} = wp.blocks;
const {
  InspectorControls,
  RichText,
  useBlockProps
} = wp.blockEditor;
const {
  PanelBody,
  TextareaControl
} = wp.components;
const LIMIT = 280;
const LINK_LENGTH = 23; // X counts every link as this many characters

const toText = html => new DOMParser().parseFromString(html, 'text/html').body.textContent;
const charactersLeft = ({
  content,
  tweet,
  link,
  via
}) => {
  const isOn = (value, setting) => value === 'default' ? setting : value === '1';
  let length = [...toText(tweet || content || '')].length;
  if (isOn(link, _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.ctt.link)) length += 1 + LINK_LENGTH;
  if (isOn(via, _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.ctt.via) && _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.ctt.user) length += ` via @${_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.ctt.user}`.length;
  return LIMIT - length;
};
const Edit = ({
  attributes,
  setAttributes
}) => {
  const {
    content,
    tweet,
    label,
    design,
    via,
    link
  } = attributes;
  const left = charactersLeft(attributes);
  const shownDesign = design === 'default' ? _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.ctt.design : design;
  const yesOrNo = {
    default: __('As in the settings', 'socialsnap'),
    1: __('Yes', 'socialsnap'),
    0: __('No', 'socialsnap')
  };
  return wp.element.createElement(wp.element.Fragment, null, wp.element.createElement(InspectorControls, null, wp.element.createElement(PanelBody, {
    title: __('Post on X', 'socialsnap')
  }, wp.element.createElement(TextareaControl, {
    ..._shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .field */ .ZZ,
    label: __('Text of the post', 'socialsnap'),
    help: left < 0 ? sprintf(/* translators: %d: number of characters */
    _n('%d character too long for X.', '%d characters too long for X.', -left, 'socialsnap'), -left) : sprintf(/* translators: %d: number of characters */
    _n('%d character left.', '%d characters left.', left, 'socialsnap'), left),
    placeholder: toText(content || '') || __('The same as the quote', 'socialsnap'),
    value: tweet || '',
    onChange: value => setAttributes({
      tweet: value
    })
  }), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Select */ .l6, {
    label: __('Add a link to this page', 'socialsnap'),
    value: link,
    options: yesOrNo,
    onChange: value => setAttributes({
      link: value
    })
  }), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Select */ .l6, {
    label: __('Add “via @username”', 'socialsnap'),
    help: _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.ctt.user ? `@${_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.ctt.user}` : __('Add your X username under Social Identity in the settings first.', 'socialsnap'),
    value: via,
    options: yesOrNo,
    onChange: value => setAttributes({
      via: value
    })
  })), wp.element.createElement(PanelBody, {
    title: __('Design', 'socialsnap')
  }, wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Select */ .l6, {
    label: __('Design', 'socialsnap'),
    value: design,
    options: {
      default: __('As in the settings', 'socialsnap'),
      1: __('Style 1', 'socialsnap'),
      2: __('Style 2', 'socialsnap'),
      3: __('Style 3', 'socialsnap'),
      4: __('Style 4', 'socialsnap'),
      5: __('Style 5', 'socialsnap'),
      6: __('Style 6', 'socialsnap')
    },
    onChange: value => setAttributes({
      design: value
    })
  }))), wp.element.createElement("div", useBlockProps({
    className: `ss-ctt-wrapper ss-ctt-style-${shownDesign}`
  }), wp.element.createElement(RichText, {
    identifier: "content",
    tagName: "div",
    className: "ss-ctt-tweet",
    "aria-label": __('Quote', 'socialsnap'),
    placeholder: __('Write a quote to share…', 'socialsnap'),
    allowedFormats: ['core/bold', 'core/italic'],
    value: content || '',
    onChange: value => setAttributes({
      content: value
    })
  }), wp.element.createElement("div", {
    className: "ss-ctt-link"
  }, wp.element.createElement(RichText, {
    identifier: "label",
    tagName: "span",
    "aria-label": __('Text of the button', 'socialsnap'),
    placeholder: __('Click to Tweet', 'socialsnap'),
    allowedFormats: [],
    disableLineBreaks: true,
    value: label || '',
    onChange: value => setAttributes({
      label: toText(value)
    })
  }), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Icon */ .In, {
    name: "twitter"
  }))));
};

// "style" was the design until 1.6. WordPress uses that name for spacing now.
const beforeDesign = {
  attributes: {
    content: {
      type: 'string'
    },
    tweet: {
      type: 'string'
    },
    style: {
      type: 'string',
      default: 'default'
    },
    via: {
      type: 'string',
      default: 'default'
    },
    link: {
      type: 'string',
      default: 'default'
    }
  },
  isEligible: ({
    style
  }) => typeof style === 'string',
  migrate: ({
    style,
    ...attributes
  }) => ({
    ...attributes,
    design: style
  }),
  save: () => null
};
const fromText = (blockName, attribute) => ({
  type: 'block',
  blocks: [blockName],
  transform: attributes => createBlock('socialsnap/click-to-tweet', {
    content: toText(String(attributes[attribute] || ''))
  })
});
registerBlockType('socialsnap/click-to-tweet', {
  icon: wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Icon */ .In, {
    name: "twitter"
  }),
  edit: Edit,
  save: () => null,
  deprecated: [beforeDesign],
  transforms: {
    from: [fromText('core/paragraph', 'content'), fromText('core/pullquote', 'value')],
    to: [{
      type: 'block',
      blocks: ['core/paragraph'],
      transform: ({
        content
      }) => createBlock('core/paragraph', {
        content
      })
    }]
  }
});

/***/ },

/***/ 328
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

/**
 * Parts that the blocks share.
 */

const {
  __,
  sprintf
} = wp.i18n;
const {
  useState
} = wp.element;
const {
  PanelColorSettings,
  useBlockProps
} = wp.blockEditor;
const {
  Button,
  ComboboxControl,
  Disabled,
  Placeholder,
  SelectControl
} = wp.components;
const ServerSideRender = wp.serverSideRender;
const data = window.socialsnap_block_editor;

// The current look of WordPress's fields: all of them, and those with a single line.
const field = {
  __nextHasNoMarginBottom: true
};
const lineField = {
  ...field,
  __next40pxDefaultSize: true
};
const Icon = ({
  name
}) => wp.element.createElement("i", {
  "aria-hidden": "true",
  dangerouslySetInnerHTML: {
    __html: data.icons[name] || ''
  }
});

/**
 * A list of choices. The options are an object: value and label.
 */
const Select = ({
  options,
  ...props
}) => wp.element.createElement(SelectControl, {
  ...lineField,
  ...props,
  options: Object.entries(options).map(([value, label]) => ({
    value,
    label
  }))
});

/**
 * The networks of a block: add, remove, and reorder by dragging or with the arrows.
 *
 * They are saved as one text, with a network on each line. An empty text means the networks of
 * the settings page (inherited). note() returns a remark about a network, and noteHelp explains it.
 */
const NetworkPicker = ({
  value,
  onChange,
  networks,
  inherited,
  note,
  noteHelp
}) => {
  const [dragged, setDragged] = useState(null);
  const chosen = value.toLowerCase().split('\n').map(name => name.replace(/\s/g, '')).filter((name, index, all) => networks[name] && all.indexOf(name) === index);
  const list = value.trim() ? chosen : inherited.filter(name => networks[name]);
  const save = names => onChange(names.join('\n'));
  const move = (from, to) => {
    const names = [...list];
    names.splice(to, 0, names.splice(from, 1)[0]);
    save(names);
  };
  return wp.element.createElement("div", {
    className: "ss-network-picker"
  }, wp.element.createElement(ComboboxControl, {
    ...lineField,
    label: __('Add a network', 'socialsnap'),
    placeholder: __('Search networks…', 'socialsnap'),
    value: null,
    options: Object.keys(networks).filter(name => !list.includes(name)).map(name => ({
      value: name,
      label: networks[name]
    })),
    onChange: name => name && save([...list, name])
  }), list.length > 0 && wp.element.createElement("ul", null, list.map((name, index) => wp.element.createElement("li", {
    key: name,
    draggable: true,
    className: dragged === index ? 'is-dragged' : undefined,
    onDragStart: event => {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', networks[name]);
      setDragged(index);
    },
    onDragOver: event => dragged !== null && event.preventDefault(),
    onDrop: event => {
      event.preventDefault();
      if (dragged !== null && dragged !== index) move(dragged, index);
      setDragged(null);
    },
    onDragEnd: () => setDragged(null)
  }, wp.element.createElement("span", {
    className: "ss-network-picker-handle dashicons dashicons-menu",
    "aria-hidden": "true"
  }), wp.element.createElement("span", {
    className: "ss-network-picker-icon",
    "aria-hidden": "true",
    dangerouslySetInnerHTML: {
      __html: data.icons[name] || ''
    }
  }), wp.element.createElement("span", {
    className: "ss-network-picker-name"
  }, networks[name], note?.(name) && wp.element.createElement("small", null, note(name))), wp.element.createElement(Button, {
    isSmall: true,
    icon: "arrow-up-alt2"
    /* translators: %s: name of a social network */,
    label: sprintf(__('Move %s up', 'socialsnap'), networks[name]),
    disabled: index === 0,
    onClick: () => move(index, index - 1)
  }), wp.element.createElement(Button, {
    isSmall: true,
    icon: "arrow-down-alt2"
    /* translators: %s: name of a social network */,
    label: sprintf(__('Move %s down', 'socialsnap'), networks[name]),
    disabled: index === list.length - 1,
    onClick: () => move(index, index + 1)
  }), wp.element.createElement(Button, {
    isSmall: true,
    icon: "no-alt"
    /* translators: %s: name of a social network */,
    label: sprintf(__('Remove %s', 'socialsnap'), networks[name]),
    disabled: list.length === 1,
    onClick: () => save(list.filter(other => other !== name))
  })))), note && list.some(note) && wp.element.createElement("p", {
    className: "ss-network-picker-help"
  }, noteHelp), value.trim() ? wp.element.createElement(Button, {
    variant: "link",
    onClick: () => onChange('')
  }, __('Use the networks from the settings page', 'socialsnap')) : wp.element.createElement("p", {
    className: "ss-network-picker-help"
  }, __('These are the networks from the settings page.', 'socialsnap')));
};

/**
 * Colors of the buttons, in place of each network's own.
 */
const ButtonColors = ({
  button,
  onChangeButton,
  icon,
  onChangeIcon
}) => wp.element.createElement(PanelColorSettings, {
  title: __('Button colors', 'socialsnap'),
  initialOpen: false,
  colorSettings: [{
    value: button,
    onChange: onChangeButton,
    label: __('Button', 'socialsnap')
  }, {
    value: icon,
    onChange: onChangeIcon,
    label: __('Icon and text', 'socialsnap')
  }]
});

/**
 * The block as visitors see it: made by the same code as on the page.
 */
const Preview = ({
  block,
  attributes,
  title,
  empty
}) => {
  // The editor adds these two to the block itself.
  const {
    style,
    className,
    ...shown
  } = attributes;
  return wp.element.createElement("div", useBlockProps(), wp.element.createElement(Disabled, null, wp.element.createElement(ServerSideRender, {
    block: block,
    attributes: shown,
    EmptyResponsePlaceholder: () => wp.element.createElement(Placeholder, {
      label: title
    }, empty)
  })));
};
/* harmony export */ __webpack_require__.d(__webpack_exports__, [
/* harmony export */   "In", 0, /* binding */ Icon,
/* harmony export */   "Lj", 0, /* binding */ lineField,
/* harmony export */   "XD", 0, /* binding */ ButtonColors,
/* harmony export */   "ZZ", 0, /* binding */ field,
/* harmony export */   "j2", 0, /* binding */ NetworkPicker,
/* harmony export */   "l6", 0, /* binding */ Select,
/* harmony export */   "lN", 0, /* binding */ Preview,
/* harmony export */   "p", 0, /* binding */ data
/* harmony export */ ]);


/***/ },

/***/ 954
(__unused_webpack_module, __unused_webpack___webpack_exports__, __webpack_require__) {

/* harmony import */ var _shared_jsx__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(328);
/**
 * Social Follow.
 */


const {
  __
} = wp.i18n;
const {
  registerBlockType
} = wp.blocks;
const {
  InspectorControls
} = wp.blockEditor;
const {
  ExternalLink,
  PanelBody,
  RangeControl,
  ToggleControl
} = wp.components;
const Edit = ({
  attributes,
  setAttributes
}) => {
  const set = name => value => setAttributes({
    [name]: value
  });
  const toggle = name => ({
    ..._shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .field */ .ZZ,
    checked: attributes[name],
    onChange: set(name)
  });
  const settingsLink = _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.follow_settings_url && wp.element.createElement(ExternalLink, {
    href: _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.follow_settings_url
  }, __('Add your profiles', 'socialsnap'));
  return wp.element.createElement(wp.element.Fragment, null, wp.element.createElement(InspectorControls, null, wp.element.createElement(PanelBody, {
    title: __('Networks', 'socialsnap')
  }, wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .NetworkPicker */ .j2, {
    value: attributes.networks,
    onChange: set('networks'),
    networks: _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.follow_networks,
    inherited: _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.follow_profiles,
    note: name => !_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.follow_profiles.includes(name) && __('No profile', 'socialsnap'),
    noteHelp: wp.element.createElement(wp.element.Fragment, null, __('Buttons without a profile lead nowhere.', 'socialsnap'), " ", settingsLink)
  })), wp.element.createElement(PanelBody, {
    title: __('Design', 'socialsnap')
  }, wp.element.createElement(RangeControl, {
    ..._shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .lineField */ .Lj,
    label: __('Columns', 'socialsnap'),
    min: 1,
    max: 5,
    value: Number(attributes.columns),
    onChange: value => setAttributes({
      columns: String(value || 1)
    })
  }), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Select */ .l6, {
    label: __('Size', 'socialsnap'),
    options: {
      small: __('Small', 'socialsnap'),
      regular: __('Regular', 'socialsnap'),
      large: __('Large', 'socialsnap')
    },
    value: attributes.size,
    onChange: set('size')
  }), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Select */ .l6, {
    label: __('Color scheme', 'socialsnap'),
    options: {
      default: __('Default', 'socialsnap'),
      light: __('Light', 'socialsnap'),
      dark: __('Dark', 'socialsnap')
    },
    value: attributes.scheme,
    onChange: set('scheme')
  }), wp.element.createElement(ToggleControl, {
    label: __('Text on the buttons', 'socialsnap'),
    ...toggle('labels')
  }), wp.element.createElement(ToggleControl, {
    label: __('Vertical layout', 'socialsnap'),
    ...toggle('vertical')
  }), wp.element.createElement(ToggleControl, {
    label: __('Space between buttons', 'socialsnap'),
    ...toggle('spacing')
  })), wp.element.createElement(PanelBody, {
    title: __('Followers', 'socialsnap'),
    initialOpen: false
  }, wp.element.createElement(ToggleControl, {
    label: __('On each button', 'socialsnap'),
    ...toggle('buttonFollowers')
  }), wp.element.createElement(ToggleControl, {
    label: __('Total, above the buttons', 'socialsnap'),
    ...toggle('totalFollowers')
  })), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .ButtonColors */ .XD, {
    button: attributes.buttonColor,
    onChangeButton: set('buttonColor'),
    icon: attributes.iconColor,
    onChangeIcon: set('iconColor')
  })), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Preview */ .lN, {
    block: "socialsnap/social-follow",
    attributes: attributes,
    title: __('Social Follow', 'socialsnap'),
    empty: wp.element.createElement("div", null, wp.element.createElement("p", null, __('Pick networks in the sidebar, or add your profiles in the settings.', 'socialsnap')), settingsLink)
  }));
};
registerBlockType('socialsnap/social-follow', {
  icon: 'groups',
  edit: Edit,
  save: () => null,
  // New blocks start with the profiles of the settings page. The default in block.json has to
  // stay, for the posts saved with it.
  variations: [{
    name: 'profiles',
    title: __('Social Follow', 'socialsnap'),
    isDefault: true,
    attributes: {
      networks: ''
    }
  }]
});

/***/ },

/***/ 928
(__unused_webpack_module, __unused_webpack___webpack_exports__, __webpack_require__) {

/* harmony import */ var _shared_jsx__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(328);
/**
 * Social Share.
 */


const {
  __
} = wp.i18n;
const {
  registerBlockType
} = wp.blocks;
const {
  BlockControls,
  InspectorControls
} = wp.blockEditor;
const {
  PanelBody,
  TextareaControl,
  TextControl,
  ToggleControl,
  ToolbarButton,
  ToolbarGroup
} = wp.components;
const ALIGNMENTS = [['left', 'editor-alignleft', __('Align left', 'socialsnap')], ['center', 'editor-aligncenter', __('Align center', 'socialsnap')], ['right', 'editor-alignright', __('Align right', 'socialsnap')], ['stretched', 'editor-justify', __('Stretch', 'socialsnap')]];
const Edit = ({
  attributes,
  setAttributes
}) => {
  const set = name => value => setAttributes({
    [name]: value
  });
  const toggle = name => ({
    ..._shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .field */ .ZZ,
    checked: attributes[name],
    onChange: set(name)
  });
  const choice = name => ({
    value: attributes[name],
    onChange: set(name)
  });
  const text = name => ({
    value: attributes[name] || '',
    onChange: set(name)
  });
  return wp.element.createElement(wp.element.Fragment, null, wp.element.createElement(BlockControls, null, wp.element.createElement(ToolbarGroup, null, ALIGNMENTS.map(([align, icon, title]) => wp.element.createElement(ToolbarButton, {
    key: align,
    icon: icon,
    label: title,
    isPressed: attributes.align === align,
    onClick: () => setAttributes({
      align
    })
  })))), wp.element.createElement(InspectorControls, null, wp.element.createElement(PanelBody, {
    title: __('Networks', 'socialsnap')
  }, wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .NetworkPicker */ .j2, {
    value: attributes.networks,
    onChange: set('networks'),
    networks: _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.share_networks,
    inherited: _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.share_networks_default
  }), wp.element.createElement(ToggleControl, {
    label: __('“More” button', 'socialsnap'),
    help: __('Opens a list of all networks.', 'socialsnap'),
    ...toggle('all_networks')
  })), wp.element.createElement(PanelBody, {
    title: __('What is shared', 'socialsnap'),
    initialOpen: false
  }, wp.element.createElement(TextareaControl, {
    ..._shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .field */ .ZZ,
    label: __('Text', 'socialsnap'),
    help: __('Leave it empty to use the title of the page.', 'socialsnap'),
    ...text('share_text')
  }), _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.is_pro && wp.element.createElement(TextControl, {
    ..._shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .lineField */ .Lj,
    type: "url",
    label: __('Another page', 'socialsnap'),
    help: __('The address of a page on this site. Leave it empty to share the page with the block.', 'socialsnap'),
    ...text('share_target')
  })), wp.element.createElement(PanelBody, {
    title: __('Design', 'socialsnap')
  }, wp.element.createElement(TextControl, {
    ..._shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .lineField */ .Lj,
    label: __('Text above the buttons', 'socialsnap'),
    ...text('share_label')
  }), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Select */ .l6, {
    label: __('Shape', 'socialsnap'),
    options: {
      rounded: __('Rounded', 'socialsnap'),
      circle: __('Circle', 'socialsnap'),
      rectangle: __('Rectangle', 'socialsnap'),
      slanted: __('Slanted', 'socialsnap')
    },
    value: attributes.shape === 'rectanble' ? 'rectangle' : attributes.shape // Misspelled until 1.6
    ,
    onChange: set('shape')
  }), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Select */ .l6, {
    label: __('Size', 'socialsnap'),
    options: {
      small: __('Small', 'socialsnap'),
      regular: __('Regular', 'socialsnap'),
      large: __('Large', 'socialsnap')
    },
    ...choice('size')
  }), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Select */ .l6, {
    label: __('On the buttons', 'socialsnap'),
    options: {
      none: __('Only the icon', 'socialsnap'),
      label: __('Name of the network', 'socialsnap'),
      count: __('Number of shares', 'socialsnap'),
      both: __('Name and number of shares', 'socialsnap')
    },
    ...choice('labels')
  }), _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.is_pro && wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Select */ .l6, {
    label: __('Hover animation', 'socialsnap'),
    options: {
      'ss-hover-animation-fade': __('Fade', 'socialsnap'),
      'ss-hover-animation-1': __('Slide background', 'socialsnap'),
      'ss-reveal-label': __('Reveal label', 'socialsnap')
    },
    ...choice('hover_animation')
  }), wp.element.createElement(ToggleControl, {
    label: __('Space between buttons', 'socialsnap'),
    ...toggle('spacing')
  }), wp.element.createElement(ToggleControl, {
    label: __('Hide on mobile', 'socialsnap'),
    ...toggle('hide_on_mobile')
  })), wp.element.createElement(PanelBody, {
    title: __('Total shares', 'socialsnap'),
    initialOpen: false
  }, wp.element.createElement(ToggleControl, {
    label: __('Show the total', 'socialsnap'),
    ...toggle('total')
  }), attributes.total && _shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .data */ .p.is_pro && wp.element.createElement(wp.element.Fragment, null, wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Select */ .l6, {
    label: __('Style', 'socialsnap'),
    options: {
      none: __('Number only', 'socialsnap'),
      icon: __('With an icon', 'socialsnap'),
      separator: __('With a separator', 'socialsnap'),
      both: __('With an icon and a separator', 'socialsnap')
    },
    ...choice('inline_total_style')
  }), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Select */ .l6, {
    label: __('Position', 'socialsnap'),
    options: {
      left: __('Left', 'socialsnap'),
      right: __('Right', 'socialsnap')
    },
    ...choice('total_share_placement')
  }))), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .ButtonColors */ .XD, {
    button: attributes.button_color,
    onChangeButton: set('button_color'),
    icon: attributes.icon_color,
    onChangeIcon: set('icon_color')
  })), wp.element.createElement(_shared_jsx__WEBPACK_IMPORTED_MODULE_0__/* .Preview */ .lN, {
    block: "socialsnap/social-share",
    attributes: attributes,
    title: __('Social Share', 'socialsnap'),
    empty: __('Add a network in the sidebar.', 'socialsnap')
  }));
};
registerBlockType('socialsnap/social-share', {
  icon: 'share',
  edit: Edit,
  save: () => null
});

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	// define getter/value functions for harmony exports
/******/ 	__webpack_require__.d = (exports, definition) => {
/******/ 		if(Array.isArray(definition)) {
/******/ 			var i = 0;
/******/ 			while(i < definition.length) {
/******/ 				var key = definition[i++];
/******/ 				var binding = definition[i++];
/******/ 				var descriptor = { enumerable: true, [binding ? "get" : "value"]: binding || definition[i++] };
/******/ 				if(!__webpack_require__.o(exports, key)) Object.defineProperty(exports, key, descriptor);
/******/ 			}
/******/ 		} else {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		}
/******/ 	};
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	__webpack_require__.o = (obj, prop) => (Object.hasOwn(obj, prop));
/******/ 	
/************************************************************************/
let __webpack_exports__ = {};
/* harmony import */ var _blocks_click_to_tweet_jsx__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(273);
/* harmony import */ var _blocks_social_share_jsx__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(928);
/* harmony import */ var _blocks_social_follow_jsx__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(954);
/**
 * Social Snap blocks, in the editor. Names, attributes and supports are in
 * includes/blocks/<block>/block.json: WordPress passes them on to the editor.
 */




/******/ })()
;