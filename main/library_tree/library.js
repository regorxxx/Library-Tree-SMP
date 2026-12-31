'use strict';
//15/12/26

/* global panel:readable, ppt:readable, $:readable, sbar:readable, pop:readable, img:readable, but:readable, lib:readable, search:readable, setSelection:readable, ui:readable, Language:readable */

/* global IDC_WAIT:readable, IDC_ARROW:readable */
/* global globQuery:readable, globTags:readable */
/* global memoize:readable */
/* global isArrayEqual:readable */
/* global harmonicMixingSort:readable, harmonicMixingCycle:readable */
/* global removeDuplicates:readable, showDuplicates:readable */
/* global shuffleByTags:readable */
/* global stripSort:readable, getSortObj:readable, isQuery:readable */

/* exported Library*/

class Library {
	constructor() {
		this.allmusic = [];
		this.checkSelection = true;
		this.exp = {};
		this.expand = [];
		this.filterQuery = '';
		this.filterQueryID = 'N/A';
		this.searchQueryID = 'N/A'; // Regorxxx <- Don't update search if possible ->
		this.full_list = new FbMetadbHandleList();
		this.full_list_need_sort = false;
		this.initialised = false;
		this.libNode = [];
		this.list = new FbMetadbHandleList();
		// Regorxxx <- Don't create cache playlists if possible
		this.cacheId = null;
		this.cache = null;
		// Regorxxx ->
		this.noListUpd = false;
		this.none = '';
		this.node = [];
		this.root = [];
		this.scr = [];
		this.searchCache = {};
		this.searchNode = [];
		this.sel = [];
		this.time = FbProfiler();
		this.upd = 0;
		this.upd_search = false;
		this.v2_init = fb.Version.startsWith('2') && fb.IsLibraryEnabled();
		this.validSearch = true;
		// Regorxxx <- Support SORT BY query sorting ->
		this.searchSort = null;
		this.filterSort = null;
		this.validFilter = true;
		// Regorxxx ->
		// Regorxxx <-  Active/Playing/All playlist source | Multiple-playlist flat view
		this.playlistSourceIdx = [-1];
		/** @type {{idx: number, guid: string, name: string, handleList: FbMetadbHandleList, handleListFull: FbMetadbHandleList, count: number, node: object }[]} */
		this.playlistSourceRoot = [];
		// Regorxxx ->

		ppt.autoExpandLimit = $.clamp(ppt.autoExpandLimit, 10, 1000);

		this.lib_update = $.debounce(() => {
			if (panel.isSearchLikeSource() && !panel.search.txt) { return; } // Regorxxx <- Search mode ->
			if (pop.is_focused) { window.SetCursor(IDC_WAIT); }
			this.time.Reset();
			pop.clearCache(); // Regorxxx <- Code cleanup ->
			this.searchCache = {};
			this.upd_search = !!panel.search.txt;
			this.rootNodes(2, ppt.process);
			pop.getTreeSel();
			if (pop.is_focused) { window.SetCursor(IDC_ARROW); }
		}, 500);

		this.playlist_update = $.debounce((playlistIndex) => {
			if (pop.is_focused) { window.SetCursor(IDC_WAIT); }
			this.searchCache = {};
			if (panel.viewNeedsUpdateTf('playlist')) { panel.getView(panel.grp[ppt.viewBy].type); } // Regorxxx <- Expand TF support on view patterns ->
			this.treeState(false, 2);
			if (panel.isBranchedPlaylistSource()) { pop.clearCache(); } // Regorxxx <- Code cleanup ->
			if (typeof playlistIndex !== 'undefined') {
				if (!panel.isAllPlaylistSource(true)) { this.playlistSourceIdx = [playlistIndex]; }
				if (playlistIndex !== -1) { on_item_focus_change(playlistIndex); }
			}
			if (pop.is_focused) { window.SetCursor(IDC_ARROW); }
		}, 100);

		this.search = $.debounce(() => {
			this.upd_search = true;
			this.time.Reset();
			pop.clearCache('search'); // Regorxxx <- Code cleanup ->
			this.setNodes();
			panel.setHeight(true);
			if (panel.search.txt.length > 2) { window.NotifyOthers(window.Name, lib.list.Count ? panel.list : lib.list); }
			else if (!panel.search.txt.length) { pop.notifySelection(); }
			if (ppt.searchSend != 2) { return; }
			if (panel.search.txt) { pop.load({ handleList: panel.list, bAddToPls: false, bAutoPlay: false, bUseDefaultPls: true, bInsertToPls: false }); }// Regorxxx <- Code cleanup ->
			else { plman.ClearPlaylist(panel.createLibPlaylist()); }
		}, 333);

		this.search500 = $.debounce(() => {
			this.upd_search = true;
			this.time.Reset();
			pop.clearCache('search'); // Regorxxx <- Code cleanup ->
			this.setNodes();
			panel.setHeight(true);
			if (panel.search.txt.length > 2) { window.NotifyOthers(window.Name, lib.list.Count ? panel.list : lib.list); }
			else if (!panel.search.txt.length) { pop.notifySelection(); }
			if (ppt.searchSend != 2) { return; }
			pop.load({ handleList: panel.list, bAddToPls: false, bAutoPlay: false, bUseDefaultPls: true, bInsertToPls: false }); // Regorxxx <- Code cleanup ->
		}, 500);

		this.treeState100 = $.debounce((...args) => this.treeState(...args), 100); // Regorxxx <- Throttle library updates ->

		this.checkView();
		this.readTreeState(true);

		this.remapNodename = memoize(this.remapNodename); // Regorxxx <- Language remap ->
	}

	// Methods

	added(handleList) {
		let i, items;
		this.full_list.InsertRange(this.full_list.Count, handleList);
		this.full_list_need_sort = true;
		if (handleList.Count < 100 && (!panel.folderView || panel.isLibrarySource() && ppt.folderSortingFb)) {  // Regorxxx <- Reversed sorting using folder-view | https://github.com/regorxxx/Library-Tree-SMP/issues/3 ->
			let lis = this.hasFilterQueryNoSearch() // Regorxxx <- Code cleanup | Support SORT BY query sorting ->
				? $.query(handleList, this.filterQuery)
				: handleList;
			panel.sort(lis);
			this.binaryInsert(panel.folderView, lis, this.list, this.libNode);
			if (this.list.Count) { this.empty = ''; }
			if (panel.search.txt) {
				let newSearchItems = new FbMetadbHandleList();
				this.validSearch = true;
				try {
					// Regorxxx <- RegExp library search | Support for custom TF expression | Support SORT BY query sorting
					const isRegExp = search.isSearchRegExp();
					const tags = isRegExp
						? panel.folderView
							? ['%PATH%']
							: $.getTagsFromTf(panel.view)
						: null;
					const processed = panel.processCustomTf(panel.search.txt);
					const searchText = !isRegExp && this.hasNoSearchOnFilter()
						? stripSort(processed) || 'ALL'
						: panel.search.txt;
					this.searchSort = !isRegExp && this.hasNoSearchOnFilter()
						? getSortObj(processed)
						: null;
					this.searchQueryID = !isRegExp && this.hasNoSearchOnFilter()
						? searchText
						: 'N/A';
					newSearchItems = isRegExp
						? $.applyRegExp(searchText, handleList, tags, Object.keys(panel.remap).some((key) => panel.remap[key])) // Regorxxx <- Language remap ->)
						: fb.GetQueryItems(
							handleList,
							this.hasNoSearchOnFilter()
								? searchText
								: this.replaceFilterQuerySearch(searchText)
						);
					// Regorxxx ->
				} catch (e) { // eslint-disable-line no-unused-vars
					this.validSearch = false;
					this.searchSort = null; // Regorxxx <- Support SORT BY query sorting ->
				}
				this.binaryInsert(panel.folderView, newSearchItems, panel.list, this.searchNode, this.searchSort || this.filterSort); // Regorxxx <- Support SORT BY query sorting ->
				if (!panel.list.Count) {
					pop.clearTree();
					sbar.setRows(0);
					this.none = this.validSearch ? 'Nothing found' : 'Invalid search expression';
					panel.treePaint();
					this.noListUpd = true;
				}
			} else {
				panel.list = this.list;
				this.searchQueryID = 'N/A'; // Regorxxx <- Don't update search if possible ->
				this.searchSort = null; // Regorxxx <- Support SORT BY query sorting ->
			}
		} else {
			if (this.hasFilterQueryNoSearch()) { // Regorxxx <- Code cleanup | Support SORT BY query sorting ->
				const newFilterItems = $.query(handleList, this.filterQuery);
				this.list.InsertRange(this.list.Count, newFilterItems);
				panel.sort(this.list);
			} else {
				if (this.full_list_need_sort) panel.sort(this.full_list);
				this.list = this.full_list.Clone();
				this.full_list_need_sort = false;
			}
			panel.sort(handleList);
			if (panel.folderView) {
				items = handleList.GetLibraryRelativePaths();
				handleList.Convert().forEach((h, j) => {
					i = this.list.Find(h);
					if (i != -1) this.format(items[j], '\\', i, this.libNode);
				});
			} else {
				const tfo = FbTitleFormat(panel.view);
				// Regorxxx <- Support for stream tag-retrieval
				items = panel.isStreamSupport()
					? tfo.EvalWithMetadbsDynamic(handleList)
					: tfo.EvalWithMetadbs(handleList);
				// Regorxxx ->
				handleList.Convert().forEach((h, j) => {
					i = this.list.Find(h);
					if (i != -1) this.format(items[j], panel.markers.splitter, i, this.libNode);
				});
			}
			if (this.list.Count) this.empty = '';
			if (panel.search.txt) {
				let newSearchItems = new FbMetadbHandleList();
				this.validSearch = true;
				try {
					// Regorxxx <- RegExp library search | Support for custom TF expression | Support SORT BY query sorting
					const isRegExp = search.isSearchRegExp();
					const tags = isRegExp
						? panel.folderView
							? ['%PATH%']
							: $.getTagsFromTf(panel.view)
						: null;
					const processed = panel.processCustomTf(panel.search.txt);
					const searchText = !isRegExp && this.hasNoSearchOnFilter()
						? stripSort(processed) || 'ALL'
						: panel.search.txt;
					this.searchSort = !isRegExp && this.hasNoSearchOnFilter()
						? getSortObj(processed)
						: null;
					this.searchQueryID = !isRegExp && this.hasNoSearchOnFilter()
						? searchText
						: 'N/A';
					newSearchItems = isRegExp
						? $.applyRegExp(searchText, handleList, tags, Object.keys(panel.remap).some((key) => panel.remap[key])) // Regorxxx <- Language remap ->)
						: fb.GetQueryItems(
							handleList,
							this.hasNoSearchOnFilter()
								? searchText
								: this.replaceFilterQuerySearch(searchText)
						);
					// Regorxxx ->
				} catch (e) { // eslint-disable-line no-unused-vars
					this.validSearch = false;
					this.searchSort = null; // Regorxxx <- Support SORT BY query sorting ->
				}
				panel.list.InsertRange(panel.list.Count, newSearchItems);
				// Regorxxx <- Support SORT BY query sorting
				panel.sort(panel.list, this.searchSort || this.filterSort);
				panel.sort(newSearchItems, this.searchSort || this.filterSort);
				// Regorxxx ->
				if (panel.folderView) {
					items = newSearchItems.GetLibraryRelativePaths();
					newSearchItems.Convert().forEach((h, j) => {
						i = panel.list.Find(h);
						if (i != -1) this.format(items[j], '\\', i, this.searchNode);
					});
				} else {
					const tfo = FbTitleFormat(panel.view);
					// Regorxxx <- Support for stream tag-retrieval
					items = panel.isStreamSupport()
						? tfo.EvalWithMetadbsDynamic(newSearchItems)
						: tfo.EvalWithMetadbs(newSearchItems);
					// Regorxxx ->
					newSearchItems.Convert().forEach((h, j) => {
						i = panel.list.Find(h);
						if (i != -1) this.format(items[j], panel.markers.splitter, i, this.searchNode);
					});
				}
				if (!panel.list.Count) {
					pop.clearTree();
					sbar.setRows(0);
					this.none = this.validSearch ? 'Nothing found' : 'Invalid search expression';
					panel.treePaint();
					this.noListUpd = true;
				}
			} else {
				panel.list = this.list;
				this.searchQueryID = 'N/A'; // Regorxxx <- Don't update search if possible ->
			}
		}
	}

