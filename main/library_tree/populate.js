'use strict';
//07/12/26

/* global ui:readable, panel:readable, ppt:readable, lib:readable, but:readable, img:readable, search:readable, timer:readable, $:readable, men:readable, vk:readable, tooltip:readable, globFonts:readable, sbar:readable */

/* global SmoothingMode:readable, dropEffect:readable */
/* global debounce:readable */
/* global isArrayEqual:readable, _t:readable */
/* global globTags:readable */
/* global getFiles:readable */
/* global findTracksAtPlaylist:readable */
/* global Language:readable */
/* global addEventListener:readable,removeEventListenerSelf:readable */ // eslint-disable-line no-redeclare

/* exported Populate */

class Populate {
	constructor() {
		this.alt_dbl_clicked = false;
		this.childCount = 0;
		this.clicked_on = 'none';
		this.cur = [];
		this.cur_ix = 0;
		this.customSort = ''; // Regorxxx <- Expand TF support. Fix sorting not being applied after HTML options panel change ->
		this.dbl_clicked = false;
		this.expandedTracks = 0;
		this.expandLmt = 500;
		this.hotKeys = $.split(ppt.hotKeys, 0);
		this.hand = false;
		this.id = '';
		this.inlineRoot = ppt.rootNode && (ppt.inlineRoot || ppt.facetView);
		this.is_focused = false;
		this.last_sel = -1;
		this.lastSelMul = []; // Regorxxx <- Rectangle selection on art view ->
		this.lbtnDn = false;
		this.libItems = false;
		this.mbtn_dbl_clicked = false;
		this.nd = [];
		this.nowp = -1;
		this.rows = 0;
		this.sel_items = [];
		this.selection_holder = fb.AcquireUiSelectionHolder();
		this.selList = null;
		this.setFocus = false;
		// Regorxxx <- Fix sorting for quotes, apostrophes, dashes and hyphens | Fix quick-searck for quotes, apostrophes, dashes and hyphens
		this.specialCharHyphen = '[\\u00AD\\u002D\\u058A\\u2010\\u2011\\u2012\\u2013\\u2014\\u2E5D\\u05BE\\u1806\\u2E17\\u30FB\\uFE63\\uFF0D\\uFF65\\uFE58]'; // https://en.wikipedia.org/wiki/Hyphen#Unicode
		this.specialCharQuotes = '[\\u0022\\u0027\\u2018\\u2019\\u201A\\u201B\\u201C\\u201D\\u201E\\u201F]'; // https://en.wikipedia.org/wiki/Quotation_mark#Unicode_code_point_table
		this.specialChar = '[' + this.specialCharHyphen.slice(1, -1) + this.specialCharQuotes.slice(1, -1) + ']';
		// Regorxxx ->
		this.sy_sz = 8;
		this.tree = [];
		// Regorxxx <- New statistics
		/** * @type {{ added: FbTitleFormat; bitrate: FbTitleFormat; bytes: FbTitleFormat; date: FbTitleFormat; firstPlayed: FbTitleFormat; lastPlayed: FbTitleFormat; pc: FbTitleFormat; popularity: FbTitleFormat; rating: FbTitleFormat; loved: FbTitleFormat; key: FbTitleFormat; openKey: FbTitleFormat; camelotKey: FbTitleFormat; bpm: FbTitleFormat; trackCountry: FbTitleFormat; artistCountry: FbTitleFormat; trackCountryIso: FbTitleFormat; artistCountryIso: FbTitleFormat; custom1Sum: FbTitleFormat; custom2Sum: FbTitleFormat; custom3Sum: FbTitleFormat; custom1Avg: FbTitleFormat; custom2Avg: FbTitleFormat; custom3Avg: FbTitleFormat; custom1MeX: FbTitleFormat; custom2MeX: FbTitleFormat; custom3MeX: FbTitleFormat; }} */
		this.tf = {};
		this.tfIcon = {
			calendar: '📆',
			key: '𝄞',
			file: '📁',
			clock: '🕓',
			star: '⭐',
			heart: '💜',
			brokenHeart: '💔',
			chart: '📊',
			numbers: '🔢',
			speaker: '🎧',
			list: '🧾',
			thermometer: '🌡',
		};
		// Regorxxx ->
		this.isDragDrop = false; // Regorxxx <- Drag n' drop to search box | Drag n' drop to queue | Auto-DJ source | Multiple-playlist flat view | Basic playlist manager ->
		this.isDragDropEmpty = false; // Regorxxx <- Drag n' drop to search box | Drag n' drop to queue | Auto-DJ source | Multiple-playlist flat view | Basic playlist manager ->
		// Regorxxx <- Rectangle selection on art view
		this.selRect = {
			down: false,
			x: void (0),
			w: void (0),
			y: void (0),
			h: void (0),
			mx: void (0),
			my: void (0),
			over: new Set()
		};
		// Regorxxx ->

		this.cache = {
			'standard': {},
			'filter': {},
			'search': {}
		};

		this.highlight = {
			node: false,
			nowPlaying: false,
			nowPlayingIndicator: false,
			nowPlayingSidemarker: false,
			nowPlayingShow: false,
			nowPlayingIndicatorTree: false, // Regorxxx <- Show now playing icon on tree ->
			nowPlayingIndicatorIcon: '', // Regorxxx <- Configurable now playing icon ->
			nowPlayingIndicatorPauseIcon: '', // Regorxxx <- Configurable now playing (paused) icon ->
			nowPlayingIndicatorIconDiff: false, // Regorxxx <- Configurable now playing (paused) icon ->
			booklet: false, // Regorxxx <- Booklet indicator ->
			bookletIndicator: false, // Regorxxx <- Booklet indicator ->
			bookletIndicatorOverlay: false, // Regorxxx <- Booklet indicator ->
			bookletShow: false, // Regorxxx <- Booklet indicator ->
			bookletIndicatorIcon: '', // Regorxxx <- Booklet indicator ->
			bookletIndicatorPos: 0, // Regorxxx <- Booklet indicator ->
			row: false,
			text: false,
			activePlaylistSidemarker: false, // Regorxxx <- Highlight active playlist ->
			activePlaylist: false // Regorxxx <- Highlight active playlist ->
		};

		this.getMainMenuIndex = {
			add: Number.parseFloat(this.hotKeys[3]),
			collapseAll: Number.parseFloat(this.hotKeys[1]),
			insert: Number.parseFloat(this.hotKeys[5]),
			new: Number.parseFloat(this.hotKeys[7]),
			searchClear: Number.parseFloat(this.hotKeys[11]),
			searchFocus: Number.parseFloat(this.hotKeys[9])
		};

		this.last_pressed_coord = {
			x: void (0),
			y: void (0)
		};

		this.m = {
			br: -1,
			cur_br: 0,
			i: -1
		};

		this.row = {
			cur: 0,
			i: -1,
			lineMax: [],
			note_w: 0
		};

		this.triangle = {
			expand: null,
			highlight: null,
			select: null
		};


		this.debounce = {}; // Regorxxx <- Throttle selection playlist update | Performance improvements ->

		this.nowPlayingShowThrottle = $.throttle(this.nowPlayingShow.bind(this), 500); // Regorxxx <- Art carousel ->

		// Regorxxx <- Fixed Library's "View by Folder Structure"
		this.collator = new Intl.Collator(void (0), { sensitivity: 'accent', numeric: true });
		this.folderCollator = new Intl.Collator(void (0), { sensitivity: 'base', numeric: true });
		// Regorxxx ->

		this.setTf(); // Regorxxx <- New statistics ->
		this.setAsyncFunc(); // Regorxxx <- Throttle selection playlist update | Performance improvements ->
		this.setActions();
		this.setValues();
	}

	// Methods

	// Regorxxx <- New statistics. Check also panel.updateProp()
	setTf() {
		this.tf = {
			added: FbTitleFormat(ppt.tfAdded),
			bitrate: FbTitleFormat('%BITRATE%'),
			bytes: FbTitleFormat('%PATH%|%FILESIZE%'),
			date: FbTitleFormat(ppt.tfDate),
			firstPlayed: FbTitleFormat(ppt.tfFirstPlayed),
			lastPlayed: FbTitleFormat(ppt.tfLastPlayed),
			pc: FbTitleFormat(ppt.tfPc),
			popularity: FbTitleFormat(ppt.tfPopularity),
			rating: FbTitleFormat(ppt.tfRating),
			loved: FbTitleFormat(ppt.tfLoved),
			key: FbTitleFormat(_t(globTags.key)),
			openKey: FbTitleFormat(_t(globTags.openKey)),
			camelotKey: FbTitleFormat(_t(globTags.camelotKey)),
			bpm: FbTitleFormat(_t(globTags.bpm)),
			trackCountry: FbTitleFormat(ppt.tfTrackCountryFlag),
			artistCountry: FbTitleFormat(ppt.tfArtistCountryFlag),
			trackCountryIso: FbTitleFormat(ppt.tfTrackCountryIso),
			artistCountryIso: FbTitleFormat(ppt.tfArtistCountryIso),
			custom1Sum: FbTitleFormat(ppt.tfCustom1Sum),
			custom2Sum: FbTitleFormat(ppt.tfCustom2Sum),
			custom3Sum: FbTitleFormat(ppt.tfCustom3Sum),
			custom1Avg: FbTitleFormat(ppt.tfCustom1Avg),
			custom2Avg: FbTitleFormat(ppt.tfCustom2Avg),
			custom3Avg: FbTitleFormat(ppt.tfCustom3Avg),
			custom1MeX: FbTitleFormat(ppt.tfCustom1MeX),
			custom2MeX: FbTitleFormat(ppt.tfCustom2MeX),
			custom3MeX: FbTitleFormat(ppt.tfCustom3MeX),
		};
		// Regorxxx <- Expand TF support. Fix sorting not being applied after HTML options panel change.
		this.customSort = panel.processCustomTf(ppt.customSort) === ppt.customSort
			? FbTitleFormat(ppt.customSort)
			: ppt.customSort; // If not using special $funcs{} then caching is faster
		// Regorxxx ->
	}
	// Regorxxx ->

	// Regorxxx <- Throttle selection playlist update | Performance improvements
	setAsyncFunc() {
		this.debounce = {
			setPlaylist: debounce(this.setPlaylist, ppt.plsRefreshLimit, false, this)
		};
	}
	// Regorxxx ->

	activateTooltip(value) {
		if (tooltip.Text == value) return;
		this.checkTooltipFont('tree');
		tooltip.Text = value;
		tooltip.Activate();
	}

	// Regorxxx <- Code cleanup
	add(x, y, pl) {
		this.selectAndRun(
			x, y,
			() => this.load({ bAddToPls: true, bAutoPlay: false, bUseDefaultPls: pl, bInsertToPls: false }),
			false
		);
	}
	// Regorxxx ->

	// Regorxxx <- Top tracks
	selectAndRun(x, y, callback, bRepaint = true) {
		if (y < panel.search.h) { return; }
		const ix = this.get_ix(x, y, true, false);
		panel.pos = ix;
		if (ix < this.tree.length && ix >= 0) {
			if (this.check_ix(this.tree[ix], x, y, true)) {
				this.clearSelected();
				this.tree[ix].sel = true;
				this.getTreeSel();
				callback();
				lib.treeState(false, ppt.rememberTree) || bRepaint && panel.treePaint();
			}
		}
	}

	addTopTracks(x, y, bAddToPls, bUseDefaultPls = !ppt.sendToCur) {
		this.selectAndRun(
			x, y,
			() => this.loadTopTracks(bAddToPls, bUseDefaultPls),
			void (0)
		);
	}

	getTopTracks(handleList = this.getHandleList(), bCustomSort = false) {
		let items = fb.GetQueryItems(handleList, panel.processCustomTf(ppt.topTracksFilter));
		items = lib.removeDuplicates(items, $.jsonParse(ppt.topTracksRemDupl, globTags.remDupl));
		if (bCustomSort && ppt.topTracksSorting.length) { items = lib.processCustomSort(items, ppt.topTracksSorting); }
		return items;
	}

	loadTopTracks(bAddToPls, bUseDefaultPls) {
		const bCustomSort = !!ppt.topTracksSorting.length;
		const handleList = this.getTopTracks(this.getHandleList(), bCustomSort);
		this.load({ handleList, bAddToPls, bAutoPlay: false, bUseDefaultPls, bInsertToPls: false, bApplySort: !bCustomSort });
	}
	// Regorxxx ->

	// Regorxxx <- Preserve tree sorting at selection | Code cleanup
	addItems(arr, node, bNoSort) {
		if (panel.playlistSort || bNoSort) { // Regorxxx <- Smart sorting based on view ->
			this.range(node.item, arr);
		} else {
			if (node.root) { // When selecting all, omit
				$.range(0, panel.list.Count - 1, 1).forEach((idx) => arr.push(idx));
			} else if (node.child && node.child.length) {
				node.child.forEach((subNode) => this.addItems(arr, subNode));
			} else if (node.item.length > 1 || node.item[0].count > 1) {
				this.branch(node, !!node.root, true, true, false);
				if (node.child.length) { node.child.forEach((subNode) => this.addItems(arr, subNode)); }
				else { this.range(node.item, arr); }
				this.clearChild(node, true, false);
			} else {
				this.range(node.item, arr);
			}
		}
		return arr;
	}
	// Regorxxx ->

	arrayToRange(array, bConsecutive = true) {
		if (!array.length) { return ''; }
		return array.slice()
			.sort((a, b) => a - b)
			.reduce((ranges, value) => {
				const lastIndex = ranges.length - 1;
				if (lastIndex === -1 || ranges[lastIndex].max !== value - 1 && bConsecutive) { ranges.push({ min: value, max: value }); }
				else { ranges[lastIndex].max = value; }
				return ranges;
			}, [])
			.map((range) => range.min === range.max ? range.min.toString() : range.min + '-' + range.max);
	}

	// Regorxxx <- Preserve tree sorting at selection
	branch(br, base, node, block, clearArt) {
		if (!br || br.track) return;
		const ix = this.showTracks ? 2 : 3;
		const l = base ? 0 : this.rootNode ? br.level : br.level + 1;
		if (base) node = false;
		let i = 0;
		let n = '';
		let n_o = '#get_branch#';
		let nU = '';
		const bRemap = Object.keys(panel.remap).some((key) => panel.remap[key]); // Regorxxx <- Language remap ->
		this.range(br.item).forEach((v) => {
			if (!lib.node[v]) { return; } // Regorxxx <- Fix foobar tag reloading fest on upgrade to V2 or LargeFieldsConfig change ->
			n = lib.node[v][l];
			if (bRemap) { n = lib.remapNodename(n); } // Regorxxx <- Language remap ->
			nU = n.toUpperCase();
			if (n_o == nU) { br.child[i - 1].item.push(v); }
			else {
				n_o = nU;
				if (panel.multiPrefix) n = lib.prefixes(n);
				br.child[i] = {
					nm: n,
					sel: false,
					child: [],
					track: l > lib.node[v].length - ix,
					item: [v],
					srt: lib.sort(n)
				};
				i++;
			}
		});
		this.condense(br.child);
		this.buildTree(lib.root, 0, node, true, block, clearArt, ppt.rootNode && base); // Regorxxx <- Active/Playing/All playlist source | Multiple-playlist flat view | Basic playlist manager ->
	}
	// Regorxxx ->

	branchChange(br) {
		const arr = br.level == 0 ? lib.root : this.tree[br.par].child;
		this.childCount = 0;
		this.getChildCount(arr, br.ix);
		arr.forEach(v => v.child = []);
		return this.childCount;
	}

	branchCount(br, base, node, block, key, type) {
		if (!br || !lib.node.length) { return; }
		if (this.cache[type][key]) { return this.cache[type][key].value; }
		const l = base ? 0 : this.rootNode ? br.level : br.level + 1;
		const b = [];
		let n = '';
		let n_o = '#get_branch#';
		let nU = '';
		if (base) node = false;
		const full = !!br.root;
		this.range(br.item).forEach((v) => {
			if (l < lib.node[v].length) {
				n = lib.node[v][l];
				nU = n.toUpperCase();
				if (n_o != nU) {
					n_o = nU;
					if (panel.multiPrefix) n = lib.prefixes(n);
					b.push({
						nm: n,
						srt: lib.sort(n)
					});
				}
			}
		});
		if (!panel.multiProcess && (!node || node && !full)) { this.merge(b, true); }
		if (panel.multiProcess) {
			const multi_cond = [];
			const multi_obj = [];
			const multi_rem = [];
			const nm_arr = [];
			let h = -1;
			let j = 0;
			let multi = [];
			n = '';
			n_o = '#condense#';
			nU = '';
			b.forEach((v, i) => {
				if (v.nm.includes(panel.markers.metaSep)) {
					multi = this.getAllCombinations(v.nm);
					multi_rem.push(i);
					multi.forEach(w => {
						multi_obj.push({
							nm: w.join(''),
							srt: lib.sort(w.join(''))
						});
					});
				}
			});
			let i = multi_rem.length;
			while (i--) b.splice(multi_rem[i], 1);
			this.sort(multi_obj);
			multi_obj.forEach(v => {
				n = v.nm;
				nU = n.toUpperCase();
				if (n_o != nU) {
					n_o = nU;
					multi_cond[j] = {
						nm: n,
						srt: v.srt
					};
					j++;
				}
			});
			b.forEach(v => {
				v.nm = v.nm.replace(panel.markers.clean.multiProcessRe, '');
				nm_arr.push(v.nm);
			});
			multi_cond.forEach((v, i) => {
				h = nm_arr.indexOf(v.nm);
				if (h != -1) multi_cond.splice(i, 1);
			});
			multi_cond.forEach((v, i) => b.splice(i + 1, 0, {
				nm: v.nm,
				srt: v.srt
			}));
			this.merge(b, true);
		}
		this.cache[type][key] = {
			value: b.length,
			items: []
		};
		return b.length;
	}

	// Regorxxx <- Support SORT BY query sorting | Code cleanup | Preserve tree sorting at selection | Support playlist sorting
	buildTree(br, level, node, full, block, clearArt, addExtraNodes) {
		// Regorxxx <- Active/Playing/All playlist source | Multiple-playlist flat view | Basic playlist manager ->
		addExtraNodes = addExtraNodes && br === lib.root && panel.isBranchedPlaylistSource();
		if (addExtraNodes && (!panel.imgView || panel.lines !== 2)) { this.insertPlsRootNodes(ppt.rootNode ? br[0].child : br); }
		// Regorxxx ->
		const l = this.rootNode ? level - 1 : level;
		let j = 0;
		if (!br[0].sorted) {
			switch (panel.multiProcess) {
				case false:
					if (!node || node && !full) { this.merge(br); }
					break;
				case true: {
					const multi_cond = [];
					const multi_obj = [];
					const multi_rem = [];
					const multi_pos = new Map();
					const nm_arr = [];
					let h = -1;
					let multi = [];
					let n = '';
					let n_o = '#condense#';
					let nU = '';
					const splitter = panel.markers.softSplitter;
					if (lib.searchSort || lib.filterSort || panel.isPlaylistSource() && ppt.plsSorting) {
						br.forEach((v, i) => {
							if (v.nm.includes(panel.markers.metaSep) || v.nm.includes(splitter)) {
								multi = this.getAllCombinations(v.nm);
								multi_rem.push(i);
								multi.forEach(w => {
									const obj = {
										nm: w.join(''),
										item: this.copy(v.item),
										track: v.track,
										srt: lib.sort(w.join(''))
									};
									multi_obj.push(obj);
									multi_pos.set(obj, i);
								});
							} else {
								v.nm = v.nm.replace(panel.markers.clean.multiProcessRe, '');
								nm_arr.push(v.nm);
							}
						});
						let i = multi_rem.length;
						while (i--) { br.splice(multi_rem[i], 1); }
						multi_obj.forEach((v) => {
							n = v.nm;
							nU = n.toUpperCase();
							if (n_o == nU) { v.item.forEach(v => multi_cond[j - 1].item.push(v)); }
							else {
								n_o = nU;
								multi_cond[j] = {
									nm: n,
									item: this.copy(v.item),
									track: v.track,
									srt: v.srt
								};
								multi_pos.set(multi_cond[j], multi_pos.get(v));
								multi_pos.delete(v);
								j++;
							}
						});
						multi_cond.forEach((v, i) => {
							h = nm_arr.indexOf(v.nm);
							if (h != -1) {
								v.item.forEach(v => br[h].item.push(v));
								multi_cond.splice(i, 1);
								multi_pos.delete(v);
							}
						});
						const count = { total: new Set(multi_pos.values()).size };
						[...multi_pos.entries()].sort((a, b) => b[1] - a[1]).forEach(([v, idx]) => {
							if (!count[idx]) { count.total--; count[idx] = 0; }
							br.splice(idx + count[idx] - count.total, 0, {
								nm: v.nm,
								sel: false,
								track: v.track,
								child: [],
								item: this.copy(v.item),
								srt: v.srt
							});
							count[idx]++;

						});
					} else {
						br.forEach((v, i) => {
							if (v.nm.includes(panel.markers.metaSep) || v.nm.includes(splitter)) {
								multi = this.getAllCombinations(v.nm);
								multi_rem.push(i);
								multi.forEach(w => {
									multi_obj.push({
										nm: w.join(''),
										item: this.copy(v.item),
										track: v.track,
										srt: lib.sort(w.join(''))
									});
								});
							} else {
								v.nm = v.nm.replace(panel.markers.clean.multiProcessRe, '');
								nm_arr.push(v.nm);
							}
						});
						let i = multi_rem.length;
						while (i--) { br.splice(multi_rem[i], 1); }
						this.sort(multi_obj);
						multi_obj.forEach((v) => {
							n = v.nm;
							nU = n.toUpperCase();
							if (n_o == nU) { v.item.forEach(v => multi_cond[j - 1].item.push(v)); }
							else {
								n_o = nU;
								multi_cond[j] = {
									nm: n,
									item: this.copy(v.item),
									track: v.track,
									srt: v.srt
								};
								j++;
							}
						});
						multi_cond.forEach((v, i) => {
							h = nm_arr.indexOf(v.nm);
							if (h != -1) {
								v.item.forEach(v => br[h].item.push(v));
								multi_cond.splice(i, 1);
							}
						});
						multi_cond.forEach((v, i) => br.splice(i + 1, 0, {
							nm: v.nm,
							sel: false,
							track: v.track,
							child: [],
							item: this.copy(v.item),
							srt: v.srt
						}));
					}
					this.merge(br);
					break;
				}
			}
			this.sort(br);
			br[0].sorted = true;
		}
		if (addExtraNodes && panel.imgView && panel.lines === 2) { this.insertPlsRootNodes(ppt.rootNode ? br[0].child : br); } // Regorxxx <- Active/Playing/All playlist source | Multiple-playlist flat view | Basic playlist manager ->
		const br_l = br.length;
		const par = this.tree.length - 1;
		if (level == 0) { this.clearTree(clearArt); }
		br.forEach((v, i) => {
			j = this.tree.length;
			const item = this.tree[j] = v;
			item.top = !i;
			item.bot = i === br_l - 1;
			item.count = '';
			item.ix = j;
			item.level = level;
			item.par = par;
			switch (true) {
				case ppt.facetView:
					if (!item.root) { item.track = true; }
					break;
				case l != -1 && !this.showTracks:
					this.range(item.item).some((v) => {
						if (lib.node[v] && (lib.node[v].length == l + 1 || lib.node[v].length == l + 2)) {
							item.track = true;
							return item.track;
						}
					});
					break;
				case l == 0 && lib.node[this.getFirstFromRange(item.item)] && lib.node[this.getFirstFromRange(item.item)].length == 1:
					item.track = true;
					break;
			}
			if (ui.col.counts && (!item.track || !this.showTracks)) {
				const str = panel.markers.col + ui.col.counts + '`' + (this.highlight.text ? ui.col.text_h : ui.col.counts) + '`' + ui.col.textSel + panel.markers.col;
				if (!item.nm.endsWith(str)) { item.nm += str; }
			}
			item.name = panel.noDisplay ? item.nm.replace(panel.markers.group.noDisplayRe, '') : item.nm;
			if (v.child.length > 0) { this.buildTree(v.child, level + 1, node, !!item.root, true, false); }
		});
		if (ui.style.squareNode && ui.col.line) {
			this.row.lineMax = [];
			this.tree.forEach((v) => {
				const depth = this.inlineRoot ? Math.max(v.level - 1, 0) : v.level;
				this.row.lineMax[depth] = v.ix;
			});
		}
		if (this.rootNode === 3) { this.tree[0].name = panel.getTitle('root'); } // Regorxxx <- New summary items ->
		find.initials = null;
		if (!block) {
			sbar.setRows(this.tree.length);
			panel.treePaint();
		}
	}
	// Regorxxx ->

