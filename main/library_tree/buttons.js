'use strict';
//14/11/26

/* global ui:readable, panel:readable, ppt:readable, pop:readable, but:readable, $:readable, tooltip:readable, sbar:readable, img:readable, search:readable, sMenu:readable, men:readable */
/* global VK_SHIFT:readable, VK_CONTROL:readable, InterpolationMode:readable, SmoothingMode:readable, DT_WORD_ELLIPSIS:readable */
/* global _gdiFont:readable */

/* exported Buttons, Btn, Tooltip, TooltipTimer, Transition */

class Buttons {
	constructor() {
		this.alpha = 255;
		this.arc = 1;
		this.cur = null;
		this.Dn = false;
		this.hoverArea = 4;
		this.hot_h = 4;
		this.margin = Math.max(ppt.margin * 2 + 2, 12) / 4;
		this.trace = false;
		this.transition = void (0);
		this.vertical = true;
		// Regorxxx <- Filter / View / Source button
		this.multiBtn = {
			name: 'Filter',
			tooltip: 'Filter',
			type: 'filter'
		};
		// Regorxxx ->

		this.b = {};
		/** @type {{ filter: Btn, search: Btn, s_img: Btn, settings: Btn, cross1: Btn, cross2: Btn, scrollUp: Btn, scrollDown: Btn }} */
		this.btns = {};
		this.s = {};

		this.cross = {
			hover: null,
			normal: null
		};

		this.q = {
			s_img: null
		};

		this.scr = {
			bg: null,
			btns: ['scrollUp', 'scrollDn'],
			iconFontName: 'Segoe UI Symbol',
			iconFontStyle: 0,
			img: null,
			opaque: ui.getOpaque(),
			pad: $.clamp(ppt.sbarButPad / 100, -0.5, 0.3)
		};

		this.tooltip = {
			delay: true,
			show: true,
			start: Date.now() - 2000
		};

		this.setSbarIcon();
		this.createImages();

		this.multiBtnSetName(panel.cleanDisplay(panel.getFilterName()), true); // Regorxxx <- Filter / View / Source button | Multiple filters support | Allow hidden display on filters/views ->
	}

	// Methods

	checkScrollBtns(x, y, hover_btn) {
		if (sbar.timer_but) {
			if ((this.btns['scrollUp'].down || this.btns['scrollDn'].down) && !this.btns['scrollUp'].trace(x, y) && !this.btns['scrollDn'].trace(x, y)) {
				this.btns['scrollUp'].cs('normal');
				this.btns['scrollDn'].cs('normal');
				clearTimeout(sbar.timer_but);
				sbar.timer_but = false;
				sbar.count = -1;
			}
		} else if (hover_btn) this.scr.btns.forEach(v => {
			if (hover_btn.name == v && hover_btn.down) {
				this.btns[v].cs('down');
				hover_btn.l_dn();
			}
		});
	}

	clear() {
		this.Dn = false;
		Object.values(this.btns).forEach(v => v.down = false);
	}