	addedFilter(handleList) {
		let i, items;
		if (handleList.Count < 100) {
			this.binaryInsert(panel.folderView, handleList, this.list, this.libNode, this.searchSort || this.filterSort); // Regorxxx <- Support SORT BY query sorting ->
		} else {
			this.list.InsertRange(this.list.Count, handleList);
			panel.sort(this.list, this.searchSort || this.filterSort); // Regorxxx <- Support SORT BY query sorting ->
			panel.sort(handleList);
			if (panel.folderView) {
				items = handleList.GetLibraryRelativePaths();
				handleList.Convert().forEach((h, j) => {
					i = this.list.Find(h);
					if (i != -1) this.format(items[j], '\\', i, this.libNode);
				});
				if (!this.list.Count) this.none = 'Nothing found';
			} else {
				const tfo = FbTitleFormat(panel.view);
				// Regorxxx <- Support for stream tag-retrieval
				items = panel.isStreamSupport()
					? tfo.EvalWithMetadbsDynamic(handleList)
					: tfo.EvalWithMetadbs(handleList);
				// Regorxxx ->
				handleList.Convert().forEach((h, j) => {
					i = this.list.Find(h);
					if (i != -1) this.format(items[j], panel.markers.splitter, i, this.libNode);
				});
				if (!this.list.Count) this.none = 'Nothing found';
			}
		}
	}

	addedSearch(handleList) {
		let i, items;
		if (handleList.Count < 100) {
			this.binaryInsert(panel.folderView, handleList, panel.list, this.searchNode, this.searchSort || this.filterSort); // Regorxxx <- Support SORT BY query sorting ->
		} else {
			panel.list.InsertRange(panel.list.Count, handleList);
			panel.sort(panel.list, this.searchSort || this.filterSort); // Regorxxx <- Support SORT BY query sorting ->
			if (panel.folderView) {
				items = handleList.GetLibraryRelativePaths();
				handleList.Convert().forEach((h, j) => {
					i = panel.list.Find(h);
					if (i != -1) this.format(items[j], '\\', i, this.searchNode);
				});
			} else {
				const tfo = FbTitleFormat(panel.view);
				// Regorxxx <- Support for stream tag-retrieval
				items = panel.isStreamSupport()
					? tfo.EvalWithMetadbsDynamic(handleList)
					: tfo.EvalWithMetadbs(handleList);
				// Regorxxx ->
				handleList.Convert().forEach((h, j) => {
					i = panel.list.Find(h);
					if (i != -1) this.format(items[j], panel.markers.splitter, i, this.searchNode);
				});
			}
		}
	}

	// Regorxxx <- Support SORT BY query sorting | Fix wrong binary inser logic
	bInsert(item, li, sortObj) {
		let min = 0;
		let max = li.Count;
		let index = Math.floor((min + max) / 2);
		while (max > min) {
			let tmp = new FbMetadbHandleList([item, li[index]]);
			panel.sort(tmp, sortObj);
			if (item.Compare(tmp[0])) { max = index; }
			else { min = index + 1; }
			index = Math.floor((min + max) / 2);
		}
		return index;
	}

	binaryInsert(folder, insert, li, n, sortObj) {
		let i, items;
		switch (true) {
			case !folder: {
				const tfo = FbTitleFormat(panel.view);
				// Regorxxx <- Support for stream tag-retrieval
				items = panel.isStreamSupport()
					? tfo.EvalWithMetadbsDynamic(insert)
					: tfo.EvalWithMetadbs(insert);
				// Regorxxx ->
				insert.Convert().forEach((h, j) => {
					i = this.bInsert(h, li, sortObj);
					this.format(items[j], panel.markers.splitter, i, n);
					li.Insert(i, h);
				});
				break;
			}
			case folder:
				items = insert.GetLibraryRelativePaths().reverse();
				insert.Convert().reverse().forEach((h, j) => { // Regorxxx <- Reversed sorting using folder-view | https://github.com/regorxxx/Library-Tree-SMP/issues/3 ->
					i = this.bInsert(h, li, sortObj);
					this.format(items[j], '\\', i, n);
					li.Insert(i, h);
				});
				break;
		}
	}
	// Regorxxx ->

	checkAutoExpand() {
		if (panel.imgView) return;
		if (!ppt.treeAutoExpand || panel.list.Count >= ppt.autoExpandLimit || !pop.tree.length) return false;
		let m = pop.tree.length;
		let rootNode = ppt.rootNode;
		const n = rootNode && pop.tree.length > 1;
		pop.expandedTracks = 0;
		pop.expandLmt = ppt.autoExpandLimit;
		while (m--) {
			pop.expandNodes(pop.tree[m], !(!rootNode || m));
			if (n && m == 1) break;
		}
		sbar.setRows(pop.tree.length);
		panel.treePaint();
		return true;
	}

	// Regorxxx <- Improve filter checking based on events | Search text also triggers updates to filtering | Expand TF support on view patterns | Multiple filters support
	doDynamicFilter(type, callback) {
		return [
			...(type === 'playback' || !type ? [/\$nowplaying{(?:.+?)}/] : []),
			...(type === 'selection' || !type ? [/\$selected{(?:.+?)}/] : []),
			/\$nowplayingorselected{(.+?)}/
		].filter(Boolean).some((re) => {
			const bSearch = !ppt.searchEnter && ppt.searchRefreshTf && re.test(panel.search.txt);
			const bFilter = re.test(panel.getFilterQuery());
			const bView = !panel.folderView && re.test(panel.grp[ppt.viewBy].type);
			return callback(bSearch, bFilter, bView);
		});
	}

	checkFilter(type) {
		pop.clearCache('filter'); // Regorxxx <- Code cleanup ->
		pop.clearCache('search'); // Regorxxx <- Code cleanup ->
		this.searchCache = {};
		// Regorxxx <- Merge now playing and selected as fallback | Expand TF support on view patterns
		this.doDynamicFilter(type, (bSearchMatch, bFilterMatch, bViewMatch) => {
			if (bFilterMatch || bSearchMatch || bViewMatch) {
				if (bFilterMatch) { this.processFilterQuery(); } // Regorxxx <- Code cleanup ->
				const bFilterChanged = bFilterMatch && this.filterQuery !== this.filterQueryID;
				const bSearchChanged = bSearchMatch && panel.processCustomTf(panel.search.txt) !== this.searchQueryID;
				if (bFilterChanged || bSearchChanged || bViewMatch) {
					if (!ppt.rememberTree && !ppt.reset) this.logTree();
					else if (ppt.rememberTree) { this.logFilter(); }
					if (panel.search.txt) lib.upd_search = true;
					const items = bViewMatch && !bFilterChanged && !bSearchChanged && !panel.isPanelSource()
						? this.full_list
						: void (0);
					if (bViewMatch) { panel.getView(panel.grp[ppt.viewBy].type); }
					this.getLibrary(items);
					this.rootNodes(ppt.reset ? 0 : 1, true);
					if (!pop.notifySelection()) {
						const list = !panel.search.txt.length || !lib.list.Count ? lib.list : panel.list;
						window.NotifyOthers(window.Name, panel.hasFilterActive() ? list : new FbMetadbHandleList());  // Regorxxx <- Multiple filters support | Code cleanup ->
					}
					if (ppt.searchSend == 2 && panel.search.txt.length) pop.load({ handleList: panel.list, bAddToPls: false, bAutoPlay: false, bUseDefaultPls: true, bInsertToPls: false }); // Regorxxx <- Code cleanup ->
					pop.checkAutoHeight();
					return true;
				}
			}
			return false;
		});
		// Regorxxx ->
	}

