'use strict';
//14/12/26

/* global ui:readable, panel:readable, ppt:readable, lib:readable, pop:readable, but:readable, img:readable, search:readable, $:readable, men:readable, vk:readable, folders:readable, sync:readable, tooltip:readable, sbar:readable, explorer:readable */
/* global isArrayEqual:readable */
/* global _isFile:readable */
/* global getLocks:readable, movePlaylistSelection:readable, getPlaylistSelectedIndexes:readable */
/* global dropEffect:readable */
/* global dropMask:readable, VK_SHIFT:readable, VK_CONTROL:readable */
/* global globSettings:readable */
/* global extendGR:readable */

addEventListener('on_colours_changed', (keepCache) => {
	ui.getColours();
	if (panel.colMarker) {
		panel.getFields(ppt.viewBy, ppt.filterBy);
		if (lib) {
			lib.getLibrary();
			if (!panel.isSearchLikeSource() || panel.search.txt) { lib.rootNodes(true, true); } // Regorxxx <- Search mode ->
		}
	}
	sbar.setCol();
	pop.createImages();
	but.createImages();
	if (!keepCache) img.clearCache();
	img.createMasks(); // Regorxxx <- Code Cleanup ->
	img.createImages(); // Regorxxx <- Fix img frame for root images (hover effect) ->
	but.refresh(true);
	sbar.resetAuto();
	ui.createImages();
	if (!ppt.themed) { ui.blurReset(); }
	window.Repaint();
});

addEventListener('on_font_changed', () => {
	sbar.logScroll();
	pop.deactivateTooltip();
	ui.getFont();
	panel.on_size(true);
	if (ui.style.topBarShow || ppt.sbarShow) but.refresh(true);
	sbar.resetAuto();
	window.Repaint();
	sbar.setScroll();
});

addEventListener('on_char', (code) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	pop.on_char(code);
	find.on_char(code);
	if (!ppt.searchShow) { return; }
	search.on_char(code);
});

addEventListener('on_focus', (is_focused) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	panel.on_focus(is_focused); // Regorxxx <- Code cleanup | Disable shortcuts for input boxes ->
	pop.on_focus(is_focused);
});

addEventListener('on_get_album_art_done', (handle, art_id, image, image_path) => {
	ui.on_get_album_art_done(handle, image, image_path);
});

addEventListener('on_item_focus_change', (playlistIndex) => {
	lib.checkFilter('selection'); // Regorxxx <- Improve filter checking based on events | Search text also triggers updates to filtering | Expand TF support on view patterns ->
	if (pop.setFocus) { pop.setFocus = false; }
	else if (ppt.followPlaylistFocus && isArrayEqual(panel.getPlaylistSource(), [playlistIndex])) { // Regorxxx <- Active/Playing/All playlist source ->
		setSelection(fb.GetFocusItem());
	}
	ui.focus_changed();
});

addEventListener('on_key_down', (vkey) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	pop.on_key_down(vkey);
	img.on_key_down(vkey);
	find.on_key_down(vkey); // Regorxxx <- Up/down navigation during quicksearch ->
	if (ppt.filterShow && ppt.multiBtnShow && !panel.search.active && !find.jSearch && (vkey === VK_SHIFT || vkey === VK_CONTROL)) { but.multiBtnKeyDown(vkey); } // Regorxxx <- Filter / View / Source button ->
	if (!ppt.searchShow) { return; }
	search.on_key_down(vkey);
});

addEventListener('on_key_up', (vkey) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	img.on_key_up(vkey);
	if (ppt.filterShow && !panel.search.active && (vkey === VK_SHIFT || vkey === VK_CONTROL)) { but.multiBtnKeyUp(); } // Regorxxx <- Filter / View / Source button ->
	if (!ppt.searchShow) { return; }
	search.on_key_up(vkey);
});

addEventListener('on_library_items_added', (handleList) => {
	if (panel.isPanelSource() || panel.isQueueLikeSource() || panel.isFileExplorerSource()) { return; } // Regorxxx <- Queue source | Auto-DJ source | File explorer mode ->
	if (lib.v2_init) {
		lib.v2_init = false;
		if (ui.w < 1 || !window.IsVisible) return;
		lib.initialise(handleList, true); // Regorxxx <- Don't create cache playlists if possible
		return;
	}
	if (!ppt.libAutoSync || panel.isPlaylistSource()) return;
	lib.treeState(false, 2, handleList, 0);
	lib.flushViewCache([1]); // Regorxxx <- Internal cache of views ->
});

addEventListener('on_library_items_removed', (handleList) => {
	if (!ppt.libAutoSync || panel.isPlaylistSource() || panel.isQueueLikeSource() || panel.isFileExplorerSource()) { return; } // Regorxxx <- Queue source | Auto-DJ source | File explorer mode ->
	if (panel.isPanelSource()) {
		const libList = lib.list.Clone();
		libList.Sort();
		handleList.Sort();
		handleList.MakeIntersection(libList);
	}
	lib.treeState(false, 2, handleList, 2);
	lib.flushViewCache([1]); // Regorxxx <- Internal cache of views ->
});

addEventListener('on_library_items_changed', (handleList) => {
	if (!ppt.libAutoSync || panel.isPlaylistSource() || panel.isQueueLikeSource() || panel.isFileExplorerSource()) { return; } // Regorxxx <- Queue source | Auto-DJ source | File explorer mode ->
	if (panel.isPanelSource()) {
		const libList = lib.list.Clone();
		libList.Sort();
		handleList.Sort();
		handleList.MakeIntersection(libList);
	}
	lib.treeState(false, 2, handleList, 1);
	lib.flushViewCache([1]); // Regorxxx <- Internal cache of views ->
});

addEventListener('on_main_menu', (index) => {
	pop.on_main_menu(index);
});

addEventListener('on_metadb_changed', (handleList, isDatabase) => {
	if (isDatabase && !panel.statistics && !pop.statisticsShow || lib.list.Count != lib.libNode.length || panel.isFileExplorerSource()) { return; } // Regorxxx <- Update stats on tag change | File explorer mode ->
	if (panel.isPlaylistSource()) {
		handleList.Convert().some(h => {
			const i = lib.full_list.Find(h);
			if (i != -1) {
				const isMainChanged = lib.isMainChanged(handleList);
				if (isMainChanged) {
					lib.treeState(false, 2);
					lib.flushViewCache([1]); // Regorxxx <- Internal cache of views ->
				}
				ui.focus_changed();
				return true;
			}
		});
	}
});