	createImages() {
		let sz = this.scr.arrow == 0 ? Math.max(Math.round(ui.sbar.but_h * 1.666667), 1) : 100;
		const sc = sz / 100;
		const iconFont = _gdiFont(this.scr.iconFontName, sz, this.scr.iconFontStyle);
		this.alpha = ui.sbar.col ? [68, 153, 255] : [75, 192, 228];
		const hovAlpha = (ui.sbar.col ? (ui.sbar.type ? 51 : 68) : 75) * 0.4;
		this.scr.hover = ui.sbar.col ? ui.col.text & $.RGBA(255, 255, 255, hovAlpha) : $.RGBA(ui.col.t, ui.col.t, ui.col.t, hovAlpha);
		this.q.s_img = $.gr(100, 100, true, g => {
			g.SetSmoothingMode(SmoothingMode.HighQuality);
			// Regorxxx <- Code cleanup. Remove ui.id.local references
			g.DrawLine(59, 59, 90, 90, 10, ui.col.txt_box_h);
			g.DrawEllipse(10, 10, 54, 54, 10, ui.col.txt_box_h);
			// Regorxxx ->
			g.FillEllipse(16, 16, 42, 42, 0x0AFAFAFA);
			g.SetSmoothingMode();
		});
		this.q.s_img.RotateFlip(4);
		this.scr.img = $.gr(sz, sz, true, g => {
			g.SetTextRenderingHint(3);
			g.SetSmoothingMode(SmoothingMode.HighQuality);
			if (ui.sbar.col) {
				this.scr.arrow == 0 ? g.FillPolygon(ui.col.text, 1, [50 * sc, 0, 100 * sc, 76 * sc, 0, 76 * sc]) : g.DrawString(this.scr.arrow, iconFont, ui.col.text, 0, sz * this.scr.pad, sz, sz, $.stringFormat(1, 1));
			} else {
				this.scr.arrow == 0 ? g.FillPolygon($.RGBA(ui.col.t, ui.col.t, ui.col.t, 255), 1, [50 * sc, 0, 100 * sc, 76 * sc, 0, 76 * sc]) :
					g.DrawString(this.scr.arrow, iconFont, $.RGBA(ui.col.t, ui.col.t, ui.col.t, 255), 0, sz * this.scr.pad, sz, sz, $.stringFormat(1, 1));
			}
			g.SetSmoothingMode();
		});
		this.scr.bg = $.gr(sz, sz, true, g => {
			g.SetTextRenderingHint(3);
			g.SetSmoothingMode(SmoothingMode.HighQuality);
			this.scr.arrow == 0 ? g.FillPolygon(ui.col.bg, 1, [50 * sc, 0, 100 * sc, 76 * sc, 0, 76 * sc]) : g.DrawString(this.scr.arrow, iconFont, ui.col.bg, 0, sz * this.scr.pad, sz, sz, $.stringFormat(1, 1));
			g.SetSmoothingMode();
		});
		sz = 100;
		this.cross.normal = $.gr(sz, sz, true, g => {
			g.SetTextRenderingHint(3);
			g.SetSmoothingMode(SmoothingMode.HighQuality);
			let nn = 31;
			let offset1 = 12;
			let offset2 = 2;
			// Regorxxx <- Code cleanup. Remove ui.id.local references
			g.DrawLine(offset1, nn - offset2, 100 - nn * 2 + offset1, 100 - nn - offset2, 5, ui.col.txt_box_h);
			g.DrawLine(offset1, 100 - nn - offset2, 100 - nn * 2 + offset1, nn - offset2, 5, ui.col.txt_box_h);
			// Regorxxx ->
			g.SetSmoothingMode();
		});
		this.cross.hover = $.gr(sz, sz, true, g => {
			g.SetTextRenderingHint(3);
			g.SetSmoothingMode(SmoothingMode.HighQuality);
			let nn = 28;
			let offset1 = 9;
			let offset2 = 2;
			// Regorxxx <- Code cleanup. Remove ui.id.local references
			g.DrawLine(offset1, nn - offset2, 100 - nn * 2 + offset1, 100 - nn - offset2, 5, ui.col.txt_box_h);
			g.DrawLine(offset1, 100 - nn - offset2, 100 - nn * 2 + offset1, nn - offset2, 5, ui.col.txt_box_h);
			// Regorxxx ->
			g.SetSmoothingMode();
		});
	}

	/**
	 * Draws buttons
	 *
	 * @method
	 * @name draw
	 * @kind method
	 * @memberof Buttons
	 * @param {GdiGraphics} gr
	 * @returns {void}
	 */
	draw(gr) {
		Object.values(this.btns).forEach(v => {
			if (!v.hide) v.draw(gr);
		});
		// Regorxxx <- Header on search bar
		if (!ppt.filterShow && !ppt.searchShow && ppt.settingsShow && ppt.headerTitle !== 0) {
			const search = this.btns.s_img;
			const settings = this.btns.settings;
			const flags = ppt.headerTitleFlags | DT_WORD_ELLIPSIS;
			gr.GdiDrawText(panel.getTitle('header'), panel.filter.font, settings.item.normal, search.p1, search.y, settings.p1 - settings.p2 * 1.5, search.h, flags);
		}
		// Regorxxx ->
	}

	lbtn_dn(x, y) {
		this.move(x, y);
		if (!this.cur || this.cur.hide) {
			this.Dn = false;
			return false;
		} else this.Dn = this.cur.name;
		this.cur.down = true;
		this.cur.cs('down');
		this.cur.lbtn_dn(x, y);
		return true;
	}

	lbtn_up(x, y) {
		if (!this.cur || this.cur.hide || this.Dn != this.cur.name) {
			this.clear();
			return false;
		}
		this.clear();
		if (this.cur.trace(x, y)) this.cur.cs('hover');
		this.cur.lbtn_up(x, y);
		return true;
	}

	// Regorxxx <- Double click scrollbar | R. Click Search button
	lbtn_dblclk(x, y) {
		this.move(x, y);
		if (!this.cur || this.cur.hide) {
			this.Dn = false;
			return false;
		} else { this.Dn = this.cur.name; }
		return this.cur.lbtn_dblclk(x, y);;
	}

	rbtn_up(x, y) {
		this.move(x, y);
		if (!this.cur || this.cur.hide) {
			this.Dn = false;
			return false;
		} else { this.Dn = this.cur.name; }
		return this.cur.rbtn_up(x, y);;
	}
	// Regorxxx ->

	leave() {
		if (this.cur) {
			this.cur.cs('normal');
			if (!this.cur.hide) this.transition.start();
		}
		this.cur = null;
		if (ppt.filterShow && ppt.multiBtnShow && Object.keys(men.multiBtnMenu().menu).length === 0) { this.multiBtnKeyUp(); } // Regorxxx <- Filter / View / Source button ->
	}