	// Regorxxx <- Improve view patterns. Fixed multiple bugs on automatic group handling for default view patterns and cases where a default group was not found.
	checkLines(arr, arrExpanded) {
		if (ppt.albumArtGrpLevel) { return; } // user set
		if (panel.isBranchedPlaylistSource()) { panel.lines = 1; return; }
		const view = panel.grp[ppt.viewBy].type;
		const defaultView = panel.folderView
			? panel.defaultViews.length - 1
			: panel.defaultViews.includes(view);
		if (defaultView) {
			const lines = (panel.defViewPatterns.find((v) => v.type === view) || { lines: 1 }).lines;
			panel.lines = Array.isArray(lines) ? lines[ppt.artId] : lines;
			return;
		}

		const lengths = arr.map(v => v.length);
		const avg = $.average(lengths);
		if (avg < (arrExpanded ? 2 : 3)) { panel.lines = 1; }
	}
	// Regorxxx ->

	// Regorxxx <- Avoid unnecessary sorting while checking statistics which can take more than 1 second on big libraries
	checkStatistics(handleList) {
		const bDone = handleList.Convert().some(h => this.full_list.Find(h) !== -1);
		if (bDone) {
			pop.clearCache(); // Regorxxx <- Code cleanup ->
			pop.tree.forEach(v => {
				delete v.statistics;
				delete v._statistics;
			});
			panel.treePaint();
		}
	}
	// Regorxxx ->

	checkTree() {
		if (!this.upd) return;
		this.lib_update.cancel();
		this.time.Reset();
		pop.clearCache(); // Regorxxx <- Code cleanup ->
		this.searchCache = {};
		this.upd_search = !!panel.search.txt;
		this.rootNodes(this.upd == 2 ? 2 : 1, ppt.process);
		if (this.checkSelection) {
			setSelection(ppt.followPlaylistFocus && panel.isNonFixedPlaylistSource() ? fb.GetFocusItem() : panel.setSelection() ? fb.GetSelection() : null);
			this.checkSelection = false;
		}
		this.upd = 0;
	}

	checkView() {
		const startIX = ppt.rememberView ? panel.grp.length : 0;
		for (let i = startIX; i < 100; i++) {
			ppt.set(`Tree.View ${$.padNumber(i, 2) + (panel.imgView ? ' Image' : '')}`, null); // clear non-existent
			ppt.set(`Tree.View ${$.padNumber(i, 2) + (panel.imgView ? ' Image Search' : ' Search')}`, null); // clear non-existent
		}
		if (ppt.rememberTree) {
			this.exp = ppt.get(this.rememberViewProp(), JSON.stringify({}));
			this.exp = $.jsonParse(this.exp, {});
		} else { ppt.set(panel.imgView ? 'Tree Image' + (panel.search.txt ? ' Search' : '') : 'Tree' + (panel.search.txt ? ' Search' : ''), null); }
	}

	expandArr(arr) {
		arr.forEach((v, i) => {
			arr[i][0] = arr[i][0] + '^@^' + (arr[i][1] || '?');
			arr[i].splice(1, 1);
		});
	}

	flattenArr(arr) {
		arr.forEach((v, i) => {
			arr[i][0] = arr[i][0].split('^@^');
			arr[i] = arr[i].flat();
		});
	}

	format(item, splitter, i, node) {
		item = item.split(splitter);
		if (panel.imgView && panel.lines == 2) {
			item[0] = item[0] + '^@^' + (item[1] || '?');
			item.splice(1, 1);
		}
		node.splice(i, 0, item);
	}

	// Regorxxx <- Code cleanup | Expose TF formatting for arbitrary input | Support SORT BY query sorting | Multiple filters support | Log query errors
	processFilterQuery() {
		const processed = panel.processCustomTf(panel.getFilterQuery());
		this.filterQuery = panel.processCustomTf(stripSort(processed));
		this.filterSort = getSortObj(processed);
		this.validFilter = isQuery(this.filterQuery, { bAllowEmpty: true });
		if (!this.validFilter) { console.log(window.FullPanelName + ' - Non valid query:' + this.filterQuery); }
	}

	hasFilterQuery() {
		return panel.hasFilterActive() && this.filterQuery && this.filterQuery.length;
	}

	hasFilterQueryNoSearch() {
		return this.hasFilterQuery() && !this.filterQuery.includes('$searchtext');
	}

	hasFilterQuerySearch() {
		return this.hasFilterQuery() && this.filterQuery.includes('$searchtext');
	}

	hasNoSearchOnFilter() {
		return !this.hasFilterQuery() || !this.filterQuery.includes('$searchtext');
	}

	replaceFilterQuerySearch(searchText) {
		return this.filterQuery.replace(/\$searchtext/g, () => searchText);
	}
	// Regorxxx ->