// Regorxxx <- Support for stream tag-retrieval
addEventListener('on_playback_dynamic_info_track', () => {
	if (lib.list.Count != lib.libNode.length || panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	if (panel.isStreamSupport()) { lib.updateStream(); }
});
// Regorxxx ->

addEventListener('on_mouse_lbtn_dblclk', (x, y) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	but.lbtn_dn(x, y);
	if (ppt.searchShow) { search.lbtn_dblclk(x, y); }
	pop.lbtn_dblclk(x, y);
	but.lbtn_dblclk(x, y); // Regorxxx <- Double click scrollbar
	sbar.lbtn_dblclk(x, y);
});

addEventListener('on_mouse_lbtn_down', (x, y) => {
	if (ppt.touchControl) panel.last_pressed_coord = {
		x: x,
		y: y
	};
	if (ui.style.topBarShow || ppt.sbarShow) but.lbtn_dn(x, y);
	if (ppt.searchShow) { search.lbtn_dn(x, y); }
	pop.lbtn_dn(x, y);
	sbar.lbtn_dn(x, y);
	ui.sz.y_start = y;
});

addEventListener('on_mouse_lbtn_up', (x, y) => {
	pop.lbtn_up(x, y);
	if (ppt.searchShow) { search.lbtn_up(); }
	but.lbtn_up(x, y);
	sbar.lbtn_up();
});

addEventListener('on_mouse_leave', () => {
	if (ui.style.topBarShow || ppt.sbarShow) { but.leave(); }
	sbar.leave();
	pop.leave();
});

addEventListener('on_mouse_mbtn_dblclk', (x, y, mask) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	pop.mbtnDblClickOrAltDblClick(x, y, mask, 'mbtn');
});

addEventListener('on_mouse_mbtn_down', (x, y) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	pop.mbtn_dn(x, y);
});

addEventListener('on_mouse_mbtn_up', (x, y, mask) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	// hacks at default settings blocks on_mouse_mbtn_up, at least in windows; workaround configure hacks: main window > move with > caption only & ensure pseudo-caption doesn't overlap buttons
	pop.mbtnUpOrAltClickUp(x, y, mask, 'mbtn');
});

addEventListener('on_mouse_move', (x, y) => {
	if (panel.m.x == x && panel.m.y == y) { return; }
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	pop.hand = false;
	if (ui.style.topBarShow || ppt.sbarShow) { but.move(x, y); }
	if (ppt.searchShow) { search.move(x, y); }
	pop.move(x, y);
	pop.dragDrop(x, y);
	sbar.move(x, y);
	ui.zoomDrag(x, y);
	panel.m.x = x;
	panel.m.y = y;
});

addEventListener('on_mouse_rbtn_up', (x, y) => {
	if (panel.isFileExplorerSource()) { return true; } // Regorxxx <- File explorer mode ->
	if (y < panel.search.h && x > panel.search.x && x < panel.search.x + panel.search.w) {
		if (ppt.searchShow) { search.rbtn_up(x, y); }
	} else {
		but.rbtn_up(x, y) || men.rbtn_up(x, y);
	}
	return true;
});

addEventListener('on_mouse_wheel', (step) => {
	pop.deactivateTooltip();
	if (vk.k('zoom')) { ui.wheel(step); }
	else { sbar.wheel(step); }
});