	move(x, y) {
		const hover_btn = Object.values(this.btns).find(v => {
			if (!this.Dn || this.Dn == v.name) return v.trace(x, y);
		});
		let hand = false;
		this.checkScrollBtns(x, y, hover_btn);
		if (hover_btn) {
			hand = hover_btn.hand;
		}
		pop.hand = hand;
		if (hover_btn && hover_btn.hide) {
			if (this.cur) {
				this.cur.cs('normal');
				this.transition.start();
			}
			this.cur = null;
			return null;
		} // btn hidden, ignore
		if (this.cur === hover_btn) return this.cur;
		if (this.cur) {
			this.cur.cs('normal');
			this.transition.start();
		} // return prev btn to normal state
		if (hover_btn && !(hover_btn.down && hover_btn.type < 4)) {
			hover_btn.cs('hover');
			if (this.tooltip.show && hover_btn.tiptext) hover_btn.tt.show(hover_btn.tiptext());
			this.transition.start();
		}
		this.cur = hover_btn;
		return this.cur;
	}

	on_script_unload() {
		this.tt('');
	}

	reset() {
		this.transition.stop();
	}

	setSbarIcon() {
		switch (ppt.sbarButType) {
			case 0:
				this.scr.iconFontName = 'Segoe UI Symbol';
				this.scr.iconFontStyle = 0;
				if (ui.sbar.type) {
					this.scr.arrow = ui.sbar.but_w < Math.round(14 * $.scale) ? '\uE018' : '\uE0A0';
					this.scr.pad = ui.sbar.but_w < Math.round(14 * $.scale) ? -0.26 : -0.22;
				} else {
					this.scr.arrow = ui.sbar.but_w < Math.round(14 * $.scale) ? '\uE018' : '\uE0A0';
					this.scr.pad = ui.sbar.but_w < Math.round(15 * $.scale) ? -0.3 : -0.22;
				}
				break;
			case 1:
				this.scr.arrow = 0;
				break;
			case 2:
				this.scr.iconFontName = ppt.butCustIconFont;
				this.scr.iconFontStyle = 0;
				this.scr.arrow = ppt.arrowSymbol.charAt().trim();
				if (!this.scr.arrow.length) this.scr.arrow = 0;
				this.scr.pad = $.clamp(ppt.sbarButPad / 100, -0.5, 0.3);
				break;
		}
	}

	setScrollBtnsHide(set, autoHide) {
		if (autoHide) {
			this.scr.btns.forEach(v => {
				if (this.btns[v]) this.btns[v].hide = set;
			});
			panel.treePaint();
		} else {
			if (!this.btns || (!ppt.sbarShow && !set)) return;
			this.scr.btns.forEach(v => {
				if (this.btns[v]) this.btns[v].hide = sbar.scrollable_lines < 1 || !ppt.sbarShow;
			});
		}
	}

	setSearchBtnsHide() {
		const noShow = !ppt.searchShow;
		const searching = (ppt.filterShow || ppt.settingsShow) && panel.search.txt;
		const o1 = this.btns.s_img;
		if (o1) { o1.hide = noShow || searching || panel.search.hide; } // Regorxxx <- Limit button size ->
		const o2 = this.btns.cross2;
		if (o2) { o2.hide = noShow || !searching || panel.search.hide; } // Regorxxx <- Limit button size ->
	}

	// Regorxxx <- File explorer mode
	setHide(keys, state = true) {
		keys.map((k) => {
			return k === 'search'
				? ['s_img', 'cross2']
				: k === 'scroll'
					? ['scrollUp', 'scrollDn']
					: k;
		})
			.flat(Infinity)
			.filter((k) => Object.hasOwn(this.btns, k))
			.forEach((k) => this.btns[k].hide = state);
	}
	// Regorxxx ->

