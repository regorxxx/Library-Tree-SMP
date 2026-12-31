'use strict';
//15/12/26

/* global $:readable */
/* global folders:readable */ // helpers\helpers_xxx.js
/* global globQuery:readable, globTags:readable, globSettings:readable */ // helpers\helpers_xxx_global.js
/* global _b:readable, _t:readable */ // helpers\helpers_xxx_prototypes.js
/* global queryJoin:readable */ // helpers\helpers_xxx_tags.js
/* global _isFile:readable */ // helpers\helpers_xxx_file.js

/* exported PanelProperties */

class PanelProperty {
	constructor(name, default_value) {
		this.name = name;
		this.default_value = default_value;
		this.value = ppt.get(this.name, default_value);
	}

	// Methods

	get() {
		return this.value;
	}
	set(new_value) {
		if (this.value !== new_value) {
			ppt.set(this.name, new_value);
			this.value = new_value;
		}
	}
}

class PanelProperties {
	constructor() {
		this.name_list = {}; // debug
	}

	// Methods

	init(type, properties, thisArg) {
		switch (type) {
			case 'auto':
				properties.forEach(v => {
					this.validate(v); //debug
					this.add(v);
				});
				break;
			case 'manual':
				properties.forEach(v => thisArg[v[2]] = this.get(v[0], v[1]));
				break;
		}
	}

	validate(item) {
		if (!Array.isArray(item) || item.length !== 3 || typeof item[2] !== 'string') {
			throw new Error('invalid property: requires array: [string, any, string]');
		}

		if (item[2] === 'add') {
			throw new Error(`property_id: ${item[2]}\nThis id is reserved`);
		}

		if (this[item[2]] != null || this[item[2] + '_internal'] != null) {
			throw new Error(`property_id: ${item[2]}\nThis id is already occupied`);
		}

		if (this.name_list[item[0]] != null) {
			throw new Error(`property_name: ${item[0]}\nThis name is already occupied`);
		}
	}

	add(item) {
		this.name_list[item[0]] = 1; // debug
		this[`${item[2]}_internal`] = new PanelProperty(item[0], item[1]);

		Object.defineProperty(this, item[2], {
			get() {
				return this[`${item[2]}_internal`].get();
			},
			set(new_value) {
				this[`${item[2]}_internal`].set(new_value);
			}
		});
	}

	get(name, default_value) {
		return window.GetProperty(name, default_value);
	} // initialisation

	set(name, new_value) {
		return window.SetProperty(name, new_value);
	}

	toggle(name) {
		this[name] = !this[name];
		return this[name];
	}

	// Regorxxx <- Support default values retrieval
	getDefVal(name) {
		return this[name + '_internal'].default_value;
	}
	// Regorxxx ->
}