addEventListener('on_notify_data', (name, info) => {
	if (panel.isPanelSource() && name != 'bio_imgChange') {
		const panelSelectionPlaylists = ppt.panelSelectionPlaylist.split('|');
		// Regorxxx <- Merge multiple panel sources
		if (ppt.libSourceChained && panelSelectionPlaylists.length > 1) {
			// Note this doesn't survive after panel reload, so source selections must be re-sent
			if (!lib.listPerSource) { lib.listPerSource = {}; }
			panelSelectionPlaylists.forEach(v => {
				if (name === v) {
					lib.listPerSource[v] = new FbMetadbHandleList(info);
					lib.listPerSource[v].Sort();
				}
			});
		}
		// Regorxxx ->
		panelSelectionPlaylists.some(v => {
			if (name === v) {
				// Regorxxx <- Merge multiple panel sources
				if (ppt.libSourceChained && panelSelectionPlaylists.length > 1) {
					lib.list = new FbMetadbHandleList();
					Object.values(lib.listPerSource).forEach((handleList) => lib.list.MakeUnion(handleList));
				} else {
					lib.list = new FbMetadbHandleList(info);
				}
				// Regorxxx ->
				if ($.equalHandles(lib.list.Convert(), lib.full_list.Convert())) return;
				lib.full_list = lib.list.Clone();
				ppt.lastPanelSelectionPlaylist = `${v} Cache`;
				// Regorxxx <- Don't create cache playlists if possible
				if (ppt.panelInternalCache) {
					if (lib.list.SaveAs) {
						$.buildPth(folders.dataPackage + 'librarytreeSel\\');
						lib.list.SaveAs(folders.dataPackage + 'librarytreeSel\\' + ppt.lastPanelSelectionPlaylist + '.fpl');
					}
				} else {
					const pln = plman.FindOrCreatePlaylist(ppt.lastPanelSelectionPlaylist, false);
					plman.ClearPlaylist(pln);
					plman.InsertPlaylistItems(pln, 0, lib.list);
				}
				if (!lib.initialised && ppt.panelInternalCache) { lib.initialise(lib.full_list); }
				else {
					lib.searchCache = {};
					pop.clearTree();
					pop.clearCache(); // Regorxxx <- Code cleanup ->
					lib.treeState(false, 2, null, 3);
					ui.expandHandle = lib.list.Count ? lib.list[0] : null;
					ui.on_playback_new_track();
					lib.treeState(false, ppt.rememberTree);
					if (ppt.libSourceChained) { pop.notifySelection(lib.list); } // Regorxxx <- Chained facets updates.
				}
				// Regorxxx ->
			}
		});
	}

	const art = img.getArtSchema();
	const artShowId = [0, 4, 5].find((id) => name === window.ScriptInfo.Name + ': ' + art[id].showMenu.toLowerCase());
	switch (name) {
		case '!!.tags update':
			lib.treeState(false, 2);
			break;
		case 'newThemeColours':
			if (!ppt.themed) { break; }
			ppt.theme = info.theme;
			ppt.themeBgImage = info.themeBgImage;
			ppt.themeColour = info.themeColour;
			on_colours_changed(true);
			break;
		case 'Sync col': {
			if (!ppt.themed) { break; }
			const themeLight = ppt.themeLight;
			if (themeLight != info.themeLight) {
				ppt.themeLight = info.themeLight;
				on_colours_changed(true);
			}
			break;
		}
		case 'Sync image':
			if (!ppt.themed) { break; }
			sync.image(new GdiBitmap(info.image), info.id);
			break;
		// Regorxxx <- Don't create cache playlists if possible
		case window.ScriptInfo.Name + ': ask selection': {
			if (!info.includes(window.Name)) { break; }
			pop.notifySelection();
			break;
		}
		// Regorxxx ->
		// Regorxxx <- External integration
		case window.ScriptInfo.Name + ': set external panel name':
		case 'Scripts: set external panel name': {
			switch (info.scriptName) {
				case 'Infinity-Tools-SMP': {
					if (info.source && info.source !== window.ID) { break; }
					const names = ['Music Map Customizable', 'Music Map Basic'];
					if (!info.subScripts || names.every((name) => !info.subScripts.includes(name))) { break; }
					if (!panel.integration[info.scriptName] || !panel.integration[info.scriptName].length) {
						panel.integration[info.scriptName] = [{ ...info }];
					}
				}
			}
			break;
		}
		case window.ScriptInfo.Name + ': new':
		case window.ScriptInfo.Name + ': insert':
		case window.ScriptInfo.Name + ': add': {
			if (info && info.window && !info.window.includes(window.Name)) { break; }
			pop.getTreeSel();
			if (!pop.sel_items.length) { break; }
			if (name === window.ScriptInfo.Name + ': New') { pop.sendToNewPlaylist(); }
			else { pop.load({ bAddToPls: true, bAutoPlay: false, bUseDefaultPls: false, bInsertToPls: name === window.ScriptInfo.Name + ': Insert' }); }
			break;
		}
		case window.ScriptInfo.Name + ': show now playing': {
			if (info && info.window && !info.window.includes(window.Name)) { break; }
			pop.nowPlayingShow();
			break;
		}
		case window.ScriptInfo.Name + ': show handle': {
			if (!info || !info.handle) { break; }
			if (info.window && !info.window.includes(window.Name)) { break; }
			const item = panel.list.Find(info.handle);
			if (item !== -1) { pop.selShow(item); }
			break;
		}
		case window.ScriptInfo.Name + ': switch show art':
		case window.ScriptInfo.Name + ': show art':
		case window.ScriptInfo.Name + ': show tree': {
			if (info && info.window && !info.window.includes(window.Name)) { break; }
			if (name === window.ScriptInfo.Name + ': show album art' && panel.imgView) { break; }
			if (name === window.ScriptInfo.Name + ': show tree' && !panel.imgView) { break; }
			men.setPlaylist(4);
			break;
		}
		case window.ScriptInfo.Name + ': switch show artists / albums': {
			if (info && info.window && !info.window.includes(window.Name)) { break; }
			if (!panel.imgView && info && info.forceShowArt) { men.setPlaylist(4); }
			const switchArtArr = img.getArtSwitchTypes(ppt.artId);
			ppt.artId = switchArtArr[0].idx;
			men.setPlaylist(5);
			break;
		}
		case window.ScriptInfo.Name + ': cycle show art type': {
			if (info && info.window && !info.window.includes(window.Name)) { break; }
			if (!panel.imgView && info && info.forceShowArt) { men.setPlaylist(4); }
			const types = img.getArtShowTypes();
			ppt.artId = types.rotate(types.findIndex((t) => t.idx === ppt.artId) + 1)[0].idx;
			men.setPlaylist(5);
			break;
		}
		case artShowId !== -1: { // Front | Artist | TF
			if (info && info.window && !info.window.includes(window.Name)) { break; }
			if (!panel.imgView && info && info.forceShowArt) { men.setPlaylist(4); }
			if (artShowId === ppt.artId) { break; }
			ppt.artId = artShowId;
			men.setPlaylist(5);
			break;
		}
		case window.ScriptInfo.Name + ': switch art type': {
			if (info && info.window && !info.window.includes(window.Name)) { break; }
			if (!panel.imgView && info && info.forceShowArt) { men.setPlaylist(4); }
			let idx = -1;
			const artTypes = art.map((a) => a.type);
			if (typeof info.artType !== 'undefined') { idx = artTypes.findIndex((t) => t.toLowerCase() === info.artType.toLowerCase()); }
			else if (typeof info.artIdx !== 'undefined' && info.artIdx >= -1 && info.artIdx < artTypes.length) {
				if (info.artIdx === -1) { idx = 0; }
				else { idx = info.artIdx; }
			}
			if (idx !== -1) { men.setAlbumartType(idx); }
			break;
		}
		case window.ScriptInfo.Name + ': cycle art type': {
			if (info && info.window && !info.window.includes(window.Name)) { break; }
			if (!panel.imgView && info && info.forceShowArt) { men.setPlaylist(4); }
			const idx = art.rotate(art.findIndex((t) => t.idx === ppt.artId) + 1)[0].idx;
			men.setAlbumartType(idx);
			break;
		}
		case window.ScriptInfo.Name + ': collapse all': {
			if (info && info.window && !info.window.includes(window.Name)) { break; }
			men.setTreeState(0);
			break;
		}
		case window.ScriptInfo.Name + ': quicksearch': {
			if (!info || !info.search) { break; }
			if (info.window && !info.window.includes(window.Name)) { break; }
			info.search.split('').forEach((s) => on_char(s.codePointAt(0)));
			break;
		}
		case window.ScriptInfo.Name + ': search': {
			if (!ppt.searchShow && !panel.isSearchLikeSource()) { break; }
			if (!info || !info.search) { break; }
			if (info.window && !info.window.includes(window.Name)) { break; }
			if (!Object.hasOwn(info, 'clear') || info.clear) { search.clear(); }
			info.search.split('').forEach((s) => search.on_char(s.codePointAt(0), true));
			if (!Object.hasOwn(info, 'enter') || info.enter) { search.on_char(vk.enter); }
			break;
		}
		case window.ScriptInfo.Name + ': search clear': {
			if (!ppt.searchShow && !panel.isSearchLikeSource()) { break; }
			if (info.window && !info.window.includes(window.Name)) { break; }
			search.clear();
			break;
		}
		case window.ScriptInfo.Name + ': search focus': {
			if (!ppt.searchShow) { break; }
			if (info.window && !info.window.includes(window.Name)) { break; }
			if (pop.is_focused) { search.focus(); }
			break;
		}
		case window.ScriptInfo.Name + ': switch view': {
			if (info.window && !info.window.includes(window.Name)) { break; }
			let idx = -1;
			if (typeof info.viewName !== 'undefined') {
				const name = info.viewName.trim().toLowerCase();
				idx = panel.grp.findIndex((v) => panel.cleanDisplay(v.name.toLowerCase()) === name);
				if (idx === -1) { panel.menu.findIndex(v => v.name.toLowerCase() === name); } // Regorxxx <- Allow hidden display on filters/views ->
			} else if (typeof info.viewIdx !== 'undefined' && info.viewIdx >= -1 && info.viewIdx < panel.grp.length) {
				if (info.viewIdx === -1) { idx = panel.grp.length - 1; }
				else if (panel.grp[info.viewIdx].name !== 'separator') { idx = info.viewIdx; }
			}
			if (idx !== -1) { men.setView(idx, { bSkipPresets: !!info.skipPresets || !ppt.presetRulesOnNotifyUse }); } // Regorxxx <- Preset rules ->
			break;
		}
		case window.ScriptInfo.Name + ': switch filter': {
			if (info.window && !info.window.includes(window.Name)) { break; }
			let idx = -1;
			if (typeof info.filterName !== 'undefined') {
				const name = info.filterName.trim().toLowerCase();
				idx = panel.dialogFiltGrps.findIndex((v) => panel.cleanDisplay(v.name.toLowerCase()) === name);
				if (idx === -1) { panel.filter.menu.findIndex(v => v.name.toLowerCase() === name); }  // Regorxxx <- Allow hidden display on filters/views ->
			} else if (typeof info.filterIdx !== 'undefined' && info.filterIdx >= -1 && info.filterIdx < panel.dialogFiltGrps.length) {
				if (info.filterIdx === -1) { idx = 0; }
				else if (panel.dialogFiltGrps[info.filterIdx].name !== 'separator') { idx = info.filterIdx; }
			}
			const bSkipPresets = !!info.skipPresets || !ppt.presetRulesOnNotifyUse;
			if (bSkipPresets) { ppt.toggle('presetRulesOnFilterUse'); }
			if (idx !== -1) { panel.setFilter(idx); }
			if (bSkipPresets) { ppt.toggle('presetRulesOnFilterUse'); }
			break;
		}
		case window.ScriptInfo.Name + ': switch source': {
			if (info.window && !info.window.includes(window.Name)) { break; }
			let idx = -1;
			let plsIdx = [];
			// Source type
			const typeCleanRe = /(playlist|panel)(s|\(s\))/i;
			const types = men.sourceTypes().map((st) => st.toLowerCase().replace(typeCleanRe, '$1'));
			if (typeof info.sourceName !== 'undefined') {
				const sourceName = info.sourceName.toLowerCase().replace(typeCleanRe, '$1');
				idx = types.indexOf(sourceName);
			} else if (typeof info.sourceIdx !== 'undefined' && info.sourceIdx >= -1 && info.sourceIdx < types.length) {
				if (info.sourceIdx === -1) { idx = 0; }
				else { idx = info.sourceIdx; }
			}
			// Panels
			if (idx === 1 && typeof info.sourcePanel !== 'undefined') {
				ppt.panelSelectionPlaylist = info.sourcePanel;
			}
			// Playlists
			if (idx === 2) {
				if (typeof info.sourcePlaylistName !== 'undefined') {
					info.sourcePlaylistName.split('|')
						.forEach((name) => plsIdx.push(plman.FindOrCreatePlaylist(name)));
				} else if (typeof info.sourcePlaylistIdx !== 'undefined') {
					if (Array.isArray(info.sourcePlaylistIdx)) {
						info.sourcePlaylistIdx.forEach((idx) => {
							if (idx > -1 && idx < plman.PlaylistCount) { plsIdx.push(idx); }
						});
					} else if (info.sourcePlaylistIdx > -1 && info.sourcePlaylistIdx < plman.PlaylistCount) {
						plsIdx.push(info.sourcePlaylistIdx);
					}
				}
			}
			// Set all
			if (idx === 2) {
				if (plsIdx.length) { men.setFixedPlaylist(plsIdx, { bSkipPresets: !!info.skipPresets || !ppt.presetRulesOnNotifyUse }); }
				else if (!panel.isActivePlaylistSource()) { men.setActivePlaylist({ bSkipPresets: !!info.skipPresets || !ppt.presetRulesOnNotifyUse }); }
			}
			if (idx !== -1) {
				// Don't update unless needed
				const sameSourceType = idx === 0 && ppt.libSource === 1 || idx === 1 && ppt.libSource === 2 || idx === 3 && ppt.libSource === 3 || idx === 4 && ppt.libSource === 4;
				const sameSourcePlaylist = idx === 2 && (plsIdx.length && panel.isFixedPlaylistSource() || !plsIdx.length && panel.isNonFixedPlaylistSource());
				if (sameSourceType || sameSourcePlaylist) { return; }
				men.setSource(idx, { bOmitMsg: true, bSkipPresets: !!info.skipPresets || !ppt.presetRulesOnNotifyUse });
			}
			break;
		}
		case window.ScriptInfo.Name + ': switch statistics': {
			if (info.window && !info.window.includes(window.Name)) { break; }
			let idx = -1;
			const types = pop.getStatisticsNames();
			const customRe = / \[custom-\d \(avg\)\]/i;
			if (typeof info.statisticsName !== 'undefined') {
				const statsName = info.statisticsName.toLowerCase();
				idx = types.findIndex((t) => {
					t = t.toLowerCase(); // Match entire name, user label or Custom-X (avg) labels
					return t === statsName || t.replace(customRe, '') === statsName || t === t.replace(customRe, '') + ' [' + statsName + ']';
				});
			} else if (typeof info.statisticsIdx !== 'undefined' && info.statisticsIdx >= -1 && info.statisticsIdx < types.length) {
				if (info.statisticsIdx === -1) { idx = 0; }
				else { idx = info.statisticsIdx; }
			}
			if (idx !== -1) { men.setStatistics(idx); }
			break;
		}
		// Regorxxx ->
	}
	// Regorxxx <- Code cleanup. Remove ui.id.local references ->
});