	refresh(upd) {
		if (upd) {
			this.b.x = ui.w - ui.sz.marginSearch - Math.round(ui.row.h * 0.59);
			this.b.h = ui.row.h;
			this.b.y = Math.round((panel.search.sp - this.b.h * 0.4) / 2 - this.b.h * 0.27);
			this.scr.opaque = ui.getOpaque();
			this.vertical = !panel.imgView || img.style.vertical;
			switch (true) {
				case this.vertical:
					this.scr.x1 = panel.sbar_x;
					this.scr.yUp1 = sbar.y;
					this.scr.yDn1 = sbar.y + sbar.h - ui.sbar.but_h;
					if (ui.sbar.type != 2) {
						this.scr.x1 -= 1;
						this.scr.hotOffset = this.scr.yUp1 - panel.search.h;
						this.scr.x2 = (ui.sbar.but_h - ui.sbar.but_w) / 2;
						this.scr.yUp2 = -ui.sbar.arrowPad + this.scr.yUp1 + (ui.sbar.but_h - 1 - ui.sbar.but_w) / 2;
						this.scr.yDn2 = ui.sbar.arrowPad + this.scr.yDn1 + (ui.sbar.but_h - 1 - ui.sbar.but_w) / 2;
					}
					break;
				case !this.vertical:
					this.scr.x1 = sbar.x;
					this.scr.x3 = sbar.x + sbar.w - ui.sbar.but_h;
					this.scr.xLeft1 = sbar.x;
					this.scr.xRight1 = sbar.x + sbar.w - ui.sbar.but_h;
					this.scr.y1 = panel.sbar_y;
					if (ui.sbar.type != 2) {
						this.scr.y1 -= 1;
						this.scr.hotOffset = this.scr.xLeft1 - 0;
						this.scr.y2 = (ui.sbar.but_h - ui.sbar.but_w) / 2;
						this.scr.xLeft2 = -ui.sbar.arrowPad + this.scr.xLeft1 + (ui.sbar.but_h - 1 - ui.sbar.but_w) / 2;
						this.scr.xRight2 = ui.sbar.arrowPad + this.scr.xRight1 + (ui.sbar.but_h - 1 - ui.sbar.but_w) / 2;
					}
					break;
			}


			this.q.x = ui.sz.marginSearch;
			this.q.y = (panel.search.sp - ui.row.h * 0.6) / 2 + (ui.row.h - ui.font.main.Size) % 2;
			this.q.h = ui.row.h * 0.6;
			this.hoverArea = Math.round(panel.search.sp / 8);
			this.hot_h = Math.max(panel.search.sp - this.hoverArea * 2, 4);
			this.margin = Math.max(ppt.margin * 2 + 2, 12) / 4;
			this.arc = Math.max(Math.round(Math.min(panel.search.sp - this.hoverArea * 2, panel.settings.w + this.margin / 2) / 4), 1);
			this.s.w1 = panel.settings.w + this.margin;
			this.s.w2 = ui.w - ui.sz.marginSearch - 1 + panel.settings.offset;
			this.s.x = this.s.w2 - panel.settings.w - this.margin / 2;
		}
		if (ppt.sbarShow) {
			switch (ui.sbar.type) { // NOSONAR
				case 2:
					switch (true) {
						case this.vertical:
							this.btns.scrollUp = new Btn(this.scr.x1, this.scr.yUp1, ui.sbar.but_h, ui.sbar.but_h, 3, '', '', '', {
								normal: 4, // Regorxxx <- Scrollbar on windows style improvements ->
								hover: 2,
								down: 3
							}, ppt.sbarShow == 1 && sbar.narrow.show || sbar.scrollable_lines < 1, () => sbar.but(1), '', '', false, 'scrollUp', () => sbar.but(Infinity)); // Regorxxx <- Double click scrollbar
							this.btns.scrollDn = new Btn(this.scr.x1, this.scr.yDn1, ui.sbar.but_h, ui.sbar.but_h, 3, '', '', '', {
								normal: 8, // Regorxxx <- Scrollbar on windows style improvements ->
								hover: 6,
								down: 7
							}, ppt.sbarShow == 1 && sbar.narrow.show || sbar.scrollable_lines < 1, () => sbar.but(-1), '', '', false, 'scrollDn', () => sbar.but(-Infinity)); // Regorxxx <- Double click scrollbar
							break;
						case !this.vertical:
							this.btns.scrollUp = new Btn(this.scr.xLeft1, this.scr.y1, ui.sbar.but_h, ui.sbar.but_h, 3, '', '', '', {
								normal: 12, // Regorxxx <- Scrollbar on windows style improvements ->
								hover: 10,
								down: 11
							}, ppt.sbarShow == 1 && sbar.narrow.show || sbar.scrollable_lines < 1, () => sbar.but(1), '', '', false, 'scrollUp', () => sbar.but(Infinity)); // Regorxxx <- Double click scrollbar
							this.btns.scrollDn = new Btn(this.scr.xRight1, this.scr.y1, ui.sbar.but_h, ui.sbar.but_h, 3, '', '', '', {
								normal: 16, // Regorxxx <- Scrollbar on windows style improvements ->
								hover: 14,
								down: 15
							}, ppt.sbarShow == 1 && sbar.narrow.show || sbar.scrollable_lines < 1, () => sbar.but(-1), '', '', false, 'scrollDn', () => sbar.but(-Infinity)); // Regorxxx <- Double click scrollbar
							break;
					}
					break;
				default:
					switch (true) {
						case this.vertical:
							this.btns.scrollUp = new Btn(this.scr.x1, this.scr.yUp1 - this.scr.hotOffset, ui.sbar.but_h, ui.sbar.but_h + this.scr.hotOffset, 1, this.scr.x2, this.scr.yUp2, ui.sbar.but_w, '', ppt.sbarShow == 1 && sbar.narrow.show || sbar.scrollable_lines < 1, () => sbar.but(1), '', '', false, 'scrollUp', () => sbar.but(Infinity)); // Regorxxx <- Double click scrollbar
							this.btns.scrollDn = new Btn(this.scr.x1, this.scr.yDn1, ui.sbar.but_h, ui.sbar.but_h + this.scr.hotOffset, 2, this.scr.x2, this.scr.yDn2, ui.sbar.but_w, '', ppt.sbarShow == 1 && sbar.narrow.show || sbar.scrollable_lines < 1, () => sbar.but(-1), '', '', false, 'scrollDn', () => sbar.but(-Infinity)); // Regorxxx <- Double click scrollbar
							break;
						case !this.vertical:
							this.btns.scrollUp = new Btn(this.scr.xLeft1 - this.scr.hotOffset, this.scr.y1, ui.sbar.but_h, ui.sbar.but_h + this.scr.hotOffset, 1, this.scr.y2, this.scr.xLeft2, ui.sbar.but_w, '', ppt.sbarShow == 1 && sbar.narrow.show || sbar.scrollable_lines < 1, () => sbar.but(1), '', '', false, 'scrollUp', () => sbar.but(Infinity)); // Regorxxx <- Double click scrollbar
							this.btns.scrollDn = new Btn(this.scr.xRight1, this.scr.y1, ui.sbar.but_h, ui.sbar.but_h + this.scr.hotOffset, 2, this.scr.y2, this.scr.xRight2, ui.sbar.but_w, '', ppt.sbarShow == 1 && sbar.narrow.show || sbar.scrollable_lines < 1, () => sbar.but(-1), '', '', false, 'scrollDn', () => sbar.but(-Infinity)); // Regorxxx <- Double click scrollbar
							break;
					}
					break;
			}
		}
		this.transition = new Transition(this.btns, v => v.state !== 'normal');

		this.btns.s_img = new Btn(
			this.q.x - this.margin / 2, this.hoverArea, this.q.h + this.margin, this.hot_h, 4, this.q.x, this.q.y, this.q.h,  // Regorxxx <- Limit button size ->
			{
				normal: this.q.s_img
			},
			panel.search.hide,
			void (0),
			() => sMenu.load(this.q.x - this.margin / 2, panel.search.h),
			() => 'History and query syntax help. Ctrl+E focuses search',
			true,
			's_img'
		);

		this.btns.cross2 = new Btn(
			this.q.x - this.margin / 2, this.hoverArea, this.q.h + this.margin, this.hot_h, 5, this.q.x, this.b.y, this.b.h,
			{
				normal: this.cross.normal,
				hover: this.cross.hover
			},
			true,
			void (0),
			() => search.clear(),
			() => panel.search.txt ? 'Clear search text (escape)\nR. click to show history' : 'No search text to clear',
			true,
			'cross2',
			void (0),
			() => sMenu.load(this.q.x - this.margin / 2, panel.search.h) // Regorxxx <- R. Click Search button ->
		);

		this.btns.filter = new Btn(
			ppt.searchShow ? panel.filter.x + this.margin / 2 : panel.filter.x - this.margin / 2, 0, ppt.searchShow ? panel.filter.w - this.margin : panel.filter.w + this.margin, panel.search.sp, 6, panel.filter.x, ppt.searchShow ? panel.cc : panel.lc, panel.filter.w, // Regorxxx <- Filter / View / Source button | Limit button size ->
			{
				normal: ui.col.txt_box,
				hover: ui.img.blurDark ? ui.col.text : ui.col.txt_box_h // Regorxxx <- Code cleanup. Remove ui.id.local references
			},
			!ppt.filterShow || panel.filter.hide,
			void (0),
			() => men.multiBtnMenu().load(panel.filter.x, panel.search.h),
			() => this.multiBtn.tooltip, // Regorxxx <- Filter / View / Source button | Limit button size ->
			true,
			'filter'
		);

		this.btns.settings = new Btn(
			this.s.x, panel.settings.offset, this.s.w1, panel.search.sp, 7, this.s.w2, panel.search.sp, panel.settings.y,
			{
				normal: ui.col.txt_box,
				hover: ui.img.blurDark ? ui.col.text : ui.col.txt_box_h // Regorxxx <- Code cleanup. Remove ui.id.local references
			},
			!ppt.settingsShow,
			void (0),
			() => men.rbtn_up(this.s.x, panel.search.h, true),
			() => 'Settings',
			true,
			'settings'
		);

		this.btns.cross1 = new Btn(
			this.b.x - this.margin / 2, this.hoverArea, this.q.h + this.margin, this.hot_h, 5, this.b.x, this.b.y, this.b.h,
			{
				normal: this.cross.normal,
				hover: this.cross.hover
			},
			!ppt.searchShow || ppt.filterShow || ppt.settingsShow,
			void (0),
			() => search.clear(), () => panel.search.txt ? 'Clear search text (escape)' : 'No search text to clear',
			true,
			'cross1'
		);
		this.setSearchBtnsHide();
	}