	insertPlsRootNodes(br) {
		lib.playlistSourceRoot.forEach((plsRootNode) => {
			delete plsRootNode.node;
			if (plsRootNode.nodes) { plsRootNode.nodes.length = 0; }
			else { plsRootNode.nodes = []; }
		});
		const toAdd = [...lib.playlistSourceRoot];
		let rootNode, plsRootNode, prevPlsRootNode;
		let nm;
		if (panel.imgView && panel.lines === 2) {
			for (let i = 0; i < br.length; i++) {
				rootNode = br[i];
				nm = rootNode.nm.split('^@^')[0];
				for (let j = 0; j < toAdd.length; j++) {
					plsRootNode = toAdd[j];
					if (plsRootNode.name === nm) { // Duplicated playlist names will share the same node
						plsRootNode.nodes.push(rootNode);
						// Insert empty nodes between non-empty ones
						if (ppt.plsSorting && ppt.plsPopEmpty) {
							for (let h = j - 1; h >= 0; h--) {
								prevPlsRootNode = toAdd[h];
								if (!Object.hasOwn(prevPlsRootNode, 'node') && !prevPlsRootNode.nodes.length) {
									br.splice(i, 0, {
										nm: prevPlsRootNode.name,
										sel: false,
										child: [],
										track: false,
										item: [{ start: -1, end: -1, count: 0 }],
										srt: lib.sort(prevPlsRootNode.name),
										plsRoot: true
									});
									prevPlsRootNode.node = br.at(i);
								}
							}
						}
					}
				}
			}
			// Insert empty nodes at end
			if (ppt.plsPopEmpty) {
				toAdd.forEach((plsRootNode) => {
					if (!Object.hasOwn(plsRootNode, 'node') && !plsRootNode.nodes.length) {
						const node = {
							nm: plsRootNode.name,
							sel: false,
							child: [],
							track: false,
							item: [{ start: -1, end: -1, count: 0 }],
							srt: lib.sort(plsRootNode.name),
							plsRoot: true
						};
						br.push(node);
						plsRootNode.node = node;
					}
				});
			}
		} else {
			for (let i = 0; i < br.length; i++) {
				rootNode = br[i];
				for (let j = 0; j < toAdd.length; j++) {
					plsRootNode = toAdd[j];
					if (plsRootNode.name === rootNode.nm) { // Duplicated playlist names will share the same node
						plsRootNode.node = rootNode;
						rootNode.plsRoot = true;
						// Insert empty nodes between non-empty ones
						if (ppt.plsSorting && ppt.plsPopEmpty) {
							for (let h = j - 1; h >= 0; h--) {
								prevPlsRootNode = toAdd[h];
								if (!Object.hasOwn(prevPlsRootNode, 'node')) {
									br.splice(i, 0, {
										nm: prevPlsRootNode.name,
										sel: false,
										child: [],
										track: false,
										item: [{ start: -1, end: -1, count: 0 }],
										srt: lib.sort(prevPlsRootNode.name),
										plsRoot: true
									});
									prevPlsRootNode.node = br.at(i);
								}
							}
						}
						toAdd.splice(j, 1);
						break;
					}
				}
			}
			// Insert empty nodes at end
			if (ppt.plsPopEmpty) {
				toAdd.forEach((plsRootNode) => {
					if (!Object.hasOwn(plsRootNode, 'node')) {
						const node = {
							nm: plsRootNode.name,
							sel: false,
							child: [],
							track: false,
							item: [{ start: -1, end: -1, count: 0 }],
							srt: lib.sort(plsRootNode.name),
							plsRoot: true
						};
						br.push(node);
						plsRootNode.node = node;
					}
				});
			}
		}
	}

	butTooltipFont() {
		return [globFonts.tooltip.name, Math.round(globFonts.tooltip.size * $.scale * 96 / 72 * ppt.zoomTooltipBut / 100), 0]; // Regorxxx <- Make tooltip text smaller and use global fonts setting ->
	}

	// Regorxxx <- Statistics rework
	calcStatistics(v) {
		const key = 'stat' + this.getKey(v);
		const type = panel.search.txt ? 'search' : panel.hasFilterActive() ? 'filter' : 'standard'; // Regorxxx <- Multiple filters support | Code cleanup ->
		if (this.cache[type][key]) { return this.cache[type][key]; }
		let items = [];
		this.addItems(items, v, true); // Regorxxx <- Preserve tree sorting at selection ->
		items = [...new Set(items)].sort(this.numSort);
		const handleList = this.getHandleList(void (0), items);
		const { value, rawValue, valueFormat } = this.getCurrentStatistic().evalFunc(handleList, v);
		return typeof value === 'undefined'
			? { value: '', rawValue: void (0), valueFormat: void (0), items }
			: (this.cache[type][key] = { value, rawValue, valueFormat, items }); // NOSONAR
	}
	// Regorxxx ->

	// Regorxxx <- Code cleanup
	clearCache(type = 'all') {
		if (type.toLowerCase() === 'all') {
			this.cache = {
				'standard': {},
				'search': {},
				'filter': {}
			};
		} else { this.cache[type] = {}; }
	}
	// Regorxxx ->

	checkAutoHeight() {
		if (panel.pn_h_auto && !panel.imgView && ppt.pn_h == ppt.pn_h_min && this.tree[0]) this.clearChild(this.tree[0]);
	}

	check_ix(br, x, y, type) {
		if (panel.imgView) return true;
		if (!br) return false;
		const level = this.inlineRoot ? Math.max(br.level - 1, 0) : br.level;
		const icon_w = this.inlineRoot && br.ix == 0 ? 0 : ui.icon.w + (this.fullLineSelection ? 0 : ui.l.wf);
		return type ? (x >= Math.round(this.treeIndent * level + ui.sz.margin) && x < Math.round(this.treeIndent * level + ui.sz.margin) + br.w + icon_w) :
			(x >= Math.round(this.treeIndent * level + ui.sz.margin) + icon_w) && x < Math.min(Math.round(this.treeIndent * level + ui.sz.margin) + icon_w + br.w, panel.tree.w);
	}

	checkNode(gr) {
		if (sbar.draw_timer || this.nodeStyle != 7) return;
		try {
			ui.style.symb.SetPartAndStateID(2, 1);
			ui.style.symb.SetPartAndStateID(2, 2);
			ui.style.symb.DrawThemeBackground(gr, -ui.sz.node, -ui.sz.node, ui.sz.node, ui.sz.node);
		} catch (e) { // eslint-disable-line no-unused-vars
			ppt.nodeStyle = 0;
			this.nodeStyle = 0;
		}
	}

	checkRow(x, y) {
		this.m.br = -1;
		const im = this.get_ix(x, y, true, false);
		if (im >= this.tree.length || im < 0 || x > ui.w - ui.sbar.sp) return -1;
		if (panel.imgView) return im;
		const item = this.tree[im];
		const level = this.inlineRoot ? Math.max(item.level - 1, 0) : item.level;
		if (x < Math.round(this.treeIndent * level) + ui.icon.w + ui.sz.margin && (!item.track || item.root)) this.m.br = im;
		return im;
	}

	check_tooltip(ix, x, y) {
		if (this.lbtnDn || sbar.draw_timer) return;
		const item = this.tree[ix];
		let text = '';
		if (!item) return;
		switch (true) {
			case !panel.imgView: {
				const trace1 = item.tt && item.tt.needed && x >= item.tt.x && x <= item.tt.x + item.tt.w && y >= item.tt.y && y <= item.tt.y + ui.row.h;
				const trace2 = item.stats_tt && item.stats_tt.needed && x >= item.stats_tt.x + item.stats_tt.w && x <= ui.w - ui.sz.marginRight && y >= item.stats_tt.y && y <= item.stats_tt.y + ui.row.h * 0.9;
				if (trace2) {
					text = this.statisticsShow
						? (typeof item.statistics === 'undefined' ? '' : this.getCurrentStatistic().nameTree + ': ' + (item.stats.valueFormat || item.stats.value)) // Regorxxx <- New statistics | Code cleanup ->
						: (item.count ? ['', 'Tracks', 'Items'][this.nodeCounts] + ':' + item.count : '');
					if (this.getCurrentStatistic().ttFunc) { text = this.getCurrentStatistic().ttFunc(text); } // Regorxxx <- Improve statistics tooltip ->
				} else if (trace1) {
					text = panel.cleanMarkers(item.name) + (!this.countsRight || this.statisticsShow ? item.count : ''); // Regorxxx <- Code cleanup ->
					text = text.replace(/&/g, '&&');
				}
				if (text != tooltip.Text) this.deactivateTooltip();
				if (!trace1 && !trace2 || !item.tt && !item.stats_tt) {
					this.deactivateTooltip();
					return;
				}
				break;
			}
			case panel.imgView: {
				let trace1 = false;
				let trace2 = false;
				let trace3 = false;
				if (img.labels.hide) {
					text = panel.lines == 2 ? (ppt.albumArtFlipLabels ? item.lot + '\n' + item.grp : item.grp + '\n' + item.lot) : item.grp;
					text = panel.cleanMarkers(text); // Regorxxx <- Code cleanup ->
					text = text.replace(/&/g, '&&');
					if (text != tooltip.Text) this.deactivateTooltip();
				} else {
					if (!item.tt) {
						this.deactivateTooltip();
						return;
					}
					trace1 = x >= item.tt.x && x <= item.tt.x + item.tt.w && y >= item.tt.y1 && y <= item.tt.y1 + img.text.h;
					trace2 = item.tt.y2 == -1 ? false : x >= item.tt.x && x <= item.tt.x + item.tt.w && y >= item.tt.y2 && y <= item.tt.y2 + img.text.h;
					trace3 = item.tt.y3 == -1 ? false : x >= item.tt.x && x <= item.tt.x + item.tt.w && y >= item.tt.y3 && y <= item.tt.y3 + img.text.h;
					text = trace1 || trace2 || trace3 ? item.tt.text : '';
					text = panel.cleanMarkers(text); // Regorxxx <- Code cleanup ->
					text = text.replace(/&/g, '&&');
					if (text != tooltip.Text) this.deactivateTooltip();
					if (!trace1 && !trace2 && !trace3 || !item.tt[1] && !item.tt[2] && !item.tt[3]) {
						this.deactivateTooltip();
						return;
					}
				}
				break;
			}
		}
		this.activateTooltip(text);
		timer.tooltip();
	}

	checkTooltip(item, x, y, txt_w, w) {
		item.tt = {
			needed: txt_w > w,
			x: x,
			y: y,
			w: w
		};
		item.stats_tt = {
			// Regorxxx <- New statistics | Code cleanup
			needed: !this.tooltipStatistics || !this.statisticsShow || item.root
				? false
				: this.getCurrentStatistic().showTooltip && typeof item.statistics !== 'undefined',
			// Regorxxx ->
			x: x,
			y: y + ui.row.h * 0.1,
			w: w
		};
	}

	checkTooltipFont(type) {
		switch (type) {
			case 'btn': {
				const newTooltipFont = this.butTooltipFont();
				if ($.equal(this.cur, newTooltipFont)) return;
				this.cur = newTooltipFont;
				break;
			}
			case 'tree': {
				const newTooltipFont = this.treeTooltipFont();
				if ($.equal(this.cur, newTooltipFont)) return;
				this.cur = newTooltipFont;
				break;
			}
		}
		tooltip.SetFont(this.cur[0], this.cur[1], this.cur[2]);
	}

	clearSelected() {
		this.tree.forEach(v => v.sel = false);
	}

	clearTree(clearArt = true) {
		if (clearArt && panel.imgView && this.tree.length) { img.trimCache(this.tree[0].key); }
		this.tree = [];
	}

	// Regorxxx <- Preserve tree sorting at selection
	clearChild(br, block, clearArt) {
		br.child = [];
		this.buildTree(lib.root, 0, true, true, block, clearArt);
	}
	// Regorxxx ->

	clickedOn(x, y, item) {
		if (panel.imgView) return 'text';
		if (this.inlineRoot && item.ix == 0) return this.check_ix(item, x, y, false) ? 'text' : 'none';
		const level = this.inlineRoot ? Math.max(item.level - 1, 0) : item.level;
		return x < Math.round(this.treeIndent * level) + ui.icon.w + ui.sz.margin ? 'node' : this.check_ix(item, x, y, false) ? 'text' : 'none';
	}

	collapseAll() {
		let ic = this.get_ix(0, panel.tree.y + ui.row.h / 2, true, false);
		if (ic >= this.tree.length || ic < 0) return;
		let j = this.tree[ic].level;
		if (this.rootNode) j -= 1;
		if (this.tree[ic].level != 0) {
			const par = this.tree[ic].par;
			const pr_pr = [];
			for (let m = 1; m < j + 1; m++) {
				if (m == 1) pr_pr[m] = par;
				else pr_pr[m] = this.tree[pr_pr[m - 1]].par;
				ic = pr_pr[m];
			}
		}
		const nm = this.tree[ic].srt[0].toUpperCase();
		this.tree.forEach(v => {
			if (!v.root) v.child = [];
		});
		this.buildTree(lib.root, 0);
		let scr_pos = false;
		this.tree.some((v, i) => {
			if (v.srt[0].toUpperCase() == nm) {
				sbar.checkScroll(i * ui.row.h);
				scr_pos = true;
				return scr_pos;
			}
		});
		if (!scr_pos) {
			sbar.reset();
			panel.treePaint();
		}
		lib.treeState(false, ppt.rememberTree);
	}

	condense(child) {
		child.forEach(v => {
			if (typeof v.item[0] !== 'number') return;
			v.item = this.createRanges(v.item);
		});
	}

	copy(item) {
		return item.map(v => v);
	}

	createImages() {
		if (!ui.w || !ui.h) return;
		if (this.nodeStyle) {
			let lightCol = ui.isLightCol(ui.col.icon_h);
			$.gr(1, 1, false, g => {
				const h = this.nodeStyle == 7 ? g.CalcTextHeight('String', ui.font.main) / 20 : g.CalcTextHeight('String', ui.icon.font) / 15;
				this.sy_sz = Math.floor(Math.max(8 * ppt.zoomNode / 100 * h, 5));
			});

			const sz = Math.max(Math.round(this.sy_sz * 1.666667), 1);
			this.triangle.highlight = $.gr(sz, sz, true, g => {
				g.SetSmoothingMode(SmoothingMode.AntiAlias);
				g.FillPolygon(ui.col.icon_h, 1, [sz, 0, sz, sz, 0, sz]);
				g.SetSmoothingMode();
			});
			lightCol = ui.isLightCol(ui.col.icon_e);
			this.triangle.expand = $.gr(sz, sz, true, g => {
				g.SetSmoothingMode(SmoothingMode.AntiAlias);
				g.FillPolygon(ui.col.icon_e & (lightCol ? 0xC0ffffff : 0xBAffffff), 1, [sz, 0, sz, sz, 0, sz]);
				g.SetSmoothingMode();
			});
			this.triangle.select = $.gr(sz, sz, true, g => {
				g.SetSmoothingMode(SmoothingMode.AntiAlias);
				g.FillPolygon(ui.col.textSel & (lightCol ? 0xC0ffffff : 0xBAffffff), 1, [sz, 0, sz, sz, 0, sz]);
				g.SetSmoothingMode();
			});
		} else {
			const sz = ui.sz.node;
			const ln_w = Math.max(Math.floor(sz / 9), 1);
			let plus = true;
			let hot = false;
			let sy_w = ln_w;
			let x = 0;
			let y = 0;
			if (((sz - ln_w * 3) / 2) % 1 != 0) sy_w = ln_w > 1 ? ln_w - 1 : ln_w + 1;
			for (let j = 0; j < 4; j++) {
				this.nd[j] = $.gr(sz, sz, true, g => {
					hot = j > 1;
					plus = !!(!j || j == 2);
					g.FillSolidRect(x, y, sz, sz, $.RGB(145, 145, 145));
					if (hot) {
						g.FillGradRect(x + ln_w, y + ln_w, sz - ln_w * 2, sz - ln_w * 2, 91, ui.col.icon_h[0], ui.col.icon_h[1], 1);
					}
					else {
						g.FillGradRect(x + ln_w, y + ln_w, sz - ln_w * 2, sz - ln_w * 2, 91, plus ? ui.col.icon_e[0] : ui.col.icon_c[0], plus ? ui.col.icon_e[1] : ui.col.icon_c[1], 1);
					}
					let x_o = [x, x + sz - ln_w, x, x + sz - ln_w];
					let y_o = [y, y, y + sz - ln_w, y + sz - ln_w];
					for (let i = 0; i < 4; i++) g.FillSolidRect(x_o[i], y_o[i], ln_w, ln_w, $.RGB(186, 187, 188));
					if (plus) {
						g.FillSolidRect(Math.floor(x + (sz - sy_w) / 2), y + ln_w + Math.min(ln_w, sy_w), sy_w, sz - ln_w * 2 - Math.min(ln_w, sy_w) * 2, hot ? ui.col.iconPlus_h : ui.col.iconPlus);
					}
					g.FillSolidRect(x + ln_w + Math.min(ln_w, sy_w), Math.floor(y + (sz - sy_w) / 2), sz - ln_w * 2 - Math.min(ln_w, sy_w) * 2, sy_w, hot ? ui.col.iconMinus_h : (plus ? ui.col.iconMinus_e : ui.col.iconMinus_c));
				});
			}
		}
	}

	createRanges(arr) {
		const ret = [];
		let start, end;
		for (let i = 0; i < arr.length; i++) {
			start = end = arr[i];
			while (arr[i + 1] == end + 1) {
				end++;
				i++;
			}
			ret.push(start == end ? {
				start: start,
				end: start,
				count: 1
			} : {
				start: start,
				end: end,
				count: end - start + 1
			});
		}
		return ret;
	}

	cusCol(gr, text, item, item_x, item_y, w, h, type, np, font, ellipsisSpace, cus, align = panel.lc) {
		if (!text) return;
		let col = [];
		let col_x = [];
		let col_w = [];
		let w_arr = [];
		let x = 0;
		if (item[cus] && item[cus].id == this.id) {
			col = item[cus].col;
			col_x = item[cus].col_x;
			col_w = item[cus].col_w;
			text = item[cus].txt;
			w_arr = item[cus].txt_w;
		} else {
			text = text.split(panel.markers.col);
			text.forEach((v, i) => {
				if (i % 2 == 0) w_arr[i] = gr.CalcTextWidth(text[i], font);
			});
			text.forEach((v, i) => {
				if (i % 2 == 0) {
					const cur_w = x + w_arr[i];
					const next_text = !!text[i + 2];
					let ellipsis_corr = 0;
					let roomForEllipsis = true;
					if (next_text && cur_w < w && w - cur_w < ellipsisSpace) { roomForEllipsis = false; }
					if (!roomForEllipsis) {
						text[i + 2] = '';
						ellipsis_corr = ellipsisSpace;
					}
					col[i] = i > 0
						? (text[i - 1]).split('`')
						: (!panel.imgView || !img.labels.overlayDark
							? ui.col.txtArr
							: [$.RGB(240, 240, 240), ui.col.text_h, ui.col.text]
						);
					col_x[i] = x;
					col_w[i] = w - x - ellipsis_corr > ellipsis_corr ? w - x - ellipsis_corr : w - x;
					x += w_arr[i];
				}
			});
			item[cus] = {
				id: this.id,
				txt: text,
				col: col,
				col_x: col_x,
				col_w: col_w,
				txt_w: w_arr
			};
		}
		text.forEach((v, i) => {
			if (i % 2 == 0 && text[i]) {
				gr.GdiDrawText(panel.cleanMarkers(text[i]), font, np ? ui.col.nowp : col[i][type], item_x + col_x[i], item_y, col_w[i], h, align);
			}
		});
	}

	deactivateTooltip() {
		if (!tooltip.Text || but.trace) return;
		tooltip.Text = '';
		but.tooltip.delay = false;
		tooltip.Deactivate();
	}

	// Regorxxx <- Drag n' drop to search box | Drag n' drop to queue | Auto-DJ source | Multiple-playlist flat view | Basic playlist manager
	dragDrop(x, y) {
		if (!this.lbtnDn || ppt.dragDropMinPx >= Number.MAX_SMP_INT) { return; } // Regorxxx <- Drag n' Drop minimum distance ->
		const drag_diff = ppt.touchControl
			? Math.abs(x - this.last_pressed_coord.x)
			: Math.sqrt((Math.pow(this.last_pressed_coord.x - x, 2) + Math.pow(this.last_pressed_coord.y - y, 2)));
		if (drag_diff > (ppt.dragDropMinPx || 7)) { // Regorxxx <- Drag n' Drop minimum distance ->
			if (ppt.touchControl) {
				const ix = this.get_ix(x, y, true, false);
				const item = this.tree[ix];
				if (ui.id.dragDrop != ix || ix >= this.tree.length || ix < 0) { return; }
				if (!item.sel && !vk.k('ctrl')) { this.setTreeSel(ix, item.sel); }
			}
			this.isDragDrop = true;
			this.isDragDropEmpty = false;
			this.isDragDropTopTracks = false;
			const ix = this.get_ix(this.last_pressed_coord.x, this.last_pressed_coord.y, true, false);
			const item = this.tree[ix];
			this.getTreeSel(); // Regorxxx <- Update selection on drag n' drop ->
			let handleList;
			if (panel.isPlaylistSource()) {
				if (vk.k('alt')) {
					if (ppt.actionMode === 2) {
						if (ppt.plsActions) {
							handleList = this.getTopTracks(void (0), !!ppt.topTracksSorting.length);
							this.selection_holder.SetSelection(handleList);
							this.isDragDropTopTracks = true;
						} else {
							this.setPlaylistSelection(ix, item, void (0), this.getTopTracks);
							handleList = this.getTopTracks(void (0), !!ppt.topTracksSorting.length);
							this.isDragDropTopTracks = true;
						}
					} else if (!ppt.plsActions || [3, 4, 5, 6].includes(ppt.altClickAction)) {
						this.setPlaylistSelection(ix, item, void (0), this.getTopTracks);
						handleList = this.getTopTracks(void (0), !!ppt.topTracksSorting.length);
						this.isDragDropTopTracks = true;
					} else {
						this.setPlaylistSelection(ix, item);
						handleList = this.getHandleList();
					}
				} else {
					this.setPlaylistSelection(ix, item);
					handleList = this.getHandleList();
				}
			} else if (vk.k('alt') && [3, 4, 5, 6].includes(ppt.altClickAction)) {
				handleList = this.getTopTracks(void (0), !!ppt.topTracksSorting.length);
				this.selection_holder.SetSelection(handleList);
				this.isDragDropTopTracks = true;
			}
			this.last_pressed_coord.x = this.last_pressed_coord.x = void (0); // Regorxxx <- Code cleanup ->
			if (!handleList) { handleList = this.sortIfNeeded(this.getHandleList('newItems')); } // Regorxxx <- Expand TF support ->
			let bIsDummyTrack = false;
			if (panel.isBranchedPlaylistSource() && ppt.plsPopEmpty && item.plsRoot) {
				const parent = this.getPlaylistParent(item);
				const dummyHandleList = panel.getDummyHandleList();
				if (dummyHandleList && parent.every((p) => p.count === 0)) {
					handleList = dummyHandleList;
					this.isDragDropEmpty = true;
					bIsDummyTrack = true;
				}
			}
			fb.DoDragDrop(0, handleList, handleList.Count ? dropEffect.copy | dropEffect.link : dropEffect.none,
				{
					show_text: !bIsDummyTrack,
					use_album_art: !bIsDummyTrack,
					use_theming: true,
					...( // BUG: Foobar2000 crash when custom_image is null | custom_image not used as fallback for unavailable album art
						window.Bugs.DoDragDrop
							? bIsDummyTrack && img.no_cover_img
								? { custom_image: img.no_cover_img }
								: null
							: { custom_image: img.no_cover_img }
					)
				}
			);
			this.lbtnDn = false;
		}
	}
	// Regorxxx ->