addEventListener('on_paint', (gr) => {
	if (!window.ID) { return; }
	if (!window.Width || !window.Height) { return; }
	// Regorxxx <- Workaround for JS paint crashes + debug
	if (globSettings.bDebugPaint) { extendGR(gr, { DrawRoundRect: true, FillRoundRect: true, Repaint: true }); }
	else { extendGR(gr, { DrawRoundRect: true, FillRoundRect: true }); }
	// Regorxxx ->
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	// Regorxxx <- Don't create cache playlists if possible
	if (!lib.initialised) {
		if (panel.isPanelSource() && ppt.panelInternalCache) {
			const cache = folders.dataPackage + 'librarytreeSel\\' + ppt.lastPanelSelectionPlaylist + '.fpl';
			if (utils.IsFile(cache)) {
				lib.cacheId = fb.AddLocationsAsync([cache]);
			} else {
				const panelSelectionPlaylists = ppt.panelSelectionPlaylist.split('|');
				lib.setEmptyText(); // Regorxxx <- Code cleanup ->
				window.NotifyOthers(window.ScriptInfo.Name + ': ask selection', panelSelectionPlaylists);
			}
		} else {
			lib.initialise(void (0), true);
		}
	}
	// Regorxxx ->
	ui.draw(gr);
	lib.checkTree();
	img.draw(gr);
	ui.drawLine(gr);
	search.draw(gr);
	pop.draw(gr);
	sbar.draw(gr);
	but.draw(gr);
	find.draw(gr);
	// Regorxxx <- Fix HTML options panel error on panel reload when changing current library view or filter
	if (lib.initialised && ppt.get('Library Tree Dialog Box Reopen')) {
		ppt.set('Library Tree Dialog Box Reopen', false);
		setTimeout(() => panel.open(), 100);
	}
	// Regorxxx ->
	// Regorxxx <- Workaround for JS paint crashes + debug
	if (window.highlight) { extendGR(gr, { Highlight: true }); }
	if (window.debugPainting) { window.drawDebugRectAreas(gr); }
	// Regorxxx ->
});