	traceBtn(btn, x, y) {
		const o = this.btns[btn];
		return o && o.trace(x, y);
	}

	tt(n, force) {
		if (tooltip.Text === n && !force) return;
		pop.checkTooltipFont('btn');
		tooltip.Text = n;
		tooltip.Activate();
	}

	// Regorxxx <- Filter / View / Source button | Multiple filters support | Allow hidden display on filters/views
	multiBtnKeyDown(vKey) {
		this.multiBtnSetName(
			panel.cleanDisplay(
				vKey === VK_SHIFT
					? panel.viewName
					: vKey === VK_CONTROL
						? panel.sourceName
						: panel.getFilterName()
			),
			true
		);
		this.multiBtnSetTooltip(
			vKey === VK_SHIFT
				? 'View'
				: vKey === VK_CONTROL
					? 'Source'
					: 'Filter'
		);
		this.multiBtnSetType(
			vKey === VK_SHIFT
				? 'view'
				: vKey === VK_CONTROL
					? 'source'
					: 'filter'
		);
	}

	multiBtnKeyUp() {
		this.multiBtnSetName(panel.cleanDisplay(panel.getFilterName()), true); // Regorxxx <- Multiple filters support | Code cleanup | Allow hidden display on filters/views ->
		this.multiBtnSetTooltip('Filter');
		this.multiBtnSetType('filter');
	}