	draw(gr) {
		if (lib.empty) {
			return gr.GdiDrawText(lib.empty, ui.font.main, ui.col.text, ui.sz.margin, panel.search.h, panel.tree.w, ui.row.h * 3);
		}
		// Regorxxx <- Search mode ->
		if (!this.tree.length || !panel.draw) {
			const text = !panel.search.txt && panel.isSearchLikeSource()
				? 'Enter a search\n\n'
				: this.libItems && !panel.search.txt && !panel.hasFilterActive() && panel.isStandardSource()
					? 'Loading...\n\n'
					: lib.none;
			return gr.GdiDrawText(text, ui.font.main, ui.col.text, ui.sz.margin, panel.search.h, panel.tree.w, ui.row.h * 3);
		}
		// Regorxxx ->
		// Regorxxx <- Rectangle selection on art view
		if (ppt.selRectArt && (this.selRect.down && this.selRect.x !== this.selRect.w && this.selRect.y !== this.selRect.h)) {
			const [x, y, w, h] = [this.selRect.x, this.selRect.y, this.selRect.w - this.selRect.x, this.selRect.h - this.selRect.y];
			gr.FillSolidRect(x, y, w, h, ui.col.frameImgSel);
			gr.DrawRect(x, y, w, h, 1, ui.col.frameImg);
		}
		// Regorxxx ->
		if (panel.imgView) return;
		const b = $.clamp(Math.round(sbar.delta / ui.row.h + 0.4), 0, this.tree.length - 1);
		const bar_x = this.nodeStyle && this.nodeStyle < 5 ? 0 : ui.sz.pad;
		const f = Math.min(b + panel.rows, this.tree.length);
		const nm = [];
		const nowp_c = [];
		const row = [];
		const y1 = Math.round(panel.search.h - sbar.delta + panel.node_y) + Math.floor(ui.sz.node / 2);
		// Regorxxx <- Highlight active playlist
		const plsBranch = panel.isBranchedPlaylistSource();
		let isAp = false;
		// Regorxxx  ->
		let i = 0;
		let item_x = 0;
		let item_y = 0;
		let sel_x = 0;
		let sel_w = 0;
		let level = 0;
		this.checkNode(gr);
		if (!ui.style.squareNode) gr.SetTextRenderingHint(5);
		this.rows = 0;
		if (ui.style.squareNode && ui.col.line) {
			level = this.inlineRoot ? Math.max(this.tree[b].level - 1, 0) : this.tree[b].level;
			for (let j = 0; j <= level; j++) row[j] = b;
		}
		const stats = this.getCurrentStatistic();
		const statsExtraStr = stats.displayVal || ''; // Regorxxx <- Improve statistics labels ->
		const statsEmoji = stats.useEmoji && ppt.itemShowStatisticsIcon; // Regorxxx <- Improve statistics labels ->
		// Regorxxx <- Booklet indicator
		const bookletLevel = this.getBookletLevel();
		const bookletPos = this.highlight.bookletIndicatorPos;
		const bookletIcon = this.highlight.bookletIndicatorIcon;
		const bUseBooklet = this.highlight.bookletShow && (bookletLevel !== -1 || panel.folderView);
		// Regorxxx ->
		const nowPlayingIcon = fb.IsPaused ? this.highlight.nowPlayingIndicatorPauseIcon : this.highlight.nowPlayingIndicatorIcon; // Regorxxx <- Configurable now playing icon | Configurable now playing (paused) icon ->
		for (i = b; i < f; i++) {
			const item = this.tree[i];
			this.getItemStats(item);
			nm[i] = item.name + (i || this.rootNode != 3 || this.nodeCounts == 1 && (this.countsRight || this.statisticsShow) ? (!this.countsRight || this.statisticsShow ? item.count : '') : '');
			const counts = this.statisticsShow ? item.statistics : item.count;
			if (this.highlight.nowPlayingShow && !item.root && this.inRange(this.nowp, item.item)) { nowp_c.push(i); }
			// Regorxxx <- Configurable now playing icon | Configurable now playing (paused) icon
			item.np = nowp_c.includes(i) || panel.textDiffHighlight && this.m.i == i
				? nowPlayingIcon + '  '
				: '';
			// Regorxxx ->
			// Regorxxx <- Booklet indicator
			if (bUseBooklet && !item.bookletChecked) {
				if (!item.root && !item.track && this.canShowBookletTree(item, bookletLevel)) {
					item.booklet = this.hasBooklet(item) ? bookletIcon : '';
					item.bookletChecked = true;
				}
			}
			// Regorxxx ->
			if (item.np && item.id != this.id) this.row.note_w = gr.CalcTextWidth(item.np, ui.font.main);
			if (item.id != this.id || item.np || item.booklet) {
				let note_w = !item.np && !item.booklet || item.track ? 0 : this.row.note_w;
				item.name_w = gr.CalcTextWidth(panel.cleanMarkers(nm[i]), ui.font.main) - note_w; // Regorxxx <- Code cleanup ->
				item.count_w = this.nodeCounts && this.countsRight || this.statisticsShow ?
					gr.CalcTextWidth((counts || '000') + (this.statisticsShow && !item.root ? statsExtraStr : ''), ui.font.small) + (counts ? ui.row.h * 0.2 : 0) : 0; // Regorxxx <- Improve statistics labels ->
				if (!this.fullLineSelection) {
					item.w = item.name_w;
					item.id = this.id;
				}
			}

			level = this.inlineRoot ? Math.max(item.level - 1, 0) : item.level;
			item_y = Math.round(ui.row.h * i + panel.search.h - sbar.delta);
			if (item_y < panel.filter.y) {
				this.rows++;
				if (item.sel && ui.col.bgSel != 0) {
					const icon_w = !this.inlineRoot || i ? ui.icon.w : 0;
					item_x = Math.round(this.treeIndent * level + ui.sz.margin) + icon_w;
					sel_x = Math.round(item_x - ui.sz.sel);
					if (this.inlineRoot && !i) sel_x = Math.max(sel_x - ui.sz.sel, 0);
					sel_w = Math.min(item.name_w + ui.sz.sel * 2, panel.tree.w - sel_x - item.count_w - 1);
					if (this.fullLineSelection) {
						sel_x = ui.sz.pad;
						sel_w = panel.tree.sel.w - ui.l.w;
					}
					if (this.fullLineSelection && this.sbarShow == 1 && ui.sbar.type == 2) {
						if (this.highlight.row || !this.fullLineSelection) {
							gr.FillSolidRect(sel_x, item_y, sel_w + ui.l.w, ui.row.h, ui.col.bgSel);
							gr.FillSolidRect(sel_x, item_y, sel_w + ui.l.w, ui.l.w, ui.col.bgSelframe);
							gr.FillSolidRect(sel_x, item_y + ui.row.h, sel_w + ui.l.w, ui.l.w, ui.col.bgSelframe);
						} else {
							gr.FillSolidRect(sel_x, item_y, sel_w + ui.l.w, ui.l.w, ui.col.bgSelframe);
							gr.FillSolidRect(sel_x, item_y + ui.row.h, sel_w + ui.l.w, ui.l.w, ui.col.bgSelframe);
							if (!this.highlight.nowPlaying) gr.FillSolidRect(bar_x, item_y, ui.sz.sideMarker, ui.row.h, ui.col.sideMarker);
						}
					} else {
						if (this.highlight.row || !this.fullLineSelection) {
							gr.FillSolidRect(sel_x, item_y, sel_w, ui.row.h, ui.col.bgSel);
							gr.DrawRect(sel_x + Math.floor(ui.l.w / 2), item_y, sel_w, ui.row.h, ui.l.w, ui.col.bgSelframe);
						} else {
							gr.DrawRect(sel_x + Math.floor(ui.l.w / 2), item_y, sel_w, ui.row.h, ui.l.w, ui.col.bgSelframe);
							if (!this.highlight.nowPlayingSidemarker) gr.FillSolidRect(bar_x, item_y, ui.sz.sideMarker, ui.row.h, ui.col.sideMarker);
						}
					}
				}
				if (this.rowStripes) {
					if (i % 2 == 0) gr.FillSolidRect(0, item_y + 1, panel.tree.stripe.w, ui.row.h - 2, ui.col.bg1);
					else gr.FillSolidRect(0, item_y, panel.tree.stripe.w, ui.row.h, ui.col.bg2);
				}
			}
		}
		for (i = b; i < f; i++) {
			const item = this.tree[i];
			const level = this.inlineRoot ? Math.max(item.level - 1, 0) : item.level;
			item_y = Math.round(ui.row.h * i + panel.search.h - sbar.delta);
			if (item_y < panel.filter.y) {
				item_x = Math.round(this.treeIndent * level + ui.sz.margin);
				if (this.inlineRoot && !item.level) item_x = ui.sz.marginSearch;
				if ((this.fullLineSelection && this.row.i == i || this.m.i == i)) {
					sel_x = Math.round(item_x - ui.sz.sel);
					if (!this.inlineRoot || item.level) sel_x += ui.icon.w;
					sel_w = Math.min(item.name_w + ui.sz.sel * 2, panel.tree.w - sel_x - item.count_w - 1);
					if (this.fullLineSelection) {
						sel_x = ui.sz.pad;
						sel_w = panel.tree.sel.w - ui.l.w;
					}
					if (this.highlight.row == 3) {
						gr.FillSolidRect(sel_x, item_y, sel_w, ui.row.h, ui.col.bg_h);
						if (this.fullLineSelection && this.sbarShow == 1 && ui.sbar.type == 2) {
							gr.DrawLine(sel_x, item_y, sel_w, item_y, ui.l.w, ui.col.frame);
							gr.DrawLine(sel_x, item_y + ui.row.h, sel_w, item_y + ui.row.h, ui.l.w, ui.col.frame);
						} else
							gr.DrawRect(sel_x + Math.floor(ui.l.w / 2), item_y, sel_w, ui.row.h, ui.l.w, ui.col.frame);
					}
					if (this.highlight.row == 2) {
						gr.FillSolidRect(sel_x + (!item.sel || (this.sbarShow == 1 && ui.sbar.type == 2) ? 0 : ui.l.w), item_y + ui.l.wc, sel_w + (!item.sel || (this.sbarShow == 1 && ui.sbar.type == 2) ? ui.l.w : -ui.l.w), ui.row.h - ui.l.w, item.sel ? ui.col.bgSel_h : ui.col.bg_h);
					}
				}
				if (this.highlight.row == 1 && this.row.i == i && !sbar.draw_timer) { gr.FillSolidRect(ui.l.w, item_y, ui.sz.sideMarker, ui.row.h, ui.col.sideMarker); }

				if (ui.style.squareNode && ui.col.line) {
					if (item.top) row[level] = i;
					const ff = sbar.rows_drawn == this.rows || i < sbar.rows_drawn ? f : f - 1;
					if (item.bot || i === ff - 1) {
						for (let depth = (i === ff - 1 ? 0 : level); depth <= level; depth++) {
							if (typeof row[depth] !== 'undefined' && (this.inlineRoot || !item.root)) {
								const start = row[depth];
								let end = i + (item.bot && depth === level ? 0.5 : 1);
								if (item_y >= panel.filter.y) end -= 1;
								const l_x = Math.round(this.treeIndent * depth + ui.sz.margin) + Math.floor(ui.sz.node / 2) - ui.l.wf;
								let l_y = Math.round(ui.row.h * start + panel.search.h - sbar.delta);
								let l_h = Math.ceil(ui.row.h * (end - start)) + ui.l.wc;
								if (!start) {
									l_y += ui.row.h / 2;
									l_h -= ui.row.h / 2;
								}
								if (i <= this.row.lineMax[depth] && (!this.inlineRoot || item.level)) { gr.FillSolidRect(l_x, l_y, ui.l.w, l_h, ui.col.line); }
							}
						}
						if (item.bot) { row[level] = void (0); }
					}
				}
			}
		}

		for (i = b; i < f; i++) {
			const item = this.tree[i];
			const level = this.inlineRoot ? Math.max(item.level - 1, 0) : item.level;
			item_y = Math.round(ui.row.h * i + panel.search.h - sbar.delta);
			if (item_y < panel.filter.y) {
				item_x = Math.round(this.treeIndent * level + ui.sz.margin);
				if (this.inlineRoot && !item.level) item_x = ui.sz.marginSearch;
				if (ui.style.squareNode) {
					if (!item.track && (!this.inlineRoot || item.level)) {
						const y2 = ui.row.h * i + y1 - ui.l.wf;
						if (ui.col.line) gr.FillSolidRect(item_x + ui.sz.node, y2, ui.l.s1, ui.l.w, ui.col.line);
						this.drawNode(gr, item.child.length < 1 ? (this.m.br == i ? 2 : 0) : (this.m.br == i ? 3 : 1), item_x, item_y + panel.node_y);
					} else if (ui.col.line && (!this.inlineRoot || item.level)) {
						const y2 = Math.round(panel.search.h - sbar.delta) + Math.ceil(ui.row.h * (i + 0.5)) - ui.l.wf;
						gr.FillSolidRect(item_x + ui.l.s2, y2, ui.l.s3, ui.l.w, ui.col.line);
					}
				} else if (!item.track && (!this.inlineRoot || item.level)) { this.drawNode(gr, item, item_x, item_y, item.child.length < 1, this.m.br == i, item.sel); }
				if (!this.inlineRoot || item.level) { item_x += ui.icon.w + (this.fullLineSelection ? 0 : ui.l.wf); }
				const w = panel.tree.w - item_x - ui.sz.sel - item.count_w;
				this.checkTooltip(item, item_x, item_y, item.name_w, w);
				if (this.fullLineSelection && item.id != this.id) {
					item.w = panel.tree.w - item_x;
					item.id = this.id;
				}
				if (item.np && this.highlight.nowPlayingSidemarker) {
					gr.FillSolidRect(ui.l.w, item_y, ui.sz.sideMarker, ui.row.h, ui.col.nowp);
				}
				// Regorxxx <- Highlight active playlist
				if (this.highlight.activePlaylist || this.highlight.activePlaylistSidemarker) {
					if (level === 0 && plsBranch && !isAp && isArrayEqual(this.getPlaylistParentIdx(item), [plman.ActivePlaylist])) {
						isAp = item;
						if (this.highlight.activePlaylistSidemarker) { gr.FillSolidRect(ui.l.w, item_y, ui.sz.sideMarker, ui.row.h, ui.col.apls); };
					}
				}
				// Regorxxx ->
				// Regorxxx <- Booklet indicator
				if (bUseBooklet && item.booklet) {
					if (this.highlight.booklet || this.highlight.bookletSidemarker) {
						if (this.highlight.bookletSidemarker) { gr.FillSolidRect(ui.l.w, item_y, ui.sz.sideMarker, ui.row.h, ui.col.booklet); };
					}
					if (this.highlight.bookletIndicator) {
						switch (bookletPos) {
							case 0: nm[i] = item.booklet + '  ' + nm[i]; break;
							case 1: nm[i] = nm[i] + '  ' + item.booklet; break;
							case 2:
								if (!item.np || !this.highlight.nowPlayingIndicator || !(this.highlight.nowPlayingIndicatorTree || item.track)) {
									nm[i] = item.booklet + '  ' + nm[i];
								}
								break;
						}
					}
				}
				// Regorxxx ->
				if (item.np && this.highlight.nowPlayingIndicator && (this.highlight.nowPlayingIndicatorTree || item.track)) { nm[i] = item.np + nm[i]; }  // Regorxxx <- Show now playing icon on tree ->
				const type = item.sel ? (this.highlight.row || !this.fullLineSelection ? 2 : 0) : this.m.i == i && this.highlight.text ? 1 : 0;
				const np = item.np && this.highlight.nowPlaying;
				// Regorxxx <- Highlight active playlist | Booklet icon
				const ap = isAp === item && this.highlight.activePlaylist;
				const bo = item.booklet && this.highlight.booklet;
				const txt_co = np && !item.sel
					? ui.col.nowp
					: ap && !item.sel
						? ui.col.apls
						: bo && !item.sel
							? ui.col.booklet
							: item.sel && this.fullLineSelection
								? (this.highlight.row ? ui.col.textSel : ui.col.text)
								: this.m.i == i && this.highlight.text
									? ui.col.text_h
									: ui.col.counts || ui.col.count;
				const txt_c = np && !item.sel
					? ui.col.nowp
					: ap && !item.sel
						? ui.col.apls
						: bo && !item.sel
							? ui.col.booklet
							: ui.col.txtArr[type];
				// Regorxxx ->
				if (panel.colMarker) {
					// Regorxxx <- Configurable now playing icon | Configurable now playing (paused) icon | Fix display bug when using custom colors on TF
					if (item.text) {
						if (item.np && this.highlight.nowPlayingIndicatorIconDiff && !item.text.txt[0].startsWith(item.np) || !item.np && !item.text.txt[0].startsWith(this.highlight.nowPlayingIndicatorIcon) || !item.text.txt[0].startsWith(this.highlight.nowPlayingIndicatorPausedIcon)) { item.text = void (0); }
					}
					// Regorxxx ->
					this.cusCol(gr, nm[i], item, item_x, item_y, w, ui.row.h, type, np, ui.font.main, ui.font.mainEllipsisSpace, 'text');
				}
				else { gr.GdiDrawText(nm[i], ui.font.main, txt_c, item_x, item_y, w, ui.row.h, panel.lc); }
				if (this.countsRight || this.statisticsShow) {
					// Regorxxx <- Improve statistics labels
					if (statsEmoji) {
						gr.GdiDrawText(this.statisticsShow ? item.statistics + (!item.root ? statsExtraStr : '') : item.count, item.root ? ui.font.label : ui.font.emojiTree, txt_co, item_x, item_y, panel.tree.w - item_x, ui.row.h, panel.rc);
					} else {
						gr.GdiDrawText(this.statisticsShow ? item.statistics + (!item.root ? statsExtraStr : '') : item.count, item.root ? ui.font.label : ui.font.small, txt_co, item_x, item_y, panel.tree.w - item_x, ui.row.h, panel.rc);
					}
					// Regorxxx ->
				}
			}
		}
	}

	drawNode(gr, item, x, y, parent, hover, sel) {
		const selCol = sel && this.fullLineSelection && this.highlight.row;
		const y2 = Math.round(y);
		switch (this.nodeStyle) {
			case 0:
				if (!this.highlight.node && item > 1) { item -= 2; }
				x = Math.round(x);
				y = Math.round(y);
				if (this.nd[item]) { gr.DrawImage(this.nd[item], x, y, this.nd[item].Width, this.nd[item].Height, 0, 0, this.nd[item].Width, this.nd[item].Height); }
				break;
			case 1:
			case 2:
				if (!this.highlight.row && this.fullLineSelection) x += ui.l.w;
				if (parent) {
					if (hover) {
						gr.DrawString(ui.icon.expand, ui.icon.font, selCol ? ui.col.textSel : this.highlight.node ? ui.col.icon_h : ui.col.icon_e, x, y2, panel.tree.w - x, ui.row.h, panel.s_lc);
						gr.DrawString(ui.icon.expand, ui.icon.font, selCol ? ui.col.textSel : this.highlight.node ? ui.col.icon_h : ui.col.icon_e, x + 1, y2, panel.tree.w - x, ui.row.h, panel.s_lc);
					} else {
						gr.DrawString(ui.icon.expand, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_c, x, y2, panel.tree.w - x, ui.row.h, panel.s_lc);
						if (this.nodeStyle == 1) { gr.DrawString(ui.icon.expand, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_c, x + 1, y2, panel.tree.w - x, ui.row.h, panel.s_lc); }
					}
				} else {
					if (hover) {
						gr.DrawString(ui.icon.collapse, ui.icon.font, selCol ? ui.col.textSel : this.highlight.node ? ui.col.icon_h : ui.col.icon_c, x - ui.icon.offset, y2, panel.tree.w - x, ui.row.h, panel.s_lc);
						gr.DrawString(ui.icon.collapse, ui.icon.font, selCol ? ui.col.textSel : this.highlight.node ? ui.col.icon_h : ui.col.icon_c, x - ui.icon.offset, y2 + 1, panel.tree.w - x, ui.row.h, panel.s_lc);
					} else {
						gr.DrawString(ui.icon.collapse, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_e, x - ui.icon.offset, y2, panel.tree.w - x, ui.row.h, panel.s_lc);
						gr.DrawString(ui.icon.collapse, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_e, x - ui.icon.offset, y2 + 1, panel.tree.w - x, ui.row.h, panel.s_lc);
					}
				}
				break;
			case 3: case 4: {
				if (!this.highlight.row && this.fullLineSelection) { x += ui.l.w; }
				const y3 = Math.round(y + (ui.row.h - this.sy_sz) / 2 - 2);
				gr.SetSmoothingMode(SmoothingMode.AntiAlias);
				if (parent) {
					if (hover) {
						if (this.highlight.node) { gr.DrawString(ui.icon.expand2, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_h, x, y2, panel.tree.w - x, ui.row.h, panel.s_lc); }
						else { gr.DrawString(ui.icon.expand2, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_e & 0xCFffffff, x, y2, panel.tree.w - x, ui.row.h, panel.s_lc); }
					} else {
						gr.DrawString(ui.icon.expand, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_c, x, y2, panel.tree.w - x, ui.row.h, panel.s_lc);
						if (this.nodeStyle == 3) { gr.DrawString(ui.icon.expand, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_c, x + 1, y2, panel.tree.w - x, ui.row.h, panel.s_lc); }
					}
				} else if (hover && this.highlight.node) { gr.DrawImage(selCol ? this.triangle.select : this.triangle.highlight, x - ui.icon.offset, y3, this.sy_sz, this.sy_sz, 0, 0, this.triangle.highlight.Width, this.triangle.highlight.Height); }
				else { gr.DrawImage(selCol ? this.triangle.select : this.triangle.expand, x - ui.icon.offset, y3, this.sy_sz, this.sy_sz, 0, 0, this.triangle.expand.Width, this.triangle.expand.Height); }
				gr.SetSmoothingMode();
				break;
			}
			case 5:
				if (parent) {
					if (hover) {
						gr.DrawString(ui.icon.expand, ui.icon.font, selCol ? ui.col.textSel : this.highlight.node ? ui.col.icon_h : ui.col.icon_e, x, y2, panel.tree.w - x, ui.row.h - 1, panel.s_lc);
					} else gr.DrawString(ui.icon.expand, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_c, x, y2, panel.tree.w - x, ui.row.h - 1, panel.s_lc);
				} else {
					if (hover) {
						gr.DrawString(ui.icon.collapse, ui.icon.font, selCol ? ui.col.textSel : this.highlight.node ? ui.col.icon_h : ui.col.icon_c, x - ui.icon.offset, y2, panel.tree.w - x, ui.row.h - 1, panel.s_lc);
					} else gr.DrawString(ui.icon.collapse, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_e, x - ui.icon.offset, y2, panel.tree.w - x, ui.row.h - 1, panel.s_lc);
				}
				break;
			case 7:
				if (item > 1) item -= 2;
				ui.style.symb.SetPartAndStateID(2, item ? 2 : 1);
				ui.style.symb.DrawThemeBackground(gr, x, y, ui.sz.node, ui.sz.node);
				break;
			default:
				if (parent) {
					if (hover) {
						gr.DrawString(ui.icon.expand, ui.icon.font, selCol ? ui.col.textSel : this.highlight.node ? ui.col.icon_h : ui.col.icon_e, x, y + this.iconVerticalPad, panel.tree.w - x, ui.row.h, panel.s_lc);
					} else gr.DrawString(ui.icon.expand, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_c, x, y + this.iconVerticalPad, panel.tree.w - x, ui.row.h, panel.s_lc);
				} else {
					if (hover) {
						gr.DrawString(ui.icon.collapse, ui.icon.font, selCol ? ui.col.textSel : this.highlight.node ? ui.col.icon_h : ui.col.icon_c, x - ui.icon.offset, y + this.iconVerticalPad, panel.tree.w - x, ui.row.h, panel.s_lc);
					} else gr.DrawString(ui.icon.collapse, ui.icon.font, selCol ? ui.col.textSel : ui.col.icon_e, x - ui.icon.offset, y + this.iconVerticalPad, panel.tree.w - x, ui.row.h, panel.s_lc);
				}
				break;
		}
	}

	expand(ie, nm) {
		let h = 0;
		let m = 0;
		if (ie) this.tree[ie].sel = true;
		if (!this.tree.some(v => v.sel)) return;
		if (ppt.autoCollapse) {
			const parent = [];
			const pr_pr = [];
			let par = 0;
			this.tree.forEach((v, j, arr) => {
				if (v.sel) {
					j = v.level;
					if (this.rootNode) j -= 1;
					if (v.level != 0) {
						par = v.par;
						for (m = 1; m < j + 1; m++) {
							if (m == 1) pr_pr[m] = par;
							else pr_pr[m] = arr[pr_pr[m - 1]].par;
							parent.push(pr_pr[m]);
						}
					}
				}
			});
			this.tree.forEach((v, i) => {
				if (!parent.includes(i) && !v.sel && !v.root) v.child = [];
			});
			this.buildTree(lib.root, 0);
		}
		const start_l = this.tree.length;
		let nm_n = '';
		let nodes = -1;
		m = this.tree.length;
		this.expandedTracks = 0;
		this.expandLmt = men.treeExpandLimit;
		while (m--)
			if (this.tree[m].sel) {
				this.expandNodes(this.tree[m], !(!this.rootNode || m));
				nodes++;
			}
		sbar.setRows(this.tree.length);
		panel.treePaint();
		if (nm) {
			this.tree.some((v, i, arr) => {
				nm_n = (v.level ? arr[v.par].srt[0] : '') + v.srt[0];
				nm_n = nm_n.toUpperCase();
				if (nm_n == nm) {
					h = i;
					return true;
				}
			});
		} else {
			this.tree.some((v, i) => {
				if (v.sel) {
					h = i;
					return true;
				}
			});
		}
		const new_items = this.tree.length - start_l + nodes;
		const b = Math.round(sbar.scroll / ui.row.h + 0.4);
		const n = Math.max(h - b, this.rootNode ? 1 : 0);
		let scrollChk = false;
		if (n + 1 + new_items > this.rows) {
			scrollChk = true;
			if (new_items > this.rows - 2) sbar.checkScroll(h * ui.row.h);
			else sbar.checkScroll(Math.min(h * ui.row.h, (h + 1 - sbar.rows_drawn + new_items) * ui.row.h));
		}
		if (sbar.scroll > h * ui.row.h) {
			scrollChk = true;
			sbar.checkScroll(h * ui.row.h);
		}
		if (!scrollChk) sbar.scrollRound();
		lib.treeState(false, ppt.rememberTree);
	}

	expandCollapse(x, y, item, ix) {
		const expanded = item.child.length > 0 ? 1 : 0;
		switch (expanded) {
			case 0: {
				let n = 0;
				if (ppt.autoCollapse) {
					n = this.branchChange(item, false, true);
					sbar.checkScroll(sbar.scroll - n * ui.row.h, 'step');
				}
				let row = this.getRowNumber(y);
				this.branch(item, !!item.root, true);
				if (!ix) panel.setHeight(true);
				n = 2;
				if (item.child.length == 1 && ppt.treeAutoExpandSingle) {
					this.branch(item.child[0], false, true);
					n += item.child[0].child.length;
				}
				if (ppt.autoCollapse) ix = item.ix;
				if (row + n + item.child.length > this.rows) {
					if (item.child.length > (this.rows - n)) sbar.checkScroll(ix * ui.row.h);
					else sbar.checkScroll(Math.min(ix * ui.row.h, (ix + n - sbar.rows_drawn + item.child.length) * ui.row.h));
				}
				break;
			}
			case 1: {
				this.clearChild(item);
				if (!ix && this.tree.length == 1) panel.setHeight(false);
				const b = $.clamp(Math.round(sbar.delta / ui.row.h + 0.4), 0, this.tree.length - 1);
				const f = Math.min(b + panel.rows, this.tree.length);
				if (f - b < panel.rows) sbar.checkScroll((this.tree.length - panel.rows) * ui.row.h);
				break;
			}
		}
		if (sbar.scroll > ix * ui.row.h) sbar.checkScroll(ix * ui.row.h);
	}