addEventListener('on_playback_new_track', (handle) => {
	lib.checkFilter('playback'); // Regorxxx <- Improve filter checking based on events | Search text also triggers updates to filtering | Expand TF support on view patterns ->
	pop.getNowplaying(handle);
	if (!ppt.recItemImage || !panel.isPanelSource()) ui.on_playback_new_track(handle);
	if (panel.isQueueLikeSource() && ppt.queueNowPlaying) { lib.treeState100(false, 2); } // Regorxxx <- Queue source | Auto-DJ source | Throttle library updates ->
	if (panel.autoDj.running) { panel.updateAutoDj(); } // Regorxxx <- Auto-DJ feature ->
	lib.flushViewCache([3, 4]); // Regorxxx <- Internal cache of views ->
	on_queue_changed(); // Regorxxx <- Now playing index ->
	if (panel.imgView && panel.isPlayingCustomTf(img.getArt(ppt.artId, panel.folderView).tf)) { img.clearCache(); } // Regorxxx <- Expand TF support ->
});

// Regorxxx <- Active/Playing/All playlist source
addEventListener('on_playback_starting', () => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	if (panel.isPlayingPlaylistSource(true)) {
		const idx = panel.getPlaylistSource();
		if (lib.playingPlaylistNeedsUpdate(idx)) {
			lib.playlist_update(idx);
			lib.flushViewCache([0]); // Regorxxx <- Internal cache of views ->
		}
	} else if (panel.isAllPlaylistSource(true)) {
		lib.playlist_update();
		lib.flushViewCache([0]); // Regorxxx <- Internal cache of views ->
	}
});
// Regorxxx ->

// Regorxxx <- Configurable now playing (paused) icon
addEventListener('on_playback_pause', () => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	if (!panel.imgView && pop.highlight.nowPlayingIndicator && pop.highlight.nowPlayingIndicatorIconDiff) {
		window.Repaint();
	}
});
// Regorxxx ->

addEventListener('on_playback_stop', (reason) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	if (reason == 2) {
		// Regorxxx <- Support for stream tag-retrieval
		if (lib.list.Count === lib.libNode.length && panel.isStreamSupport(void (0), true)) { lib.updateStream(); }
		return;
	}
	lib.checkFilter('playback'); // Regorxxx <- Improve filter checking based on events | Search text also triggers updates to filtering | Expand TF support on view patterns -	>
	pop.getNowplaying('', true);
	on_item_focus_change();
	if (panel.isQueueLikeSource() && ppt.queueNowPlaying) { lib.treeState100(false, 2); } // Regorxxx <- Queue source | Auto-DJ source | Throttle library updates ->
	// Regorxxx <- Support for stream tag-retrieval
	if (lib.list.Count === lib.libNode.length && panel.isStreamSupport(void (0), true)) {
		lib.updateStream();
	} else if (panel.isPlayingPlaylistSource(true)) {
		const idx = panel.getPlaylistSource();
		if (lib.playingPlaylistNeedsUpdate(idx)) {
			lib.playlist_update(idx);
			lib.flushViewCache([0]); // Regorxxx <- Internal cache of views ->
		}
	} else if (panel.isAllPlaylistSource(true)) {
		lib.playlist_update();
		lib.flushViewCache([0]); // Regorxxx <- Internal cache of views ->
	}
	if (panel.autoDj.running) { panel.stopAutoDj(); } // Regorxxx <- Auto-DJ feature ->
	lib.flushViewCache([3, 4]); // Regorxxx <- Internal cache of views ->
	on_queue_changed(); // Regorxxx <- Now playing index ->
	if (panel.imgView && panel.isPlayingCustomTf(img.getArt(ppt.artId, panel.folderView).tf)) { img.clearCache(); } // Regorxxx <- Expand TF support ->
});

addEventListener('on_playback_queue_changed', () => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	if (panel.isQueueLikeSource()) { lib.treeState100(false, 2); } // Regorxxx <- Queue source | Auto-DJ source | Throttle library updates ->
	lib.flushViewCache([3, 4]); // Regorxxx <- Internal cache of views ->
	on_queue_changed();
});