	multiBtnSetName(name, bRepaint) {
		bRepaint = bRepaint && this.multiBtn.name !== name;
		this.multiBtn.name = name;
		if (bRepaint) {
			panel.calcText();
			this.refresh(true);
			panel.searchPaint();
		}
	}

	multiBtnSetTooltip(tt) {
		const bUpdateTT = this.multiBtn.tooltip !== tt;
		this.multiBtn.tooltip = tt;
		if (bUpdateTT && this.btns.filter && this.cur === this.btns.filter) {
			this.btns.filter.tt.showImmediate(this.btns.filter.tiptext());
		}
	}

	multiBtnSetType(type) {
		this.multiBtn.type = type;
	}
	// Regorxxx ->
}

class Btn {
	constructor(x, y, w, h, type, p1, p2, p3, item, hide, l_dn, l_up, tiptext, hand, name, l_dbclk, r_up) { // Regorxxx <- Double click scrollbar | R. Click Search button ->
		this.x = x;
		this.y = y;
		this.w = w;
		this.h = h;
		this.type = type;
		this.p1 = p1;
		this.p2 = p2;
		this.p3 = p3;
		this.item = item;
		this.hide = hide;
		this.l_dn = l_dn;
		this.l_up = l_up;
		this.l_dbclk = l_dbclk; // Regorxxx <- Double click scrollbar ->
		this.r_up = r_up; // Regorxxx <- R. Click Search button ->
		this.tt = new Tooltip;
		this.tiptext = tiptext;
		this.hand = hand;
		this.name = name;
		this.transition_factor = 0;
		this.state = 'normal';
	}

	// Methods

	cs(state) {
		this.state = state;
		if (state === 'down' || state === 'normal') this.tt.clear();
		this.repaint();
	}

	/**
	 * Draws button
	 *
	 * @method
	 * @name draw
	 * @kind method
	 * @memberof Btn
	 * @param {GdiGraphics} gr
	 * @returns {void}
	 */
	draw(gr) {
		switch (this.type) {
			case 1:
			case 2:
				this.drawScrollBtn(gr);
				break;
			case 3:
				ui.theme.SetPartAndStateID(1, this.item[this.state]);
				ui.theme.DrawThemeBackground(gr, this.x, this.y, this.w, this.h);
				if (ppt.sbarWinDarkThemeFix) { gr.FillSolidRect(this.x, this.y, this.w, this.h, $.RGBA(15, 15, 15, 150)); } // Regorxxx <- Scrollbar on windows style improvements ->
				break;
			case 4:
				this.drawSearch(gr);
				break;
			case 5:
				this.drawCross(gr);
				break;
			case 6:
				this.drawFilter(gr);
				break;
			case 7:
				this.drawSettings(gr);
				break;
		}
	}