	expandNodes(obj, am) {
		this.branch(obj, !!am, true, true);
		if (obj.child) obj.child.some(v => {
			if (v.track) this.expandedTracks++;
			if (this.expandedTracks >= this.expandLmt) return true;
			if (!v.track) this.expandNodes(v);
		});
	}

	fixMarkers(n) {
		let combined;
		// $colour, $nodisplay
		[panel.markers.col, panel.noDisplay.col].forEach((marker) => {
			combined = marker + panel.markers.multiProcess;
			while (n.includes(combined)) {
				n = n.replace(combined, '<!>').replace(marker, '~#~');
			}
			n = n.replace(/<!>/g, combined).replace(/~#~/g, panel.markers.multiProcess + marker);
		});
		return n;
	}

	focusShow(i) {
		this.setTreeSel(i);
		panel.treePaint();
		this.showItem(i);
	}

	formatBytes(bytes, decimals = 1) {
		if (!+bytes) return '0 Bytes';

		const k = 1024;
		const dm = Math.max(decimals, 0);
		const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

		const i = Math.floor(Math.log(bytes) / Math.log(k));

		return `${Number.parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
	}

	getAllCombinations(n) {
		n = this.fixMarkers(n);
		return n.includes('^@^') && n.includes(panel.markers.softSplitter)
			? this.imgView(n)
			: this.getCombos(n);
	}

	getCombos(n) {
		const combinations = [];
		const divisors = [];
		const arraysToCombine = [];
		n = n.replace(panel.markers.combosRe, panel.markers.metaSep).split(panel.markers.multiProcess);
		const ln = n.length;
		let i = 0;
		for (i = 0; i < ln; i++) {
			n[i] = n[i].split(panel.markers.metaSep);
			if (n[i] != '') arraysToCombine.push(n[i]);
		}
		const arraysToCombineLength = arraysToCombine.length;
		for (i = arraysToCombineLength - 1; i >= 0; i--) divisors[i] = divisors[i + 1] ? divisors[i + 1] * arraysToCombine[i + 1].length : 1;
		const getPermutation = (n, arraysToCombine) => {
			const result = [];
			let cur_array;
			for (let j = 0; j < arraysToCombineLength; j++) {
				cur_array = arraysToCombine[j];
				result.push(cur_array[Math.floor(n / divisors[j]) % cur_array.length]);
			}
			return result;
		};
		let numPerms = arraysToCombine[0].length;
		for (i = 1; i < arraysToCombineLength; i++) numPerms *= arraysToCombine[i].length;
		for (i = 0; i < numPerms; i++) combinations.push(getPermutation(i, arraysToCombine));
		return this.removeDuplicateArr(combinations);
	}

	getChildCount(arr, ix) {
		arr.forEach(v => {
			if (v.child && ix > v.ix) {
				this.childCount += v.child.length;
				if (!v.track) this.getChildCount(v.child, ix);
			}
		});
	}
	// Regorxxx <- Statistics rework
	getItemStats(v) {
		let prop = panel.imgView ? '_statistics' : 'statistics';
		if (this.statisticsShow && v[prop] == null) {
			if (v.root && this.label && !panel.imgView) { v[prop] = this.label; }
			else {
				const stats = this.calcStatistics(v);
				v[prop] = stats.value;
				v.stats = { value: stats.value, rawValue: stats.rawValue, valueFormat: stats.valueFormat };
			}
		}
		if (!v.count && this.nodeCounts) { this.getItemCount(v); }
	}

	getItemCount(v) {
		if (panel.imgView) {
			// Regorxxx <- New overlay styles | Don't bind track count to other stats
			const overlay = img.getOverlay(ppt.itemOverlayType);
			let count;
			switch (overlay.type) {
				case 'items':
				case 'items (#)': {
					if (ppt.itemOverlayCountForce || this.getCurrentStatistic().showTrackCount) {
						const type = panel.search.txt ? 'search' : panel.hasFilterActive() ? 'filter' : 'standard';
						const key = this.getKey(v);
						count = v.count = this.branchCount(v, !!v.root, true, false, key, type);
						v.count += v.count > 1 ? ' items' : ' item';
					}
					break;
				}
				case 'tracks':
				case 'tracks (#)': {
					// Regorxxx <- New statistics | Code cleanup
					if (ppt.itemOverlayCountForce || this.getCurrentStatistic().showTrackCount) {
						count = v.count = this.trackCount(v.item);
						v.count += v.count > 1 ? ' tracks' : ' track';
					}
					// Regorxxx ->
					break;
				}
				default: {
					// Regorxxx <- New statistics | Code cleanup
					if (ppt.itemOverlayCountForce || this.getCurrentStatistic().showTrackCount) {
						switch (this.nodeCounts) {
							case 1: {
								count = v.count = this.trackCount(v.item);
								v.count += v.count > 1 ? ' tracks' : ' track';
								break;
							}
							case 2: {
								const type = panel.search.txt ? 'search' : panel.hasFilterActive() ? 'filter' : 'standard';
								const key = this.getKey(v);
								count = v.count = this.branchCount(v, !!v.root, true, false, key, type) || this.trackCount(v.item);
								v.count += v.count > 1 ? ' items' : ' item';
								break;
							}
						}
					}
					// Regorxxx ->
					break;
				}
			}
			// Regorxxx ->
			const getItemCount = !v.root && !overlay.isCount && ppt.albumArtLabelType == 2 && !this.statisticsShow && (this.nodeCounts == 1 || this.nodeCounts == 2); // Regorxxx <- New overlay styles ->
			if (getItemCount) {
				const count = v.count.replace(/\D/g, '');
				if (panel.lines == 1 || ppt.albumArtFlipLabels) { v.grp += ` (${count})`; }
				else { v.lot += ` (${count})`; }
			}
			if (!this.statisticsShow) { v.stats = { value: count, rawValue: count, valueFormat: v.count }; }
		} else {
			if (v.root && this.label) {
				if (!this.statisticsShow) { v.count = this.label; }
			} else {
				const type = panel.search.txt ? 'search' : panel.hasFilterActive() ? 'filter' : 'standard';
				const key = this.getKey(v);
				const count = !v.track || !this.showTracks
					? this.nodeCounts == 1
						? this.trackCount(v.item)
						: this.nodeCounts == 2
							? this.branchCount(v, !!v.root, true, false, key, type)
							: void (0)
					: void (0);
				v.count = !v.track || !this.showTracks
					? (v.name ? ' ' : '') + (this.nodeCounts == 1 || this.nodeCounts == 2 ? '(' + count + ')' : '')
					: '';
				if (!this.showTracks && v.count == (v.name ? ' ' : '') + '(0)') { v.count = ''; }
				if (this.countsRight && !this.statisticsShow) { v.count = v.count.replace(/[()]/g, ''); }
				if (!this.statisticsShow) { v.stats = { value: count, rawValue: count, valueFormat: v.count }; }
			}
		}
	}

	getStatisticsCountName() {
		return this.countsRight || panel.imgView ? ['None', '# Tracks', '# Items'][this.nodeCounts] : 'None';
	}
	getStatisticsNames() {
		return [this.getStatisticsCountName(), ...this.statistics.slice(1).map((s) => s.name)];
	}

	getStatisticsTypes() {
		return [...new Set(this.statistics.slice(1).map((s) => s.type).flat(Infinity))];
	}

	getStatisticsEntries() {
		return [{ name: this.getStatisticsCountName(), type: [''] }, ...this.statistics.slice(1).map((s) => { return { name: s.name, type: s.type }; })];
	}

	getCurrentStatistic() {
		return this.statistics[this.statisticsShow];
	}
	// Regorxxx ->

	// Regorxxx <- Preserve tree sorting at selection
	getHandleList(n, selection) {
		if (n == 'newItems') { this.getTreeSel(); }
		const max = panel.list.Count;
		return new FbMetadbHandleList(
			(selection || this.sel_items).reduce((prev, v) => {
				if (v < max && v !== -1) { prev.push(panel.list[v]); }
				return prev;
			}, [])
		);
	}
	// Regorxxx ->

	get_ix(x, y, simple, type) {
		let ix;
		if (panel.imgView) {
			if (y > img.panel.y && y < img.panel.y + img.panel.h && x > img.panel.x && x < img.panel.x + img.panel.w) {
				if (img.style.vertical && !img.row.h || (!img.style.vertical || !img.labels.right && !ppt.albumArtFlowMode) && !img.columnWidth) { return -1; } // Regorxxx <- Fix NaN index crashes ->
				const row_ix = img.style.vertical ? Math.ceil((y + sbar.delta - img.panel.y) / img.row.h) - 1 : 0;
				const column_ix = img.style.vertical ? (!img.labels.right && !ppt.albumArtFlowMode ? Math.ceil((x - img.panel.x) / img.columnWidth) - 1 : 0) : Math.ceil((x + sbar.delta - img.panel.x) / img.columnWidth) - 1;
				ix = (row_ix * img.columns) + column_ix;
				ix = ix > this.tree.length - 1 ? -1 : ix;
				return ix;
			}
			return -1;
		}
		if (y > panel.tree.y && y <= panel.tree.y + this.rows * ui.row.h) ix = Math.round((y + sbar.delta - panel.search.h - ui.row.h * 0.5) / ui.row.h);
		else ix = -1;
		if (simple) return ix;
		if (this.tree.length > ix && ix >= 0 && x < panel.tree.w && y > panel.tree.y && y < panel.tree.y + this.rows * ui.row.h && this.check_ix(this.tree[ix], x, y, type)) return ix;
		else return -1;
	}

	// Regorxxx <- Update current item under mouse while scrolling
	getTreeRow(pos) {
		return $.clamp(Math.round((pos * ui.row.h - sbar.scroll) / ui.row.h), 0, this.rows);
	}

	getArtColumn(pos) {
		return img.style.vertical
			? $.clamp(Math.round(pos % img.columns), 0, img.columns - 1)
			: $.clamp(Math.round((pos * img.columnWidth - sbar.scroll) / img.columnWidth), 0, img.columns - 1);
	}

	getArtRow(pos) {
		return img.style.vertical
			? $.clamp((Math.floor(pos / img.columns) - Math.floor(sbar.scroll / img.row.h)), 0, panel.rows)
			: 0;
	}

	getXY(ix) {
		let x = -1, y = -1;
		if (ix >= 0 && ix <= this.tree.length - 1) {
			if (panel.imgView) {
				if (img.style.vertical) {
					x = this.getArtColumn(ix) * img.columnWidth + img.columnWidth / 2 + img.bor.cov;
					y = this.getArtRow(ix) * sbar.row.h + sbar.row.h / 2 + img.bor.cov;
				} else {
					x = this.getArtColumn(ix) * img.columnWidth + img.columnWidth / 2;
					y = ui.h / 2;
				}
			} else {
				x = ui.w / 2;
				y = Math.min(this.getTreeRow(ix + 1) * ui.row.h + ui.row.h / 2, panel.tree.y + this.rows * ui.row.h);
			}
		}
		return [x, y];
	}
	// Regorxxx ->

	getKey(v) {
		const level = v.level;
		if (typeof v.par === 'undefined' && (level > 0 || typeof level === 'undefined')) { return level + utils.MD5(JSON.stringify(v)); } // Regorxxx <- Sort by Stats ->
		const o = {
			a: v.nm || '',
			b: level == 0 ? '' : this.tree[v.par].nm,
			c: level > 1 ? this.tree[this.tree[v.par].par].nm : '',
			d: level > 2 ? this.tree[this.tree[this.tree[v.par].par].par].nm : ''
		};
		return level + (level > 2 ? o.d : '') + (level > 1 ? o.c : '') + (level > 0 ? o.b : '') + o.a;
	}

	getNowplaying(handle, stop) {
		if (stop) {
			panel.treePaint();
			this.nowp = -1;
			return this.nowp;
		}
		if (!handle && fb.IsPlaying) { handle = fb.GetNowPlaying(); }
		if (!handle) { this.nowp = -1; return this.nowp; }
		// Regorxxx <- Multiple-playlist flat view
		this.nowp = panel.isBranchedPlaylistSource()
			? this.findHandlePanelInSource(handle, plman.PlayingPlaylist)
			: panel.list.Find(handle);
		// Regorxxx ->
		panel.treePaint();
		return this.nowp;
	}

	getNumbers(arr) { // test [0, '0', "0", "0.5", 10, '10', "", '', '-', null, true, false, 'Oh']
		return arr.filter(Number); // gives ["0.5", 10, "10", true]
		/* NOSONAR
			return arr.filter(v => Number.parseFloat(v) == v); // gives [0, "0", "0", "0.5", 10, "10"]
			return arr.filter(v => Number(v) && Number.parseFloat(v) == v); // gives ["0.5", 10, "10"]
		*/
	}

	getRowNumber(y) {
		return Math.round((y - panel.tree.y - ui.row.h * 0.5) / ui.row.h);
	}

	// Regorxxx <- Rectangle selection on art view | Preserve tree sorting at selection | Performance improvements ->
	getTreeSel() {
		panel.treePaint();
		this.sel_items = [];
		this.lastSelMul = [];
		this.tree.forEach((v, idx) => {
			if (v.sel) { this.lastSelMul.push(idx); }
		});
		const bNoSort = !panel.playlistSort && this.lastSelMul.reduce((prev, idx) => prev + this.trackCount(this.tree[idx].item), 0) > (Number(ppt.treeSortLimit) || Infinity);
		this.lastSelMul.forEach((idx) => this.addItems(this.sel_items, this.tree[idx], bNoSort));
		this.sel_items = [...new Set(this.sel_items)];
	}
	// Regorxxx ->

	imgView(n) {
		let a, b, c = [];
		n = n.split('^@^');
		if (n[0]) a = this.getCombos(n[0]);
		if (n[1]) b = this.getCombos(n[1]);
		a.forEach(v => b.forEach(w => c.push([v.join('') + '^@^' + w.join('')])));
		return this.removeDuplicateArr(c);
	}

	isDate(n) {
		return isNaN(n) && !isNaN(Date.parse(n)); // NOSONAR
	}

	inRange(num, item) {
		return num !== -1 && item.some((v) => { // Code cleanup
			const end = v.end;
			const start = v.start;
			return num >= Math.min(start, end) && num <= Math.max(start, end);
		});
	}

	lbtn_dblclk(x, y) {
		if (this.autoPlay.click > 2 && panel.isStandardSource()) { return; }
		if (vk.k('alt')) {
			this.mbtnDblClickOrAltDblClick(x, y, '', 'alt');
			return;
		}
		this.dbl_clicked = true;
		if (y < panel.search.h) { return; }
		let ix = this.get_ix(x, y, true, false);
		if (ix >= this.tree.length || ix < 0) { return; }
		const item = this.tree[ix];
		switch (this.clicked_on) {
			case 'node':
				this.expandCollapse(x, y, item, ix);
				break;
			case 'text':
				if (!this.check_ix(item, x, y, false)) { return; }
				// Regorxxx <- Mouse actions on playlist sources
				if (panel.isStandardSource()) {
					if (this.dblClickAction <= 1 && !this.dblClickAction && !this.autoFill.mouse && !this.autoPlay.click) {
						return this.send(item, x, y);
					}
					if (this.dblClickAction == 2 && !item.track && !panel.imgView) {
						this.expandCollapse(x, y, item, ix);
						lib.treeState(false, ppt.rememberTree);
					}
					if (this.dblClickAction == 3) {
						const handleList = this.getHandleList(void (0), this.range(item.item)); // Regorxxx <- Preserve tree sorting at selection ->
						if (handleList.Count) plman.FlushPlaybackQueue();
						for (let i = 0; i < handleList.Count; i++) {
							plman.AddItemToPlaybackQueue(handleList[i]);
						}
						fb.Play();
						return;
					}
				} else {
					if (ppt.plsActions && this.dblClickAction !== 1) {
						if (this.dblClickAction === 0 && !this.autoFill.mouse && !this.autoPlay.click) {
							return this.setPlaylistSelection(ix, item);
						}
						if (this.dblClickAction == 2 && !item.track && !panel.imgView) {
							this.expandCollapse(x, y, item, ix);
							lib.treeState(false, ppt.rememberTree);
						}
						if (this.dblClickAction == 3) {
							const handleList = this.getHandleList(void (0), this.range(item.item)); // Regorxxx <- Preserve tree sorting at selection ->
							if (handleList.Count) { plman.FlushPlaybackQueue(); }
							for (let i = 0; i < handleList.Count; i++) {
								plman.AddItemToPlaybackQueue(handleList[i]);
							}
							fb.Play();
							return;
						}
					} else {
						// Regorxxx <- Fix Double click while using search on playlist sources | Allow multiple fixed playlists as source | Allow fixed playlist by GUID | Active/Playing/All playlist source | Multiple filters support | Code cleanup
						const plsIdx = this.getPlaylistParentIdx(item);
						const handleIdx = this.getFirstFromRange(item.item);
						if (!isArrayEqual(plsIdx, [-1]) && handleIdx !== -1) {
							const idx = panel.search.txt.length || panel.isAllPlaylistSource(true) || panel.hasFilterActive() || !ppt.plsSorting || lib.filterSort
								? plman.GetPlaylistItems(plsIdx[0]).Find(panel.list[handleIdx])
								: handleIdx;
							if (idx !== -1) {
								this.setFocus = true;
								plman.SetPlaylistFocusItem(plsIdx[0], idx);
								plman.ExecutePlaylistDefaultAction(plsIdx[0], idx);
								plman.ActivePlaylist = plsIdx[0];
								break;
							}
						}
						return;
						// Regorxxx ->
					}
				}
				// Regorxxx ->
				if (!this.dblClickAction || this.autoPlay.click == 2) { return; }
				if (this.dblClickAction != 2 || this.dblClickAction == 2 && item.track || this.dblClickAction == 2 && panel.imgView) {
					if (!this.autoFill.mouse) { this.send(item, x, y); }
					let pl_stnd_idx = panel.createLibPlaylist();
					if (ppt.sendToCur) { pl_stnd_idx = plman.ActivePlaylist; }
					else { plman.ActivePlaylist = pl_stnd_idx; }
					// Regorxxx <- Queue source
					if (panel.isQueueSource()) {
						const handleList = this.getHandleList(void (0), this.range(item.item)).Convert(); // Regorxxx <- Preserve tree sorting at selection ->
						if (handleList.length) {
							const queue = plman.GetPlaybackQueueContents();
							plman.FlushPlaybackQueue();
							/** @type {FbPlaybackQueueItem[]} */
							const head = [];
							handleList.forEach((handle) => {
								head.push(queue.splice(queue.findIndex((item) => item.Handle.Compare(handle)), 1)[0]);
							});
							[...head, ...queue].forEach((item) => {
								if (![0xffffffff, -1].includes(item.PlaylistIndex) && ![0xffffffff, -1].includes(item.PlaylistItemIndex)) { // BUG: SMP 1.6.1-mod returns 4294967295 instead of -1
									plman.AddPlaylistItemToPlaybackQueue(item.PlaylistIndex, item.PlaylistItemIndex);
								} else {
									plman.AddItemToPlaybackQueue(item.Handle);
								}
							});
							fb.Play();
						}
					} else {
						const c = (plman.PlaybackOrder == 3 || plman.PlaybackOrder == 4) ? Math.ceil(plman.PlaylistItemCount(pl_stnd_idx) * Math.random() - 1) : 0;
						plman.ExecutePlaylistDefaultAction(pl_stnd_idx, c);
					}
					// Regorxxx ->
				}
				break;
		}
	}

	// Regorxxx <- Rectangle selection on art view
	lbtn_dn(x, y) {
		if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
		this.lbtnDn = false;
		this.dbl_clicked = false;
		if (y < panel.search.h) { return; }
		const vertical = !ppt.albumArtFlowMode || ui.h - panel.search.h > ui.w - ui.sbar.w;
		if ((!panel.imgView || vertical) && x > ui.w - ui.sbar.sp || panel.imgView && !vertical && y > ui.h - ui.sbar.sp) { return; }
		const ix = this.get_ix(x, y, true, false);
		if (ppt.selRectArt && panel.imgView) {
			if (this.lastSelMul.includes(ix)) {
				this.selRect.down = false;
				this.selRect.x = this.selRect.w = this.selRect.y = this.selRect.h = this.selRect.mx = this.selRect.my = void (0);
				this.selRect.over.clear();
			} else {
				this.selRect.down = true;
				this.last_pressed_coord.x = this.selRect.mx = x;
				this.last_pressed_coord.y = this.selRect.my = y;
				this.selRect.x = this.selRect.w = x;
				this.selRect.y = this.selRect.h = y;
				return;
			}
			if (ix >= this.tree.length || ix < 0) { return; }
		} else {
			if (ix >= this.tree.length || ix < 0) { return; }
			this.deactivateTooltip();
			if (ppt.touchControl) {
				ui.id.dragDrop = ui.id.touch_dn = ix;
			}
		}
		this.itemClickDown(ix, x, y);
	}

	itemClickDown(ix, x, y) {
		const item = this.tree[ix];
		this.clicked_on = this.clickedOn(x, y, item);
		switch (this.clicked_on) {
			case 'node':
				panel.pos = ix;
				this.expandCollapse(x, y, item, ix);
				this.checkRow(x, y);
				break;
			case 'text':
				this.last_pressed_coord.x = x;
				this.last_pressed_coord.y = y;
				this.lbtnDn = true;
				panel.pos = ix;
				if (ppt.touchControl) break;
				if (vk.k('alt')) {
					this.alt_dbl_clicked = false;
					if (ppt.altClickAction == 2) {
						return;
					}
					if (this.autoFill.mouse) return;
				}
				if (!item.sel && !vk.k('ctrl')) this.setTreeSel(ix, item.sel);
				break;
		}
		lib.treeState(false, ppt.rememberTree);
	}

	lbtn_up(x, y) {
		if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
		if (lib.empty && panel.isLibrarySource() && y > panel.search.h) { fb.RunMainMenuCommand('Library/Configure'); }
		if (ppt.selRectArt && panel.imgView) {
			if (this.selRect.down) {
				const bSel = this.last_pressed_coord.x !== x || this.last_pressed_coord.y !== y;
				this.selRect.down = false;
				if (bSel) {
					this.clearSelected();
					this.selRect.over.forEach((idx) => { if (idx !== -1) { this.tree[idx].sel = true; } });
					this.getTreeSel();
					this.last_pressed_coord.x = this.last_pressed_coord.y = void (0);
					this.lbtnDn = false;
					this.selRect.x = this.selRect.w = this.selRect.y = this.selRect.h = this.selRect.mx = this.selRect.my = void (0);
					this.selRect.over.clear();
					// Regorxxx <- Mouse actions on playlist sources
					if (panel.isStandardSource()) {
						if (vk.k('alt')) { return this.mbtnUpOrAltClickUpCurrSel('', 'alt'); }
						if (this.autoFill.mouse || this.autoPlay.click) {
							window.Repaint(true);
							this.sendCurrSel();
						} else {
							panel.treePaint();
						}
						this.track(this.autoFill.mouse || this.autoPlay.click);
					} else {
						if (ppt.plsActions) {
							if (vk.k('alt')) {
								if (ppt.actionMode === 2) {
									this.selection_holder.SetSelection(this.getTopTracks(void (0), !!ppt.topTracksSorting.length));
								} else {
									return this.mbtnUpOrAltClickUpCurrSel('', 'alt');
								}
							}
							if (this.autoFill.mouse || this.autoPlay.click) {
								this.setPlaylistSelection();
							}
							if (this.autoPlay.click) {
								const parent = this.getPlaylistParentIdx(item);
								if (!isArrayEqual(parent, [-1])) {
									plman.ExecutePlaylistDefaultAction(parent[0], plman.GetPlaylistFocusItemIndex(parent[0]));
								}
							}
							this.track(this.autoFill.mouse || this.autoPlay.click);
						} else {
							if (vk.k('alt')) { return this.mbtnUpOrAltClickUpCurrSel('', 'alt'); }
							this.setPlaylistSelection();
						}
					}
					// Regorxxx ->
					lib.treeState(false, ppt.rememberTree) || panel.treePaint(); // Regorxxx <- Code cleanup | Improve repainting ->
					return;
				} else {
					if (y < panel.search.h || this.dbl_clicked || but.Dn) { return; }
					const ix = this.get_ix(x, y, true, false);
					if (ix >= this.tree.length || ix < 0) {
						// Regorxxx <- Reset selection on blank regions
						if (ppt.resetSel && (this.sel_items.length || this.lastSelMul.length)) {
							this.clearSelected();
							this.sel_items = [];
							this.lastSelMul = []; // Regorxxx <- Rectangle selection on art view -
							lib.treeState(false, ppt.rememberTree) || panel.treePaint(); // Regorxxx <- Code cleanup | Improve repainting ->
						}
						// Regorxxx ->
						return;
					}
					this.itemClickDown(this.get_ix(x, y, true, false), x, y);
				}
			}
		}
		this.last_pressed_coord.x = this.last_pressed_coord.y = void (0); // Regorxxx <- Code cleanup ->
		this.lbtnDn = false;
		if (y < panel.search.h || this.dbl_clicked || but.Dn) { return; }
		const ix = this.get_ix(x, y, true, false);
		panel.pos = ix;
		if (ix >= this.tree.length || ix < 0) {
			// Regorxxx <- Reset selection on blank regions
			if (ppt.resetSel && (this.sel_items.length || this.lastSelMul.length)) {
				this.clearSelected();
				this.sel_items = [];
				this.lastSelMul = []; // Regorxxx <- Rectangle selection on art view ->
				lib.treeState(false, ppt.rememberTree) || panel.treePaint(); // Regorxxx <- Code cleanup | Improve repainting ->
			}
			// Regorxxx ->
			return;
		}
		if (ppt.touchControl && (this.autoFill.mouse || this.autoPlay.click) && ui.id.touch_dn != ix) { return; }
		const item = this.tree[ix];
		if (this.clicked_on != 'text') { return; }
		// Regorxxx <- Mouse actions on playlist sources
		if (panel.isStandardSource()) {
			if (vk.k('alt')) { return this.mbtnUpOrAltClickUp(x, y, '', 'alt'); }
			if (vk.k('ctrl')) { this.setTreeSel(ix, item.sel); }
			else {
				this.clearSelected();
				if (!item.sel) this.setTreeSel(ix, item.sel);
			}
			if (this.autoFill.mouse || this.autoPlay.click) {
				window.Repaint(true);
				this.send(item, x, y);
			} else {
				panel.treePaint();
			}
			this.track(this.autoFill.mouse || this.autoPlay.click);
			lib.treeState(false, ppt.rememberTree);
		} else {
			if (ppt.plsActions) {
				if (vk.k('alt')) {
					if (ppt.actionMode === 2) {
						this.selection_holder.SetSelection(this.getTopTracks(void (0), !!ppt.topTracksSorting.length));
					} else {
						return this.mbtnUpOrAltClickUp(x, y, '', 'alt');
					}
				}
				if (this.autoFill.mouse || this.autoPlay.click) {
					this.setPlaylistSelection(ix, item);
				}
				if (this.autoPlay.click) {
					const parent = this.getPlaylistParentIdx(item);
					if (!isArrayEqual(parent, [-1])) {
						plman.ExecutePlaylistDefaultAction(parent[0], plman.GetPlaylistFocusItemIndex(parent[0]));
					}
				}
				this.track(this.autoFill.mouse || this.autoPlay.click);
			} else {
				if (vk.k('alt')) { return this.mbtnUpOrAltClickUp(x, y, '', 'alt'); }
				this.setPlaylistSelection(ix, item);
			}
		}
		// Regorxxx ->
	}
	// Regorxxx ->

	leave() {
		this.deactivateTooltip();
		panel.m.x = -1;
		panel.m.y = -1;
		if (men.r_up) return;
		this.m.br = -1;
		this.m.cur_br = 0;
		this.m.i = -1;
		this.cur_ix = 0;
		this.row.i = -1;
		this.row.cur = 0;
		// Regorxxx <- Rectangle selection on art view
		this.selRect.down = false;
		this.selRect.x = this.selRect.w = this.selRect.y = this.selRect.h = this.selRect.mx = this.selRect.my = void (0);
		this.selRect.over.clear();
		// Regorxxx  ->
		panel.treePaint();
	}

	leftKeyCheckScroll() {
		const row = this.getTreeRow(panel.pos);
		if (sbar.scroll > panel.pos * ui.row.h) sbar.checkScroll(panel.pos * ui.row.h);
		else if (row - sbar.rows_drawn > 0) {
			sbar.checkScroll((panel.pos + 3 - sbar.rows_drawn) * ui.row.h);
		}
		else sbar.scrollRound();
		lib.treeState(false, ppt.rememberTree);
	}

	// Regorxxx <- Code cleanup. Add extra arguments.
	load({ handleList, bAddToPls = false, bAutoPlay = false, bUseDefaultPls = false, bInsertToPls = false, bApplySort = true } = {}) {
		let np_item = -1;
		let pid = -1;
		// Regorxxx <- Expand TF support
		const items = bApplySort
			? this.sortIfNeeded(!handleList || Array.isArray(handleList) ? this.getHandleList() : handleList.Clone())
			: !handleList || Array.isArray(handleList) ? this.getHandleList() : handleList.Clone();
		// Regorxxx ->
		this.selList = items.Clone();
		this.selection_holder.SetSelection(this.selList);
		const pl_stnd = panel.getLibPlaylistName();
		// Regorxxx <- Default playlist being always created even when unused | https://github.com/regorxxx/Library-Tree-SMP/issues/5
		let pl_stnd_idx;
		if (ppt.libPlaylistCreate) { pl_stnd_idx = plman.FindOrCreatePlaylist(pl_stnd, true); }
		if (!bUseDefaultPls && plman.ActivePlaylist != -1) {
			pl_stnd_idx = plman.ActivePlaylist;
		} else {
			if (!ppt.libPlaylistCreate) { pl_stnd_idx = plman.FindOrCreatePlaylist(pl_stnd, true); }
			if (ppt.activateOnChange) { plman.ActivePlaylist = pl_stnd_idx; }
		}
		// Regorxxx ->

		if (bAutoPlay == 4 && plman.PlaylistItemCount(pl_stnd_idx) || bAutoPlay == 3 && fb.IsPlaying) {
			bAutoPlay = false;
			bAddToPls = true;
		}
		const plnIsValid = pl_stnd_idx != -1 && pl_stnd_idx < plman.PlaylistCount;
		const pllockRemoveOrAdd = plnIsValid ? plman.GetPlaylistLockedActions(pl_stnd_idx).includes('RemoveItems') || plman.GetPlaylistLockedActions(pl_stnd_idx).includes('ReplaceItems') || plman.GetPlaylistLockedActions(pl_stnd_idx).includes('AddItems') : false;
		if (!bAddToPls && pllockRemoveOrAdd) { return; }
		if (fb.IsPlaying && !bAddToPls) {
			if (ppt.actionMode == 1) {
				const pl_playing = panel.getLibPlaylistPlayingName();
				const pl_playing_idx = panel.createLibPlaylistPlaying();
				if (plman.PlayingPlaylist == pl_stnd_idx) {
					plman.RenamePlaylist(pl_stnd_idx, pl_playing);
					plman.RenamePlaylist(pl_playing_idx, pl_stnd);
					plman.SetPlaylistSelection(pl_playing_idx, $.range(0, plman.PlaylistItemCount(pl_playing_idx) - 1), true);
					plman.RemovePlaylistSelection(pl_playing_idx, false);
					plman.InsertPlaylistItems(pl_playing_idx, 0, items, false);
					plman.MovePlaylist(pl_playing_idx, pl_stnd_idx);
					plman.MovePlaylist(pl_stnd_idx + 1, pl_playing_idx);
				} else {
					plman.SetPlaylistSelection(pl_stnd_idx, $.range(0, plman.PlaylistItemCount(pl_stnd_idx) - 1), true);
					plman.RemovePlaylistSelection(pl_stnd_idx, false);
					plman.InsertPlaylistItems(pl_stnd_idx, 0, items, false);
				}
				plman.ActivePlaylist = pl_stnd_idx;
			} else if (fb.GetNowPlaying()) {
				np_item = items.Find(fb.GetNowPlaying());
				let pl_chk = true;
				let np;
				if (np_item != -1) {
					np = plman.GetPlayingItemLocation();
					if (np.IsValid) {
						if (np.PlaylistIndex == pl_stnd_idx) { pid = np.PlaylistItemIndex; }
						else { pl_chk = false; }
					}
					if (pl_chk && pid == -1 && items.Count < 5000) {
						if (ui.dui) plman.SetActivePlaylistContext();
						const start = Date.now();
						for (let i = 0; i < 20; i++) {
							if (Date.now() - start > 300) break;
							fb.RunMainMenuCommand('Edit/Undo');
							np = plman.GetPlayingItemLocation();
							if (np.IsValid) {
								pid = np.PlaylistItemIndex;
								if (pid != -1) break;
							}
						}
					}
				}
				if (pid == -1) {
					if (plman.PlaylistItemCount(pl_stnd_idx) < 5000) { plman.UndoBackup(pl_stnd_idx); }
					plman.ClearPlaylist(pl_stnd_idx);
					plman.InsertPlaylistItems(pl_stnd_idx, 0, items);
					if (ppt.selectAdded) { plman.SetPlaylistSelection(pl_stnd_idx, $.range(0, items.Count - 1), true); } // Regorxxx <- Send to playlist & select ->
				} else {
					plman.ClearPlaylistSelection(pl_stnd_idx);
					plman.SetPlaylistSelectionSingle(pl_stnd_idx, pid, true);
					plman.RemovePlaylistSelection(pl_stnd_idx, true);
					const it = items.Clone();
					items.RemoveRange(np_item, items.Count);
					it.RemoveRange(0, np_item + 1);
					if (plman.PlaylistItemCount(pl_stnd_idx) < 5000) { plman.UndoBackup(pl_stnd_idx); }
					plman.InsertPlaylistItems(pl_stnd_idx, 0, items);
					plman.InsertPlaylistItems(pl_stnd_idx, plman.PlaylistItemCount(pl_stnd_idx), it);
					if (ppt.selectAdded) { plman.SetPlaylistSelection(pl_stnd_idx, $.range(0, items.Count + it.Count), true); } // Regorxxx <- Send to playlist & select ->
				}
			}
		} else if (bAddToPls) {
			if (plman.PlaylistItemCount(pl_stnd_idx) < 5000) plman.UndoBackup(pl_stnd_idx);
			plman.InsertPlaylistItems(pl_stnd_idx, bInsertToPls ? plman.GetPlaylistFocusItemIndex(pl_stnd_idx) : plman.PlaylistItemCount(pl_stnd_idx), items, true);
			const f_ix = !bInsertToPls || plman.GetPlaylistFocusItemIndex(pl_stnd_idx) == -1 ? plman.PlaylistItemCount(pl_stnd_idx) - items.Count : plman.GetPlaylistFocusItemIndex(pl_stnd_idx) - items.Count;
			plman.SetPlaylistFocusItem(pl_stnd_idx, f_ix);
			plman.EnsurePlaylistItemVisible(pl_stnd_idx, f_ix);
			if (ppt.selectAdded) { plman.SetPlaylistSelection(pl_stnd_idx, $.range(f_ix, items.Count - 1), true); } // Regorxxx <- Send to playlist & select ->
		} else {
			if (plman.PlaylistItemCount(pl_stnd_idx) < 5000) { plman.UndoBackup(pl_stnd_idx); }
			plman.ClearPlaylist(pl_stnd_idx);
			plman.InsertPlaylistItems(pl_stnd_idx, 0, items);
			plman.SetPlaylistFocusItem(pl_stnd_idx, 0);
			if (ppt.selectAdded) { plman.SetPlaylistSelection(pl_stnd_idx, $.range(0, items.Count - 1), true); } // Regorxxx <- Send to playlist & select ->
		}
		if (bAutoPlay) {
			const c = (plman.PlaybackOrder == 3 || plman.PlaybackOrder == 4) ? Math.ceil(plman.PlaylistItemCount(pl_stnd_idx) * Math.random() - 1) : 0;
			plman.ExecutePlaylistDefaultAction(pl_stnd_idx, c);
		}
	}
	// Regorxxx ->

	mbtn_dn() {
		this.mbtn_dbl_clicked = false;
	}

	mbtnDblClickOrAltDblClick(x, y, mask, type) {
		this[`${type}_dbl_clicked`] = true;
		if (type == 'mbtn' && (ppt.actionMode == 2 || ppt.mbtnClickAction == 2) || type == 'alt' && ppt.altClickAction == 2) {
			const ix = this.get_ix(x, y, true, false);
			if (ix < this.tree.length && ix >= 0) {
				const handleList = this.getHandleList(void (0), this.range(this.tree[ix].item)); // Regorxxx <- Preserve tree sorting at selection ->
				const queueHandles = plman.GetPlaybackQueueHandles();
				let remove = [];
				for (let i = 0; i < handleList.Count; i++) {
					for (let k = 0; k < queueHandles.Count; k++) {
						if (handleList[i].Compare(queueHandles[k])) {
							remove.push(k);
						}
					}
				}
				remove = [...new Set(remove)];
				plman.RemoveItemsFromPlaybackQueue(remove);
			}
		}
	}

	// Regorxxx <- Top tracks | Mouse actions on playlist sources
	mbtnUpOrAltClickUp(x, y, mask, type) {
		if (this[`${type}_dbl_clicked`]) return;
		const isForcedPlsMiddleAction = type == 'mbtn' && !panel.isStandardSource() && !ppt.plsActions;
		const isForcedPlsAltAction = type == 'alt' && !panel.isStandardSource() && !ppt.plsActions;
		if (isForcedPlsMiddleAction || (type == 'mbtn' && (ppt.actionMode == 2 || ppt.mbtnClickAction == 2) || type == 'alt' && ppt.altClickAction == 2) && !isForcedPlsAltAction) {
			setTimeout(() => { // timeout: wait & see if double click, but adds a little lag to single click: timeout can be commented out
				if (this[`${type}_dbl_clicked`]) return;
				const ix = this.get_ix(x, y, true, false);
				if (ix < this.tree.length && ix >= 0) {
					const handleList = this.getHandleList(void (0), this.range(this.tree[ix].item)).Convert(); // Regorxxx <- Preserve tree sorting at selection ->
					let add = new FbMetadbHandleList();
					handleList.forEach(h => {
						let found = false;
						plman.GetPlaybackQueueHandles().Convert().forEach(q => {
							if (h.Compare(q)) found = true;
						});
						if (!found) add.Add(h);
					});
					const ap = plman.ActivePlaylist;
					const plItems = plman.GetPlaylistItems(ap);
					add.Convert().forEach(v => {
						const ix = plItems.Find(v);
						if (ix == -1) { plman.AddItemToPlaybackQueue(v); }
						else { plman.AddPlaylistItemToPlaybackQueue(ap, ix); }
					});
				}
			}, 180);
		} else if (isForcedPlsAltAction || (type == 'mbtn' || type == 'alt') && [3, 4, 5, 6].includes(ppt[`${type}ClickAction`])) {
			if (panel.isStandardSource()) {
				this.addTopTracks(x, y, ppt[`${type}ClickAction`] >= 5, ![4, 6].includes(ppt[`${type}ClickAction`]));
			} else {
				const ix = this.get_ix(x, y, true, false);
				if (ix < this.tree.length && ix >= 0) {
					const item = this.tree[ix];
					if (isForcedPlsAltAction || [4, 6].includes(ppt[`${type}ClickAction`]) || panel.isDefaultPlaylistSource() || this.isPlaylistParentDefaultPlaylist(item)) {
						this.setPlaylistSelection(ix, item, void (0), this.getTopTracks);
					} else {
						this.addTopTracks(x, y, ppt[`${type}ClickAction`] >= 5, true);
					}
				}
			}
		} else {
			if (panel.isStandardSource()) {
				this.add(x, y, !ppt[`${type}ClickAction`]);
			} else {
				const ix = this.get_ix(x, y, true, false);
				if (ix < this.tree.length && ix >= 0) {
					const item = this.tree[ix];
					if (ppt[`${type}ClickAction`] === 1 || panel.isDefaultPlaylistSource() || this.isPlaylistParentDefaultPlaylist(item)) {
						this.setPlaylistSelection(ix, item);
					} else {
						this.add(x, y, !ppt[`${type}ClickAction`]);
					}
				}
			}
		}
	}
	// Regorxxx ->

	// Regorxxx <- Top tracks | Mouse actions on playlist sources | Rectangle selection on art view
	mbtnUpOrAltClickUpCurrSel(mask, type) {
		if (this[`${type}_dbl_clicked`]) return;
		const isForcedPlsMiddleAction = type == 'mbtn' && !panel.isStandardSource() && !ppt.plsActions;
		const isForcedPlsAltAction = type == 'alt' && !panel.isStandardSource() && !ppt.plsActions;
		const isDefaultPls = () => this.sel_items.every((ix) => this.isPlaylistParentDefaultPlaylist(this.tree[ix]));
		if (isForcedPlsMiddleAction || (type == 'mbtn' && (ppt.actionMode == 2 || ppt.mbtnClickAction == 2) || type == 'alt' && ppt.altClickAction == 2) && !isForcedPlsAltAction) {
			setTimeout(() => { // timeout: wait & see if double click, but adds a little lag to single click: timeout can be commented out
				if (this[`${type}_dbl_clicked`]) return;
				const handleList = this.getHandleList().Convert(); // Regorxxx <- Preserve tree sorting at selection ->
				let add = new FbMetadbHandleList();
				handleList.forEach(h => {
					let found = false;
					plman.GetPlaybackQueueHandles().Convert().forEach(q => {
						if (h.Compare(q)) found = true;
					});
					if (!found) add.Add(h);
				});
				const ap = plman.ActivePlaylist;
				const plItems = plman.GetPlaylistItems(ap);
				add.Convert().forEach(v => {
					const ix = plItems.Find(v);
					if (ix == -1) { plman.AddItemToPlaybackQueue(v); }
					else { plman.AddPlaylistItemToPlaybackQueue(ap, ix); }
				});
			}, 180);
		} else if (isForcedPlsAltAction || (type == 'mbtn' || type == 'alt') && [3, 4, 5, 6].includes(ppt[`${type}ClickAction`])) {
			if (panel.isStandardSource()) {
				this.loadTopTracks(ppt[`${type}ClickAction`] >= 5, ![4, 6].includes(ppt[`${type}ClickAction`]));
			} else {
				if (isForcedPlsAltAction || [4, 6].includes(ppt[`${type}ClickAction`]) || panel.isDefaultPlaylistSource() || isDefaultPls()) {
					this.setPlaylistSelection(void (0), void (0), void (0), this.getTopTracks);
				} else {
					this.loadTopTracks(ppt[`${type}ClickAction`] >= 5, true);
				}
			}
		} else {
			if (panel.isStandardSource()) {
				this.load({ bAddToPls: true, bAutoPlay: false, bUseDefaultPls: !ppt[`${type}ClickAction`], bInsertToPls: false });
			} else {
				if (ppt[`${type}ClickAction`] === 1 || panel.isDefaultPlaylistSource() || isDefaultPls()) {
					this.setPlaylistSelection();
				} else {
					this.load({ bAddToPls: true, bAutoPlay: false, bUseDefaultPls: !ppt[`${type}ClickAction`], bInsertToPls: false });
				}
			}
		}
	}
	// Regorxxx ->

	merge(m, mergeBrCount) {
		if (!panel.isStandardSource() && !panel.multiProcess) return;
		const seen = {};
		for (let i = 0; i < m.length; i++) {
			const v = m[i].srt[0].toUpperCase();
			if (typeof seen[v] === 'undefined') { seen[v] = i; }
			else {
				if (!mergeBrCount) m[i].item.forEach(w => m[seen[v]].item.push(w));
				m.splice(i, 1);
				i--;
			}
		}
	}

	move(x, y, scrolling) { // Regorxxx <- Update current item under mouse while scrolling ->
		if (but.Dn) return;
		// Regorxxx <- Rectangle selection on art view
		if (ppt.selRectArt && panel.imgView && this.selRect.down) {
			if (this.last_pressed_coord.x !== x || this.last_pressed_coord.y !== y) {
				if (x > this.selRect.x && x < this.selRect.w) {
					if (x < this.selRect.mx) { this.selRect.w = 0; }
					else { this.selRect.x = this.selRect.w; }
				}
				if (y > this.selRect.y && y < this.selRect.h) {
					if (y < this.selRect.my) { this.selRect.h = 0; }
					else { this.selRect.y = this.selRect.h; }
				}
				[this.selRect.x, this.selRect.w] = [Math.min(this.selRect.x, x), Math.max(this.selRect.x, x, this.selRect.w)];
				[this.selRect.y, this.selRect.h] = [Math.min(this.selRect.y, y), Math.max(this.selRect.y, y, this.selRect.h)];
				this.selRect.over.clear();
				for (let ix = this.selRect.x; ix <= this.selRect.w; ix += 2) {
					for (let iy = this.selRect.y; iy <= this.selRect.h; iy += 2) {
						this.selRect.over.add(this.get_ix(ix, iy, true, false));
					}
				}
			}
			panel.treePaint();
			this.selRect.mx = x;
			this.selRect.my = y;
		}
		// Regorxxx ->
		const ix = this.get_ix(x, y, scrolling, false); // Regorxxx <- Update current item under mouse while scrolling ->
		this.row.i = this.checkRow(x, y);
		this.m.i = -1;
		if (ix != -1) {
			this.m.i = ix;
			this.check_tooltip(ix, x, y);
		} else if (this.countsRight || this.statisticsShow) {
			this.check_tooltip(this.row.i, x, y);
		} else this.deactivateTooltip();
		if (!ppt.mousePointerOnly) {
			if (this.highlight.node || panel.imgView) {
				if (ix != -1 || this.inlineRoot && !this.m.br) this.hand = true;
			} else if (this.m.br != -1 && !(this.inlineRoot && !this.m.br)) this.hand = true;
		}
		window.SetCursor(this.hand ? 32649 : !but.Dn && y < panel.search.h && ppt.searchShow && x > but.q.h + but.margin && x < panel.search.x + panel.search.w ? 32513 : 32512);
		const same = this.m.i == this.cur_ix && this.m.br == this.m.cur_br && this.row.i == this.row.cur;
		if (same && !sbar.touch.dn) return;
		if (!scrolling && !sbar.draw_timer && !same) { panel.treePaint(); } // Regorxxx <- Update current item under mouse while scrolling ->
		this.cur_ix = this.m.i;
		this.m.cur_br = this.m.br;
		this.row.cur = this.row.i;
	}

	notifySelection(list) {
		if (typeof list === 'undefined') { list = this.getHandleList('newItems'); }
		window.NotifyOthers(window.Name, list);
		window.NotifyOthers('Timeline-SMP: panel tracks', { handleList: list, uuid: window.Name }); // Regorxxx <- Timeline-SMP integration ->
		if (list.Count) return true;
	}

	nowPlayingShow(bFocus = false) { // Regorxxx <- Art carousel ->
		if (this.nowp != -1) {
			let np_i = -1;
			for (let i = 0; i < this.tree.length; i++) {
				const v = this.tree[i];
				if (this.inRange(this.nowp, v.item)) {
					np_i = i;
					if (!v.root) {
						if (panel.imgView) { break; }
						else if (!v.track) { this.branch(this.tree[np_i]); }
					}
				}
			}
			if (!panel.imgView && !this.tree[np_i].root) {
				this.clearSelected();
				if (!this.highlight.nowPlaying) this.tree[np_i].sel = true;
			}
			if (np_i != -1) {
				this.showItem(np_i, 'np', void (0));
				if (bFocus) { this.m.i = this.nowp; } // Regorxxx <- Art carousel ->
			}
		}
	}

	// Regorxxx <- Double click scrollbar
	selShow(item = -1, bSelect = true) { // Regorxxx <- Scrolling helpers ->
		if (item === -1 || typeof item === 'undefined') {
			const handle = fb.GetFocusItem(true);
			if (handle) { item = panel.list.Find(handle); }
		}
		if (item !== -1) { // Check if item is tracked
			let idx = -1;
			for (let i = 0; i < this.tree.length; i++) {
				const v = this.tree[i];
				if (this.inRange(item, v.item)) {
					idx = i;
					if (!v.root) {
						if (panel.imgView) { break; }
						else if (!v.track) { this.branch(this.tree[idx]); }
					}
				}
			}
			if (bSelect && !panel.imgView && !this.tree[idx].root) { // Regorxxx <- Scrolling helpers ->
				this.clearSelected();
				this.tree[idx].sel = true;
			}
			if (idx != -1) { this.showItem(idx, 'focus', bSelect); } // Regorxxx <- Scrolling helpers ->
		}
	}
	// Regorxxx ->

	numSort(a, b) {
		return a - b;
	}

	on_char(code) {
		if (panel.search.active) { return; }
		switch (code) {
			case vk.copy: {
				const handleList = this.getHandleList('newItems');
				fb.CopyHandleListToClipboard(handleList);
				break;
			}
			// Regorxxx <- Extra shortcuts | Select All acts as a toggle | Invert selection
			case vk.selNone:
			case vk.selAll: {
				const bSelected = code === vk.selAll
					? !this.tree.every((v) => v.root || v.sel)
					: false;
				this.tree.forEach(v => {
					if (!v.root) { v.sel = bSelected; }
				});
				this.getTreeSel();
				if (panel.isStandardSource()) {
					if (!this.sel_items.length) { return; }
					this.setPlaylist();
				} else if (this.autoFill.key) {
					if (bSelected) { this.setPlaylistSelectionAll(); }
					else { this.setPlaylistSelectionNone(); }
				}
				break;
			}
			case vk.selInvert: {
				this.tree.forEach(v => {
					if (!v.root) { v.sel = !v.sel; }
				});
				this.getTreeSel();
				if (panel.isStandardSource()) {
					if (!this.sel_items.length) { return; }
					this.setPlaylist();
				} else if (this.autoFill.key) {
					this.setPlaylistSelectionInvert();
				}
				break;
			}
			// Regorxxx ->
			case vk.eFocusSearch:
			case vk.lFocusSearch:
				if (ppt.searchShow) search.focus();
				break;
			case vk.insert:
				this.getTreeSel();
				if (!this.sel_items.length) return;
				this.load({ bAddToPls: true, bAutoPlay: false, bUseDefaultPls: false, bInsertToPls: true }); // Regorxxx <- Code cleanup ->
				break;
		}
	}

	on_focus(p_is_focused) {
		this.is_focused = p_is_focused;
		if (p_is_focused && this.selList && this.selList.Count) { this.selection_holder.SetSelection(this.selList); }
	}

	setPlaylist(ix, item) {
		if (panel.isStandardSource()) {
			if (this.autoFill.key) this.load({ bAddToPls: false, bAutoPlay: false, bUseDefaultPls: !ppt.sendToCur, bInsertToPls: false }); // Regorxxx <- Code cleanup ->
			this.track(true);
		} else if (this.autoFill.key && typeof item !== 'undefined' && typeof ix !== 'undefined') { this.setPlaylistSelection(ix, item); } // Regorxxx <- Select All not working with playlist sources ->
	}

	on_key_down(vkey) {
		if (vkey == vk.collapseAll && !panel.imgView) { this.collapseAll(); }
		if (vkey == vk.expand && !panel.imgView) {
			const isSel = this.tree.some(v => v.sel);
			this.expand();
			if (isSel) {
				panel.setHeight(true);
				this.checkAutoHeight();
			}
		}
		if (panel.search.active) return;
		if (vk.k('enter')) {
			if (!this.sel_items.length) return;
			if (!panel.isStandardSource()) {
				if (this.autoPlay.send) plman.ExecutePlaylistDefaultAction(plman.ActivePlaylist, this.sel_items[0]);
				return;
			}
			switch (true) {
				case vk.k('shift'):
					return this.load({ bAddToPls: true, bAutoPlay: false, bUseDefaultPls: false, bInsertToPls: false }); // Regorxxx <- Code cleanup ->
				case vk.k('ctrl'):
					return this.sendToNewPlaylist();
				default:
					return this.load({ bAddToPls: false, bAutoPlay: this.autoPlay.send, bUseDefaultPls: false, bInsertToPls: false }); // Regorxxx <- Code cleanup ->
			}
		}
		let item = -1;
		switch (vkey) {
			case vk.left:
				if (panel.imgView) { panel.pos -= 1; }
				panel.pos = $.clamp(panel.pos, 0, this.tree.length - 1);
				this.row.i = -1;
				this.m.i = -1;
				if (panel.imgView) {
					item = this.tree[panel.pos];
					this.m.i = panel.pos;
					this.showItem(item.ix, 'left');
					this.setPlaylist(panel.pos, item);
					break;
				}
				// !imgView
				if ((this.tree[panel.pos].level == (this.rootNode ? 1 : 0)) && this.tree[panel.pos].child.length < 1) {
					item = this.tree[panel.pos];
					this.m.i = panel.pos = item.ix;
					this.leftKeyCheckScroll();
					break;
				}
				if (this.tree[panel.pos].child.length > 0) {
					item = this.tree[panel.pos];
					this.clearChild(item);
					this.setTreeSel(item.ix);
					this.m.i = panel.pos = item.ix;
				} else {
					item = this.tree[this.tree[panel.pos].par];
					if (item) { this.clearChild(item); }
					this.setTreeSel(item.ix);
					this.m.i = panel.pos = item.ix;
				}
				panel.treePaint();
				this.setPlaylist(panel.pos, item);
				sbar.setRows(this.tree.length);
				this.leftKeyCheckScroll();
				break;
			case vk.right: {
				if (panel.imgView) panel.pos += 1;
				panel.pos = $.clamp(panel.pos, 0, this.tree.length - 1);
				this.row.i = -1;
				this.m.i = -1;
				item = this.tree[panel.pos];
				if (panel.imgView) {
					this.m.i = panel.pos;
					this.showItem(item.ix, 'right');
					this.setPlaylist(panel.pos, item);
					break;
				}
				// !imgView
				if (item.child.length) {
					panel.pos++;
					panel.pos = $.clamp(panel.pos, this.rootNode ? 1 : 0, this.tree.length - 1);
					this.upDnKeyCheckScroll(vkey);
					break;
				}
				if (ppt.autoCollapse) this.branchChange(item, false, true);
				this.branch(item, !!item.root, true);
				let n = 2;
				if (item.child.length == 1 && ppt.treeAutoExpandSingle) {
					this.branch(item.child[0], false, true);
					n += item.child[0].child.length;
				}
				this.setTreeSel(item.ix);
				panel.treePaint();
				this.m.i = panel.pos = item.ix;
				this.setPlaylist(panel.pos, item);
				sbar.setRows(this.tree.length);
				const row = this.getTreeRow(panel.pos);
				if (row + n + item.child.length > sbar.rows_drawn || row < 0) {
					if (item.child.length > (sbar.rows_drawn - n) || row < 0) sbar.checkScroll(panel.pos * ui.row.h);
					else sbar.checkScroll(Math.min(panel.pos * ui.row.h, (panel.pos + n - sbar.rows_drawn + item.child.length) * ui.row.h));
				} else sbar.scrollRound();
				lib.treeState(false, ppt.rememberTree);
				break;
			}
			case vk.pgUp:
				if (this.tree.length == 0) break;
				if (panel.imgView) {
					panel.pos = panel.pos - img.columns * Math.max(panel.rows - 1, 1); // Regorxxx <- Fix scrolling not working when a single row was drawn ->
					panel.pos = $.clamp(panel.pos, 0, this.tree.length - 1);
				} else { panel.pos = Math.max(Math.round(sbar.scroll / ui.row.h + 0.4) - Math.floor(panel.rows) + 1, this.rootNode ? 1 : 0); }
				sbar.pageThrottle(1);
				this.setTreeSel(this.tree[panel.pos].ix);
				panel.treePaint();
				this.setPlaylist(panel.pos, this.tree[panel.pos]);
				lib.treeState(false, ppt.rememberTree);
				break;

			case vk.pgDn:
				if (this.tree.length == 0) break;
				if (panel.imgView) {
					panel.pos = panel.pos + img.columns * Math.max(panel.rows - 1, 1); // Regorxxx <- Fix scrolling not working when a single row was drawn ->
					panel.pos = $.clamp(panel.pos, 0, this.tree.length - 1);
				} else { panel.pos = Math.min(Math.round(sbar.scroll / ui.row.h + 0.4) + Math.floor(panel.rows) * 2 - 2, this.tree.length - 1); }
				sbar.pageThrottle(-1);
				this.setTreeSel(this.tree[panel.pos].ix);
				panel.treePaint();
				this.setPlaylist(panel.pos, this.tree[panel.pos]);
				lib.treeState(false, ppt.rememberTree);
				break;
			case vk.home:
				if (this.tree.length == 0) break;
				if (vk.k('alt')) { return this.on_key_down(vk.up); } // Regorxxx <- Jump to fist/last sibling ->
				panel.pos = this.rootNode ? 1 : 0;
				sbar.checkScroll(0, 'full');
				this.setTreeSel(this.tree[panel.pos].ix);
				panel.treePaint();
				this.setPlaylist(panel.pos, this.tree[panel.pos]);
				lib.treeState(false, ppt.rememberTree);
				break;
			case vk.end:
				if (this.tree.length == 0) break;
				if (vk.k('alt')) { return this.on_key_down(vk.dn); } // Regorxxx <- Jump to fist/last sibling ->
				panel.pos = this.tree.length - 1;
				sbar.scrollToEnd();
				this.setTreeSel(this.tree[panel.pos].ix);
				panel.treePaint();
				this.setPlaylist(panel.pos, this.tree[panel.pos]);
				lib.treeState(false, ppt.rememberTree);
				break;
			case vk.dn:
			case vk.up:
				if (find.jSearch) { break; } // Regorxxx <- Up/down navigation during quicksearch ->
				if (this.tree.length == 0) break;
				if ((panel.pos == 0 && vkey == vk.up) || (panel.pos == this.tree.length - 1 && vkey == vk.dn) || (panel.pos === -1 && vk.k('alt'))) {
					this.setTreeSel(-1);
					break;
				}
				this.row.i = -1;
				this.m.i = -1;
				// Regorxxx <- Jump to fist/last sibling
				if (vk.k('alt')) {
					item = this.tree[panel.pos];
					let sibling;
					if (panel.imgView) {
						const parentId = item.nm.split('^@^')[0];
						if (parentId) {
							sibling = vkey === vk.dn
								? this.tree.slice(panel.pos).slice().reverse().find((node) => node.nm.startsWith(parentId + '^@^'))
								: this.tree.slice(0, panel.pos).slice().find((node) => node.nm.startsWith(parentId + '^@^'));
						}
					} else {
						if (item.level === 0) { this.on_key_down(vk.right); }
						const parent = item.level === 0 ? item : this.tree[item.par];
						if (parent) { sibling = parent.child.slice(vkey === vk.dn ? -1 : 0, vkey === vk.dn ? void (0) : 1)[0]; }
					}
					if (sibling) { panel.pos = sibling.ix; }
				} else {
					if (panel.imgView) {
						if (vkey == vk.dn) panel.pos += img.columns;
						if (vkey == vk.up) panel.pos -= img.columns;
					} else {
						if (vkey == vk.dn) panel.pos++;
						if (vkey == vk.up) panel.pos--;
					}
				}
				// Regorxxx ->
				panel.pos = $.clamp(panel.pos, this.rootNode ? 1 : 0, this.tree.length - 1);
				if (panel.imgView) {
					item = this.tree[panel.pos];
					this.m.i = panel.pos;
					this.showItem(item.ix, vkey == vk.up ? 'up' : 'down');
					this.setPlaylist(panel.pos, item);
					return;
				}
				this.upDnKeyCheckScroll(vkey);
				break;
			// Regorxxx <- Queue source | Auto-DJ source
			case vk.del: {
				if (this.sel_items.length) {
					if (panel.isQueueSource()) { panel.removeFromQueue(this.getHandleList()); }
					else if (panel.isAutoDjSource()) { panel.removeFromAutoDjSource(this.getHandleList()); }
				}
			}
			// Regorxxx ->
		}
	}

	on_main_menu(index) {
		if (index == this.getMainMenuIndex.add) {
			this.getTreeSel();
			if (!this.sel_items.length) return;
			this.load({ bAddToPls: true, bAutoPlay: false, bUseDefaultPls: false, bInsertToPls: false }); // Regorxxx <- Code cleanup ->
		}
		if (index == this.getMainMenuIndex.collapseAll) this.collapseAll();
		if (index == this.getMainMenuIndex.insert) {
			this.getTreeSel();
			if (!this.sel_items.length) return;
			this.load({ bAddToPls: true, bAutoPlay: false, bUseDefaultPls: false, bInsertToPls: true }); // Regorxxx <- Code cleanup ->
		}
		if (index == this.getMainMenuIndex.new) {
			this.getTreeSel();
			if (!this.sel_items.length) return;
			this.sendToNewPlaylist();
		}
		if (index == this.getMainMenuIndex.searchClear && ppt.searchShow) search.clear();
		if (index == this.getMainMenuIndex.searchFocus && this.is_focused && ppt.searchShow) search.focus();
	}

	// Regorxxx <- Code cleanup
	range(item, items = []) {
		item.forEach((v) => {
			if (v.count !== 0) {
				for (let i = v.start; i <= v.end; i++) { items.push(i); }
			}
		});
		return items;
	}

	getFirstFromRange(item) {
		let idx;
		return item.some((v) => { if (v.count !== 0) { idx = v.start; return true; } }) ? idx : -1;
	}

	getLastFromRange(item) {
		let idx;
		return [...item].reverse().some((v) => { if (v.count !== 0) { idx = v.end; return true; } }) ? idx : -1;
	}

	getRandFromRange(item) {
		let idx;
		return [...item].shuffle().some((v) => { if (v.count !== 0) { idx = Math.randomInt(v.start, v.end, true); return true; } }) ? idx : -1;
	}

	getPosInRange(idx, item) {
		let j = -1;
		return item.some((v) => { if (v.count !== 0) { for (let i = v.start; i <= v.end; i++) { j++; if (idx === i) { return true; } } } }) ? j : -1;
	}
	// Regorxxx ->

	removeDuplicateArr(arr) {
		const t = {};
		return arr.filter(v => !(t[v] = v in t));
	}

	send(item, x, y) {
		if (!this.check_ix(item, x, y, false)) { return; }
		// Regorxxx <- Code cleanup
		if (vk.k('ctrl') || vk.k('shift')) this.load({ bAddToPls: false, bAutoPlay: false, bUseDefaultPls: !ppt.sendToCur, bInsertToPls: false });
		else this.load({ bAddToPls: false, bAutoPlay: this.autoPlay.click, bUseDefaultPls: !ppt.sendToCur, bInsertToPls: false });
		// Regorxxx ->
	}

	// Regorxxx <- Rectangle selection on art view
	sendCurrSel() {
		if (vk.k('ctrl') || vk.k('shift')) this.load({ bAddToPls: false, bAutoPlay: false, bUseDefaultPls: !ppt.sendToCur, bInsertToPls: false });
		else this.load({ bAddToPls: false, bAutoPlay: this.autoPlay.click, bUseDefaultPls: !ppt.sendToCur, bInsertToPls: false });
	}
	// Regorxxx ->

	sendToNewPlaylist() {
		const names = this.tree.filter(v => v.sel).map(v => v.name.split('^@^').join(' - ')); // Regorxxx <- Fix new playlist for branches ->
		const name = panel.cleanMarkers([...new Set(names)].join('; ')); // Regorxxx <- Fix color markers being shown at names ->
		plman.ActivePlaylist = plman.CreatePlaylist(plman.PlaylistCount, name);
		this.load({ bAddToPls: false, bAutoPlay: this.autoPlay.send, bUseDefaultPls: false, bInsertToPls: false }); // Regorxxx <- Code cleanup ->
	}

	setActions() {
		this.autoPlay = {
			click: ppt.clickAction < 2 ? false : ppt.clickAction,
			send: ppt.autoPlay
		};
		this.autoFill = {
			mouse: ppt.actionMode == 2 ? false : ppt.clickAction == 1 || ppt.actionMode == 1,
			key: ppt.keyAction
		};
		this.dblClickAction = ppt.actionMode == 1 ? 1 : ppt.actionMode == 2 ? 3 : ppt.dblClickAction;
	}

	// Regorxxx <- Select All not working with playlist sources | Active/Playing/All playlist source
	setPlaylistSelectionAll(plsIdxArr = panel.getPlaylistSource()) {
		if (isArrayEqual(plsIdxArr, [-1])) { return; }
		let firstPls = -1;
		plsIdxArr.forEach((idx) => {
			let items = [];
			if (panel.search.txt || panel.hasFilterActive() || panel.multiProcess) { // Regorxxx <- Multiple filters support | Code cleanup ->
				const hl = this.getHandleList();
				hl.Convert().forEach(h => {
					const i = lib.full_list.Find(h);
					if (i != -1) { items.push(i); }
				});
			} else {
				items = $.range(0, panel.list.Count - 1);
			}
			plman.ClearPlaylistSelection(idx);
			if (items.length) {
				if (firstPls === -1) { firstPls = idx; }
				plman.SetPlaylistSelection(idx, items, true);
				this.setFocus = true;
				plman.SetPlaylistFocusItem(idx, items[0]);
			}
		});
		if (firstPls !== -1) { plman.ActivePlaylist = firstPls; }
		this.track(false);
		lib.treeState(false, ppt.rememberTree);
	}

	setPlaylistSelectionNone(plsIdxArr = panel.getPlaylistSource()) {
		if (isArrayEqual(plsIdxArr, [-1])) { return; }
		plsIdxArr.forEach((idx) => {
			plman.ClearPlaylistSelection(idx);
		});
	}

	setPlaylistSelectionInvert(plsIdxArr = panel.getPlaylistSource()) {
		if (isArrayEqual(plsIdxArr, [-1])) { return; }
		let firstPls = -1;
		plsIdxArr.forEach((plsIdx) => {
			const toSelect = [];
			$.range(0, plman.PlaylistItemCount(plsIdx) - 1).forEach((idx) => { if (!plman.IsPlaylistItemSelected(plsIdx, idx)) { toSelect.push(idx); } });
			plman.ClearPlaylistSelection(plsIdx);
			if (toSelect.length) {
				if (firstPls === -1) { firstPls = plsIdx; }
				plman.SetPlaylistSelection(plsIdx, toSelect, true);
			}
		});
		if (firstPls !== -1) { plman.ActivePlaylist = firstPls; }
	}
	// Regorxxx ->

	// Regorxxx <- Support playlist sorting | Support SORT BY query sorting | Select duplicates handles | Active/Playing/All playlist source | Allow multiple selection on playlist sources (shift, ctrl) | Mouse actions on playlist sources
	setPlaylistSelection(ix, item, plsIdxArr = panel.getPlaylistSource(), selectionFilter = void (0)) {
		if (isArrayEqual(plsIdxArr, [-1])) { return; }
		if (!vk.k('ctrl')) { this.clearSelected(); }
		if (item && !item.sel) { this.setTreeSel(ix, item.sel); }
		panel.treePaint();
		let firstPls = -1;
		if (plsIdxArr.length > 1) {
			if (panel.isBranchedPlaylistSource()) {
				const items = [...this.sel_items];
				const itemsPerPls = panel.imgView && panel.lines === 2
					? plsIdxArr.map((idx) => {
						const roots = this.getPlaylistParentUi(idx);
						const panelSelIdx = items.filter((i) => roots.some((root) => root.nodes && root.nodes.some((node) => this.inRange(i, node.item))));
						return { idx, panelSelIdx, plsSelIdx: [], count: panelSelIdx.length };
					})
					: plsIdxArr.map((idx) => {
						const roots = this.getPlaylistParentUi(idx).filter((root) => root.node);
						const panelSelIdx = items.filter((i) => roots.some((root) => this.inRange(i, root.node.item)));
						return { idx, panelSelIdx, plsSelIdx: [], count: panelSelIdx.length };
					});
				itemsPerPls.forEach((o) => {
					plman.ClearPlaylistSelection(o.idx);
					if (o.panelSelIdx.length) {
						if (firstPls === -1) { firstPls = o.idx; }
						if (o.count === plman.PlaylistItemCount(o.idx)) {
							this.selectAndFocus({ selection: { idx: $.range(0, o.count - 1, 1), count: o.count, focus: 0 }, plsIdx: o.idx });
						} else {
							const hl = (selectionFilter
								? selectionFilter(this.getHandleList(void (0), o.panelSelIdx))
								: this.getHandleList(void (0), o.panelSelIdx)
							).Convert();
							this.selectAndFocus(findTracksAtPlaylist(o.idx, hl));
						}
					}
				});
			} else {
				const hl = (selectionFilter
					? selectionFilter(this.getHandleList())
					: this.getHandleList()
				).Convert();
				const firstTrack = hl[0];
				plsIdxArr.forEach((idx) => {
					this.selectAndFocus(findTracksAtPlaylist(idx, hl, firstTrack));
				});
			}
		} else {
			let items = [];
			if (panel.search.txt || panel.hasFilterActive() || !ppt.plsSorting || lib.filterSort || selectionFilter) { // Regorxxx <- Multiple filters support | Code cleanup ->
				const hl = (selectionFilter ? selectionFilter(this.getHandleList()) : this.getHandleList()).Convert();
				const list = lib.full_list.Convert();
				hl.forEach((h) => { // Select duplicates handles
					let i = 0;
					for (const handle of list) {
						if (handle.Compare(h)) { items.push(i); }
						i++;
					}
				});
			} else {
				this.sel_items.forEach((idx) => items.push(idx));
			}
			firstPls = plsIdxArr[0];
			this.selectAndFocus({ selection: { idx: items, focus: items[0] }, plsIdx: firstPls });
		}
		if (!this.isDragDrop) {
			if (firstPls !== -1) { plman.ActivePlaylist = firstPls; }
			else if (item && item.plsRoot && this.trackCount(item.item) === 0) {
				const parent = this.getPlaylistParentIdx(item);
				if (!isArrayEqual(parent, [-1])) { plman.ActivePlaylist = parent[0]; }
			}
		}
		this.track(false);
		lib.treeState(false, ppt.rememberTree);
	}

	selectAndFocus({ selection, plsIdx }) {
		plman.ClearPlaylistSelection(plsIdx);
		const count = Object.hasOwn(selection, 'count') ? selection.count : selection.idx.length;
		if (count) {
			plman.SetPlaylistSelection(plsIdx, selection.idx, true);
			if (Object.hasOwn(selection, 'focus')) {
				this.setFocus = true;
				plman.SetPlaylistFocusItem(plsIdx, selection.focus);
			}
		}
	}
	// Regorxxx ->

	setPos(pos) {
		this.m.i = this.row.i = panel.pos = pos;
	}

	setTreeSel(idx, state) {
		const sel_type = idx === -1
			? 0
			: this.is_focused // Regorxxx <- Avoid bugs while panel is not on fucs ->
				? vk.k('shift') && this.last_sel > -1 // Regorxxx <- Allow multiple selection on playlist sources (shift, ctrl) ->
					? 1
					: vk.k('ctrl')
						? 2
						: state ? 0 : 3
				: state ? 0 : 3;
		switch (sel_type) {
			case 0:
				this.clearSelected();
				this.sel_items = [];
				this.lastSelMul = []; // Regorxxx <- Rectangle selection on art view ->
				break;
			case 1: {
				const direction = (idx > this.last_sel) ? 1 : -1;
				if (!vk.k('ctrl')) this.clearSelected();
				for (let i = this.last_sel; ; i += direction) {
					this.tree[i].sel = true;
					if (i == idx) break;
				}
				this.getTreeSel();
				panel.treePaint();
				break;
			}
			case 2:
				this.tree[idx].sel = !this.tree[idx].sel;
				this.getTreeSel();
				this.last_sel = idx;
				break;
			case 3:
				// Regorxxx <- Preserve tree sorting at selection | Performance improvements
				this.clearSelected();
				this.tree[idx].sel = true;
				this.getTreeSel();
				this.last_sel = idx;
				// Regorxxx ->
				break;
		}
	}

	setValues() {
		this.countsRight = ppt.countsRight;
		this.fullLineSelection = ppt.fullLineSelection;
		this.highlight = {
			node: ppt.highLightNode,
			nowPlaying: ppt.highLightNowplaying,
			nowPlayingIndicator: ppt.nowPlayingIndicator,
			nowPlayingSidemarker: ppt.nowPlayingSidemarker,
			nowPlayingShow: ppt.highLightNowplaying || ppt.nowPlayingIndicator || ppt.nowPlayingSidemarker,
			nowPlayingIndicatorTree: ppt.nowPlayingIndicatorTree, // Regorxxx <- Show now playing icon on tree ->
			nowPlayingIndicatorIcon: ppt.nowPlayingIndicatorIcon, // Regorxxx <- Configurable now playing icon ->
			nowPlayingIndicatorPauseIcon: ppt.nowPlayingIndicatorPauseIcon, // Regorxxx <- Configurable now playing (paused) icon ->
			nowPlayingIndicatorIconDiff: ppt.nowPlayingIndicatorPauseIcon !== ppt.nowPlayingIndicatorIcon, // Regorxxx <- Configurable now playing (paused) icon ->
			booklet: ppt.highLightBooklet, // Regorxxx <- Booklet indicator ->
			bookletIndicator: ppt.bookletIndicator, // Regorxxx <- Booklet indicator ->
			bookletIndicatorOverlay: ppt.bookletIndicatorOverlay, // Regorxxx <- Booklet indicator ->
			bookletSidemarker: ppt.bookletSidemarker, // Regorxxx <- Highlight active playlist ->
			bookletShow: panel.imgView
				? ppt.highLightBooklet || ppt.bookletIndicatorOverlay
				: ppt.highLightBooklet || ppt.bookletIndicator || ppt.bookletSidemarker, // Regorxxx <- Booklet indicator ->
			bookletIndicatorIcon: ppt.bookletIndicatorIcon, // Regorxxx <- Booklet indicator ->
			bookletIndicatorPos: ppt.bookletIndicatorPos, // Regorxxx <- Booklet indicator ->
			activePlaylistSidemarker: ppt.activePlaylistSidemarker, // Regorxxx <- Highlight active playlist ->
			activePlaylist: ppt.highLightActivePlaylist, // Regorxxx <- Highlight active playlist ->
			row: ppt.highLightRow,
			text: ppt.highLightText
		};
		this.iconVerticalPad = ppt.iconVerticalPad;
		this.nodeCounts = panel.imgView && img.getOverlay(ppt.itemOverlayType).isCount ? 1 : ppt.nodeCounts; // Regorxxx <- Fix track overlay on imgs | New overlay styles ->
		this.nodeStyle = ppt.nodeStyle;
		this.rootNode = ppt.rootNode;
		this.rowStripes = ppt.rowStripes;
		this.sbarShow = ppt.sbarShow;
		this.showTracks = ppt.facetView ? false : ppt.showTracks;
		// Regorxxx <- New statistics | Code cleanup | Improve statistics tooltip
		this.statistics = [
			{ name: '', type: [''], showTrackCount: true, showTooltip: false },
			{
				name: 'Bitrate', type: ['File properties'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + ' kbps', evalFunc: (handleList) => {
					const values = this.tf.bitrate.EvalWithMetadbs(handleList);
					let rawValue, value, valueFormat;
					if (values.length == 1) {
						value = Number(values[0]) || '';
					} else {
						let lengths = FbTitleFormat('%LENGTH_SECONDS_FP%').EvalWithMetadbs(handleList);
						const total = values.map((v, i) => v * lengths[i]);
						let totals = total.map(v => Number.parseFloat(v) || '');
						totals = totals.filter((v, i) => v && lengths[i] ? v : lengths.splice(i, 1));
						totals = totals.reduce((a, b) => a + b, 0);
						lengths = lengths.map(v => Number.parseFloat(v)).reduce((a, b) => a + b, 0);
						value = Number(Math.round(totals / lengths)) || '';
					}
					if (typeof value !== 'undefined') {
						rawValue = value;
						valueFormat = value = value + (panel.imgView ? ' kbps' : '');
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.numbers;
							value += ' ' + this.tfIcon.numbers;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Duration', type: ['File properties'], showTrackCount: true, showTooltip: false, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					rawValue = handleList.CalcTotalDuration();
					valueFormat = value = utils.FormatDuration(rawValue);
					if (ppt.itemShowStatisticsIcon > 1 && value) {
						valueFormat += ' ' + this.tfIcon.clock;
						value += ' ' + this.tfIcon.clock;
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Total size', type: ['File properties'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					let bytes = this.tf.bytes.EvalWithMetadbs(handleList);
					let size = [...new Set(bytes)];
					size = size.map(v => {
						const a = v.split('|');
						return a[a.length - 1];
					});
					if (size.length) {
						size = size.map(v => Number.parseInt(v)).reduce((a, b) => a + b, 0);
						rawValue = size;
						valueFormat = value = this.formatBytes(size);
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.file;
							value += ' ' + this.tfIcon.file;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Rating', type: ['Rating'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.rating;
					let values = tf.EvalWithMetadbs(handleList);
					values = this.getNumbers(values);
					values = values.filter(Boolean);
					const ln = values.length;
					if (ln) {
						values = values.map(v => Number.parseFloat(v)).reduce((a, b) => a + b, 0);
						rawValue = values / ln;
						valueFormat = value = $.round(rawValue, ppt.ratingDecimals).toFixed(ppt.ratingDecimals); // Regorxxx <- Rating decimals
						if (panel.imgView && this.label) { value = 'Rating ' + value; }
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.star;
							value += ' ' + this.tfIcon.star;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Popularity', type: ['Rating'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.popularity;
					let values = tf.EvalWithMetadbs(handleList);
					values = this.getNumbers(values);
					values = values.filter(Boolean);
					const ln = values.length;
					if (ln) {
						values = values.map(v => Number.parseFloat(v)).reduce((a, b) => a + b, 0);
						rawValue = values / ln;
						valueFormat = value = $.round(rawValue, ppt.ratingDecimals).toFixed(ppt.ratingDecimals); // Regorxxx <- Rating decimals
						if (panel.imgView && this.label) { value = 'Popularity ' + value; }
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.thermometer;
							value += ' ' + this.tfIcon.thermometer;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Date (first)', type: ['File tags'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList, v) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.date;
					let dates = tf.EvalWithMetadbs(handleList);
					dates = dates.filter(v => v !== '');
					const ln = dates.length;
					let date;
					if (ln) { date = ln == 1 ? dates[0] : dates.reduce((pre, cur) => Date.parse(pre) > Date.parse(cur) ? cur : pre); }
					if (date) {
						valueFormat = rawValue = date;
						value = panel.imgView && this.label
							? [v.root ? 'First release ' : ''] + valueFormat
							: valueFormat;
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.calendar;
							value += ' ' + this.tfIcon.calendar;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Date (last)', type: ['File tags'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList, v) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.date;
					let dates = tf.EvalWithMetadbs(handleList);
					dates = dates.filter(v => v !== '');
					const ln = dates.length;
					let date;
					if (ln) { date = ln == 1 ? dates[0] : dates.reduce((pre, cur) => Date.parse(cur) > Date.parse(pre) ? cur : pre); }
					if (date) {
						valueFormat = rawValue = date;
						value = panel.imgView && this.label
							? [v.root ? 'First release ' : ''] + valueFormat
							: valueFormat;
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.calendar;
							value += ' ' + this.tfIcon.calendar;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Key (Standard key)', type: ['File tags'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList, v) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.key;
					let values = tf.EvalWithMetadbs(handleList);
					values = values.filter(v => v !== '');
					const ln = values.length;
					if (ln) {
						if (ln == 1) { value = values[0]; }
						else {
							values.sort((a, b) => this.collator.compare(a, b));
							value = values[0] + '-' + values.at(-1);
						}
						valueFormat = rawValue = value;
						value = panel.imgView && this.label
							? [v.root ? 'Key ' : ''] + valueFormat
							: valueFormat;
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.key;
							value += ' ' + this.tfIcon.key;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Key (Open key)', type: ['File tags'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList, v) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.openKey;
					let values = tf.EvalWithMetadbs(handleList);
					values = values.filter(v => v !== '');
					const ln = values.length;
					if (ln) {
						if (ln == 1) { value = values[0]; }
						else {
							values.sort((a, b) => this.collator.compare(a, b));
							value = values[0] + '-' + values.at(-1);
						}
						valueFormat = rawValue = value;
						value = panel.imgView && this.label
							? [v.root ? 'Open key ' : ''] + valueFormat
							: valueFormat;
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.key;
							value += ' ' + this.tfIcon.key;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Key (Camelot key)', type: ['File tags'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList, v) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.camelotKey;
					let values = tf.EvalWithMetadbs(handleList);
					values = values.filter(v => v !== '');
					const ln = values.length;
					if (ln) {
						if (ln == 1) { value = values[0]; }
						else {
							values.sort((a, b) => this.collator.compare(a, b));
							value = values[0] + '-' + values.at(-1);
						}
						valueFormat = rawValue = value;
						value = panel.imgView && this.label
							? [v.root ? 'Camelot key ' : ''] + valueFormat
							: valueFormat;
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.key;
							value += ' ' + this.tfIcon.key;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'BPM', type: ['File tags'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList, v) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.bpm;
					let values = tf.EvalWithMetadbs(handleList);
					values = values.filter(v => v !== '');
					const ln = values.length;
					if (ln) {
						if (ln == 1) { value = values[0]; }
						else {
							values.sort((a, b) => this.collator.compare(a, b));
							value = values[0] + '-' + values.at(-1);
						}
						valueFormat = rawValue = value;
						value = panel.imgView && this.label
							? [v.root ? 'BPM ' : ''] + valueFormat
							: valueFormat;
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.chart;
							value += ' ' + this.tfIcon.chart;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Playcount', type: ['Playback'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ' listens'), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					let playcount = this.tf.pc.EvalWithMetadbs(handleList);
					const played = [...new Set(playcount)];
					const n = played.map(v => {
						const a = v.split('|');
						return a[a.length - 1];
					});
					playcount = this.getNumbers(n);
					if (playcount.length) {
						playcount = n.map(v => Number.parseInt(v)).reduce((a, b) => a + b, 0);
						valueFormat = rawValue = playcount;
						value = panel.imgView
							? (this.label ? 'Played ' : '') + playcount + 'x'
							: playcount;
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.speaker;
							value += ' ' + this.tfIcon.speaker;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'First played', type: ['Playback'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.firstPlayed;
					let dates = tf.EvalWithMetadbs(handleList);
					dates = dates.filter(v => v !== '');
					const ln = dates.length;
					let date;
					if (ln) { date = ln == 1 ? dates[0] : dates.reduce((pre, cur) => Date.parse(pre) > Date.parse(cur) ? cur : pre); }
					if (date) {
						valueFormat = rawValue = date;
						value = panel.imgView && this.label
							? 'First played ' + valueFormat
							: valueFormat;
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.calendar;
							value += ' ' + this.tfIcon.calendar;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Last played', type: ['Playback'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.lastPlayed;
					let dates = tf.EvalWithMetadbs(handleList);
					dates = dates.filter(v => v !== '');
					const ln = dates.length;
					let date;
					if (ln) { date = ln == 1 ? dates[0] : dates.reduce((pre, cur) => Date.parse(cur) > Date.parse(pre) ? cur : pre); }
					if (date) {
						valueFormat = rawValue = date;
						value = panel.imgView && this.label
							? 'Last played ' + valueFormat
							: valueFormat;
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.calendar;
							value += ' ' + this.tfIcon.calendar;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Added', type: ['Playback'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.added;
					let dates = tf.EvalWithMetadbs(handleList);
					dates = dates.filter(v => v !== '');
					const ln = dates.length;
					let date;
					if (ln) { date = ln == 1 ? dates[0] : dates.reduce((pre, cur) => Date.parse(pre) > Date.parse(cur) ? cur : pre); }
					if (date) {
						valueFormat = rawValue = date;
						value = panel.imgView && this.label
							? 'Added ' + valueFormat
							: valueFormat;
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.calendar;
							value += ' ' + this.tfIcon.calendar;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Loved (count)', type: ['Loved stats'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ' tracks'), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.loved;
					let values = tf.EvalWithMetadbs(handleList);
					values = this.getNumbers(values);
					values = values.filter((v) => v > 0);
					const ln = values.length;
					if (ln) {
						value = Math.abs(values.map(v => Number.parseFloat(v)).reduce((a, b) => a + b, 0));
						valueFormat = rawValue = value;
						if (panel.imgView && this.label) { value = 'Loved ' + value; }
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.heart;
							value += ' ' + this.tfIcon.heart;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Loved (icon)', type: ['Loved stats'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ' tracks'), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.loved;
					let values = tf.EvalWithMetadbs(handleList);
					values = this.getNumbers(values);
					values = values.filter((v) => v > 0);
					const ln = values.length;
					if (ln) {
						value = Math.abs(values.map(v => Number.parseFloat(v)).reduce((a, b) => a + b, 0));
						valueFormat = rawValue = value;
						if (handleList.Count === 1) { value = this.tfIcon.heart; }
						if (panel.imgView && this.label) { value = 'Loved ' + value; }

					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Loved and Rating (icon)', type: ['Rating', 'Loved stats'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					if (handleList.Count === 1) {
						const tf = this.tf.loved;
						let values = tf.EvalWithMetadbs(handleList);
						values = this.getNumbers(values);
						values = values.filter((v) => v > 0);
						const ln = values.length;
						if (ln) {
							value = Math.abs(values.map(v => Number.parseFloat(v)).reduce((a, b) => a + b, 0));
							valueFormat = rawValue = value;
							value = this.tfIcon.heart;
							if (panel.imgView && this.label) { value = 'Loved ' + value; }
						}
					}
					if (!value) {
						const tf = this.tf.rating;
						let values = tf.EvalWithMetadbs(handleList);
						values = this.getNumbers(values);
						values = values.filter(Boolean);
						const ln = values.length;
						if (ln) {
							values = values.map(v => Number.parseFloat(v)).reduce((a, b) => a + b, 0);
							rawValue = values / ln;
							valueFormat = value = $.round(rawValue, ppt.ratingDecimals).toFixed(ppt.ratingDecimals); // Regorxxx <- Rating decimals
							if (panel.imgView && this.label) { value = 'Rating ' + value; }
							if (ppt.itemShowStatisticsIcon > 1 && value) {
								valueFormat += ' ' + this.tfIcon.star;
								value += ' ' + this.tfIcon.star;
							}
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Hated (count)', type: ['Loved stats'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : 'tracks'), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.loved;
					let values = tf.EvalWithMetadbs(handleList);
					values = this.getNumbers(values);
					values = values.filter((v) => v < 0);
					const ln = values.length;
					if (ln) {
						value = Math.abs(values.map(v => Number.parseFloat(v)).reduce((a, b) => a + b, 0));
						valueFormat = rawValue = value;
						if (panel.imgView && this.label) { value = 'Hated ' + value; }
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.brokenHeart;
							value += ' ' + this.tfIcon.brokenHeart;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Feedback (loved - hated)', type: ['Loved stats'], showTrackCount: true, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ' loved - hated tracks'), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					const tf = this.tf.loved;
					let values = tf.EvalWithMetadbs(handleList);
					values = this.getNumbers(values);
					values = values.filter(Boolean);
					const ln = values.length;
					if (ln) {
						value = Math.abs(values.map(v => Number.parseFloat(v)).reduce((a, b) => a + b, 0));
						valueFormat = rawValue = value;
						if (panel.imgView && this.label) { value = 'Feedback ' + value; }
						if (ppt.itemShowStatisticsIcon > 1 && value) {
							valueFormat += ' ' + this.tfIcon.heart;
							value += ' ' + this.tfIcon.heart;
						}
					}
					return { rawValue, value, valueFormat };
				}
			},
			{
				name: 'Track country', type: ['File tags'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					const bUseFlags = ppt.itemShowStatisticsIcon === 1 || ppt.itemShowStatisticsIcon === 3;
					const tf = bUseFlags ? this.tf.trackCountry : this.tf.trackCountryIso;
					let values = tf.EvalWithMetadbs(handleList).map((v) => v.split(bUseFlags ? ' ' : ';')).flat(Infinity).filter(Boolean);
					const ln = values.length;
					if (ln) {
						valueFormat = value = Array.from(new Set(values)).join(bUseFlags ? '  ' : ',  ');
						if (panel.imgView && this.label) { value = 'Track country ' + value; }
					}
					return { rawValue, value, valueFormat };
				}, useEmoji: true
			},
			{
				name: 'Artist country', type: ['File tags'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : ''), evalFunc: (handleList) => {
					let rawValue, value, valueFormat;
					const bUseFlags = ppt.itemShowStatisticsIcon === 1 || ppt.itemShowStatisticsIcon === 3;
					const tf = bUseFlags ? this.tf.artistCountry : this.tf.artistCountryIso;
					let values = tf.EvalWithMetadbs(handleList).map((v) => v.split(bUseFlags ? ' ' : ';')).flat(Infinity).filter(Boolean);
					const ln = values.length;
					if (ln) {
						valueFormat = value = Array.from(new Set(values)).join(bUseFlags ? '  ' : ',  ');
						if (panel.imgView && this.label) { value = 'Artist country ' + value; }
					}
					return { rawValue, value, valueFormat };
				}, useEmoji: true
			},
			{
				name: 'Playback queue', type: ['Playback'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-not queued-' : ''), evalFunc: (handleList) => {
					// Regorxxx <- Now playing index | Duplicated idx bug on original script
					let rawValue, value, valueFormat;
					/** @type {string|string[]} */
					let index = '';
					let indices = new Set();
					const queueHandles = plman.GetPlaybackQueueHandles();
					const np = fb.IsPlaying ? fb.GetNowPlaying() : null;
					const count = handleList.Count;
					const queueCount = queueHandles.Count;
					for (let i = 0; i < count; i++) {
						if (np && handleList[i].Compare(np)) { indices.add(0); }
						for (let k = 0; k < queueCount; k++) {
							if (handleList[i].Compare(queueHandles[k])) { indices.add(k + 1); }
						}
					}
					const ln = indices.size;
					if (ln) {
						if (ln === 1) { index = indices.values().next().value.toString(); }
						else { index = this.arrayToRange([...indices]); }
					}
					if (index === '0') {
						rawValue = 0;
						valueFormat = String.fromCodePoint(9654); /* ▶ */
						value = panel.imgView && this.label
							? 'Now playing'
							: valueFormat;
					} else if (index && index.length > 0) {
						const bIsNowPlaying = Array.isArray(index) && index[0] === '0';
						rawValue = index;
						valueFormat = value = bIsNowPlaying ? [String.fromCodePoint(9654), ...index.slice(1)] : index;
						if (panel.imgView && this.label) { value = 'Queue ' + value; }
					}
					if (ppt.itemShowStatisticsIcon > 1 && value) {
						valueFormat += ' ' + this.tfIcon.list;
						value += ' ' + this.tfIcon.list;
					}
					// Regorxxx ->
					return { rawValue, value, valueFormat };
				},
				clearedOnQueueChange: true
			},
			{
				name: 'Playback queue (+ min ago)', type: ['Playback'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-not queued-' : ''), evalFunc: (handleList) => {
					// Regorxxx <- Now playing index | Duplicated idx bug on original script
					let rawValue, value, valueFormat;
					/** @type {string|string[]} */
					let index = '';
					let indices = new Set();
					const queueHandles = plman.GetPlaybackQueueHandles();
					const np = fb.IsPlaying ? fb.GetNowPlaying() : null;
					const count = handleList.Count;
					const queueCount = queueHandles.Count;
					const lastPlayed = ppt.queuePastPlayed > 0 ? fb.TitleFormat(globTags.lastPlayed).EvalWithMetadbs(handleList) : null;
					const now = Date.now(), timeStr = 'min ago', timeFactor = (1000 * 60);
					for (let i = 0; i < count; i++) {
						let bDone;
						if (np && handleList[i].Compare(np)) { indices.add(0); bDone = true; }
						for (let k = 0; k < queueCount; k++) {
							if (handleList[i].Compare(queueHandles[k])) { indices.add(k + 1); bDone = true; }
						}
						if (!bDone && ppt.queuePastPlayed > 0 && lastPlayed[i] && lastPlayed[i] !== 'N/A') {
							const val = Math.floor((now - new Date(lastPlayed[i])) / timeFactor);
							indices.add(val + timeStr);
						}
					}
					const ln = indices.size;
					if (ln) {
						if (ln === 1) { index = indices.values().next().value.toString(); }
						else {
							index = [...indices];
							index = index.some((v) => typeof v === 'string')
								? [
									this.arrayToRange(index.filter((v) => !Number.isInteger(v)).map((v) => v.replace(timeStr, '')), false) + timeStr,
									this.arrayToRange(index.filter((v) => Number.isInteger(v)))
								].filter(Boolean).join(', ')
								: this.arrayToRange(index);
						}
					}
					if (index === '0') {
						rawValue = 0;
						valueFormat = String.fromCodePoint(9654); /* ▶ */
						value = panel.imgView && this.label
							? 'Now playing'
							: valueFormat;
					} else if (index && index.length > 0) {
						const bIsNowPlaying = Array.isArray(index) && index[0] === '0';
						rawValue = index;
						valueFormat = value = bIsNowPlaying ? [String.fromCodePoint(9654), ...index.slice(1)] : index;
						if (panel.imgView && this.label) { value = 'Queue ' + value; }
					}
					if (ppt.itemShowStatisticsIcon > 1 && value) {
						valueFormat += ' ' + this.tfIcon.list;
						value += ' ' + this.tfIcon.list;
					}
					// Regorxxx ->
					return { rawValue, value, valueFormat };
				},
				clearedOnQueueChange: true
			},
			{
				name: 'Playback queue (+ time ago)', type: ['Playback'], showTrackCount: false, showTooltip: true, ttFunc: (t) => t + (t.endsWith(': ') ? '-not queued-' : ''), evalFunc: (handleList) => {
					// Regorxxx <- Now playing index | Duplicated idx bug on original script
					let rawValue, value, valueFormat;
					/** @type {string|string[]} */
					let index = '';
					let indices = new Set();
					const queueHandles = plman.GetPlaybackQueueHandles();
					const np = fb.IsPlaying ? fb.GetNowPlaying() : null;
					const count = handleList.Count;
					const queueCount = queueHandles.Count;
					const lastPlayed = ppt.queuePastPlayed > 0 ? fb.TitleFormat(globTags.lastPlayed).EvalWithMetadbs(handleList) : null;
					const now = Date.now(), timeStr = ' ago';
					for (let i = 0; i < count; i++) {
						let bDone;
						if (np && handleList[i].Compare(np)) { indices.add(0); bDone = true; }
						for (let k = 0; k < queueCount; k++) {
							if (handleList[i].Compare(queueHandles[k])) { indices.add(k + 1); bDone = true; }
						}
						if (!bDone && ppt.queuePastPlayed > 0 && lastPlayed[i] && lastPlayed[i] !== 'N/A') {
							const val = utils.FormatDuration((now - new Date(lastPlayed[i])) / 1000);
							indices.add(val + timeStr);
						}
					}
					const ln = indices.size;
					if (ln) {
						if (ln === 1) { index = indices.values().next().value.toString(); }
						else {
							index = [...indices];
							index = index.some((v) => typeof v === 'string')
								? [
									this.arrayToRange(index.filter((v) => !Number.isInteger(v)).map((v) => v.replace(timeStr, '')), false) + timeStr,
									this.arrayToRange(index.filter((v) => Number.isInteger(v)))
								].filter(Boolean).join(', ')
								: this.arrayToRange(index);
						}
					}
					if (index === '0') {
						rawValue = 0;
						valueFormat = String.fromCodePoint(9654); /* ▶ */
						value = panel.imgView && this.label
							? 'Now playing'
							: valueFormat;
					} else if (index && index.length > 0) {
						const bIsNowPlaying = Array.isArray(index) && index[0] === '0';
						rawValue = index;
						valueFormat = value = bIsNowPlaying ? [String.fromCodePoint(9654), ...index.slice(1)] : index;
						if (panel.imgView && this.label) { value = 'Queue ' + value; }
					}
					if (ppt.itemShowStatisticsIcon > 1 && value) {
						valueFormat += ' ' + this.tfIcon.list;
						value += ' ' + this.tfIcon.list;
					}
					// Regorxxx ->
					return { rawValue, value, valueFormat };
				},
				clearedOnQueueChange: true
			},
		];
		this.statistics.forEach((s) => s.nameArt = s.nameTree = s.name);
		{
			const userCustomTypesNames = ppt.tfCustomLabels.split('|');
			const userCustomTypesArt = ppt.tfCustomDisplayArt.split('|');
			const userCustomTypesTree = ppt.tfCustomDisplayTree.split('|');
			const userCustomTooltip = ppt.tfCustomTooltip.split('|');
			const userCustomValue = ppt.tfCustomDisplayVal.split('|');
			['Custom-1 (sum)', 'Custom-2 (sum)', 'Custom-3 (sum)', 'Custom-1 (avg)', 'Custom-2 (avg)', 'Custom-3 (avg)', 'Custom-1 (p-mean)', 'Custom-2 (p-mean)', 'Custom-3 (p-mean)']
				.forEach((t, i) => {
					this.statistics.push({
						nameArt: !userCustomTypesArt[i] || !userCustomTypesArt[i].length ? t : userCustomTypesArt[i],
						nameTree: !userCustomTypesTree[i] || !userCustomTypesTree[i].length ? t : userCustomTypesTree[i],
						name: !userCustomTypesNames[i] || !userCustomTypesNames[i].length ? t : userCustomTypesNames[i] + ' [' + t + ']',
						type: [
							i <= 2
								? 'Sum [custom]' :
								i <= 5
									? 'Average [custom]'
									: 'P-Mean [custom]'
						],
						showTrackCount: true, showTooltip: true,
						ttFunc: (t) => t + (t.endsWith(': ') ? '-N/A-' : (userCustomTooltip[i] || '')),
						evalFunc: (handleList) => {
							let rawValue, value, valueFormat;
							let tf;
							switch (i) {
								case 0: tf = this.tf.custom1Sum; break;
								case 1: tf = this.tf.custom2Sum; break;
								case 2: tf = this.tf.custom3Sum; break;
								case 3: tf = this.tf.custom1Avg; break;
								case 4: tf = this.tf.custom2Avg; break;
								case 5: tf = this.tf.custom3Avg; break;
								case 6: tf = this.tf.custom1MeX; break;
								case 7: tf = this.tf.custom2MeX; break;
								case 8: tf = this.tf.custom3MeX; break;
							}
							let values = tf.EvalWithMetadbs(handleList).filter((v) => v !== '');
							const ln = values.length;
							if (ln) {
								const exp = Number(ppt.expCustomMeX) || 1;
								values = i <= 5
									? values.map(v => Number.parseFloat(v)).reduce((a, b) => a + b, 0)
									: values.map(v => Number.parseFloat(v)).reduce((a, b) => a + b ** exp, 0); // Power mean with exponent X
								rawValue = i >= 0 && i <= 2
									? values
									: values / ln;
								if (i >= 6) { rawValue = rawValue ** (1 / exp); }
								valueFormat = value = i >= 0 && i <= 2
									? values
									: $.round(rawValue, ppt.ratingDecimals).toFixed(ppt.ratingDecimals); // Regorxxx <- Rating decimals; // Regorxxx <- Rating decimals;
								if (panel.imgView && this.label) { value = this.label + ' ' + value; }
							}
							return { rawValue, value, valueFormat };
						},
						displayVal: userCustomValue[i]
					});
				});
		}
		this.statisticsShow = ppt.itemShowStatistics;
		this.label = ppt.labelStatistics
			? this.statisticsShow
				? panel.imgView
					? this.getCurrentStatistic().nameArt
					: this.getCurrentStatistic().nameTree
				: ''
			: '';
		// Regorxxx ->
		this.tooltipStatistics = ppt.tooltipStatistics;
		this.treeIndent = ppt.treeIndent;
		this.imgGetItemCount = !img.getOverlay(ppt.itemOverlayType).isCount && ppt.albumArtLabelType == 2 && !this.statisticsShow && (this.nodeCounts == 1 || this.nodeCounts == 2); // Regorxxx <- New overlay styles ->
	}

	showItem(i, type, bSelect = true) { // Regorxxx <- Scrolling helpers ->
		if (!panel.imgView) {
			sbar.checkScroll(i * ui.row.h - Math.round(sbar.rows_drawn / 2 - 1) * ui.row.h, 'full');
			return;
		}
		this.m.i = -1;
		const b = $.clamp(Math.round(sbar.delta / sbar.row.h), 0, panel.rows - 1);
		const f = Math.min(b + Math.floor(img.panel.h / sbar.row.h), panel.rows);
		if (bSelect) { this.setTreeSel(i); } // Regorxxx <- Scrolling helpers ->
		panel.treePaint();
		const row1 = Math.floor(i / (img.style.vertical ? img.columns : 1));
		if (row1 <= b || row1 >= f) {
			switch (type) {
				case 'np':
				case 'focus': {
					const delta = (img.style.vertical ? img.panel.h : img.panel.w) / 2 > sbar.row.h
						? Math.floor((img.style.vertical ? img.panel.h : img.panel.w) / 2)
						: 0;
					const deltaRows = Math.floor(delta / sbar.row.h) * sbar.row.h;
					sbar.checkScroll((img.style.vertical ? row1 : i) * sbar.row.h - deltaRows, 'full');
					break;
				}
				case 'up':
				case 'down':
				case 'left':
				case 'right': {
					const row2 = (row1 * sbar.row.h - sbar.scroll) / sbar.row.h;
					if (sbar.rows_drawn - row2 < 1 || row2 < 0) sbar.checkScroll((row1 + 1) * sbar.row.h - sbar.rows_drawn * sbar.row.h);
					else if (row2 < 1 & (type == 'up' || type == 'left')) sbar.checkScroll(row1 * sbar.row.h);
				}
			}
		}
		lib.treeState(false, ppt.rememberTree);
	}


	sort(data) {
		// Regorxxx <- Support playlist sorting | Multiple-playlist flat view | Sort by Stats
		if (!panel.isStandardSource() && !panel.multiProcess && !panel.isBranchedPlaylistSource()) {
			if (ppt.statsSorting) { this.sortByStats(data); }
			if (ppt.reverseSorting) { data.reverse(); }
			return;
		}
		// Regorxxx ->
		if (panel.isSearchLikeSource() && ppt.searchModeSorting) { return; }
		if (panel.isQueueLikeSource() && ppt.queueSorting) { return; } // Regorxxx <- Queue source ->
		if (panel.isPlaylistSource() && ppt.plsSorting) { return; } // Regorxxx <- Support playlist sorting ->
		// Regorxxx <- Support SORT BY query sorting | Sort by Stats
		if (lib.searchSort || lib.filterSort) {
			if (ppt.statsSorting) { this.sortByStats(data); }
			if (ppt.reverseSorting) { data.reverse(); }
			return;
		}
		// Regorxxx ->
		this.specialCharSort(data);
		// Regorxxx <- Fixed Library's "View by Folder Structure" to match Windows Explorer | Custom sorting for standard views
		//	First it tries to apply foobar2000 sorting for tracked library items
		//	Otherwise it uses custom sorting algorithms which may mimic windows sorting
		//	For non-library sources, only the second is available, despite playlist or panel sources pointing to tracked items
		if (panel.folderView) { // Handle sorting for View By Folder Structure
			if (panel.isLibrarySource() && ppt.folderSortingFb) { // For tracked items
				data.sort((a, b) => a.item[0].start - b.item[0].start);
			} else {
				this.sortView(data, ppt.folderSorting, 'folders');
			}
		} else { // Default sorting for other views
			this.sortView(data, ppt.viewSorting, 'standard');
		}
		// Regorxxx ->
		// Regorxxx <- Sort by Stats
		if (ppt.statsSorting) { this.sortByStats(data); }
		if (ppt.reverseSorting && !panel.folderView) { data.reverse(); }
		// Regorxxx ->
	}

	// Regorxxx <- Support SORT BY query sorting | Preserve tree sorting at selection | Smart sorting based on view ->
	sortIfNeeded(items) {
		if (lib.searchSort || lib.filterSort) {
			panel.sort(items, lib.searchSort || lib.filterSort);
		} else if (panel.multiProcess && !ppt.customSort.length && panel.playlistSort) {
			items = lib.processCustomSort(items, panel.playlistSort);
		} else if (ppt.customSort.length) {
			items = lib.processCustomSort(items, this.customSort);
		} else if (items.Count === panel.list.Count && panel.list.Count) {
			const tf = new FbTitleFormat(panel.playlistSort || panel.getSmartSortTf());
			panel.sort(items, { tf, direction: 1 });
		}
		return items;
	}
	// Regorxxx ->

	// Regorxxx <- Fixed Library's "View by Folder Structure" to match Windows Explorer | Custom sorting for standard views | Sorting transliteration
	sortView(data, method, type) {
		switch (method) {
			default: // NOSONAR
			case 0: {
				if (ppt.viewSortingTrans && type === 'standard' || ppt.folderSortingTrans && type === 'folders') {
					if (data.some((v) => typeof v.srt[4] === 'undefined')) {
						data.forEach((v) => v.srt[4] = Language.transliterate(v.srt[2], { languages: panel.sortingTransLangs }));
					}
					data.sort((a, b) => this.collator.compare(a.srt[4], b.srt[4]) || (a.srt[3] && !b.srt[3] ? 1 : 0));
				} else {
					data.sort((a, b) => this.collator.compare(a.srt[2], b.srt[2]) || (a.srt[3] && !b.srt[3] ? 1 : 0));
				}
				break;
			}
			case 1: {
				// Fallback to metadata sorting (srt[2], srt[3]) for identical file/folder names.
				switch (type) {
					case 'standard':
						if (ppt.viewSortingTrans) {
							if (data.some((v) => typeof v.srt[4] === 'undefined')) {
								data.forEach((v) => v.srt[4] = Language.transliterate(v.srt[2], { languages: panel.sortingTransLangs }));
							}
							data.sort((a, b) => {
								return this.folderCollator.compare(a.srt[4], b.srt[4]) || (a.srt[3] && !b.srt[3] ? 1 : 0);
							});
						} else {
							data.sort((a, b) => {
								return this.folderCollator.compare(a.srt[2], b.srt[2]) || (a.srt[3] && !b.srt[3] ? 1 : 0);
							});
						}
						break;
					case 'folders':
						if (ppt.folderSortingTrans) {
							if (data.some((v) => typeof v.srt[4] === 'undefined')) {
								data.forEach((v) => {
									v.srt[4] = Language.transliterate(v.srt[0], { languages: panel.sortingTransLangs });
									v.srt[5] = Language.transliterate(v.srt[2], { languages: panel.sortingTransLangs });
								});
							}
							data.sort((a, b) => {
								return this.folderCollator.compare(a.srt[4], b.srt[4]) || this.collator.compare(a.srt[5], b.srt[5]) || (a.srt[3] && !b.srt[3] ? 1 : 0);
							});
						} else {
							data.sort((a, b) => {
								return this.folderCollator.compare(a.srt[0], b.srt[0]) || this.collator.compare(a.srt[2], b.srt[2]) || (a.srt[3] && !b.srt[3] ? 1 : 0);
							});
						}
						break;
				}
				break;
			}
			case 2: {
				const idx = type === 'standard' ? 2 : 0;
				if (ppt.viewSortingTrans && type === 'standard' || ppt.folderSortingTrans && type === 'folders') {
					if (data.some((v) => typeof v.srt[4] === 'undefined')) {
						data.forEach((v) => {
							v.srt[4] = Language.transliterate(v.srt[idx].trim(), { languages: panel.sortingTransLangs });
							v.srt[5] = $.getTypeWeight(v.srt[4]);
							v.srt[6] = $.getSymbolIndex(v.srt[4][0]);
							v.srt[7] = Language.transliterate(v.srt[2], { languages: panel.sortingTransLangs });
						});
					}
					data.sort((a, b) => {
						if (a.srt[idx].startsWith(' ') && !b.srt[idx].startsWith(' ')) { return -1; }
						else if (!a.srt[idx].startsWith(' ') && b.srt[idx].startsWith(' ')) { return 1; }
						if (a.srt[5] !== b.srt[5]) { return a.srt[5] - b.srt[5]; }
						else if (a.srt[5] === b.srt[5] && a.srt[5] === 0) {
							if (a.srt[6] !== b.srt[6]) { return a.srt[6] - b.srt[6]; }
						}
						return this.folderCollator.compare(a.srt[4], b.srt[4]) || this.collator.compare(a.srt[7], b.srt[7]) || (a.srt[3] && !b.srt[3] ? 1 : 0);
					});
				} else {
					if (data.some((v) => typeof v.srt[4] === 'undefined')) {
						data.forEach((v) => {
							v.srt[4] = v.srt[idx].trim();
							v.srt[5] = $.getTypeWeight(v.srt[4]);
							v.srt[6] = $.getSymbolIndex(v.srt[4][0]);
						});
					}
					data.sort((a, b) => {
						if (a.srt[idx].startsWith(' ') && !b.srt[idx].startsWith(' ')) { return -1; }
						else if (!a.srt[idx].startsWith(' ') && b.srt[idx].startsWith(' ')) { return 1; }
						if (a.srt[5] !== b.srt[5]) { return a.srt[5] - b.srt[5]; }
						else if (a.srt[5] === b.srt[5] && a.srt[5] === 0) {
							if (a.srt[6] !== b.srt[6]) { return a.srt[6] - b.srt[6]; }
						}
						return this.folderCollator.compare(a.srt[4], b.srt[4]) || this.collator.compare(a.srt[2], b.srt[2]) || (a.srt[3] && !b.srt[3] ? 1 : 0);
					});
				}
				break;
			}
			case 3: {
				const idx = type === 'standard' ? 2 : 0;
				if (ppt.viewSortingTrans && type === 'standard' || ppt.folderSortingTrans && type === 'folders') {
					if (data.some((v) => typeof v.srt[4] === 'undefined')) {
						data.forEach((v) => {
							v.srt[4] = Language.transliterate(v.srt[idx].trim(), { languages: panel.sortingTransLangs });
							v.srt[5] = v.srt[4].length;
							v.srt[6] = v.srt[4].split('').map((c) => $.getSymbolIndex(c));
							v.srt[7] = v.srt[4].split('').map((c, i) => $.getTypeWeight(c, v.srt[6][i], 'base'));;
							v.srt[8] = Language.transliterate(v.srt[2], { languages: panel.sortingTransLangs });
						});
					}
					let srtA, charA, lenA, typeA, idxA, srtB, charB, lenB, typeB, idxB, out, i;
					data.sort((a, b) => {
						out = 0;
						srtA = a.srt[idx];
						srtB = b.srt[idx];
						if (srtA === srtB) { return 0; }
						lenA = srtA.length;
						lenB = srtB.length;
						for (i = 0; i < lenA; i++) {
							if (i >= lenB) { out = 1; break; }
							charA = srtA[i];
							charB = srtB[i];
							if (charA !== ' ' && charB !== ' ') { break; }
							else if (charA === ' ' && charB !== ' ') { out = -1; break; }
							else if (charA !== ' ' && charB === ' ') { out = 1; break; }
							else if (charA === ' ' && charB === ' ') { continue; }
						}
						if (out) { return out; }
						else if (i === lenA) { return -1; }
						srtA = a.srt[4];
						srtB = b.srt[4];
						lenA = a.srt[5];
						lenB = b.srt[5];
						for (i = 0; i < lenA; i++) {
							if (i >= lenB) { out = 1; break; }
							charA = srtA[i];
							charB = srtB[i];
							if (charA === ' ' || charB === ' ') { break; }
							if ($.isNumeric(charA) && $.isNumeric(charB)) { break; }
							idxA = a.srt[6][i];
							idxB = b.srt[6][i];
							if (!idxA || !idxB) {
								if (!idxA) {
									if ($.isNumeric(charA)) { out = idxB ? 1 : $.isNumeric(charB) ? 0 : -1; }
									else if (idxB) { out = 1; }
								}
								if (out) { return out; }
								if (idxA && !idxB && $.isNumeric(charB)) { out = -1; break; }
								if (out) { return out; }
							}
							typeA = a.srt[7][i];
							typeB = b.srt[7][i];
							if (typeA !== typeB) { out = typeA - typeB; break; }
							else if (typeA === typeB) {
								if (typeA === 0) {
									if (idxA !== idxB) { out = idxA - idxB; break; }
								} else if (typeA === 1 || typeA === 2 || typeA === 3) { break; }
							}
						}
						if (out) { return out; }
						return this.folderCollator.compare(srtA, srtB) || this.collator.compare(a.srt[8], b.srt[8]) || (a.srt[3] && !b.srt[3] ? 1 : 0);
					});
				} else {
					if (data.some((v) => typeof v.srt[4] === 'undefined')) {
						data.forEach((v) => {
							v.srt[4] = v.srt[idx].trim();
							v.srt[5] = v.srt[4].length;
							v.srt[6] = v.srt[4].split('').map((c) => $.getSymbolIndex(c));
							v.srt[7] = v.srt[4].split('').map((c, i) => $.getTypeWeight(c, v.srt[6][i], 'base'));;
						});
					}
					let srtA, charA, lenA, typeA, idxA, srtB, charB, lenB, typeB, idxB, out, i;
					data.sort((a, b) => {
						out = 0;
						srtA = a.srt[idx];
						srtB = b.srt[idx];
						if (srtA === srtB) { return 0; }
						lenA = srtA.length;
						lenB = srtB.length;
						for (i = 0; i < lenA; i++) {
							if (i >= lenB) { out = 1; break; }
							charA = srtA[i];
							charB = srtB[i];
							if (charA !== ' ' && charB !== ' ') { break; }
							else if (charA === ' ' && charB !== ' ') { out = -1; break; }
							else if (charA !== ' ' && charB === ' ') { out = 1; break; }
							else if (charA === ' ' && charB === ' ') { continue; }
						}
						if (out) { return out; }
						else if (i === lenA) { return -1; }
						srtA = a.srt[4];
						srtB = b.srt[4];
						lenA = a.srt[5];
						lenB = b.srt[5];
						for (i = 0; i < lenA; i++) {
							if (i >= lenB) { out = 1; break; }
							charA = srtA[i];
							charB = srtB[i];
							if (charA === ' ' || charB === ' ') { break; }
							if ($.isNumeric(charA) && $.isNumeric(charB)) { break; }
							idxA = a.srt[6][i];
							idxB = b.srt[6][i];
							if (!idxA || !idxB) {
								if (!idxA) {
									if ($.isNumeric(charA)) { out = idxB ? 1 : $.isNumeric(charB) ? 0 : -1; }
									else if (idxB) { out = 1; }
								}
								if (out) { return out; }
								if (idxA && !idxB && $.isNumeric(charB)) { out = -1; break; }
								if (out) { return out; }
							}
							typeA = a.srt[7][i];
							typeB = b.srt[7][i];
							if (typeA !== typeB) { out = typeA - typeB; break; }
							else if (typeA === typeB) {
								if (typeA === 0) {
									if (idxA !== idxB) { out = idxA - idxB; break; }
								} else if (typeA === 1 || typeA === 2 || typeA === 3) { break; }
							}
						}
						if (out) { return out; }
						return this.folderCollator.compare(srtA, srtB) || this.collator.compare(a.srt[2], b.srt[2]) || (a.srt[3] && !b.srt[3] ? 1 : 0);
					});
				}
				break;
			}
		}
		return data;
	}
	// Regorxxx ->

	// Regorxxx <- Sort by Stats
	sortByStats(data) {
		if (this.statisticsShow || this.nodeCounts) {
			data.forEach((v) => this.getItemStats(v));
			return data.sort((a, b) => a.root ? 0 : this.collator.compare(a.stats.rawValue, b.stats.rawValue));
		} else {
			return data;
		}
	}
	// Regorxxx ->

	specialCharHas(name) {
		return new RegExp(this.specialChar).test(name);
	}

	specialCharIsLeading(name) {
		return new RegExp('^' + this.specialChar).test(name);
	}

	// Regorxxx <- Fix sorting for quotes, apostrophes, dashes and hyphens | Fix quick-searck for quotes, apostrophes, dashes and hyphens
	specialCharPad(name) {
		return name.replace(new RegExp(this.specialChar + '+', 'g'), v => (v + '    ').slice(0, 5));
	}

	specialCharTransform(name) {
		return name.replace(new RegExp(this.specialCharQuotes, 'g'), '').replace(new RegExp(this.specialCharHyphen, 'g'), ' ');
	}
	// Regorxxx ->

	specialCharSort(data) {
		const removed = [];
		const filtered = data.filter((v, i) => {
			const f = this.specialCharHas(v.srt[0]);
			if (f) {
				v.srt[1] = this.specialCharPad(v.srt[0]);
				v.srt[2] = this.specialCharStrip(v.srt[0]);
				v.srt[3] = this.specialCharIsLeading(v.srt[0]);
				removed.push(i);
			}
			return f;
		});
		removed.reverse();
		removed.forEach(v => data.splice(v, 1));
		const sorted = filtered.sort((a, b) => this.collator.compare(a.srt[1], b.srt[1]));
		sorted.forEach(v => data.push(v));
	}

	// Regorxxx <- Fix sorting for quotes, apostrophes, dashes and hyphens | Fix quick-searck for quotes, apostrophes, dashes and hyphens
	specialCharStrip(name) {
		let [str1, ...str2] = name.split(' ');
		str2 = str2.join(' ');
		if (this.isDate(str1)) { return str1 + ' ' + this.specialCharTransform(str2); }
		return this.specialCharTransform(name);
	}
	// Regorxxx ->

	track(plLoaded) {
		const list = this.getHandleList();
		this.notifySelection(list);
		if (!plLoaded) { this.selection_holder.SetSelection(list); }
	}

	trackCount(item) {
		return item.reduce((a, b) => a + b.count, 0);
	}

	// Regorxxx <- Tooltip font | https://github.com/regorxxx/Library-Tree-SMP/issues/11
	treeTooltipFont() {
		return panel.imgView
			? [ui.font.groupTooltip.Name, ui.font.groupTooltip.Size, ui.font.groupTooltip.Style]
			: [ui.font.mainTooltip.Name, ui.font.mainTooltip.Size, ui.font.mainTooltip.Style];
	}
	// Regorxxx ->

	// Regorxxx <- Throttle selection playlist update
	upDnKeyCheckScroll(vkey) {
		const bAsync = ppt.plsRefreshLimit > 0;
		const row = this.getTreeRow(panel.pos);
		if (sbar.rows_drawn - row < 3 || row < 0) sbar.checkScroll((panel.pos + 3) * ui.row.h - sbar.rows_drawn * ui.row.h, void (0), bAsync);
		else if (row < 2 && vkey == vk.up) sbar.checkScroll((panel.pos - 1) * ui.row.h, void (0), bAsync);
		this.m.i = panel.pos;
		this.setTreeSel(panel.pos);
		panel.treePaint();
		if (bAsync) { this.debounce.setPlaylist(panel.pos, this.tree[panel.pos]); }
		else { this.setPlaylist(panel.pos, this.tree[panel.pos]); }
		lib.treeState(false, ppt.rememberTree);
	}
	// Regorxxx ->

	// Regorxxx <- Active/Playing/All playlist source | Multiple-playlist flat view | Basic playlist manager | Branch collage art
	getParent(node) {
		const l = Math.max(node.level - 1, 0);
		return this.tree.slice(0, this.row.i).findLast((n) => n.level === l && n.child.includes(node)) || node;
	}

	getTopParent(node) {
		const topLevel = this.rootNode === 0 ? 0 : 1;
		let parent = node;
		while (parent.level > topLevel) { parent = this.tree.slice(0, parent.ix).findLast((n) => n.level === parent.level - 1 && n.child.includes(parent)); }
		return parent;
	}

	getPlaylistParent(node) {
		if (!node) { return []; }
		const parent = this.getTopParent(node);
		return parent.root || ppt.plsSource === 0 || ppt.plsSource === 1
			? lib.playlistSourceRoot
			: lib.playlistSourceRoot.filter((root) => root.node === parent || root.nodes && root.nodes.includes(node));
	}

	getPlaylistParentUi(idx) {
		if (idx === -1) { return []; }
		return ppt.plsSource === 0 || ppt.plsSource === 1
			? lib.playlistSourceRoot
			: lib.playlistSourceRoot.filter((root) => root.idx === idx);
	}

	isPlaylistParent(node) {
		return node && node.plsRoot === true;
	}

	isPlaylistParentDefaultPlaylist(node) {
		const libPlaylist = panel.getLibPlaylistName();
		return this.getPlaylistParent(node).every((parent) => parent.name === libPlaylist);
	}

	getPlaylistParentIdx(node) {
		if (!node) { return [-1]; }
		const parent = this.getTopParent(node);
		if (parent.root || ppt.plsSource === 0 || ppt.plsSource === 1) {
			return panel.getPlaylistSource();
		} else {
			const plsIdx = lib.playlistSourceRoot.filter((root) => root.node === parent || root.nodes && root.nodes.includes(node)).map((p) => p.idx);
			return plsIdx.length
				? plsIdx
				: [-1];
		}
	}

	getNodePosInSource(node, sourceIdx, idx = 0) {
		if (sourceIdx === -1) { return -1; }
		if (this.isPlaylistParent(node)) { return -1; }
		if (panel.isPlaylistSource() && ppt.plsSorting) {
			if (panel.isActivePlaylistSource(true) || panel.isPlayingPlaylistSource(true)) {
				return Math.max(this.tree.indexOf(node) + (ppt.rootNode ? -1 : 0), -1);
			}
			const sel = this.addItems([], node, true);
			const h = this.getHandleList(void (0), sel).Convert().at(idx);
			const list = plman.GetPlaylistItems(sourceIdx).Convert();
			let i = 0;
			if (panel.multiProcess) {
				for (const handle of list) {
					if (handle.Compare(h)) { return i; }
					i++;
				}
			} else {
				const parent = this.getPlaylistParent(node);
				return isArrayEqual(parent, [-1])
					? - 1
					: this.tree.indexOf(node) - (parent[0].idx + 1) + (ppt.rootNode ? -1 : 0);
			}
		} else { return -1; }
	}

	getNodeFirstPosInSource(node, sourceIdx) {
		return this.getNodePosInSource(node, sourceIdx);
	}

	getNodeLastPosInSource(node, sourceIdx) {
		return this.getNodePosInSource(node, sourceIdx, -1);
	}

	findHandleInSource(handle, plsIdx) {
		return this.getPlaylistParentUi(plsIdx).map((root) => { return { root: root, idx: root.handleList.Find(handle) }; });
	}

	findHandlePanelInSource(handle, plsIdx) {
		let idx = -1;
		for (const root of lib.playlistSourceRoot) {
			if (root.idx === plsIdx) { idx = idx + 1 + root.handleList.Find(handle); break; }
			else if (root.count) { idx += root.count; }
		}
		return idx;
	}

	setFocusOnPlaylistIdx(idx) {
		const root = this.getPlaylistParentUi(idx);
		if (!isArrayEqual(root, [-1])) {
			const i = this.tree.indexOf(root[0].node);
			if (i !== -1) {
				this.showItem(i, 'focus');
				return true;
			}
		}
		return false;
	}
	// Regorxxx ->

	// Regorxxx <- Booklet indicator
	canShowBookletTree(item, level) {
		return level !== -1 && level === item.level || panel.folderView && this.hasChildTracks(item);
	}

	canShowBookletArt(item, level) {
		return !panel.folderView && level !== -1 && item.level === (this.rootNode ? 1 : 0);
	}

	hasChildTracks(item) {
		return item.child.some((c) => c.track);
	}

	getBookletFiles(item, mask = ppt.bookletIndicatorFileMask || '') {
		const handle = panel.list[this.getFirstFromRange(item.item)];
		const handlePath = handle.Path;
		const root = utils.SplitFilePath(handle.Path)[0];
		const files = getFiles(root, new Set(['.pdf']), mask, 3);
		return { root, handlePath, files, count: files.length };
	}

	getBookletLevel(isArt = false) {
		let level = panel.folderView
			? -1
			: panel.getBranchTf().split('|').findIndex((s) => s.toUpperCase().includes('%ALBUM%'));
		return isArt
			? (level === -1 ? -1 : level + 1)
			: (level === -1 ? -1 : (this.rootNode ? 1 : 0) + level);
	}

	hasBooklet(item) {
		return this.getBookletFiles(item).count !== 0;
	}
	// Regorxxx ->

	// Regorxxx <- External integration
	async getSimilarTracks(handleList = this.getHandleList(), bCustomSort = false) {
		const name = 'Infinity-Tools-SMP';
		let items = await panel.getIntegration(name)
			.then((panels) => {
				return Promise.serial(
					panels,
					(p) => {
						return new Promise((resolve) => {
							addEventListener('on_notify_data', (name, info) => {
								if (name !== 'Music Map: search by distance receive' || !info || info.targetId !== window.ID || info.sourceName !== p.name) { return; }
								removeEventListenerSelf();
								resolve(info.data ? new FbMetadbHandleList(info.data[0]) : new FbMetadbHandleList());
							});
							const recipe = ppt.similarTracksRecipe.toUpperCase() === '-CUSTOM-' ? null : { recipe: ppt.similarTracksRecipe };
							window.NotifyOthers('Music Map: search by distance', { window: [p.name], id: window.ID, handleList, ...recipe });
						});
					},
					25
				);
			})
			.then((arr) => {
				return arr.length > 1
					? arr.reduce((prev, curr) => { curr && prev.AddRange(curr); return prev; }, new FbMetadbHandleList())
					: arr[0];
			})
			.catch((error) => {
				if (error.cause) { fb.ShowPopupMessage(error.message); }
				else { fb.ShowPopupMessage('Error processing similar tracks.', window.ScriptInfo.Name + ': external integration'); }
			});

		if (items && bCustomSort && ppt.similarTracksSorting.length) { items = lib.processCustomSort(items, ppt.similarTracksSorting); }
		return items;
	}

	async loadSimilarTracks(bAddToPls, bUseDefaultPls) {
		const bCustomSort = !!ppt.similarTracksSorting.length;
		const handleList = await this.getSimilarTracks(this.getHandleList(), bCustomSort);
		if (handleList) { this.load({ handleList, bAddToPls, bAutoPlay: false, bUseDefaultPls, bInsertToPls: false, bApplySort: false }); }
	}
}