addEventListener('on_playlists_changed', () => {
	men.playlists_changed();
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	// Regorxxx <- Allow multiple fixed playlists as source | Allow fixed playlist by GUID
	if (panel.isFixedPlaylistSource()) {
		const fixedPlaylistIndex = panel.getFixedPlaylistSources();
		if (fixedPlaylistIndex.length === 0) {
			ppt.fixedPlaylist = false;
			ppt.libSource = 0;
			if (panel.imgView) { img.clearCache(); }
			lib.playlist_update();
			lib.flushViewCache([-1]); // Regorxxx <- Internal cache of views ->
		}
		// Regorxxx ->
		// Regorxxx <- Active/Playing/All playlist source
	} else if (panel.isPlayingPlaylistSource(true)) {
		const idx = panel.getPlaylistSource();
		if (lib.playingPlaylistNeedsUpdate(idx)) {
			lib.playlist_update(idx);
			lib.flushViewCache([0]); // Regorxxx <- Internal cache of views ->
		}
	} else if (panel.isAllPlaylistSource(true)) {
		lib.playlist_update();
		lib.flushViewCache([0]); // Regorxxx <- Internal cache of views ->
	}
	// Regorxxx ->
});

addEventListener('on_playlist_items_added', (playlistIndex) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	// Regorxxx <- Allow multiple fixed playlists as source | Allow fixed playlist by GUID | Active/Playing/All playlist source | Branch collage art
	if (panel.getPlaylistSource().includes(playlistIndex)) {
		if (panel.imgView && ppt.albumArtNodeCollage && panel.isBranchedPlaylistSource()) {
			pop.getPlaylistParentUi(playlistIndex).forEach((p) => p.node && img.trimCache(p.node.key));
		}
		lib.playlist_update(playlistIndex);
		lib.flushViewCache(panel.isFixedPlaylistSource() ? [-1] : [0]); // Regorxxx <- Internal cache of views ->
	}
	// Regorxxx ->
});

addEventListener('on_playlist_items_removed', (playlistIndex) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	// Regorxxx <- Allow multiple fixed playlists as source | Allow fixed playlist by GUID | Active/Playing/All playlist source | Branch collage art
	if (panel.getPlaylistSource().includes(playlistIndex)) {
		if (panel.imgView && ppt.albumArtNodeCollage && panel.isBranchedPlaylistSource()) {
			pop.getPlaylistParentUi(playlistIndex).forEach((p) => p.node && img.trimCache(p.node.key));
		}
		lib.playlist_update(playlistIndex);
		lib.flushViewCache(panel.isFixedPlaylistSource() ? [-1] : [0]); // Regorxxx <- Internal cache of views ->
	}
	// Regorxxx ->
});

addEventListener('on_playlist_items_reordered', (playlistIndex) => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	// Regorxxx <- Allow multiple fixed playlists as source | Allow fixed playlist by GUID | Active/Playing/All playlist source | Branch collage art
	if (panel.getPlaylistSource().includes(playlistIndex)) {
		if (panel.imgView && ppt.albumArtNodeCollage && panel.isBranchedPlaylistSource()) {
			pop.getPlaylistParentUi(playlistIndex).forEach((p) => p.node && img.trimCache(p.node.key));
		}
		lib.playlist_update(playlistIndex);
		lib.flushViewCache(panel.isFixedPlaylistSource() ? [-1] : [0]); // Regorxxx <- Internal cache of views ->
	}
	// Regorxxx ->
});

addEventListener('on_playlist_switch', () => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	// Regorxxx <- Preset rules
	if (ppt.presetRulesOnPlsUse) {
		const rule = panel.getPresetRule({ bSetSourceId: panel.isActivePlaylistSource() });
		if (panel.applyPresetRule(rule)) {
			lib.flushViewCache([0]); // Regorxxx <- Internal cache of views ->
			ui.focus_changed();
			return;
		};
	}
	// Regorxxx ->
	if (panel.isActivePlaylistSource()) { // Regorxxx <- Active/Playing/All playlist source ->
		lib.playlist_update();
		lib.flushViewCache([0]); // Regorxxx <- Internal cache of views ->
	} else if (pop.highlight.activePlaylistSidemarker && panel.isBranchedPlaylistSource()) { panel.treePaint(); } // Regorxxx <- Highlight active playlist ->
	ui.focus_changed();
});

const on_queue_changed = $.debounce(() => {
	if (!pop.statistics[ppt.itemShowStatistics].clearedOnQueueChange) { return; } // Regorxxx <- New statistics | Code cleanup ->
	pop.tree.forEach(v => {
		v.id = '';
		v.count = '';
		delete v.statistics;
		delete v._statistics;
	});
	pop.clearCache(); // Regorxxx <- Code cleanup ->
	panel.treePaint();
}, 250, {
	leading: true,
	trailing: true
});

addEventListener('on_script_unload', () => {
	but.on_script_unload();
	if (ppt.searchShow) { search.on_script_unload(); } // Regorxxx <- Tooltip over search input box
	pop.deactivateTooltip();
});

addEventListener('on_selection_changed', () => {
	if (panel.isFileExplorerSource()) { return; } // Regorxxx <- File explorer mode ->
	if (!panel.setSelection()) { return; }
	setSelection(fb.GetSelection());
});

addEventListener('on_size', () => {
	ui.w = window.Width;
	ui.h = window.Height;
	if (!ui.w || !ui.h) return;

	pop.deactivateTooltip();
	tooltip.SetMaxWidth(Math.max(ui.w, 800));
	ui.blurReset();
	ui.calcText(true);

	if (ppt.themed && ppt.theme) {
		const themedImg = folders.userPresets + 'library tree\\image.bmp';
		if (_isFile(themedImg)) sync.image(gdi.Image(themedImg));
	}

	panel.on_size();
	if (ui.style.topBarShow || ppt.sbarShow) { but.refresh(true); }
	sbar.resetAuto();
	find.on_size();

	if (!ppt.themed) { return; }
	const windowMetricsPath = folders.userPresets + 'library tree\\windowMetrics.json';
	const windowMetrics = $.jsonParse(windowMetricsPath, {}, 'file');
	windowMetrics[window.Name] = {
		w: ui.w,
		h: ui.h
	};
	$.save(windowMetricsPath, JSON.stringify(windowMetrics, null, 3), true);
});