	drawCross(gr) {
		// Regorxxx <- Code cleanup. Remove ui.id.local references
		const a = panel.search.txt
			? (this.state === 'down' ? 255 : Math.min(170 + (255 - 170) * this.transition_factor, 255))
			: 170;
		// Regorxxx ->
		const crossIm = this.state === 'normal' || !panel.search.txt ? this.item.normal : this.item.hover;
		const colRect = this.state === 'down' ? ui.col.bg4 : ui.getBlend(ui.col.bg4, ui.col.bg5, this.transition_factor, true);
		gr.SetSmoothingMode(SmoothingMode.HighQuality);
		gr.FillRoundRect(this.x, this.y, this.w, this.h, but.arc, but.arc, colRect);
		gr.SetSmoothingMode();
		gr.SetInterpolationMode(InterpolationMode.HighQuality);
		if (crossIm) gr.DrawImage(crossIm, this.p1, this.p2, this.p3, this.p3, 0, 0, crossIm.Width, crossIm.Height, 0, a);
		gr.SetInterpolationMode();
	}

	drawFilter(gr) {
		// Regorxxx <- Code cleanup. Remove ui.id.local references
		const colText = this.state === 'down'
			? this.item.hover
			: ui.getBlend(this.item.hover, this.item.normal, this.transition_factor, true);
		// Regorxxx ->
		const colRect = this.state === 'down' ? ui.col.bg4 : ui.getBlend(ui.col.bg4, ui.col.bg5, this.transition_factor, true);
		gr.SetSmoothingMode(SmoothingMode.HighQuality);
		gr.FillRoundRect(this.x, but.hoverArea, this.w, but.hot_h, but.arc, but.arc, colRect);
		gr.SetSmoothingMode();
		// Regorxxx <- Filter / View / Source button | Limit button size
		const [x, w, bCut] = gr.CalcTextWidth(but.multiBtn.name, panel.filter.font) > window.Width / 3
			? [this.p1 + 10, this.p3 - 20, true]
			: [this.p1, this.p3, false];
		if (ui.img.blurDark) {
			gr.SetTextRenderingHint(5);
			gr.DrawString(but.multiBtn.name, panel.filter.font, colText, x - 1, this.y - 1, w, this.h, bCut ? $.stringFormat(0, 1) | 0x00001000 : $.stringFormat(1, 1));
		} else { gr.GdiDrawText(but.multiBtn.name, panel.filter.font, colText, x, this.y, w, this.h, this.p2 | DT_WORD_ELLIPSIS); }
		// Regorxxx ->
	}

	drawScrollBtn(gr) {
		const a = this.state === 'down' ? but.alpha[2] : Math.min(but.alpha[0] + (but.alpha[1] - but.alpha[0]) * this.transition_factor, but.alpha[1]);
		switch (true) {
			case but.vertical:
				if (this.state !== 'normal' && ui.sbar.type == 1) gr.FillSolidRect(sbar.x, this.y + (this.type == 1 ? but.scr.hotOffset - panel.sbar_o : 0), sbar.w, this.h - but.scr.hotOffset + panel.sbar_o, but.scr.hover);
				if (but.scr.opaque && but.scr.bg) gr.DrawImage(but.scr.bg, this.x + this.p1, this.p2, this.p3, this.p3, 0, 0, but.scr.bg.Width, but.scr.bg.Height, this.type == 1 ? 0 : 180);
				if (but.scr.img) gr.DrawImage(but.scr.img, this.x + this.p1, this.p2, this.p3, this.p3, 0, 0, but.scr.img.Width, but.scr.img.Height, this.type == 1 ? 0 : 180, a);
				break;
			case !but.vertical:
				if (this.state !== 'normal' && ui.sbar.type == 1) gr.FillSolidRect(this.x + (this.type == 1 ? but.scr.hotOffset - panel.sbar_o : 0), sbar.y, this.w - but.scr.hotOffset + panel.sbar_o, sbar.h, but.scr.hover);
				if (but.scr.opaque && but.scr.bg) gr.DrawImage(but.scr.bg, this.p2, this.y + this.p1, this.p3, this.p3, 0, 0, but.scr.bg.Width, but.scr.bg.Height, this.type == 1 ? 270 : 90);
				if (but.scr.img) gr.DrawImage(but.scr.img, this.p2, this.y + this.p1, this.p3, this.p3, 0, 0, but.scr.img.Width, but.scr.img.Height, this.type == 1 ? 270 : 90, a);
				break;
		}
	}

	drawSearch(gr) {
		// Regorxxx <- Code cleanup. Remove ui.id.local references
		const a = this.state === 'down'
			? 255
			: Math.min(170 + (255 - 170) * this.transition_factor, 255);
		// Regorxxx ->
		const colRect = this.state === 'down' ? ui.col.bg4 : ui.getBlend(ui.col.bg4, ui.col.bg5, this.transition_factor, true);
		gr.SetSmoothingMode(SmoothingMode.HighQuality);
		gr.FillRoundRect(this.x, this.y, this.w, this.h, but.arc, but.arc, colRect);
		gr.SetSmoothingMode();
		gr.SetInterpolationMode(InterpolationMode.HighQuality);
		if (this.item.normal) gr.DrawImage(this.item.normal, this.p1, this.p2, this.p3, this.p3, 0, 0, this.item.normal.Width, this.item.normal.Height, 0, a);
		gr.SetInterpolationMode();
	}