	// Regorxxx <- Expand TF support
	processCustomSort(handleList, tf) {
		if (handleList.Count <= 1 || !tf || typeof tf === 'string' && !tf.length) { return handleList; }
		// If not using special $funcs{}, tf has been already cached
		if (tf instanceof FbTitleFormat) {
			handleList.OrderByFormat(tf, 1);
			return handleList;
		}
		const tfClean = panel.processCustomTf(tf).trim();
		const sortMatches = /~#sort\d+/g.exec(tfClean) || [];
		let tfEval = tfClean;
		sortMatches.forEach((match) => {
			tfEval += '$get(' + match + ')';
		});
		tfEval = (fb.TitleFormat(tfEval).Eval(true) || '').replace('~#', '$');
		// First process special $funcs{} if available
		while (tfEval.includes('$harmonicsort{')) {
			let [, bShuffleInput] = tf.match(/\$harmonicsort{([^,{}]*)}/) || [, 'true']; // eslint-disable-line no-sparse-arrays
			bShuffleInput = !!bShuffleInput && !!bShuffleInput.trim().length && !['false', '0'].includes(bShuffleInput.trim().toLowerCase());
			handleList = harmonicMixingSort({ selItems: handleList, bShuffleInput, bSendToActivePls: false });
			tfEval = tfEval.replace(tfEval.match(/\$harmonicsort{.*?}/)[0], '');
		}
		if (tfEval.includes('$harmonicmix{') && handleList.Count > 2) {
			while (tfEval.includes('$harmonicmix{')) {
				let [, bShuffleInput] = tf.match(/\$harmonicmix{([^,{}]*)}/) || [, 'true']; // eslint-disable-line no-sparse-arrays
				bShuffleInput = !!bShuffleInput && !!bShuffleInput.trim().length && !['false', '0'].includes(bShuffleInput.trim().toLowerCase());
				handleList = harmonicMixingCycle({ selItems: handleList, bShuffleInput, bSendToActivePls: false, bDoublePass: true });
				tfEval = tfEval.replace(tfEval.match(/\$harmonicmix{.*?}/)[0], '');
			}
		}
		while (tfEval.includes('$shufflebytags{')) {
			let [, tagName, sortBias, sortDir] = tf.match(/\$shufflebytags{((?:\["[^{}]+"\])|(?:[^,{}]+))(?:,([^,{}]+))?(?:,([^,{}]+))?}/) || [];
			if (tagName) {
				tagName = tagName.trim();
				tagName = $.jsonParse(tagName, tagName);
				if (!Array.isArray(tagName)) { tagName = [tagName]; }
				if (sortBias) { sortBias = sortBias.trim(); }
				if (sortDir) { sortDir = Number(sortDir.trim()); }
				handleList = shuffleByTags({
					tagName, sortBias, sortDir,
					selItems: handleList, bSendToActivePls: false, bAdvancedShuffle: true, bMultiple: true
				}).handleList;
			} else {
				console.log(window.PanelName + ': $shufflebytags{tagName,sortBias,sortDir} missing \'tagName\' variable');
			}
			tfEval = tfEval.replace(tfEval.match(/\$shufflebytags{.*?}/)[0], '');
		}
		// Allow mixing special $funcs{} and standard TF, as long as it's valid
		if (tf === tfClean || !/^(?:\$not\(0\)\$puts\(~#\w+?,~#\w+?{[^{}]+?}\)\s*)+$/.test(tfClean)) {
			handleList.OrderByFormat(fb.TitleFormat(tfClean), 1);
		}
		return handleList;
	}
	// Regorxxx ->

	// Regorxxx <- Global duplicates filter
	removeDuplicates(handleList, checkKeys = []) {
		if (checkKeys && checkKeys.length && handleList.Count > 1) { handleList = removeDuplicates({ handleList, checkKeys, sortBias: globQuery.remDuplBias, bAdvTitle: true, bMultipl: true }); }
		return handleList;
	}

	removeNonDuplicates(handleList, checkKeys = []) {
		if (checkKeys && checkKeys.length && handleList.Count > 1) { handleList = showDuplicates({ handleList, checkKeys, sortBias: globQuery.remDuplBias, bAdvTitle: true, bMultipl: true }); }
		return handleList;
	}
	// Regorxxx ->

	getLibrary(items) {
		const profiler = ppt.logLibProfiler ? new FbProfiler(window.ScriptInfo.Name + ': Load library') : null; // Regorxxx <- Library profiling ->
		// Regorxxx <- More strict memory limits
		if (!items && panel.imgView) {
			if (ppt.memLimitMode === 1) { img.checkCache(); }
			else if (ppt.memLimitMode === 2) { img.clearCache(); }
		}
		// Regorxxx ->
		this.empty = '';
		this.time.Reset();
		this.none = '';
		// Regorxxx <- Allow multiple fixed playlists as source | Allow fixed playlist by GUID
		const fixedPlaylistIndex = [];
		if (panel.isFixedPlaylistSource()) {
			panel.getFixedPlaylistSources().forEach((idx) => fixedPlaylistIndex.push(idx));
			if (fixedPlaylistIndex.length === 0) {
				ppt.fixedPlaylist = false;
				ppt.plsSource = 0;
				ppt.libSource = 0;
			}
		}
		// Regorxxx ->
		if (!items) {
			this.playlistSourceIdx = [-1]; // Regorxxx <-  Active/Playing/All playlist source ->
			this.playlistSourceRoot = []; // Regorxxx <-  Active/Playing/All playlist source | Multiple-playlist flat view ->
			// Regorxxx <- Optimize library loading. Previously all items were retrieved and then source chosen! Don't create cache playlists if possible | Allow multiple fixed playlists as source | Allow fixed playlist by GUID
			switch (ppt.libSource) {
				// Regorxxx <- Active/Playing/All playlist source | Multiple-playlist flat view
				case 0: {
					this.playlistSourceIdx = panel.getPlaylistSource();
					this.list = isArrayEqual(this.playlistSourceIdx, [-1])
						? new FbMetadbHandleList()
						: this.playlistSourceIdx.reduce((prev, idx) => {
							const handleList = plman.GetPlaylistItems(idx);
							this.playlistSourceRoot.push({ idx, guid: plman.GetGUID(idx), name: plman.GetPlaylistName(idx), count: handleList.Count, handleList, handleListFull: handleList.Clone() });
							prev.AddRange(handleList);
							return prev;
						}, new FbMetadbHandleList());
					break;
				}
				// Regorxxx ->
				case 1: {
					if (panel.isFixedPlaylistSource()) {
						this.list = fixedPlaylistIndex.reduce((prev, idx) => {
							const handleList = plman.GetPlaylistItems(idx);
							this.playlistSourceRoot.push({ idx, guid: plman.GetGUID(idx), name: plman.GetPlaylistName(idx), count: handleList.Count, handleList, handleListFull: handleList.Clone() });
							prev.AddRange(handleList);
							return prev;
						}, new FbMetadbHandleList());
					} else { this.list = fb.GetLibraryItems(); }
					break;
				}
				case 2: this.list = this.cache || plman.GetPlaylistItems(plman.FindPlaylist(ppt.lastPanelSelectionPlaylist)); break;
				// Regorxxx <- Queue source
				case 3: {
					this.list = new FbMetadbHandleList();
					if (ppt.queuePastPlayed > 0) {
						const pp = fb.GetQueryItems(fb.GetLibraryItems(), globQuery.lastPlayedFunc.replaceAll('#QUERYEXPRESSION#', 'DURING LAST 7 DAYS'));
						if (pp.Count) {
							pp.OrderByFormat(fb.TitleFormat(globTags.lastPlayed), -1);
							pp.RemoveRange(ppt.queuePastPlayed, pp.Count);
							pp.Reverse();
							this.list.AddRange(pp);
							if (ppt.queueNowPlaying) {
								const np = fb.GetNowPlaying();
								if (np) {
									pp.Sort();
									if (pp.BSearch(np) === -1) { this.list.Add(np); }
								}
							}
						} else if (ppt.queueNowPlaying) {
							const np = fb.GetNowPlaying();
							if (np) { this.list.Add(np); }
						}
					} else if (ppt.queueNowPlaying) {
						const np = fb.GetNowPlaying();
						if (np) { this.list.Add(np); }
					}
					this.list.AddRange(plman.GetPlaybackQueueHandles());
					break;
				}
				// Regorxxx ->
				// Regorxxx <- Auto-DJ source
				case 4: {
					this.list = new FbMetadbHandleList();
					if (ppt.queueNowPlaying && fb.IsPlaying) {
						const np = fb.GetNowPlaying();
						if (np) { this.list.Add(np); }
						this.list.AddRange(plman.GetPlaybackQueueHandles());
					}
					if (panel.autoDj.running || panel.autoDj.source) { this.list.AddRange(new FbMetadbHandleList(panel.getAutoDjRemaining(false))); }
				}
				// Regorxxx ->
			}
			// Regorxxx ->
			if (ppt.recItemImage && panel.isPanelSource()) ui.expandHandle = this.list.Count ? this.list[0] : null;
			if (!panel.isPanelSource()) this.full_list = this.list.Clone();
		}
		if (panel.isStandardSource() && (!this.list.Count || !fb.IsLibraryEnabled() && (panel.isFixedPlaylistSource() || panel.isLibrarySource()))) {
			pop.clearTree();
			sbar.setRows(0);
			this.setEmptyText(); // Regorxxx <- Code cleanup ->
			panel.treePaint();
			return;
		}
		pop.libItems = true;
		panel.forcePaint();
		if (profiler) { profiler.Reset(); } // Regorxxx <- Library profiling ->
		let sort = true;;
		if (panel.hasFilterActive()) { // Regorxxx <- Multiple filters support | Code cleanup ->
			this.processFilterQuery(); // Regorxxx <- Code cleanup ->
			this.filterQueryID = this.filterQuery;
			// Regorxxx <- Code cleanup | Support SORT BY query sorting | Active/Playing/All playlist source | Multiple-playlist flat view
			if (this.hasFilterQueryNoSearch()) {
				if (panel.isBranchedPlaylistSource()) {
					this.playlistSourceRoot.forEach((root) => {
						root.handleList = $.query(root.handleList, this.filterQuery);
						root.count = root.handleList.Count;
						if (this.filterSort) { panel.sort(root.handleList, this.filterSort); sort = false; }
					});
					this.list = this.playlistSourceRoot.reduce((prev, root) => {
						prev.AddRange(root.handleList);
						return prev;
					}, new FbMetadbHandleList());
				} else {
					this.list = $.query(this.list, this.filterQuery);
				}
			}
			// Regorxxx ->
		} else {
			this.filterQuery = '';
			this.filterQueryID = 'N/A';
			this.filterSort = null; // Regorxxx <- Support SORT BY query sorting ->
		}
		if (profiler) { profiler.Print('Search filter'); } // Regorxxx <- Library profiling ->
		// Regorxxx <- Global duplicates filter
		if (profiler) { profiler.Reset(); } // Regorxxx <- Library profiling ->
		if (ppt.filterDupl && !panel.isBranchedPlaylistSource()) {
			this.list = this.removeDuplicates(this.list, $.jsonParse(ppt.filterDuplBy, globTags.remDupl));
		} else if (ppt.showDupl && !panel.isBranchedPlaylistSource()) {
			this.list = this.removeNonDuplicates(this.list, $.jsonParse(ppt.filterDuplBy, globTags.remDupl));
		}
		if (profiler) { profiler.Print('Duplicates filter'); profiler.Reset(); }	 // Regorxxx <- Library profiling ->
		// Regorxxx ->
		if (!this.list.Count) {
			pop.clearTree();
			sbar.setRows(0);
			this.none = this.validFilter ? 'Nothing found' : 'Invalid filter expression'; // Regorxxx <- Support SORT BY query sorting ->
			panel.treePaint();
			return;
		}
		// Regorxxx <- Search mode
		if (panel.isSearchLikeSource() && !panel.search.txt) {
			if (profiler) { profiler.Print('Build roots'); } // Regorxxx <- Library profiling ->
			return;
		}
		// Regorxxx ->
		this.rootNames('', 0, panel.isPanelSource() ? false : items, sort);
		if (profiler) { profiler.Print('Build roots'); } // Regorxxx <- Library profiling ->
	}

	getSearchList(n) {
		if (this.hasFilterQuerySearch()) { return false; } // Regorxxx <- Code cleanup | Support SORT BY query sorting ->
		const queryArr = [' AFTER ', 'ALL', ' AND ', ' BEFORE ', ' DURING ', ' EQUAL ', ' GREATER ', ' HAS ', ' IS ', ' LESS ', ' MISSING', ' NOT ', ' OR ', ' PRESENT', ' SINCE '];
		if (queryArr.some(v => n.includes(v))) return false;
		const ln = n.length;
		for (let i = 0; i < ln; i++) {
			if (!n) return false;
			if (this.searchCache[n]) return this.searchCache[n];
			else n = n.slice(0, -1);
		}
		return false;
	}

	initialise(handleList, bNotify) { // Regorxxx <- Don't create cache playlists if possible
		if (pop.is_focused) { window.SetCursor(IDC_WAIT); }
		const profiler = ppt.logLibProfiler ? new FbProfiler(window.ScriptInfo.Name + ': Load library') : null; // Regorxxx <- Library profiling ->
		this.initialised = true;
		this.load(handleList);
		this.getLibrary(true);
		if (!panel.isSearchLikeSource() || panel.search.txt) { this.rootNodes(ppt.rememberTree, ppt.process); } // Regorxxx <- Search mode ->
		if (bNotify && ppt.panelInternalCache) { setTimeout(() => pop.notifySelection(), 1000); } // Regorxxx <- Don't create cache playlists if possible
		if (profiler) { profiler.Print(this.list.Count + ' tracks ->'); } // Regorxxx <- Library profiling ->
		if (pop.is_focused) { window.SetCursor(IDC_ARROW); }
		panel.setDummyTrack(this.list); // Regorxxx <- Multiple-playlist flat view | Basic playlist manager ->
		// Regorxxx <- Restore last selection fix
		if (lib.sel.length && !pop.lastSelMul.length) {
			pop.getTreeSel();
			if (pop.last_sel === -1) { pop.last_sel = pop.lastSelMul.at(-1); }
		}
		// Regorxxx ->
	}

	isMainChanged(handleList) {
		let i, items;
		let tree_type = panel.folderView ? 1 : 0;
		switch (tree_type) { // check for changes to items; any change updates all
			case 0: {
				let tfo = FbTitleFormat(panel.view);
				// Regorxxx <- Support for stream tag-retrieval
				items = panel.isStreamSupport()
					? tfo.EvalWithMetadbsDynamic(handleList)
					: tfo.EvalWithMetadbs(handleList);
				// Regorxxx ->
				let ret = handleList.Convert().some((h, j) => {
					i = this.list.Find(h);
					if (i != -1) {
						let libItem = [];
						if (!panel.imgView || panel.lines != 2) libItem = this.libNode[i];
						else {
							libItem = this.libNode[i].slice();
							libItem[0] = libItem[0].split('^@^');
							libItem = libItem.flat();
						}
						return !$.equal(libItem, items[j].split(panel.markers.splitter));
					}
				});
				if (ret) return true;
				if (ppt.itemShowStatistics < 2) return false;
				this.checkStatistics(handleList);
				break;
			}

			case 1: {
				items = handleList.GetLibraryRelativePaths();
				let ret = handleList.Convert().some((h, j) => {
					i = this.list.Find(h);
					if (i != -1) {
						let libItem = [];
						if (!panel.imgView || panel.lines != 2) libItem = this.libNode[i];
						else {
							libItem = this.libNode[i].slice();
							libItem[0] = libItem[0].split('^@^');
							libItem = libItem.flat();
						}
						return !$.equal(libItem, items[j].split('\\'));
					}
				});
				if (ret) return true;
				if (ppt.itemShowStatistics < 2) return false;
				this.checkStatistics(handleList);
				break;
			}
		}
	}

	load(handleList) {
		// Regorxxx <- More strict memory limits
		if (panel.imgView) {
			if (ppt.memLimitMode === 1) { img.checkCache(); }
			else if (ppt.memLimitMode === 2) { img.clearCache(); }
		}
		// Regorxxx ->
		// Regorxxx <- Allow multiple fixed playlists as source | Allow fixed playlist by GUID
		const fixedPlaylistIndex = [];
		if (panel.isFixedPlaylistSource()) {
			panel.getFixedPlaylistSources().forEach((idx) => fixedPlaylistIndex.push(idx));
			if (fixedPlaylistIndex.length === 0) {
				ppt.fixedPlaylist = false;
				ppt.libSource = 0;
			}
		}
		// Regorxxx ->
		// Regorxxx <- Optimize library loading. Previously all items were retrieved and then source chosen! Don't create cache playlists if possible
		this.playlistSourceIdx = [-1]; // Regorxxx <-  Active/Playing/All playlist source ->
		this.playlistSourceRoot = []; // Regorxxx <-  Active/Playing/All playlist source | Multiple-playlist flat view ->
		switch (ppt.libSource) {
			// Regorxxx <- Active/Playing/All playlist source | Multiple-playlist flat view
			case 0: {
				this.playlistSourceIdx = panel.getPlaylistSource();
				this.list = isArrayEqual(this.playlistSourceIdx, [-1])
					? new FbMetadbHandleList()
					: this.playlistSourceIdx.reduce((prev, idx) => {
						const handleList = plman.GetPlaylistItems(idx);
						this.playlistSourceRoot.push({ idx, guid: plman.GetGUID(idx), name: plman.GetPlaylistName(idx), count: handleList.Count, handleList, handleListFull: handleList.Clone() });
						prev.AddRange(handleList);
						return prev;
					}, new FbMetadbHandleList());
				break;
			}
			// Regorxxx ->
			case 1: {
				if (panel.isFixedPlaylistSource()) {
					this.list = fixedPlaylistIndex.reduce((prev, idx) => {
						const handleList = plman.GetPlaylistItems(idx);
						this.playlistSourceRoot.push({ idx, guid: plman.GetGUID(idx), name: plman.GetPlaylistName(idx), count: handleList.Count, handleList, handleListFull: handleList.Clone() });
						prev.AddRange(handleList);
						return prev;
					}, new FbMetadbHandleList());
				} else { this.list = fb.GetLibraryItems(); }
				break;
			}
			case 2: this.list = handleList || this.cache || plman.GetPlaylistItems(plman.FindPlaylist(ppt.lastPanelSelectionPlaylist)); break;
			// Regorxxx <- Queue source
			case 3: {
				this.list = new FbMetadbHandleList();
				if (ppt.queuePastPlayed > 0) {
					const pp = fb.GetQueryItems(fb.GetLibraryItems(), globQuery.lastPlayedFunc.replaceAll('#QUERYEXPRESSION#', 'DURING LAST 7 DAYS'));
					if (pp.Count) {
						pp.OrderByFormat(fb.TitleFormat(globTags.lastPlayed), -1);
						pp.RemoveRange(ppt.queuePastPlayed, pp.Count);
						pp.Reverse();
						this.list.AddRange(pp);
						if (ppt.queueNowPlaying) {
							const np = fb.GetNowPlaying();
							if (np) {
								pp.Sort();
								if (pp.BSearch(np) === -1) { this.list.Add(np); }
							}
						}
					} else if (ppt.queueNowPlaying) {
						const np = fb.GetNowPlaying();
						if (np) { this.list.Add(np); }
					}
				} else if (ppt.queueNowPlaying) {
					const np = fb.GetNowPlaying();
					if (np) { this.list.Add(np); }
				}
				this.list.AddRange(plman.GetPlaybackQueueHandles());
				break;
			}
			// Regorxxx ->
			// Regorxxx <- Auto-DJ source
			case 4: {
				this.list = new FbMetadbHandleList();
				if (ppt.queueNowPlaying && fb.IsPlaying) {
					const np = fb.GetNowPlaying();
					if (np) { this.list.Add(np); }
					this.list.AddRange(plman.GetPlaybackQueueHandles());
				}
				if (panel.autoDj.running || panel.autoDj.source) { this.list.AddRange(new FbMetadbHandleList(panel.getAutoDjRemaining(false))); }
				break;
			}
			// Regorxxx ->
		}
		// Regorxxx ->
		if (ppt.recItemImage && panel.isPanelSource()) ui.expandHandle = this.list.Count ? this.list[0] : null;
		this.full_list = this.list.Clone();
		if (this.list.Count) this.v2_init = false;

		if (panel.isStandardSource() && (!this.list.Count || !fb.IsLibraryEnabled() && (panel.isFixedPlaylistSource() || panel.isLibrarySource()))) {
			this.setEmptyText(); // Regorxxx <- Code cleanup ->
			panel.treePaint();
		}
	}

	logFilter() {
		ppt.process = true;
		const key = ppt.rememberView ? panel.viewName : 'def';
		if (!Object.hasOwn(this.exp, key)) this.exp[key] = {};
		this.exp[key].filter = panel.getFilterMenus(); // Regorxxx <- Multiple filters support | Code cleanup ->
		ppt.set(this.rememberViewProp(), JSON.stringify(this.exp));
	}

	logTree() {
		if (!pop.tree.length) return;
		let i = 0;
		let ix = -1;
		let level = 0;
		this.expand = [];
		ppt.process = true;
		this.sel = [];
		pop.tree.forEach(v => {
			level = ppt.rootNode ? v.level - 1 : v.level;
			if (v.child.length) this.expand.push({
				level: level,
				a: level < 1 ? v.root || v.srt[0] : pop.tree[v.par].root || pop.tree[v.par].srt[0],
				b: level < 1 ? '' : v.srt[0]
			});
			level = v.level;
			if (v.sel) this.sel.push({
				level: level,
				a: v.root || v.srt[0],
				b: level == 0 ? '' : pop.tree[v.par].root || pop.tree[v.par].srt[0],
				c: level > 1 ? pop.tree[pop.tree[v.par].par].root || pop.tree[pop.tree[v.par].par].srt[0] : ''
			});
		});
		ix = pop.get_ix(panel.imgView ? img.panel.x + 1 : 0, (!panel.imgView || img.style.vertical ? panel.tree.y : panel.tree.x) + sbar.row.h / 2, true, false);
		level = 0;
		let l = Math.min(Math.floor(ix + panel.rows), pop.tree.length);
		if (ix != -1) {
			this.scr = [];
			for (i = ix; i < l; i++) {
				level = pop.tree[i].level;
				this.scr.push({
					level: level,
					a: pop.tree[i].root || pop.tree[i].srt[0],
					b: level == 0 ? '' : pop.tree[pop.tree[i].par].root || pop.tree[pop.tree[i].par].srt[0],
					c: level > 1 ? pop.tree[pop.tree[pop.tree[i].par].par].root || pop.tree[pop.tree[pop.tree[i].par].par].srt[0] : ''
				});
			}
		}
		this.sortByLevel(this.expand);
		if (ppt.rememberTree) {
			const key = ppt.rememberView ? panel.viewName : 'def';
			// Regorxxx <- Switch forced selection remember
			const cur_sel = ppt.rememberSelForce
				? this.exp[key] ? this.exp[key].sel : []
				: [];
			// Regorxxx ->
			this.exp[key] = {
				exp: this.expand,
				filter: panel.getFilterMenus(), // Regorxxx <- Multiple filters support | Code cleanup ->
				scr: this.scr,
				sel: this.sel.length ? this.sel : cur_sel,
				s_txt: panel.search.txt
			};
			ppt.set(this.rememberViewProp(), JSON.stringify(this.exp));
		}
	}

	match(a, b) {
		if (!a) return false;
		const c = a.root || a.srt[0];
		return c.toUpperCase() == b.toUpperCase();
	}

	prefixes(n) {
		if (!n.includes('~' + panel.markers.multiProcess)) { return n; }
		let ln = 0;
		const noPrefix = v => !n.includes(v + ' ');
		if (panel.prefix.every(noPrefix)) {
			const re = [new RegExp('~~' + panel.markers.multiProcess, 'g'), new RegExp('~' + panel.markers.multiProcess, 'g')];
			return n.replace(re[0], panel.markers.multiProcess)
				.replace(re[1], panel.markers.multiProcess);
		}
		let pr1 = n.split('~~' + panel.markers.multiProcess);
		let ret1 = '';
		for (let j = 1; j < pr1.length; j++) {
			const pr2 = pr1[j].split(panel.markers.multiProcess);
			const pr = pr2[0].split(panel.markers.metaSep);
			pr.forEach((v, i) => {
				panel.prefix.forEach(w => {
					ln = w.length + 1;
					if (v.slice(0, ln) == w + ' ') { pr[i] = v.slice(ln); }
				});
			});
			pr2.shift();
			ret1 += panel.markers.multiProcess + pr.join(panel.markers.metaSep) + panel.markers.multiProcess + pr2.join(panel.markers.multiProcess);
		}
		ret1 = pr1[0] + ret1;
		let pr3 = ret1.split('~' + panel.markers.multiProcess);
		let ret2 = '';
		for (let j = 1; j < pr3.length; j++) {
			const pr2 = pr3[j].split(panel.markers.multiProcess);
			const pr = pr2[0].split(panel.markers.metaSep);
			pr.forEach((v, i) => {
				panel.prefix.forEach(w => { // Regorxxx <- Code cleanup ->
					ln = w.length + 1;
					if (v.slice(0, ln) == w + ' ') { pr[i] = v.slice(ln) + ', ' + w; }
				});
			});
			pr2.shift();
			ret2 += panel.markers.multiProcess + pr.join(panel.markers.metaSep) + panel.markers.multiProcess + pr2.join(panel.markers.multiProcess);
		}
		return pr3.length > 1 ? pr3[0] + ret2 : ret1;
	}

	readTreeState(bypass, treeArtToggle) {
		if (ppt.rememberTree) {
			const key = ppt.rememberView ? panel.viewName : 'def';
			if (this.exp[key]) {
				this.expand = this.exp[key].exp || [];
				if (!treeArtToggle) {
					// Regorxxx <- Multiple filters support | Code cleanup
					let tmpFilter = this.exp[key].filter || ['N/A'];
					if (!Array.isArray(tmpFilter)) { tmpFilter = tmpFilter.split('|'); }
					tmpFilter = tmpFilter.map((i) => panel.filter.menu.indexOf(i));
					ppt.filterBy = tmpFilter.filter((i) => i !== -1).join('|') || 0;
					// Regorxxx ->
				}
				this.scr = this.exp[key].scr || [];
				this.sel = this.exp[key].sel || [];
				if (!treeArtToggle) { panel.search.txt = this.exp[key].s_txt || ''; }
				panel.calcText();
				if (!bypass) { but.setSearchBtnsHide(); }
				window.Repaint();
			} else {
				this.exp = {};
				ppt.rememberView ? ppt.set(this.rememberViewProp(), null) : ppt.set(panel.imgView ? 'Tree Image' + (panel.search.txt ? ' Search' : '') : 'Tree' + (panel.search.txt ? ' Search' : ''), JSON.stringify(this.exp));
			}
		} else ppt.process = false;
	}

	rememberViewProp() {
		let isValidProp, prop, property;
		switch (ppt.rememberView) {
			case true:
				property = `Tree.View ${$.padNumber(ppt.viewBy, 2) + (panel.imgView ? ' Image' : '') + ' Search'}`;
				if (panel.search.txt) return property;
				prop = ppt.get(property);
				isValidProp = prop && prop.includes('exp');
				if (isValidProp) return property;
				return `Tree.View ${$.padNumber(ppt.viewBy, 2) + (panel.imgView ? ' Image' : '')}`;
			case false:
				property = panel.imgView ? 'Tree Image Search' : 'Tree Search';
				if (panel.search.txt) return property;
				prop = ppt.get(property);
				isValidProp = prop && prop.includes('exp');
				if (isValidProp) return property;
				return panel.imgView ? 'Tree Image' : 'Tree';
		}
	}

	removed(handleList) {
		let i, j = handleList.Count;
		while (j--) {
			i = this.list.Find(handleList[j]);
			if (i != -1) {
				this.list.RemoveById(i);
				this.libNode.splice(i, 1);
			}
		}
		if (panel.hasFilterActive()) { // Regorxxx <- Multiple filters support | Code cleanup ->
			j = handleList.Count;
			if (this.full_list_need_sort) panel.sort(this.full_list);
			this.full_list_need_sort = false;
			while (j--) {
				i = this.full_list.Find(handleList[j]);
				if (i != -1) this.full_list.RemoveById(i);
			}
		} else this.full_list = this.list.Clone();
		if (panel.search.txt) {
			j = handleList.Count;
			while (j--) {
				i = panel.list.Find(handleList[j]);
				if (i != -1) {
					panel.list.RemoveById(i);
					this.searchNode.splice(i, 1);
				}
			}
			if (!panel.list.Count) {
				pop.clearTree();
				sbar.setRows(0);
				this.none = this.validSearch ? 'Nothing found' : 'Invalid search expression';
				panel.treePaint();
				this.noListUpd = true;
			}
		} else panel.list = this.list;

		if (panel.isStandardSource() && !this.full_list.Count) {
			this.setEmptyText(); // Regorxxx <- Code cleanup ->
		}
	}

	removedFilter(handleList) {
		let j = handleList.Count;
		while (j--) {
			let i = this.list.Find(handleList[j]);
			if (i != -1) {
				this.list.RemoveById(i);
				this.libNode.splice(i, 1);
			}
		}
	}

	removedSearch(handleList) {
		let j = handleList.Count;
		while (j--) {
			let i = panel.list.Find(handleList[j]);
			if (i != -1) {
				panel.list.RemoveById(i);
				this.searchNode.splice(i, 1);
			}
		}
	}

	rootNames(li, search, treeArtToggle, sort) {
		const tree_type = panel.folderView ? 1 : 0;
		let arr = [];
		if (!treeArtToggle || !panel.samePattern) {
			switch (search) {
				case 0:
					if (sort) { panel.sort(this.list, this.filterSort); } // Regorxxx <- Support playlist sorting | Support SORT BY query sorting ->
					li = panel.list = this.list;
					this.libNode = [];
					arr = this.libNode;
					pop.getNowplaying(); // Regorxxx <- Support for stream tag-retrieval ->
					break;
				case 1:
					this.searchNode = [];
					arr = this.searchNode;
					break;
			}
		}

		if (!treeArtToggle || !panel.samePattern) {
			// Regorxxx <- Multiple-playlist flat view | Support SORT BY query sorting | Active/Playing/All playlist source | Multiple-playlist flat view
			const branched = panel.isBranchedPlaylistSource();
			const roots = this.playlistSourceRoot.filter((pls) => pls && pls.count);
			switch (tree_type) {
				case 0: {
					let tfo = FbTitleFormat(panel.view);
					const splitter = panel.markers.splitter;
					if (branched && roots.length) {
						if (panel.search.txt || panel.hasFilterActive()) { // Regorxxx <- Multiple filters support | Code cleanup ->
							let i = 0;
							roots.forEach((root) => {
								(panel.isStreamSupport() ? tfo.EvalWithMetadbsDynamic(root.handleList) : tfo.EvalWithMetadbs(root.handleList)) // Regorxxx <- Support for stream tag-retrieval ->
									.forEach((v) => {
										arr[i] = [root.name, ...v.split(splitter)];
										i++;
									});
							});
						} else {
							let j = 0;
							(panel.isStreamSupport() ? tfo.EvalWithMetadbsDynamic(li) : tfo.EvalWithMetadbs(li)) // Regorxxx <- Support for stream tag-retrieval ->
								.forEach((v, i) => {
									if (j >= roots[0].count) { roots.splice(0, 1); j = 0; }
									arr[i] = [roots[0].name, ...v.split(splitter)];
									j++;
								});
						}
					} else {
						(panel.isStreamSupport() ? tfo.EvalWithMetadbsDynamic(li) : tfo.EvalWithMetadbs(li)) // Regorxxx <- Support for stream tag-retrieval ->
							.forEach((v, i) => arr[i] = v.split(splitter));
					}
					break;
				}
				case 1: {
					if (branched && roots.length) {
						if (panel.search.txt || panel.hasFilterActive()) { // Regorxxx <- Multiple filters support | Code cleanup ->
							let i = 0;
							roots.forEach((root) => {
								root.handleList.GetLibraryRelativePaths().forEach((v) => {
									arr[i] = [roots[0].name, ...(v.length ? v.split('\\') : ['File(s) Not In Library'])];
									i++;
								});
							});
						} else {
							let j = 0;
							li.GetLibraryRelativePaths().forEach((v, i) => {
								if (j >= roots[0].count) { roots.splice(0, 1); j = 0; }
								arr[i] = [roots[0].name, ...(v.length ? v.split('\\') : ['File(s) Not In Library'])];
								j++;
							});
						}
					} else {
						li.GetLibraryRelativePaths().forEach((v, i) => arr[i] = v.length ? v.split('\\') : ['File(s) Not In Library']);
					}
					break;
				}
			}
			// Regorxxx ->
			if (panel.imgView && panel.lines == 2) this.checkLines(arr);
			if (panel.imgView && panel.lines == 2) this.expandArr(arr);
		} else {
			arr = search ? this.searchNode : this.libNode;
			const arrExpanded = arr.length && arr[0][0].includes('^@^');
			if (panel.imgView && panel.lines == 2) this.checkLines(arr, arrExpanded);
			if (panel.imgView) {
				if (panel.lines == 2) {
					if (!arrExpanded) this.expandArr(arr);
				} else if (panel.lines == 1) {
					if (arrExpanded) this.flattenArr(arr);
				}
			} else if (arrExpanded) this.flattenArr(arr);
		}
	}

	rootNodes(lib_update, process) {
		if (!this.list.Count) return;
		this.root = [];
		let i = 0;
		let n = '';
		if (panel.search.txt && (this.upd_search || lib_update === true)) {
			this.validSearch = true;
			this.none = '';
			try {
				// Regorxxx <- RegExp library search | Support for custom TF expression | Support SORT BY query sorting
				const isRegExp = search.isSearchRegExp();
				const tags = isRegExp
					? panel.folderView
						? ['%PATH%']
						: $.getTagsFromTf(panel.view)
					: null;
				const processed = panel.processCustomTf(panel.search.txt);
				const searchText = !isRegExp && this.hasNoSearchOnFilter()
					? stripSort(processed) || 'ALL'
					: panel.search.txt;
				this.searchSort = !isRegExp && this.hasNoSearchOnFilter()
					? getSortObj(processed)
					: null;
				this.searchQueryID = !isRegExp && this.hasNoSearchOnFilter()
					? searchText
					: 'N/A';
				// Regorxxx <- Active/Playing/All playlist source | Multiple-playlist flat view
				if (panel.isBranchedPlaylistSource()) {
					this.playlistSourceRoot.forEach((root) => {
						root.handleList = isRegExp
							? $.applyRegExp(searchText, root.handleList, tags, Object.keys(panel.remap).some((key) => panel.remap[key])) // Regorxxx <- Language remap ->)
							: fb.GetQueryItems(
								root.handleList,
								this.hasNoSearchOnFilter()
									? searchText
									: this.replaceFilterQuerySearch(searchText)
							);
						root.count = root.handleList.Count;
					});
					panel.list = this.playlistSourceRoot.reduce((prev, root) => {
						prev.AddRange(root.handleList);
						return prev;
					}, new FbMetadbHandleList());
				} else {
					panel.list = isRegExp
						? $.applyRegExp(searchText, this.list, tags, Object.keys(panel.remap).some((key) => panel.remap[key])) // Regorxxx <- Language remap ->)
						: fb.GetQueryItems(
							this.getSearchList(searchText) || this.list,
							this.hasNoSearchOnFilter()
								? searchText
								: this.replaceFilterQuerySearch(searchText)
						);
				}
				// Regorxxx ->
				this.searchCache[searchText] = panel.list;
				// Regorxxx ->
			} catch (e) { // eslint-disable-line no-unused-vars
				panel.list = new FbMetadbHandleList();
				this.searchSort = null; // Regorxxx <- Support SORT BY query sorting ->
				this.validSearch = false;
				// Regorxxx <- Active/Playing/All playlist source | Multiple-playlist flat view
				this.playlistSourceRoot.forEach((root) => {
					root.handleList = new FbMetadbHandleList();
					root.count = root.handleList.Count;
				});
				// Regorxxx ->
			}
			// Regorxxx <- Support SORT BY query sorting | Active/Playing/All playlist source | Multiple-playlist flat view
			if (this.searchSort || this.filterSort) {
				if (panel.isBranchedPlaylistSource()) {
					this.playlistSourceRoot.forEach((root) => panel.sort(root.handleList, this.searchSort || this.filterSort));
					panel.list = this.playlistSourceRoot.reduce((prev, root) => {
						prev.AddRange(root.handleList);
						return prev;
					}, new FbMetadbHandleList());
				} else {
					panel.sort(panel.list, this.searchSort || this.filterSort);
				}
			}
			// Regorxxx ->
			if (!panel.list.Count) {
				pop.clearTree();
				sbar.setRows(0);
				this.none = this.validSearch ? 'Nothing found' : 'Invalid search expression';
				panel.treePaint();
				return;
			}
			this.rootNames(panel.list, 1);
			this.node = this.searchNode;
			this.upd_search = false;
		} else if (!panel.search.txt) {
			this.searchQueryID = 'N/A'; // Regorxxx <- Don't update search if possible ->
			this.searchSort = null; // Regorxxx <- Support SORT BY query sorting ->
			panel.list = this.list;
			this.node = this.libNode;
			this.searchNode = [];
			this.searchCache = {};
			// Regorxxx <- Active/Playing/All playlist source | Multiple-playlist flat view
			this.playlistSourceRoot.forEach((root) => {
				root.handleList = root.handleListFull.Clone();
				root.count = root.handleList.Count;
			});
			// Regorxxx ->
		}
		let end = 0;
		let n_o = '#get_node#';
		let nU = '';
		let start = 0;
		let total = panel.list.Count;
		pop.getNowplaying();
		if (ppt.rootNode) {
			this.root[0] = {
				root: 'Root Node',
				nm: panel.rootName,
				sel: false,
				child: [],
				item: this.set(start, total - 1),
				srt: this.sort(panel.rootName)
			};
		} else {
			const bRemap = Object.keys(panel.remap).some((key) => panel.remap[key]); // Regorxxx <- Language remap ->
			this.node.forEach((v, l) => {
				n = v[0];
				if (bRemap) { n = this.remapNodename(n); } // Regorxxx <- Language remap ->
				nU = n.toUpperCase();
				if (nU == n_o) { end = l; }
				else {
					n_o = nU;
					if (i > 0) this.root[i - 1].item = this.set(start, end);
					start = l;
					if (panel.multiPrefix) { n = this.prefixes(n); }
					this.root[i] = {
						nm: n,
						sel: false,
						child: [],
						srt: this.sort(n)
					};
					end = start;
					i++;
				}
			});
			if (i > 0) this.root[i - 1].item = this.set(start, end);
		}
		if (!lib_update) sbar.reset();
		/* Draw tree -> */
		if (!ppt.rootNode || panel.search.txt) { pop.buildTree(this.root, 0, void (0), void (0), void (0), void (0), true); } // Regorxxx <- Active/Playing/All playlist source | Multiple-playlist flat view | Basic playlist manager ->
		if (ppt.rootNode) { pop.branch(this.root[0], true); }
		if (panel.pn_h_auto && !panel.imgView && (panel.init || lib_update) && ppt.pn_h == ppt.pn_h_min && pop.tree[0]) pop.clearChild(pop.tree[0]);
		panel.init = false; // $.trace('initialised in: ' + this.time.Time / 1000 + ' seconds');

		if (lib_update !== 2) this.checkAutoExpand();
		if (lib_update && process) {
			if (!panel.imgView) {
				this.expand.forEach(v => {
					if (v.level == 0) {
						pop.tree.some(w => {
							if (this.match(w, v.a)) {
								pop.branch(w);
								return true;
							}
						});
					} else if (v.level > 0) {
						pop.tree.some(w => {
							if (this.match(w, v.b) && this.match(pop.tree[w.par], v.a)) {
								pop.branch(w);
								return true;
							}
						});
					}
				});
			}
			this.sel.forEach(v => {
				if (v.level == 0) {
					pop.tree.some(w => {
						if (this.match(w, v.a)) { w.sel = true; return w.sel; }
					});
				} else if (v.level == 1) {
					pop.tree.some(w => {
						if (this.match(w, v.a) && this.match(pop.tree[w.par], v.b)) { w.sel = true; return w.sel; }
					});
				} else if (v.level > 1) {
					pop.tree.some(w => {
						if (this.match(w, v.a) && this.match(pop.tree[w.par], v.b) && this.match(pop.tree[pop.tree[w.par].par], v.c)) { w.sel = true; return w.sel; }
					});
				}
			});
			let scr_pos = false;
			this.scr.some((v, h) => {
				if (scr_pos) return true;
				if (v.level == 0) {
					pop.tree.some((w, j) => {
						if (this.match(w, v.a)) {
							sbar.scrollMemory(h, j);
							scr_pos = true;
							return scr_pos;
						}
					});
				} else if (v.level == 1) {
					pop.tree.some((w, j) => {
						if (this.match(w, v.a) && this.match(pop.tree[w.par], v.b)) {
							sbar.scrollMemory(h, j);
							scr_pos = true;
							return scr_pos;
						}
					});
				} else if (v.level > 1) {
					pop.tree.some((w, j) => {
						if (this.match(w, v.a) && this.match(pop.tree[w.par], v.b) && this.match(pop.tree[pop.tree[w.par].par], v.c)) {
							sbar.scrollMemory(h, j);
							scr_pos = true;
							return scr_pos;
						}
					});
				}
			});
			if (!scr_pos) {
				sbar.reset();
				panel.treePaint();
			}
		} else this.treeState(false, ppt.rememberTree);
		if (panel.imgView && total) img.load();
		if (lib_update && !process) {
			sbar.reset();
			panel.treePaint();
		}
	}

	set(start, end) {
		return [{
			start: start,
			end: end,
			count: end - start + 1
		}];
	}

	// Regorxxx <- Queue source | Auto-DJ source | Code cleanup | Search mode
	setEmptyText() {
		if (panel.isSearchLikeSource()) {
			this.empty = panel.search.txt === ''
				? 'Nothing found\n\n'
				: panel.isFixedPlaylistSource() || panel.isLibrarySource()
					? (panel.isFixedPlaylistSource() ? 'Nothing found\n\n' : (!this.list.Count && this.v2_init ? 'Loading...\n\n' : 'Nothing to show\n\nClick here to configure the media library'))
					: panel.isQueueLikeSource()
						? 'Empty ' + (panel.isAutoDjSource() ? 'Auto-DJ' : 'playback') + ' queue'
						: 'Nothing received';
		} else {
			this.empty = panel.isFixedPlaylistSource() || panel.isLibrarySource()
				? (panel.isFixedPlaylistSource() ? 'Nothing found\n\n' : (!this.list.Count && this.v2_init ? 'Loading...\n\n' : 'Nothing to show\n\nClick here to configure the media library'))
				: panel.isQueueLikeSource()
					? 'Empty ' + (panel.isAutoDjSource() ? 'Auto-DJ' : 'playback') + ' queue'
					: 'Nothing received';
		}
	}
	// Regorxxx ->

	setMemory(i) {
		const o = ['rememberTree', 'rememberView'][i];
		ppt[o] = ppt[o] ? 0 : 1;
		this.checkView();
		this.logTree();
	}

	setNodes() {
		if (panel.imgView && ppt.albumArtNodeCollage) { img.clearCache(); } // Regorxxx <- Branch collage art ->
		// Regorxxx <- Search mode
		if (panel.isSearchLikeSource() && !panel.search.txt) {
			ppt.set(this.rememberViewProp(), JSON.stringify({}));
			this.checkView();
			this.logFilter();
			this.readTreeState(true);
			pop.clearTree();
			sbar.setRows(0);
			panel.list = new FbMetadbHandleList();
			this.none = 'Nothing found';
			this.treeState(false, ppt.rememberTree);
			return;
		}
		// Regorxxx ->
		if (panel.search.txt == '' && ppt.rememberPreSearch) {
			ppt.set(this.rememberViewProp(), JSON.stringify({}));
			this.checkView();
			this.logFilter();
			this.readTreeState(true);
			this.rootNodes(ppt.rememberTree, ppt.process);
			this.treeState(false, ppt.rememberTree);
		} else {
			this.treeState(false, ppt.rememberTree);
			this.rootNodes();
		}
	}

	sort(name) {
		name = panel.cleanMarkers(name, true); // Regorxxx <- Code cleanup ->
		return [name, name, name, false];
	}

	sortByLevel(data) {
		data.sort((a, b) => Number.parseFloat(a.level) - Number.parseFloat(b.level));
		return data;
	}

	// Regorxxx <- Code cleanup | Improve repainting
	treeState(reset, state, handleList, handleType) {
		if (!state) { return false; }
		panel.searchPaint();
		panel.treePaint();
		ppt.process = false;
		if (!reset) { this.logTree(); }
		if (ppt.rememberTree && state === true) { return true; }
		if (handleType == 3) {
			this.getLibrary(true);
			this.rootNodes(true, true);
		} else if (handleList) {
			this.updateLibrary(handleList, handleType);
		} else {
			this.getLibrary();
			this.rootNodes(true, true);
		}
	}
	// Regorxxx ->

	updateLibrary(handleList, handleType) {
		if (!this.initialised || this.list.Count != this.libNode.length) return;
		this.noListUpd = false;
		switch (handleType) {
			case 0: {
				let origList = this.list.Clone();
				origList.Sort();
				handleList.Sort();
				handleList.MakeDifference(origList);
				if (handleList.Count) this.added(handleList);
				if (this.noListUpd) break;
				if (ui.w < 1 || !window.IsVisible) this.upd = 2;
				else this.lib_update();
				break;
			}
			case 1: {
				// check for changes to items; any change updates all
				const isMainChanged = this.isMainChanged(handleList);
				if (isMainChanged) {
					this.removed(handleList);
					this.added(handleList);
					if (ui.w < 1 || !window.IsVisible) this.upd = 2;
					else this.lib_update(isMainChanged);
					break;
				}
				// filter: check if not done
				if (this.hasFilterQueryNoSearch()) { // Regorxxx <- Code cleanup | Support SORT BY query sorting ->
					let newFilterItems = $.query(handleList, this.filterQuery);
					let origFilter = this.list.Clone();
					// addns
					origFilter.Sort();
					newFilterItems.Sort();
					newFilterItems.MakeDifference(origFilter);
					if (newFilterItems.Count) this.addedFilter(newFilterItems);
					// removals
					let removeFilterItems = handleList.Clone();
					removeFilterItems.Sort();
					removeFilterItems.MakeIntersection(origFilter); // handles in this.list
					let handlesInFilter = $.query(removeFilterItems, this.filterQuery); // handles in this.list & filter
					handlesInFilter.Sort();
					removeFilterItems.MakeDifference(handlesInFilter); // handles to remove
					if (removeFilterItems.Count) this.removedFilter(removeFilterItems);
					if (newFilterItems.Count || removeFilterItems.Count) {
						if (!panel.search.txt) panel.list = this.list;
						if (ui.w < 1 || !window.IsVisible) this.upd = 2;
						else this.lib_update();
					}
				}
				if (panel.search.txt) { // search: check if not done
					let handlesInSearch = new FbMetadbHandleList();
					let newSearchItems = new FbMetadbHandleList();
					let origSearch = panel.list.Clone();
					// addns
					this.validSearch = true;
					try {
						// Regorxxx <- RegExp library search | Support for custom TF expression | Support SORT BY query sorting
						const isRegExp = search.isSearchRegExp();
						const tags = isRegExp
							? panel.folderView
								? ['%PATH%']
								: $.getTagsFromTf(panel.view)
							: null;
						const processed = panel.processCustomTf(panel.search.txt);
						const searchText = !isRegExp && this.hasNoSearchOnFilter()
							? stripSort(processed) || 'ALL'
							: panel.search.txt;
						this.searchSort = !isRegExp && this.hasNoSearchOnFilter()
							? getSortObj(processed)
							: null;
						this.searchQueryID = !isRegExp && this.hasNoSearchOnFilter()
							? searchText
							: 'N/A';
						newSearchItems = isRegExp
							? $.applyRegExp(searchText, handleList, tags, Object.keys(panel.remap).some((key) => panel.remap[key])) // Regorxxx <- Language remap ->)
							: fb.GetQueryItems(
								handleList,
								this.hasNoSearchOnFilter()
									? searchText
									: this.replaceFilterQuerySearch(searchText)
							);
						// Regorxxx ->
					} catch (e) { // eslint-disable-line no-unused-vars
						this.validSearch = false;
						this.searchSort = null; // Regorxxx <- Support SORT BY query sorting ->
					}
					origSearch.Sort();
					newSearchItems.Sort();
					if (panel.hasFilterActive()) { // Regorxxx <- Multiple filters support | Code cleanup ->
						let newFilt = this.list.Clone();
						newFilt.Sort();
						newSearchItems.MakeIntersection(newFilt);
					}
					newSearchItems.MakeDifference(origSearch);
					if (newSearchItems.Count) this.addedSearch(newSearchItems);
					// removals
					let removeSearchItems = handleList.Clone();
					removeSearchItems.Sort();
					removeSearchItems.MakeIntersection(origSearch); // handles in origSearch (present in any filter)
					this.validSearch = true;
					try {
						// Regorxxx <- RegExp library search | Support for custom TF expression | Support SORT BY query sorting
						const isRegExp = search.isSearchRegExp();
						const tags = isRegExp
							? panel.folderView
								? ['%PATH%']
								: $.getTagsFromTf(panel.view)
							: null;
						const processed = panel.processCustomTf(panel.search.txt);
						const searchText = !isRegExp && this.hasNoSearchOnFilter()
							? stripSort(processed) || 'ALL'
							: panel.search.txt;
						this.searchSort = !isRegExp && this.hasNoSearchOnFilter()
							? getSortObj(processed)
							: null;
						this.searchQueryID = !isRegExp && this.hasNoSearchOnFilter()
							? searchText
							: 'N/A';
						handlesInSearch = isRegExp
							? $.applyRegExp(searchText, removeSearchItems, tags, Object.keys(panel.remap).some((key) => panel.remap[key])) // Regorxxx <- Language remap ->)
							: fb.GetQueryItems(
								removeSearchItems,
								this.hasNoSearchOnFilter()
									? searchText
									: this.replaceFilterQuerySearch(searchText)
							);
						// Regorxxx ->
					} catch (e) { // eslint-disable-line no-unused-vars
						this.validSearch = false;
						this.searchSort = null; // Regorxxx <- Support SORT BY query sorting ->
					}
					handlesInSearch.Sort();
					removeSearchItems.MakeDifference(handlesInSearch); // handles to remove
					if (removeSearchItems.Count) this.removedSearch(removeSearchItems);
					if (newSearchItems.Count || removeSearchItems.Count) {
						if (!panel.list.Count) {
							pop.clearTree();
							sbar.setRows(0);
							this.none = this.validSearch ? 'Nothing found' : 'Invalid search expression';
							panel.treePaint();
							break;
						}
						if (ui.w < 1 || !window.IsVisible) this.upd = 2;
						else this.lib_update();
					}
				} else {
					this.searchQueryID = 'N/A'; // Regorxxx <- Don't update search if possible ->
					this.searchSort = null; // Regorxxx <- Support SORT BY query sorting ->
				}
				break;
			}
			case 2:
				this.removed(handleList);
				if (this.noListUpd) break;
				if (ui.w < 1 || !window.IsVisible) this.upd = 2;
				else this.lib_update();
				break;
		}
	}

	// Regorxxx <- Internal cache of views
	setViewCache(id) {
		if (!this.viewCache) { this.viewCache = {}; }
		this.viewCache[id] = { lib: {}, pop: {}, panel: {}, ppt: {}, source: panel.isFixedPlaylistSource() ? -1 : ppt.libSource };
		const filterKeys = new Set(['autoExpandLimit', 'lib_update', 'playlist_update', 'search', 'search500', 'treeState100']);
		Object.keys(this).filter((k) => !filterKeys.has(k) && typeof k !== 'function')
			.forEach((key) => this.viewCache[id].lib[key] = this[key]);
		['childCount', 'clicked_on', 'cur', 'cur_ix', 'expandedTracks', 'id', 'last_sel', 'lastSelMul', 'nd', 'rows', 'sel_items', 'selList', 'tree']
			.forEach((key) => this.viewCache[id].pop[key] = pop[key]);
		['curPattern', 'list', 'tree', 'pos', 'paint_y', 'rootName', 'sortBy', 'search', 'sourceName', 'viewName']
			.forEach((key) => this.viewCache[id].panel[key] = panel[key]);
		['treeViewBy', 'albumArtViewBy']
			.forEach((key) => this.viewCache[id].ppt[key] = ppt[key]);
	}

	getViewCache(id, bDelete = true) {
		if (this.hasViewCache(id)) {
			const filterKeys = new Set(['autoExpandLimit', 'lib_update', 'playlist_update', 'search', 'search500', 'treeState100']);
			Object.keys(this).filter((k) => !filterKeys.has(k) && typeof k !== 'function')
				.forEach((key) => this[key] = this.viewCache[id].lib[key]);
			['childCount', 'clicked_on', 'cur', 'cur_ix', 'expandedTracks', 'id', 'last_sel', 'lastSelMul', 'nd', 'rows', 'sel_items', 'selList', 'tree']
				.forEach((key) => pop[key] = this.viewCache[id].pop[key]);
			['curPattern', 'list', 'tree', 'pos', 'paint_y', 'rootName', 'sortBy', 'search', 'sourceName', 'viewName']
				.forEach((key) => panel[key] = this.viewCache[id].panel[key]);
			['treeViewBy', 'albumArtViewBy']
				.forEach((key) => ppt[key] = this.viewCache[id].ppt[key]);
			if (bDelete) { delete this.viewCache[id]; }
			// Reset other settings
			pop.tree.forEach(v => {
				v.id = '';
				v.count = ''; // has to reset parentheses if stats change off/on
				delete v.statistics;
				delete v._statistics;
			});
			pop.clearCache(); // Regorxxx <- Code cleanup ->
			sbar.setRows(pop.tree.length);
			pop.getNowplaying();
			return true;
		}
		return false;
	}

	getViewCacheBySource(source, bDelete = true) {
		if (this.viewCache) {
			const sources = new Set(Array.isArray(source) ? source : [source]);
			for (let id in this.viewCache) {
				if (sources.has(this.viewCache[id].source)) {
					return this.getViewCache(id, bDelete);
				}
			}
		}
		return false;
	}

	hasViewCache(id) {
		return this.viewCache && !!this.viewCache[id];
	}

	flushViewCache(source) {
		let bDone = false;
		if (this.viewCache) {
			const sources = new Set(Array.isArray(source) ? source : [source]);
			for (let id in this.viewCache) {
				if (sources.has(this.viewCache[id].source)) {
					delete this.viewCache[id];
					bDone = true;
				}
			}
		}
		return bDone;
	}
	// Regorxxx ->

	// Regorxxx <- Active/Playing/All playlist source | Code cleanup
	playingPlaylistNeedsUpdate(plsIdx) {
		return !isArrayEqual(this.playlistSourceIdx, [plsIdx]);
	}
	// Regorxxx ->

	// Regorxxx <- Support for stream tag-retrieval
	updateStream() {
		this.playlist_update(plman.PlayingPlaylist);
		this.flushViewCache([0]); // Regorxxx <- Internal cache of views ->
	}
	// Regorxxx ->

	// Regorxxx <- Language remap
	remapNodename(name) {
		if (panel.remap.language) {
			name = name.replace(
				panel.markers.group.remapRe,
				(match, p1, p2, p3) => (p1 || '') + p2.split(panel.markers.metaSep).map((code) => Language.getIsoLanguage(code)).join(panel.markers.metaSep) + (p3 || '')
			);
		}
		return name;
	}
	// Regorxxx ->
}