function setSelection(handle) {
	if (!handle || !panel.list.Count) { return; }
	const item = panel.list.Find(handle);
	let idx = -1;
	pop.tree.forEach((v, i) => {
		if (!v.root && pop.inRange(item, v.item)) idx = i;
	});
	if (idx != -1) {
		panel.pos = -1; // Regorxxx <- Update current item under mouse while scrolling | Avoid repainting last hovered position ->
		if (panel.imgView) { pop.showItem(idx, 'focus'); }
		else { pop.focusShow(idx); }
	}
};

// Regorxxx <- Don't create cache playlists if possible
addEventListener('on_locations_added', (taskId, handleList) => {
	if (taskId === lib.cacheId) {
		lib.cache = handleList.Clone();
		if (panel.isPanelSource()) { lib.initialise(lib.cache); }
	}
});
// Regorxxx ->

// Regorxxx <- Drag n' drop to search box | Drag n' drop to queue | Auto-DJ source | Multiple-playlist flat view | Basic playlist manager
// Drag n drop to copy/move tracks to playlists (only files from foobar2000)
const isValidDragDrop = (action, x, y, mask) => { // eslint-disable-line no-unused-vars
	if (!panel.isQueueLikeSource()) {
		if (panel.isBranchedPlaylistSource()) {
			if (pop.checkRow(x, y) === -1 && (!ppt.searchShow || ppt.searchDragMethod === -1 || !search.trace(x, y))) { return false; }
			if (action.IsInternal && pop.isDragDropEmpty && dropMask.has(mask, 'ctrl')) { return false; }
			if (pop.row.i !== -1 && (!action.IsInternal || dropMask.has(mask, 'ctrl'))) {
				const plsIdxArr = pop.getPlaylistParentIdx(pop.tree[pop.row.i]);
				if (!isArrayEqual(plsIdxArr, [-1])) {
					const lock = getLocks(plsIdxArr[0]);
					if (lock.isLocked && lock.types.includes('AddItems')) { return false; }
				}
			}
		} else if (panel.isStandardSource()) {
			if (!ppt.searchShow || ppt.searchDragMethod === -1 || !search.trace(x, y)) { return false; }
		} else if (panel.isActivePlaylistSource(true) || panel.isPlayingPlaylistSource(true)) {
			const plsIdxArr = panel.getPlaylistSource();
			if (!isArrayEqual(plsIdxArr, [-1])) {
				const lock = getLocks(plsIdxArr[0]);
				if (lock.isLocked && lock.types.includes('AddItems')) { return false; }
			}
		}
	}
	// Avoid things outside foobar2000
	if (action.Effect === dropEffect.none || (action.Effect & dropEffect.link) === dropEffect.link) { return false; } // NOSONAR
	// Avoid adding invalid things to Auto-DJ
	if (panel.isAutoDjSource()) {
		if (action.IsInternal) {
			if ((!ppt.searchShow || ppt.searchDragMethod === -1 || !search.trace(x, y))) { return false; }
		} else if (panel.isInAutoDj(fb.GetSelections(1))) { return false; }
	}
	return true;
};

addEventListener('on_drag_enter', (action, x, y, mask) => { // eslint-disable-line no-unused-vars
	if (!ui.w || !ui.h) { return; }
	pop.isDragDrop = true;
	if (!isValidDragDrop(action, x, y, mask)) { action.Effect = dropEffect.none; return; }
});

addEventListener('on_drag_leave', () => {
	if (!ui.w || !ui.h) { return; }
	pop.isDragDrop = false;
	on_mouse_leave();
});

addEventListener('on_drag_over', (action, x, y, mask) => {
	if (!ui.w || !ui.h) { return; }
	// Regorxxx <- Scrolling during drag n' drop
	if (panel.isBranchedPlaylistSource()) {
		let bScrolling;
		if (panel.imgView) {
			if (img.style.vertical) {
				const row = pop.getArtRow(pop.row.i);
				if (row === 0 && pop.row.i >= img.columns && y < img.row.h * 0.3 + panel.search.h) { sbar.but(1); bScrolling = true; }
				else if (row >= panel.rows - 1 && pop.row.i <= pop.tree.length - img.columns && y > Math.min(img.panel.h - img.row.h * 0.3, img.row.h * (panel.rows + 0.7)) + panel.search.h) { sbar.but(-1); bScrolling = true; }
			} else {
				const column = pop.getArtColumn(pop.row.i);
				if (column === 0 && pop.row.i >= img.columns && x < img.columnWidth * 0.4) { sbar.but(1); bScrolling = true; }
				else if (column >= panel.rows - 1 && pop.row.i <= pop.tree.length - img.columns && x > img.columnWidth * (img.columns - 0.4)) { sbar.but(-1); bScrolling = true; }
			}
		} else {
			const currRow = pop.getTreeRow(pop.row.i);
			if (currRow === 0 && pop.row.i !== 0 && y < ui.row.h * 0.5 + panel.search.h) { sbar.but(1); bScrolling = true; }
			else if (currRow >= pop.rows - 1 && pop.row.i !== pop.tree.length && y > ui.row.h * (pop.rows - 0.5) + panel.search.h) { sbar.but(-1); bScrolling = true; }
		}
		if (!bScrolling) {
			clearTimeout(sbar.timer_but);
			sbar.timer_but = false;
			sbar.count = -1;
		}
	}
	// Regorxxx ->
	// Avoid invalid inputs
	if (!isValidDragDrop(action, x, y, mask)) { action.Effect = dropEffect.none; return; }
	// Move playlist index only while not pressing alt
	on_mouse_move(x, y, mask);
	// Set effects
	action.Effect = dropEffect.copy;
	action.Text = panel.getDragDropTooltipText(ppt.searchDragMethod, mask, x, y, action.IsInternal);
});