	drawSettings(gr) {
		// Regorxxx <- Code cleanup. Remove ui.id.local references
		const colText = this.state === 'down'
			? this.item.hover
			: ui.getBlend(this.item.hover, this.item.normal, this.transition_factor, true);
		// Regorxxx ->
		const colRect = this.state === 'down' ? ui.col.bg4 : ui.getBlend(ui.col.bg4, ui.col.bg5, this.transition_factor, true);
		gr.SetSmoothingMode(SmoothingMode.HighQuality);
		gr.FillRoundRect(this.x, but.hoverArea, this.w, but.hot_h, but.arc, but.arc, colRect);
		gr.SetSmoothingMode();
		if (ui.img.blurDark) {
			gr.SetTextRenderingHint(5);
			gr.DrawString(panel.settings.icon, panel.settings.font, colText, 0, this.y - 1, this.p1, this.p2, $.stringFormat(2, 1));
		}
		else { gr.GdiDrawText(panel.settings.icon, panel.settings.font, colText, 0, this.y, this.p1, this.p2, panel.rc); }
	}

	lbtn_dn(x, y) {
		if (!but.Dn) { return; }
		if (this.l_dn) { this.l_dn(x, y); }
	}

	lbtn_up() {
		if (this.l_up) { this.l_up(); }
	}

	// Regorxxx <- Double click scrollbar | R. Click Search button
	lbtn_dblclk(x, y) {
		if (this.l_dbclk) { this.l_dbclk(x, y); return true; }
		return false;
	}

	rbtn_up(x, y) {
		if (this.r_up) { this.r_up(x, y); return true; }
		return false;
	}
	// Regorxxx ->

	repaint() {
		const expXY = 2;
		const expWH = 4;
		window.RepaintRect(this.x - expXY, this.y - expXY, this.w + expWH, this.h + expWH);
	}

	trace(x, y) {
		but.trace = !this.hide && x > this.x && x < this.x + this.w && y > this.y && y < this.y + this.h;
		return but.trace;
	}

}

class Tooltip {
	constructor() {
		this.id = Math.ceil(Math.random().toFixed(8) * 1000);
		this.tt_timer = new TooltipTimer();
	}

	// Methods

	clear() {
		this.tt_timer.stop(this.id);
	}

	show(text) {
		if (Date.now() - but.tooltip.start > 2000 && but.tooltip.delay) this.showDelayed(text);
		else this.showImmediate(text);
		but.tooltip.start = Date.now();
	}

	showDelayed(text) {
		this.tt_timer.start(this.id, text);
	}

	showImmediate(text) {
		this.tt_timer.set_id(this.id);
		this.tt_timer.stop(this.id);
		but.tt(text);
	}

	stop() {
		this.tt_timer.forceStop();
	}
}

class TooltipTimer {
	constructor() {
		this.delay_timer = null;
		this.tt_caller = void (0);
	}

	// Methods

	forceStop() {
		but.tooltip.delay = true;
		but.tt('');
		if (this.delay_timer) {
			clearTimeout(this.delay_timer);
			this.delay_timer = null;
		}
	}

	set_id(id) {
		this.tt_caller = id;
	}

	start(id, text) {
		const old_caller = this.tt_caller;
		this.tt_caller = id;
		if (!this.delay_timer && tooltip.Text) but.tt(text, old_caller !== this.tt_caller);
		else {
			this.forceStop();
			if (!this.delay_timer) {
				this.delay_timer = setTimeout(() => {
					but.tt(text);
					this.delay_timer = null;
				}, 500);
			}
		}
	}

	stop(id) {
		if (this.tt_caller === id) this.forceStop();
	}
}

class Transition {
	constructor(items, hover) {
		this.hover = hover;
		this.items = items;
		this.transition_timer = null;
	}

	// Methods

	start() {
		const hover_in_step = 0.2;
		const hover_out_step = 0.06;
		if (!this.transition_timer) {
			this.transition_timer = setInterval(() => {
				Object.values(this.items).forEach(v => {
					const saved = v.transition_factor;
					if (this.hover(v)) { v.transition_factor = Math.min(1, v.transition_factor + hover_in_step); }
					else { v.transition_factor = Math.max(0, v.transition_factor - hover_out_step); }
					if (saved !== v.transition_factor) {
						v.repaint();
					}
				});
				const running = Object.values(this.items).some(v => v.transition_factor > 0 && v.transition_factor < 1);
				if (!running) this.stop();
			}, 25);
		}
	}

	stop() {
		if (this.transition_timer) {
			clearInterval(this.transition_timer);
			this.transition_timer = null;
		}
	}
}