let properties = [
	['- Show Html Dialog Unsupported-0 Supported-1 Autocheck-2', 2, 'isHtmlDialogSupported'],
	['- Show Html Dark Mode', true, 'htmlDark'], // Regorxxx <- Html dark mode ->
	['- Draw mode: GDI (0), D2D (1)', 1, 'drawMode'], // Regorxxx <- GDI/D2D draw mode ->
	['Action Mode', 0, 'actionMode'],
	['Alt-Click Action', 3, 'altClickAction'], // Regorxxx <- Add to default (0), Add to current (1), Add to queue (2), Send top tracks to default (3), Send top tracks to current (4) , Add top tracks to default (5), Add top tracks to current (6) ->

	['Colour Line Dark', false, 'colLineDark'],
	['Colour Swap', false, 'swapCol'],
	['Cover Auto-Fill', true, 'autoFill'],
	['Cover Opacity (0-100)', 10, 'covAlpha'],

	['Custom Colour Text', '171,171,190', 'text'],
	['Custom Colour Text Highlight', '121,194,255', 'text_h'],
	['Custom Colour Text Selected', '255,255,255', 'textSel'],
	['Custom Colour Text Nowplaying Highlight', '121,194,255', 'nowp'],
	['Custom Colour Search Text', '171,171,190', 'search'],
	['Custom Colour Buttons', '113,125,147', 'txt_box'],
	['Custom Colour Background', '4,39,68', 'bg'],
	['Custom Colour Background Accent', '18,52,85', 'bg_h'],
	['Custom Colour Background Selected', '37,71,108', 'bgSel'],
	['Custom Colour Frame Hover', '35,132,182', 'frame'],
	['Custom Colour Frame Selected', '49,145,198', 'bgSelframe'],
	['Custom Colour Item Counts', '171,171,190', 'counts'],
	['Custom Colour Node Collapse', '171,171,190', 'icon_c'],
	['Custom Colour Node Expand', '171,171,190', 'icon_e'],
	['Custom Colour Node Hover', '121,194,255', 'icon_h'],
	['Custom Colour Node Lines', '48,70,90', 'line'],
	['Custom Colour Separators', '48,71,90', 's_line'],
	['Custom Colour Side Marker', '121,194,255', 'sideMarker'],
	['Custom Colour Transparent Fill', '0,0,0,0.06', 'bgTrans'],
	['Custom Colour Text Active Pls. Highlight', '121,194,220', 'apls'], // Regorxxx <- Highlight active playlist ->
	['Custom Colour Text Booklet Highlight', '121,194,220', 'booklet'], // Regorxxx <- Booklet icon ->

	['Custom Colour Text Use', false, 'textUse'],
	['Custom Colour Text Highlight Use', false, 'text_hUse'],
	['Custom Colour Text Selected Use', false, 'textSelUse'],
	['Custom Colour Text Nowplaying Highlight Use', false, 'nowpUse'],
	['Custom Colour Search Text Use', false, 'searchUse'],
	['Custom Colour Buttons Use', false, 'txt_boxUse'],
	['Custom Colour Background Use', false, 'bgUse'],
	['Custom Colour Background Accent Use', false, 'bg_hUse'],
	['Custom Colour Background Selected Use', false, 'bgSelUse'],
	['Custom Colour Frame Hover Use', false, 'frameUse'],
	['Custom Colour Frame Selected Use', false, 'bgSelframeUse'],
	['Custom Colour Item Counts Use', false, 'countsUse'],
	['Custom Colour Node Collapse Use', false, 'icon_cUse'],
	['Custom Colour Node Expand Use', false, 'icon_eUse'],
	['Custom Colour Node Hover Use', false, 'icon_hUse'],
	['Custom Colour Node Lines Use', false, 'lineUse'],
	['Custom Colour Separators Use', false, 's_lineUse'],
	['Custom Colour Side Marker Use', false, 'sideMarkerUse'],
	['Custom Colour Transparent Fill Use', false, 'bgTransUse'],
	['Custom Colour Text Active Pls. Highlight Use', false, 'aplsUse'], // Regorxxx <- Highlight active playlist ->
	['Custom Colour Text Booklet Use', false, 'bookletUse'], // Regorxxx <- Booklet icon ->

	// Regorxxx <- Custom album art overlay track count/year
	['Custom Colour Art Track Count Text', '255,255,255', 'textTrackCount'],
	['Custom Colour Art Track Count Text Use', false, 'textTrackCountUse'],
	['Custom Colour Art Overlay', '0,0,0,0.45', 'bgTrackCount'],
	['Custom Colour Art Overlay Use', false, 'bgTrackCountUse'],
	// Regorxxx ->

	['Custom Font', 'Segoe UI,16,0', 'custFont'],
	['Custom Font Album Art Line 1', 'Segoe UI,0', 'custAlbumArtGrpFont'], // Regorxxx <- Change default font styles ->
	['Custom Font Album Art Line 2', 'Segoe UI Semibold,0', 'custAlbumArtLotFont'],
	['Custom Font Album Art Line 3', 'Segoe UI,2', 'custAlbumArtDurFont'], // Regorxxx <- Change default font styles ->
	['Custom Font Album Art Overlay', 'Arial,2', 'custAlbumArtOverlayFont'], // Regorxxx <- Custom art overlay font ->

	['Custom Font Use', false, 'custFontUse'],
	['Custom Font Album Art Line 1 Use', false, 'custAlbumArtGrpFontUse'],
	['Custom Font Album Art Line 2 Use', false, 'custAlbumArtLotFontUse'],
	['Custom Font Album Art Line 3 Use', false, 'custAlbumArtDurFontUse'],
	['Custom Font Album Art Overlay Use', false, 'custAlbumArtOverlayFontUse'], // Regorxxx <- Custom art overlay font ->

	// Regorxxx <- Tooltip font | https://github.com/regorxxx/Library-Tree-SMP/issues/11
	['Custom Font Tooltip', 'Segoe UI,0', 'custTooltipFont'],
	['Custom Font Album Art Tooltip', 'Segoe UI,0', 'custAlbumArtTooltipFont'],
	['Custom Font Tooltip Use', false, 'custTooltipFontUse'],
	['Custom Font Album Art Tooltip Use', false, 'custAlbumArtTooltipFontUse'],
	// Regorxxx ->

	// Regorxxx <- Add emoji support
	['Custom Font Emoji', 'EmojiTwo COLRv0', 'custEmojiFont'],
	['Custom Font Emoji Use', false, 'custEmojiFontUse'],
	// Regorxxx ->

	['Custom Font Node Icon', 'Segoe UI Symbol', 'custIconFont'],
	['Custom Font Scroll Icon', 'Segoe UI Symbol', 'butCustIconFont'],

	['Double-Click Action', 1, 'dblClickAction'],
	['Facet View', false, 'facetView'],
	['Filter By', 0, 'filterBy'],
	['Font Size', 16, 'baseFontSize'],
	['Full Line Selection', true, 'fullLineSelection'],
	['Height', 578, 'pn_h'],
	['Height Auto [Expand/Collapse With Root]', false, 'pn_h_auto'],
	['Height Auto-Collapse', 100, 'pn_h_min'],
	['Height Auto-Expand', 578, 'pn_h_max'],
	['Highlight Row', 2, 'highLightRow'],
	['Highlight Frame Image', false, 'frameImage'],
	['Highlight Frame Root Image', false, 'frameImageRoot'], // Regorxxx <- Fix img frame for root images (hover effect) ->
	['Highlight Frame Reflection Image', false, 'frameReflection'], // Regorxxx <- Effect per art type ->
	['Highlight Flare Image', false, 'flareImage'], // Regorxxx <- Flare hover effect ->
	['Highlight Text', false, 'highLightText'],
	['Hot Key [Focus Not Needed]: 1-10 // Assign Spider Monkey Panel index in keyboard shortcuts', 'CollapseAll,0,PlaylistAdd,0,PlaylistInsert,0,PlaylistNew,0,Search,0,SearchClear,0', 'hotKeys'],

	['Image Blur Background Auto-Fill', false, 'blurAutofill'],
	['Image Blur Background Level (%)', 90, 'blurTemp'],
	['Image Blur Background Opacity (%)', 30, 'blurAlpha'],
	// Regorxxx <-  Background image position
	['Image Background x-offset (%)', 0, 'xOffsetBg'],
	['Image Background w-offset (%)', 0, 'wOffsetBg'],
	// Regorxxx ->
	['Image Current Root', 17, 'curRootImg'],
	['Image Current No Artist', 2, 'curNoArtistImg'],
	['Image Current No Cover', 6, 'curNoCoverImg'],
	['Image Disk Cache Enabled', true, 'albumArtDiskCache'],
	['Image Disk Cache Use transparencies', true, 'albumArtDiskCacheAlpha'], // Regorxxx <- Allow images with transparencies ->
	['Image Group Level', 0, 'albumArtGrpLevel'],
	['Image Group Names', JSON.stringify({}), 'albumArtGrpNames'],
	['Image Flip Labels', false, 'albumArtFlipLabels'],
	['Image Flow Mode', false, 'albumArtFlowMode'],
	['Image Follow Selection Flow Mode', true, 'flowModeFollowSelection'],
	['Image Follow Selection Standard Mode', false, 'stndModeFollowSelection'],
	['Image Item Overlay', 1, 'itemOverlayType'],
	['Image Item Overlay Count Forced', true, 'itemOverlayCountForce'], // Regorxxx <- Don't bind track count to other stats ->
	['Image Item Overlay V-Align', 0, 'itemOverlayVAlign'], // Regorxxx <- Item overlay vertical alignment ->
	['Image Item Overlay H-Align', 0, 'itemOverlayHAlign'], // Regorxxx <- Item overlay horizontal alignment ->
	['Image Cut Resize px: Off (0) Clean (2) Zoom (>2) ', 2, 'albumArtCutResize'], // Regorxxx <- Cut img to avoid artifacts at borders ->
	['Image Label', 1, 'albumArtLabelType'],
	['Image Label Within Art Medium', true, 'albumArtLabelMedium'], // Regorxxx <- Regorxxx New art styles ->
	['Image Memory Limit MB (0 = default)', 0, 'memoryLimit'],
	['Image Memory Limit Aggressiveness: 0 (off) - 2 (max)', 0, 'memLimitMode'], // Regorxxx <- More strict memory limits ->
	['Image No Artist Images', JSON.stringify([]), 'noArtistImages'],
	['Image No Cover Images', JSON.stringify([]), 'noCoverImages'],
	['Image Preload Images In Disk Cache', false, 'albumArtPreLoad'],
	['Image Root Images', JSON.stringify([]), 'rootImages'],
	['Image Show Album Art', false, 'albumArtShow'],
	['Image Show Index Letter', true, 'albumArtLetter'],
	['Image Show Index Number', 0, 'albumArtLetterNo'],
	['Image Show Index Year Auto', true, 'albumArtYearAuto'],
	['Image Show Options (context menu)', true, 'albumArtOptionsShowContext'], // Regorxxx <- Art options at context menu / settings ->
	['Image Show Options (settings)', true, 'albumArtOptionsShowSettings'], // Regorxxx <- Art options at context menu / settings ->
	['Image Show Branch Collage', false, 'albumArtNodeCollage'], // Regorxxx <- Branch collage art ->
	['Image Branch Collage deduplicate', true, 'albumArtNodeCollageDedup'], // Regorxxx <- Branch collage art ->
	['Image Item Track Preference', 0, 'albumArtPreferHandle'], // Regorxxx <- Track preference art ->
	['Image Style [Front]', 1, 'imgStyleFront'],
	['Image Style [Back]', 1, 'imgStyleBack'],
	['Image Style [Disc]', 2, 'imgStyleDisc'],
	['Image Style [Icon]', 1, 'imgStyleIcon'],
	['Image Style [Artist]', 2, 'imgStyleArtist'],
	['Image Thumbnail Gap Standard', 0, 'thumbNailGapStnd'],
	['Image Thumbnail Gap Compact', 3, 'thumbNailGapCompact'],
	['Image Thumbnail Gap Modifier', 0, 'thumbNailGapMod'], // Regorxxx <- Extra gap settings ->
	['Image Thumbnail Size', 2, 'thumbNailSize'],
	['Image Thumbnail Vertically centered', true, 'thumbNailVCenter'], // Regorxxx <- Thumbnail Vertically centered ->
	['Image Type', 0, 'artId'],
	['Image View By: Same As Tree', true, 'artTreeSameView'],
	// Regorxxx <- Custom TF art
	['Image Label [TF-1] view', '.\\profile\\images\\$lower($nodenameswap).*', 'albumArtTf1View'],
	['Image Label [TF-2] view', folders.getBioArtistArtPath({artist: '$nodenameswap'}) + '*', 'albumArtTf2View'],
	['Image Label [TF-1] folders', '$replace($directory_path(%PATH%),$directory(%PATH%,1),)*', 'albumArtTf1Folder'],
	['Image Label [TF-2] folders', '$replace($replace($directory_path(%PATH%),$directory(%PATH%,1),,$directory(%PATH%,2),,),\\\\,\\)*', 'albumArtTf2Folder'],
	['Image Label [TF-1] name', 'Node (by Tf)|Folder (by Tf)', 'albumArtTf1Name'],
	['Image Label [TF-2] name', 'Artist (by Tf)|Parent folder (by Tf)', 'albumArtTf2Name'],
	['Image Style [TF-1] Regular-0 Auto-Fill-1 Circular-2', 2, 'imgStyleTf1'],
	['Image Style [TF-2] Regular-0 Auto-Fill-1 Circular-2', 2, 'imgStyleTf2'],
	// Regorxxx ->
	// Regorxxx <- Effect per art type | Image border setting | Custom TF art | Support shaped shadows for transparencies
	['Image Reflection [Front]', false, 'imgFrontRefl'],
	['Image Reflection [Back]', false, 'imgBackRefl'],
	['Image Reflection [Disc]', false, 'imgDiscRefl'],
	['Image Reflection [Icon]', false, 'imgIconRefl'],
	['Image Reflection [Artist]', false, 'imgArtistRefl'],
	['Image Reflection [TF-1]', false, 'imgTf1Refl'],
	['Image Reflection [TF-2]', false, 'imgTf2Refl'],
	['Image Reflection Style [Front]', 1, 'imgFrontReflStyle'],
	['Image Reflection Style [Back]', 1, 'imgBackReflStyle'],
	['Image Reflection Style [Disc]', 1, 'imgDiscReflStyle'],
	['Image Reflection Style [Icon]', 1, 'imgIconReflStyle'],
	['Image Reflection Style [Artist]', 1, 'imgArtistReflStyle'],
	['Image Reflection Style [TF-1]', 1, 'imgTf1ReflStyle'],
	['Image Reflection Style [TF-2]', 1, 'imgTf2ReflStyle'],
	['Image Reflection Root [Front]', false, 'imgFrontReflRoot'],
	['Image Reflection Root [Back]', false, 'imgBackReflRoot'],
	['Image Reflection Root [Disc]', false, 'imgDiscReflRoot'],
	['Image Reflection Root [Icon]', false, 'imgIconReflRoot'],
	['Image Reflection Root [Artist]', false, 'imgArtistReflRoot'],
	['Image Reflection Root [TF-1]', false, 'imgTf1ReflRoot'],
	['Image Reflection Root [TF-2]', false, 'imgTf2ReflRoot'],
	['Image Border [Front]', true, 'imgFrontBorder'],
	['Image Border [Back]', true, 'imgBackBorder'],
	['Image Border [Disc]', true, 'imgDiscBorder'],
	['Image Border [Icon]', true, 'imgIconBorder'],
	['Image Border [Artist]', true, 'imgArtistBorder'],
	['Image Border [TF-1]', true, 'imgTf1Border'],
	['Image Border [TF-2]', true, 'imgTf2Border'],
	['Image Shadow [Front]', false, 'imgFrontShadow'],
	['Image Shadow [Back]', false, 'imgBackShadow'],
	['Image Shadow [Disc]', false, 'imgDiscShadow'],
	['Image Shadow [Icon]', false, 'imgIconShadow'],
	['Image Shadow [Artist]', false, 'imgArtistShadow'],
	['Image Shadow [TF-1]', false, 'imgTf1Shadow'],
	['Image Shadow [TF-2]', false, 'imgTf2Shadow'],
	['Image Shadow Complex [Front]', false, 'imgFrontShadowComplex'],
	['Image Shadow Complex [Back]', false, 'imgBackShadowComplex'],
	['Image Shadow Complex [Disc]', false, 'imgDiscShadowComplex'],
	['Image Shadow Complex [Icon]', false, 'imgIconShadowComplex'],
	['Image Shadow Complex [Artist]', false, 'imgArtistShadowComplex'],
	['Image Shadow Complex [TF-1]', false, 'imgTf1ShadowComplex'],
	['Image Shadow Complex [TF-2]', false, 'imgTf2ShadowComplex'],
	['Image Mute [Front]', false, 'imgFrontMute'],
	['Image Mute [Back]', false, 'imgBackMute'],
	['Image Mute [Disc]', false, 'imgDiscMute'],
	['Image Mute [Icon]', false, 'imgIconMute'],
	['Image Mute [Artist]', false, 'imgArtistMute'],
	['Image Mute [TF-1]', false, 'imgTf1Mute'],
	['Image Mute [TF-2]', false, 'imgTf2Mute'],
	['Image Mute Intensity: 0-100', 75, 'imgMute'],
	['Image Edge Glow [Front]', false, 'imgFrontEdgeGlow'],
	['Image Edge Glow [Back]', false, 'imgBackEdgeGlow'],
	['Image Edge Glow [Disc]', false, 'imgDiscEdgeGlow'],
	['Image Edge Glow [Icon]', false, 'imgIconEdgeGlow'],
	['Image Edge Glow [Artist]', false, 'imgArtistEdgeGlow'],
	['Image Edge Glow [TF-1]', false, 'imgTf1EdgeGlow'],
	['Image Edge Glow [TF-2]', false, 'imgTf2EdgeGlow'],
	['Image Edge Glow Intensity: 0-100', 75, 'imgEdgeGlow'],
	['Image Bloom [Front]', false, 'imgFrontBloom'],
	['Image Bloom [Back]', false, 'imgBackBloom'],
	['Image Bloom [Disc]', false, 'imgDiscBloom'],
	['Image Bloom [Icon]', false, 'imgIconBloom'],
	['Image Bloom [Artist]', false, 'imgArtistBloom'],
	['Image Bloom [TF-1]', false, 'imgTf1Bloom'],
	['Image Bloom [TF-2]', false, 'imgTf2Bloom'],
	['Image Bloom Intensity: 0-100', 75, 'imgBloom'],
	['Image Blur [Front]', false, 'imgFrontBlur'],
	['Image Blur [Back]', false, 'imgBackBlur'],
	['Image Blur [Disc]', false, 'imgDiscBlur'],
	['Image Blur [Icon]', false, 'imgIconBlur'],
	['Image Blur [Artist]', false, 'imgArtistBlur'],
	['Image Blur [TF-1]', false, 'imgTf1Blur'],
	['Image Blur [TF-2]', false, 'imgTf2Blur'],
	['Image Blur Intensity: 0-100', 5, 'imgBlur'],
	['Image Blur Circular', false, 'imgCircularBlur'],
	['Image Blur Directional (D2D)', false, 'imgDirectionalBlur'],
	['Image Vignette [Front]', false, 'imgFrontVignette'],
	['Image Vignette [Back]', false, 'imgBackVignette'],
	['Image Vignette [Disc]', false, 'imgDiscVignette'],
	['Image Vignette [Icon]', false, 'imgIconVignette'],
	['Image Vignette [Artist]', false, 'imgArtistVignette'],
	['Image Vignette [TF-1]', false, 'imgTf1Vignette'],
	['Image Vignette [TF-2]', false, 'imgTf2Vignette'],
	['Image Vignette Intensity: 0-100', 50, 'imgVignette'],
	['Image Vignette Color', $.RGB(0, 0, 0), 'imgVignetteColor'],
	['Image Gray Scale [Front] (D2D)', false, 'imgFrontGrayScale'],
	['Image Gray Scale [Back] (D2D)', false, 'imgBackGrayScale'],
	['Image Gray Scale [Disc] (D2D)', false, 'imgDiscGrayScale'],
	['Image Gray Scale [Icon] (D2D)', false, 'imgIconGrayScale'],
	['Image Gray Scale [Artist] (D2D)', false, 'imgArtistGrayScale'],
	['Image Gray Scale [TF-1] (D2D)', false, 'imgTf1GrayScale'],
	['Image Gray Scale [TF-2] (D2D)', false, 'imgTf2GrayScale'],
	['Image Hover Zoom [Front]', false, 'imgFrontHoverZoom'],
	['Image Hover Zoom [Back]', false, 'imgBackHoverZoom'],
	['Image Hover Zoom [Disc]', false, 'imgDiscHoverZoom'],
	['Image Hover Zoom [Icon]', false, 'imgIconHoverZoom'],
	['Image Hover Zoom [Artist]', false, 'imgArtistHoverZoom'],
	['Image Hover Zoom [TF-1]', false, 'imgTf1HoverZoom'],
	['Image Hover Zoom [TF-2]', false, 'imgTf2HoverZoom'],
	['Image Perspective [Front]', false, 'imgFrontPerspective'],
	['Image Perspective [Back]', false, 'imgBackPerspective'],
	['Image Perspective [Disc]', false, 'imgDiscPerspective'],
	['Image Perspective [Icon]', false, 'imgIconPerspective'],
	['Image Perspective [Artist]', false, 'imgArtistPerspective'],
	['Image Perspective [TF-1]', false, 'imgTf1Perspective'],
	['Image Perspective [TF-2]', false, 'imgTf2Perspective'],
	['Image Perspective angle', 110, 'imgPerspectiveAlpha'],
	['Image Perspective middle point', 1/3, 'imgPerspectiveProp'],
	['Image Perspective axis: hv-0 h-1 v-2 auto-3', 0, 'imgPerspectiveAxis'],
	['Image Sleeve [Front]', false, 'imgFrontSleeve'],
	['Image Sleeve [Back]', false, 'imgBackSleeve'],
	['Image Sleeve [Disc]', false, 'imgDiscSleeve'],
	['Image Sleeve [Icon]', false, 'imgIconSleeve'],
	['Image Sleeve [Artist]', false, 'imgArtistSleeve'],
	['Image Sleeve [TF-1]', false, 'imgTf1Sleeve'],
	['Image Sleeve [TF-2]', false, 'imgTf2Sleeve'],
	// Regorxxx ->
	['Image Carousel enabled', false, 'imgCarousel'], // Regorxxx <- Art carousel ->
	['Image Follow view TF', true, 'imgFollowView'], // Regorxxx <- Art variables on view TF ->

	['Initial Load Filters', true, 'initialLoadFilters'],
	['Initial Load Views', true, 'initialLoadViews'],
	['Key: Send to Playlist', 0, 'keyAction'],
	['Library Auto-Sync', true, 'libAutoSync'],
	['Library Sort Date Before Album', true, 'yearBeforeAlbum'],

	['Library Source', 1, 'libSource'],
	['Library Source: Active Playlist Follow Focus', true, 'followPlaylistFocus'],
	['Library Source: Fixed Playlist', false, 'fixedPlaylist'],
	['Library Source: Fixed Playlist Name', '', 'fixedPlaylistName'],
	['Library Source: Playlist 0-Active 1-Playing 2-All', 0, 'plsSource'], // Regorxxx <- Active/Playing/All playlist source ->
	['Library Source: Playing Playlist Fallback', false, 'playlistFallback'], // Regorxxx <- Active/Playing/All playlist source ->
	['Library Source: Playing Playlist Fallback Stopped', false, 'playlistFallbackStop'], // Regorxxx <- Active/Playing/All playlist source ->
	['Library Source: Playback Queue force sorting', true, 'queueSorting'], // Regorxxx <- Queue source ->
	['Library Source: Playback Queue show now playing', true, 'queueNowPlaying'], // Regorxxx <- Queue source ->
	['Library Source: Playback Queue show past played', 0, 'queuePastPlayed'], // Regorxxx <- Queue source ->
	['Library Source: Use cache (experimental)', true, 'libSourceCache'], // Regorxxx <- Internal cache of views ->
	['Library Source: Stats sorting', false, 'statsSorting'], // Regorxxx <- Sort by Stats ->
	['Library Source: Reverse sorting', false, 'reverseSorting'], // Regorxxx <- Sort by Stats ->
	['Library Source: Playlist force sorting', false, 'plsSorting'], // Regorxxx <- Support playlist sorting ->
	['Library Source: Playlist flat view', true, 'plsFlatView'], // Regorxxx <- Multiple-playlist flat view ->
	['Library Source: Playlist empty nodes (non-flat view)', true, 'plsPopEmpty'], // Regorxxx <- Multiple-playlist flat view | Basic playlist manager ->
	['Library Source: Stream tags (experimental)', false, 'streamSupport'], // Regorxxx <- Support for stream tag-retrieval ->
	['Library Source: Search mode', false, 'searchMode'], // Regorxxx <- Search mode ->
	['Library Source: Search mode force sorting', false, 'searchModeSorting'], // Regorxxx <- Search mode ->

	['Limit Menu Expand: 10-6000', 500, 'treeExpandLimit'],
	['Limit Tree Auto Expand: 10-1000', 350, 'autoExpandLimit'],
	['Limit Tree Branch Sort on selection: 0-Infinity', 3000, 'treeSortLimit'], // Regorxxx <- Preserve tree sorting at selection | Performance improvements ->
	['Limit Up/Down Scroll Playlist Refresh: 0-1000', 250, 'plsRefreshLimit'], // Regorxxx <- Throttle selection playlist update | Performance improvements ->
	['Line Padding', 5, 'verticalPad'],
	['Line Padding Album Art', 2, 'verticalAlbumArtPad'],
	['Margin', Math.round(8 * $.scale), 'margin'],
	['Margin Override Top/Bottom (No Top Bar)', Math.round(8 * $.scale), 'marginTopBottom'],
	['Middle-Click Action', 0, 'mbtnClickAction'],  // Regorxxx <- Add to default (0), Add to current (1), Add to queue (2), Send top tracks to default (3), Send top tracks to current (4) , Add top tracks to default (5), Add top tracks to current (6) ->
	['Mouse: Always Pointer (no hand)', false, 'mousePointerOnly'],

	['Node: Auto Collapse', false, 'autoCollapse'],
	['Node: Highlight on Hover', true, 'highLightNode'],
	['Node: Item Counts Align Right', true, 'countsRight'],
	['Node: Item Counts Hide-0 Tracks-1 Sub-Items-2', 1, 'nodeCounts'],
	['Node: Root Hide-0 Source-1 View-2 Summary-3 Panel-4', 1, 'rootNode'], // Regorxxx <- New summary items ->
	['Node: Root Inline Style', true, 'inlineRoot'],
	['Node: Root Show Source', false, 'showSource'],
	['Node: Show Lines', true, 'nodeLines'],
	['Node: Show Tracks', true, 'showTracks'],
	['Node: Style', 2, 'nodeStyle'],
	['Node [Squares]: Windows', false, 'winNode'],
	['Node Custom Icon: +|-', '\uE013|\uE015', 'iconCustom'],
	['Node Custom Icon: Vertical Offset (%)', -2, 'iconVerticalPad'],

	// Regorxxx <- Header on search bar
	['Toolbar: Header Hide-0 Source-1 View-2 Summary-3 Panel-4', 4, 'headerTitle'],
	['Toolbar: Header Flags Left-0 Center-1 Right-2', 0, 'headerTitleFlags'],
	['Toolbar: Header Show Source', false, 'headerTitleShowSource'],
	// Regorxxx ->

	['Nowplaying Highlight', true, 'highLightNowplaying'],
	['Nowplaying Highlight Last', false, 'highLightNowplayinglast'],
	['Nowplaying Indicator', true, 'nowPlayingIndicator'],
	['Nowplaying Indicator Last', false, 'nowPlayingIndicatorLast'],
	['Nowplaying Sidemarker', false, 'nowPlayingSidemarker'],
	['Nowplaying Sidemarker Last', false, 'nowPlayingSidemarkerLast'],
	['Nowplaying Indicator icon', '\u2BC8', 'nowPlayingIndicatorIcon'], // Regorxxx <- Configurable now playing icon ->
	['Nowplaying Indicator icon (paused)', '\u275A\u275A', 'nowPlayingIndicatorPauseIcon'], // Regorxxx <- Configurable now playing (paused) icon ->
	['Nowplaying Indicator Full tree', true, 'nowPlayingIndicatorTree'], // Regorxxx <- Show now playing icon on tree ->
	// Regorxxx <- Highlight active playlist
	['Active Playlist Sidemarker', true, 'activePlaylistSidemarker'],
	['Active Playlist Sidemarker Last', true, 'activePlaylistSidemarkerLast'],
	['Active Playlist Highlight', false, 'highLightActivePlaylist'],
	['Active Playlist Highlight Last', false, 'highLightActivePlaylistLast'],
	// Regorxxx ->
	// Regorxxx <- Booklet indicator
	['Booklet Sidemarker', false, 'bookletSidemarker'],
	['Booklet Sidemarker Last', false, 'bookletSidemarkerLast'],
	['Booklet Highlight', false, 'highLightBooklet'],
	['Booklet Highlight Last', false, 'highLightBookletlast'],
	['Booklet Indicator', false, 'bookletIndicator'],
	['Booklet Indicator Last', false, 'bookletIndicatorLast'],
	['Booklet Overlay', false, 'bookletIndicatorOverlay'],
	['Booklet Overlay Last', false, 'bookletIndicatorOverlayLast'],
	['Booklet Indicator icon', '\u{1F56E}', 'bookletIndicatorIcon'],
	['Booklet Indicator position', 0, 'bookletIndicatorPos'],
	['Booklet Indicator file mask', '', 'bookletIndicatorFileMask'],
	// Regorxxx ->

	['Play on Enter or Send from Menu', false, 'autoPlay'],
	['Playlist: Custom Sort', '', 'customSort'],
	['Playlist: Smart Sort by view', false, 'smartSort'], // Regorxxx <- Preserve tree sorting at selection ->
	['Playlist: Default', 'Library Viewer Selection', 'libPlaylist'], // Regorxxx <- Default CUI/DUI playlist ->
	['Playlist: Default Activate on Change', true, 'activateOnChange'],
	['Playlist: Default Create always', false, 'libPlaylistCreate'], // Regorxxx <- Default playlist being always created even when unused | https://github.com/regorxxx/Library-Tree-SMP/issues/5  ->
	['Playlist: Panel Selection', 'Library Tree Panel Selection', 'panelSelectionPlaylist'],
	['Playlist: Last Panel Selection', 'Library Tree Panel Selection', 'lastPanelSelectionPlaylist'],
	['Playlist: Send to Current', false, 'sendToCur'],
	['Playlist: Select added items', true, 'selectAdded'], // Regorxxx <- Send to playlist & select ->
	// Regorxxx <- Top tracks
	['Playlist: Top tracks filter', queryJoin([queryJoin([globQuery.ratingGr3, globQuery.loved], 'OR'), globQuery.noLive, globQuery.longLength]), 'topTracksFilter'],
	['Playlist: Top tracks sorting', '$rand()', 'topTracksSorting'],
	['Playlist: Top tracks remove duplicates', JSON.stringify(globTags.remDupl), 'topTracksRemDupl'],
	// Regorxxx ->
	['Prefixes to Strip or Swap (| Separator)', 'A|An|The|Las|Los|Les|La|El|Le|Lo|Au|Aux|Il|I|L\'\'|Gli|Una|Uno|Une|Unas|Unos|Unes|Der|Das|Die|Al|Ar|Ul|Ur|Els|Uns|Des|O|Os|As|Um|Uma|Uns|Umas', 'prefix'], // Regorxxx <- Separators in other languages ->
	['Preset: Load Current View', false, 'presetLoadCurView'],
	['Remember.PreSearch', true, 'rememberPreSearch'],
	['Remember.Proc', false, 'process'],
	['Remember.Tree', true, 'rememberTree'],
	['Remember.View', false, 'rememberView'],
	['Remember.Selection (forced)', false, 'rememberSelForce'], // Regorxxx <- Switch forced selection remember ->
	['Reset Tree', false, 'reset'],
	['Row Stripes', true, 'rowStripes'],

	['Scroll Step 0-10 (0 = Page)', 3, 'scrollStep'],
	['Scroll Smooth Duration 0-5000 msec (Max)', 500, 'durationScroll'],
	['Scroll Touch Flick Distance 0-10', 0.8, 'flickDistance'],
	['Scroll Touch Flick Duration 0-5000 msec (Max)', 3000, 'durationTouchFlick'],
	['Scroll: Smooth Scroll', true, 'smooth'],
	['Scrollbar Arrow Custom Icon', '\uE0A0', 'arrowSymbol'],
	['Scrollbar Arrow Custom Icon: Vertical Offset (%)', -24, 'sbarButPad'],
	['Scrollbar Arrow Width', Math.round(11 * $.scale), 'sbarArrowWidth'],
	['Scrollbar Button Type', 0, 'sbarButType'],
	['Scrollbar Colour Grey-0 Blend-1', 1, 'sbarCol'],
	['Scrollbar Grip MinHeight', Math.round(20 * $.scale), 'sbarGripHeight'],
	['Scrollbar Height Prefer Full', true, 'sbarFullHeight'],
	['Scrollbar Narrow Bar Width (0 = Auto)', 0, 'narrowSbarWidth'],
	['Scrollbar Padding', 0, 'sbarPad'],
	['Scrollbar Show', 1, 'sbarShow'],
	['Scrollbar Type Default-0 Styled-1 Windows-2', 1, 'sbarType'],
	['Scrollbar Width', Math.round(11 * $.scale), 'sbarWidth'],
	['Scrollbar Width Bar', 11, 'sbarBase_w'],
	['Scrollbar Windows Metrics', false, 'sbarWinMetrics'],
	['Scrollbar Windows style dark theme fix', window.IsDark, 'sbarWinDarkThemeFix'], // Regorxxx <- Scrollbar on windows style improvements ->

	['Search Enter', false, 'searchEnter'],
	['Search History', JSON.stringify([]), 'searchHistory'],
	['Search Send', 1, 'searchSend'],
	['Search Auto-refresh TF Expressions', true, 'searchRefreshTf'], // Regorxxx <- Search text also triggers updates to filtering ->
	['Search History sort by date', true, 'searchSortDate'], // Regorxxx <- Sort by date ->

	['Show Filter', true, 'filterShow'],
	['Show Panel Source Message', true, 'panelSourceMsg'],
	['Show Search', true, 'searchShow'],
	['Show Settings', true, 'settingsShow'],
	['Show Filter|View|Source multi-button', true, 'multiBtnShow'], // Regorxxx <- Filter / View / Source button ->
	['Contextual menu show', 3, 'contextMenuShow'], // Regorxxx <- Contextual menu options ->
	['Side Marker Width', 0, 'sideMarkerWidth'],
	['Single-Click Action', 1, 'clickAction'],
	['Statistics Show', 0, 'itemShowStatistics'],
	['Statistics Show Last', 0, 'itemShowStatisticsLast'],
	['Statistics Label Show', true, 'labelStatistics'],
	['Statistics Show Icon 0-None 1-Flags 2-All 3-All+Flags', 3, 'itemShowStatisticsIcon'], // Regorxxx <- Add emoji support ->
	// Regorxxx <- Default TF for compatibility with all stats components
	['Statistics Titleformat Added', _b('$date(' + _t(globTags.sortAdded) + ')'), 'tfAdded'],
	['Statistics Titleformat Date', _b(_t(globTags.date)), 'tfDate'],
	['Statistics Titleformat First Played', _b('$date(' + _t(globTags.sortFirstPlayed) + ')'), 'tfFirstPlayed'],
	['Statistics Titleformat Last Played', _b('$date(' + _t(globTags.sortLastPlayed) + ')'), 'tfLastPlayed'],
	['Statistics Titleformat Playcount DataPinningScheme|Field', '%ARTIST%%ALBUM%%DISCNUMBER%%TRACKNUMBER%%TITLE%%DATE%|' + _t(globTags.playCount), 'tfPc'],
	['Statistics Titleformat Rating', '[$if3(' + _t(globTags.rating) + ',%2003_RATING%)]', 'tfRating'],
	['Statistics Titleformat Loved', '[$if3(' + _t(globTags.feedback) + ',%2003_LOVED%,%LFM_LOVED%)]', 'tfLoved'],
	['Statistics Titleformat Track Country Flag', _b(_t('COUNTRYFLAG_EMOJI')), 'tfTrackCountryFlag'],
	['Statistics Titleformat Artist Country Flag', _b(_t('COUNTRYFLAG_ARTIST_EMOJI')), 'tfArtistCountryFlag'],
	['Statistics Titleformat Track Country ISO', _b(_t('COUNTRYFLAG_ISO2')), 'tfTrackCountryIso'],
	['Statistics Titleformat Artist Country ISO', _b(_t('COUNTRYFLAG_ARTIST_ISO2')), 'tfArtistCountryIso'],
	// Regorxxx ->
	// Regorxxx <- New statistics | Improve statistics tooltip | Improve statistics labels | Add emoji support
	['Statistics Titleformat Custom-1 (sum)', '$if($or($meta_test(LYRICS),$meta_test(UNSYNCEDLYRICS)),1,0)', 'tfCustom1Sum'],
	['Statistics Titleformat Custom-2 (sum)', '$ifequal(' + _t(globTags.rating) + ',5,1,0)', 'tfCustom2Sum'],
	['Statistics Titleformat Custom-3 (sum)', '$ifgreater($if2($strstr($lower(' + globTags.genreStyle.map((t) => _t(t)).join('\', \'') + '),instrumental),$strstr($lower(%LANGUAGE%),zxx)),0,0,1)', 'tfCustom3Sum'],
	['Statistics Titleformat Custom-1 (avg)', '[%DYNAMIC RANGE%]', 'tfCustom1Avg'],
	['Statistics Titleformat Custom-2 (avg)', '[' + _t(globTags.bpm) + ']', 'tfCustom2Avg'],
	['Statistics Titleformat Custom-3 (avg)', '$min($add($select($add(' + _t(globTags.feedback) + ',%2003_LOVED%,%LFM_LOVED%,2),-10,0,10),$select(' + _t(globTags.rating) + ',0,2,5,7,10)),10)', 'tfCustom3Avg'],
	['Statistics Titleformat Custom-1 (p-mean)', '[%DYNAMIC RANGE%]', 'tfCustom1MeX'],
	['Statistics Titleformat Custom-2 (p-mean)', '[' + _t(globTags.bpm) + ']', 'tfCustom2MeX'],
	['Statistics Titleformat Custom-3 (p-mean)', '[$if3(' + _t(globTags.rating) + ',%2003_RATING%)]', 'tfCustom3MeX'],
	['Statistics Titleformat p-mean exponent', 3, 'expCustomMeX'],
	['Statistics Titleformat Custom labels', 'Lyrics|Top Rated|Instrumental tracks|Avg. Dynamic Range|Avg. BPM|Avg. Score|Weighted-Dynamic Range|Weighted-BPM|Weighted-Rating', 'tfCustomLabels'],
	['Statistics Titleformat Custom display values', '🧾|🔝⭐|🎻|<DR>|<BPM>|<⭐>|<DR>|<BPM>|<⭐>', 'tfCustomDisplayVal'],
	['Statistics Titleformat Custom tooltip', ' tracks with lyrics| tracks| tracks| DR| BPMs|| DR| BPMs| ', 'tfCustomTooltip'],
	['Statistics Titleformat Custom display art', '🧾|🔝⭐|🎻|<DR>|<BPM>|<⭐>|<DR>|<BPM>|<⭐>', 'tfCustomDisplayArt'],
	['Statistics Titleformat Custom display tree', 'Lyrics|Top Rated|Instrumental tracks|Avg. Dynamic Range|Avg. BPM|Avg. Score|Weighted-Dynamic Range|Weighted-BPM|Weighted-Rating', 'tfCustomDisplayTree'],
	// Regorxxx ->
	['Statistics Titleformat Popularity', '[$meta(Track Statistics Last.fm,5[score])]', 'tfPopularity'],
	['Statistics Tooltips Show', true, 'tooltipStatistics'],

	['Theme', 2, 'theme'],
	['Theme Panel Source Use Received Item Image', false, 'recItemImage'],
	['Theme Background Image', false, 'themeBgImage'],
	['Theme Colour', 3, 'themeColour'],
	['Theme Light', false, 'themeLight'],
	['Theme Follow Selection Item Image', true, 'themeSelImage'], // Regorxxx <- Add setting to follow/skip selection image ->
	['Themed', false, 'themed'], // reserved: don't enable
	['Touch Step 1-10', 1, 'touchStep'],
	['Tree Auto Expand', false, 'treeAutoExpand'],
	['Tree Auto Expand Single Items', false, 'treeAutoExpandSingle'],
	['Tree Indent', Math.round(19 * $.scale), 'treeIndent'],
	['Touch Control', false, 'touchControl'],
	['View By', 1, 'viewBy'],
	['View By Album Art', 1, 'albumArtViewBy'],
	['View By Tree', 1, 'treeViewBy'],
	// Regorxxx <- Fixed Library's "View by Folder Structure" to match Windows Explorer | Custom sorting for standard views | Sorting transliteration | Flag for %COMMENT% usage on default views
	['View By Sorting', 0, 'viewSorting'],
	['View By Sorting transliteration', true, 'viewSortingTrans'],
	['View By Folder Sorting', 3, 'folderSorting'],
	['View By Folder Sorting from foobar2000', true, 'folderSortingFb'],
	['View By Folder Sorting transliteration', true, 'folderSortingTrans'],
	['View By transliteration languages', 'el|ru|jp|ch', 'sortingTransLangs'],
	['View By Use %COMMENT% on Defaults', false, 'viewByComment'],
	// Regorxxx ->
	['Zoom Filter Size (%)', 100, 'zoomFilter'],
	['Zoom Font Size (%)', 100, 'zoomFont'],
	['Zoom Node Size (%)', 100, 'zoomNode'],
	['Zoom Image Size (%)', 100, 'zoomImg'],
	['Zoom Tooltip [Button] (%)', 100, 'zoomTooltipBut'],


	['Logging library profiler', true, 'logLibProfiler'], // Regorxxx <- Library profiling ->
	['Logging art profiler', false, 'logArtProfiler'], // Regorxxx <- Art profiling ->
	['Logging album art custom TF', false, 'logArtCustomTf'], // Regorxxx <- Art logging ->
	['Statistics Rating/Popularity Decimals', 1, 'ratingDecimals'], // Regorxxx <- Rating decimals ->
	['Playlist: Prefer internal cache (if supported)', true, 'panelInternalCache'], // Regorxxx <- Don't create cache playlists if possible ->
	['Playlist: Use Mouse actions on playlist sources', true, 'plsActions'], // Regorxxx <- Mouse actions on playlist sources ->
	['Library Source: Chained source notifications', true, 'libSourceChained'], // Regorxxx <- Chained facets updates ->
	// Regorxxx <- Drag n' drop to search box
	['Search Drag n\' Drop Method (Auto=0, Tags=1, Disabled=-1)', 0, 'searchDragMethod'],
	['Search Drag n\' Drop Tags (no modifier)', JSON.stringify([{ from: [...new Set([globTags.artistRaw, 'ALBUM ARTIST', 'ARTIST', 'ALBUMARTISTS', 'INVOLVEDPEOPLE'])], to: [globTags.artistRaw] }]), 'searchDragTags'],
	['Search Drag n\' Drop Tags (ctrl modifier)', JSON.stringify([{ from: [...new Set([globTags.artistRaw, 'ALBUM ARTIST', 'ARTIST', 'ALBUMARTISTS', 'INVOLVEDPEOPLE'])], to: ['INVOLVEDPEOPLE'] }]), 'searchDragTagsCtrl'],
	['Search Drag n\' Drop Tags (alt modifier)', JSON.stringify([{ from: [globTags.titleRaw], to: [globTags.titleRaw] }]), 'searchDragTagsAlt'],
	['Search Drag n\' Drop Multi-value Operator (no modifier)', 'OR', 'searchDragValOp'],
	['Search Drag n\' Drop Multi-value Operator (ctrl modifier)', 'OR', 'searchDragValOpCtrl'],
	['Search Drag n\' Drop Multi-value Operator (alt modifier)', 'AND', 'searchDragValOpAlt'],
	['Search Drag n\' Drop Inter-tag Operator (none modifier)', 'OR', 'searchDragTagOp'],
	['Search Drag n\' Drop Inter-tag Operator (ctrl modifier)', 'OR', 'searchDragTagOpCtrl'],
	['Search Drag n\' Drop Inter-tag Operator (alt modifier)', 'OR', 'searchDragTagOpAlt'],
	['Search Drag n\' Drop Inter-track Operator (no modifier)', 'OR', 'searchDragTrackOp'],
	['Search Drag n\' Drop Inter-track Operator (ctrl modifier)', 'OR', 'searchDragTrackOpCtrl'],
	['Search Drag n\' Drop Inter-track Operator (alt modifier)', 'OR', 'searchDragTrackOpAlt'],
	['Search Drag n\' Drop Inter-query Operator (none modifier)', '', 'searchDragQueryOp'],
	['Search Drag n\' Drop Inter-query Operator (shift modifier)', 'OR', 'searchDragQueryOpShift'],
	// Regorxxx ->
	// Regorxxx <- Auto-DJ feature
	['Auto-DJ stop if repeating track', true, 'autoDjStopRepeat'],
	['Auto-DJ track picking method', 'match', 'autoDjTrackPicking'],
	// Regorxxx ->
	// Regorxxx <- Global duplicates filter
	['Filter duplicates by', JSON.stringify(globTags.remDupl), 'filterDuplBy'],
	['Filter remove duplicates', false, 'filterDupl'],
	['Filter show duplicates ', false, 'showDupl'],
	// Regorxxx ->
	['Automatically check updates', globSettings.bAutoUpdateCheck, 'bAutoUpdateCheck'], // Regorxxx <- Update checks ->
	['Image mouse rectangle selection on album art', true, 'selRectArt'], // Regorxxx <- Selection rectangle on art view ->
	// Regorxxx <- Customizable quicksearch timer
	['Quick-search jump initial char timer', 150, 'findTimerInit'],
	['Quick-search jump next chars timer', 300, 'findTimerNext'],
	// Regorxxx ->
	// Regorxxx <- Quicksearch transliteration
	['Quick-search transliteration', true, 'findTrans'],
	// Regorxxx ->
	// Regorxxx <- Sources tab | Preset rules
	['Sources|Views|Filters presets', JSON.stringify([]), 'presetRules'],
	['Sources|Views|Filters presets use on Source switch', true, 'presetRulesOnSourceUse'],
	['Sources|Views|Filters presets use on Views switch', true, 'presetRulesOnViewUse'],
	['Sources|Views|Filters presets use on Filters switch', true, 'presetRulesOnFilterUse'],
	['Sources|Views|Filters presets use on Playlists switch', true, 'presetRulesOnPlsUse'],
	['Sources|Views|Filters presets use on Notify switch', false, 'presetRulesOnNotifyUse'],
	// Regorxxx ->
	// Regorxxx <- Code cleanup | Language remap
	['Remap: %LANGUAGE% tag ISO 693', true, 'remapISO693'],
	// Regorxxx ->
	['Reset selection clicking on blank regions', true, 'resetSel'], // Regorxxx <- Reset selection on blank regions ->
	['Drag n\' Drop (internal) minimum distance: auto (0)', 0, 'dragDropMinPx'], // Regorxxx <- Drag n' Drop minimum distance ->
	// Regorxxx <- Menu options at context menu
	['Menu: Show playing (context menu)', true, 'menuShowPlay'],
	['Menu: Show selection (context menu)', true, 'menuShowSel'],
	['Menu: Show Auto-DJ (context menu)', true, 'menuShowDj'],
	['Menu: Show Similar Tracks (context menu)', !!utils.GetPackageInfo('2FCD04DE-E8BD-4EAD-9DCB-A37DAE9033AC'), 'menuShowMusicMap'],
	['Menu: Show Top Tracks (context menu)', true, 'menuShowTop'],
	['Menu: Show Expand/Collapse (context menu)', true, 'menuShowExpand'],
	// Regorxxx ->
	// Regorxxx <- External integration
	['Integration: external panels', JSON.stringify({}), 'extPanels'],
	['Integration: similar tracks sorting', '', 'similarTracksSorting'],
	['Integration: similar tracks recipe', 'ext_simil_tracks_graph.json', 'similarTracksRecipe']
	// Regorxxx ->
];

const ppt = new PanelProperties;
ppt.init('auto', properties);
if (!_isFile(folders.userPresets + 'library tree\\theme.txt')) { ppt.themed = false; }

if (ppt.get('Tree List View')) {
	ppt.facetView = ppt.get('Tree List View');
	ppt.set('Tree List View', null);
}
if (ppt.artId > 6) { ppt.artId = 0; } // Regorxxx <- Custom TF art safety check ->
ppt.set('Image Show Index Number', null);
ppt.set('Image Show Index Year Auto', null);
properties = void (0);