addEventListener('on_drag_drop', (action, x, y, mask) => {
	pop.isDragDrop = false;
	if (!ui.w || !ui.h) { return; }
	if (!isValidDragDrop(action, x, y, mask)) { action.Effect = dropEffect.none; return; }
	action.Effect = dropEffect.none; // Forces not sending things to a playlist
	const selItems = action.IsInternal
		? pop.sortIfNeeded(pop.getHandleList('newItems'))
		: Object.hasOwn(action, 'Handles') && action.Handles !== null
			? action.Handles
			: fb.GetSelections(1);
	if (selItems && selItems.Count || action.IsInternal && pop.isDragDropEmpty) {
		if (search.trace(x, y)) {
			const input = search.getDragDropExpression(selItems, ppt.searchDragMethod, mask);
			search.clear();
			if (input.length) {
				input.split('').forEach((s) => search.on_char(s.codePointAt(0), true));
				if (ppt.searchEnter && ppt.searchSend === 0) { search.on_char(vk.enter); }
			}
		} else if (panel.isQueueSource()) {
			if (ppt.queueSorting && pop.row.i >= 0) {
				const idx = pop.row.i - (ppt.queueNowPlaying && fb.IsPlaying ? 1 : 0) - (ppt.rootNode ? 1 : 0);
				if (idx < 0) {
					if (action.IsInternal) { panel.moveToFrontQueue(selItems); }
					else { panel.addToFrontQueue(selItems); }
				} else {
					if (action.IsInternal) { panel.moveToPosQueue(selItems, idx + 1); }
					else { panel.addToPosQueue(selItems, idx + 1); }
				}
			} else {
				if (dropMask.has(mask, 'ctrl')) {
					if (action.IsInternal) { panel.moveToFrontQueue(selItems); }
					else { panel.addToFrontQueue(selItems); }
				} else {
					if (action.IsInternal) { panel.moveToBackQueue(selItems); }
					else { panel.addToBackQueue(selItems); }
				}
			}
		} else if (panel.isAutoDjSource()) {
			if (dropMask.has(mask, 'alt')) {
				if (!action.IsInternal) {
					if (panel.autoDj.running && panel.autoDj.source) { panel.addToAutoDjSource(pop.getTopTracks(selItems), true); }
					else { panel.startAutoDj(pop.getTopTracks(selItems)); }
				}
			} else {
				if (!action.IsInternal) {
					if (panel.autoDj.running && panel.autoDj.source) { panel.addToAutoDjSource(selItems, true); }
					else { panel.startAutoDj(selItems); }
				}
			}
		} else if (panel.isBranchedPlaylistSource() || panel.isActivePlaylistSource(true) || panel.isPlayingPlaylistSource(true)) {
			const bIsSinglePlaylist = panel.isActivePlaylistSource(true) || panel.isPlayingPlaylistSource(true);
			const newPlaying = panel.isPlayingPlaylistSource(true) && plman.PlayingPlaylist === -1;
			if (newPlaying) { plman.PlayingPlaylist = panel.createLibPlaylistPlaying(); }
			const plsIdxArr = bIsSinglePlaylist
				? panel.getPlaylistSource()
				: pop.getPlaylistParentIdx(pop.tree[pop.row.i]);
			if (action.IsInternal) {
				const selNodes = pop.lastSelMul.map((idx) => pop.tree[idx]);
				const isAllPls = !bIsSinglePlaylist && selNodes.every((node) => pop.isPlaylistParent(node));
				const selParents = selNodes.flatMap((node) => pop.getPlaylistParentIdx(node));
				const isSamePls = new Set(selParents).isEqual(new Set(plsIdxArr));
				const pos = bIsSinglePlaylist
					? ppt.rootNode && pop.row.i === 0
						? 0 // ALlow sending to front at root
						: pop.getNodePosInSource(pop.tree.at(pop.row.i), plsIdxArr[0])
					: pop.getNodeLastPosInSource(pop.tree.at(pop.row.i), plsIdxArr[0]);
				const isTargetPls = !bIsSinglePlaylist && pop.isPlaylistParent(pop.tree[pop.row.i]);
				if (isAllPls && isTargetPls && !dropMask.has(mask, 'ctrl') && ppt.plsSorting) {
					const toIdx = plsIdxArr[0];
					if (selParents.length !== 1 || toIdx !== selParents[0]) {
						selParents.filter((idx) => idx > toIdx).forEach((idx) => plman.MovePlaylist(idx, toIdx));
						selParents.filter((idx) => idx < toIdx).reverse().forEach((idx) => plman.MovePlaylist(idx, toIdx));
					}
				} else if (!pop.isDragDropEmpty) {
					if (selItems.Count) {
						if (isSamePls) {
							const toIdx = plsIdxArr[0];
							if (!dropMask.has(mask, 'ctrl') && fb.GetSelectionType() === 0) { movePlaylistSelection(toIdx, pos, true); }
							else { panel.addToPlaylist(selItems, plsIdxArr, pos, true); }
						} else {
							if (!dropMask.has(mask, 'ctrl') && fb.GetSelectionType() === 0) {
								const toIdx = plsIdxArr[0];
								let toPos = pos;
								panel.getPlaylistSource().forEach((idx) => {
									if (idx !== -1) {
										if (toIdx === idx) {
											plman.UndoBackup(idx);
											const selIdx = getPlaylistSelectedIndexes(idx);
											if (selIdx.includes(toPos)) {
												while (selIdx.includes(toPos)) {
													toPos--;
												}
												toPos = Math.max(0, toPos);
											}
											plman.RemovePlaylistSelection(idx, false);
										} else {
											plman.UndoBackup(idx);
											plman.RemovePlaylistSelection(idx, false);
										}
									}
								});
								panel.addToPlaylist(selItems, plsIdxArr, toPos, true);
							} else {
								panel.addToPlaylist(selItems, plsIdxArr, pos, true);
							}
						}
					}
				}
			} else {
				if (!dropMask.has(mask, 'ctrl') && fb.GetSelectionType() === 1) {
					plman.UndoBackup(plman.ActivePlaylist);
					plman.RemovePlaylistSelection(plman.ActivePlaylist, false);
				}
				const pos = bIsSinglePlaylist && pop.row.i === -1
					? -1 // ALlow sending to end
					: pop.getNodePosInSource(pop.tree.at(pop.row.i), plsIdxArr[0]);
				panel.addToPlaylist(selItems, plsIdxArr, pos, true);
			}
			if (panel.isPlayingPlaylistSource(true) && !fb.IsPlaying && pop.autoPlay.send) { plman.ExecutePlaylistDefaultAction(plman.PlayingPlaylist, 0); }
		}
	}
	pop.isDragDropEmpty = false;
	pop.isDragDropTopTracks = false;
});
// Regorxxx ->

// Regorxxx <- Search double click and triple click selection
addEventListener('on_mouse_lbtn_tplclk', (x, y, mask) => {
	if (ppt.searchShow) { search.lbtn_tplclk(x, y, mask); }
});
// Regorxxx ->

explorer.attachCallbacks();

if (window.IsFocused) { on_focus(true); } // Regorxxx <- Fix focus on startup on panel reload ->