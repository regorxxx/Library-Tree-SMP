'use strict';
//30/12/26

if (!('indexOf' in Array.prototype)) {
	Array.prototype.indexOf = function (find, i) { // NOSONAR
		'use strict';
		if (typeof i === 'undefined') { i = 0; }
		if (i < 0) { i += this.length; }
		if (i < 0) { i = 0; }
		for (var n = this.length; i < n; i++) {
			if (i in this && this[i] === find) { return i; }
		}
		return -1;
	};
}
if (!('filter' in Array.prototype)) {
	Array.prototype.filter = function (fun) { // NOSONAR
		'use strict';
		if (typeof this === 'undefined' || this === null) { throw new TypeError('This is undefined or null'); }
		var t = Object(this);
		var len = t.length >>> 0;
		if (typeof fun !== 'function') { throw new TypeError('fun is not a function'); }
		var res = [];
		var thisp = arguments.length > 1 ? arguments[1] : void (0);
		for (var i = 0; i < len; i++) {
			if (i in t) {
				var val = t[i]; // in case fun mutates this
				if (fun.call(thisp, val, i, t)) { res.push(val); }
			}
		}
		return res;
	};
}
if (!('includes' in Array.prototype)) {
	Array.prototype.includes = function (el) {
		return !!~this.indexOf(el);
	};
}
if (!('flat' in Array.prototype)) {
	Array.prototype.flat = function (depth) {
		if (typeof depth === 'undefined') { depth = 1; }
		var flattened = [];
		function flatten(arr, currentDepth) {
			for (var i = 0; i < arr.length; i++) {
				if (Array.isArray(arr[i]) && currentDepth < depth) {
					flatten(arr[i], currentDepth + 1);
				} else {
					flattened.push(arr[i]);
				}
			}
		}
		flatten(this, 0);
		return flattened;
	};
}
if (!('isArray' in Array)) {
	Array.isArray = function (obj) {
		return Object.prototype.toString.call(obj) === '[object Array]';
	};
}
// Production steps of ECMA-262, Edition 6, 22.1.2.1
if (!('from' in Array)) {
	Array.from = (function () {
		var toStr = Object.prototype.toString;
		var isCallable = function (fn) {
			return typeof fn === 'function' || toStr.call(fn) === '[object Function]';
		};
		var toInteger = function (value) {
			var number = Number(value);
			if (isNaN(number)) { return 0; } // NOSONAR
			if (number === 0 || !isFinite(number)) { return number; }
			return (number > 0 ? 1 : -1) * Math.floor(Math.abs(number));
		};
		var maxSafeInteger = Math.pow(2, 53) - 1;
		var toLength = function (value) {
			var len = toInteger(value);
			return Math.min(Math.max(len, 0), maxSafeInteger);
		};
		return function from(arrayLike/*, mapFn, thisArg */) {
			var C = this;
			var items = Object(arrayLike);
			if (arrayLike == null) {
				throw new TypeError('Array.from requires an array-like object - not null or undefined');
			}
			var mapFn = arguments.length > 1 ? arguments[1] : void undefined;
			var T;
			if (typeof mapFn !== 'undefined') {
				if (!isCallable(mapFn)) {
					throw new TypeError('Array.from: when provided, the second argument must be a function');
				}
				if (arguments.length > 2) {
					T = arguments[2];
				}
			}
			var len = toLength(items.length);
			var A = isCallable(C) ? Object(new C(len)) : new Array(len);
			var k = 0;
			var kValue;
			while (k < len) {
				kValue = items[k];
				if (mapFn) {
					A[k] = typeof T === 'undefined' ? mapFn(kValue, k) : mapFn.call(T, kValue, k);
				} else {
					A[k] = kValue;
				}
				k += 1;
			}
			A.length = len;
			return A;
		};
	}());
}
if (!('map' in Array.prototype)) {
	Array.prototype.map = function (callbackfn) {
		var toStr = Object.prototype.toString;
		if (typeof callbackfn !== 'function' && toStr.call(callbackfn) !== '[object Function]') { throw new TypeError('Array.prototype.map callback must be a function'); }
		var O = Object(this);
		var self = typeof O === 'string' ? O.split('') : O;
		var len = self.length >>> 0;
		var thisp = arguments.length > 1 ? arguments[1] : void (0);
		var res = Array.from(O);
		var k = 0;
		while (k < len) {
			if (k in O) {
				var val = O[k];
				res[k] = callbackfn.call(thisp, val, k, O);
			}
			k += 1;
		}
		return res;
	};
}
if (!('trunc' in Math)) {
	Math.trunc = function (v) {
		return v < 0 ? Math.ceil(v) : Math.floor(v);
	};
}
if (!('startsWith' in String.prototype)) {
	String.prototype.startsWith = function (search, rawPos) { // NOSONAR
		var pos = rawPos > 0 ? Math.trunc(rawPos) : 0; // NOSONAR
		return this.substring(pos, pos + search.length) === search;
	};
}
if (!('cut' in String.prototype)) {
	var cutRegex = { multiLine: {}, singleLine: {} };
	String.prototype.cut = function cut(c, bMultiLine) { // NOSONAR
		if (!bMultiLine && !cutRegex.singleLine.hasOwnProperty(c)) { cutRegex.singleLine[c] = new RegExp('^([\\s\\S]{' + c + '})[\\s\\S]{2,}', 'g'); } // eslint-disable-line no-prototype-builtins
		else if (bMultiLine && !cutRegex.multiLine.hasOwnProperty(c)) { cutRegex.multiLine[c] = new RegExp('^(.{' + c + '}).{2,}', 'gm'); } // eslint-disable-line no-prototype-builtins
		return this.replace(bMultiLine ? cutRegex.multiLine[c] : cutRegex.singleLine[c], '$1\u2026'); // …
	};
}
if (!('parseFloat' in Number)) {
	Number.parseFloat = parseFloat; // NOSONAR
}
if (!('parseInt' in Number)) {
	Number.parseInt = parseInt; // NOSONAR
}
if (!('MAX_SMP_INT' in Number)) {
	Number.MAX_SMP_INT = 4294967295;
}
if (!('values' in Object)) {
	Object.values = function (obj) {
		var vals = [];
		for (var key in obj) {
			if (obj.propertyIsEnumerable(key)) { vals.push(obj[key]); } // eslint-disable-line no-prototype-builtins
		}
		return vals;
	};
}
// Expand alert popup with automatic type parsing
var formatArg = function (arg) {
	var type = typeof arg;
	var val = null;
	switch (type) {
		case 'undefined': {
			val = void (0);
			break;
		}
		case 'function':
		case 'number':
		case 'boolean':
		case 'string': {
			val = arg.toString();
			break;
		}
		case 'object':
		default: {
			if (arg !== null) {
				var instance = null;
				switch (true) { // Get object types
					case Array.isArray(arg): { instance = { name: 'Array', type: 'array' }; break; }
					case typeof Set !== 'undefined' && arg instanceof Set: { instance = { name: 'Set', type: 'array' }; break; }
					case typeof Map !== 'undefined' && arg instanceof Map: { instance = { name: 'Map', type: 'array' }; break; }
					case arg instanceof Error: { instance = { name: 'Error', type: 'error' }; break; }
				}
				if (instance) { // Convert to array objects if possible and stringify
					switch (instance.type) {
						case 'array': { val = arg.slice(0); break; }
						case 'error': { val = arg.toString(); break; }
					}
				}
				try {
					val = (instance ? instance.name + ' ' : 'Object ') + JSON.stringify(val || arg, function (k, v) {
						if (typeof v !== 'undefined' && v !== null) {
							if (typeof Set !== 'undefined' && v instanceof Set) {
								return 'Set ' + JSON.stringify(Array.from(v)).replace(/["\n]/g, '');
							}
							else if (typeof Map !== 'undefined' && v instanceof Map) {
								return 'Map ' + JSON.stringify(Array.from(v)).replace(/["\n]/g, '');
							}
							else if (v instanceof Error) {
								return 'Error ' + arg.toString().replace(/["\n]/g, '');
							} else if (typeof v === 'function') {
								return 'Function ' + v.name || 'anonymous';
							} else if (v === Infinity) {
								return 'INFINITY';
							} else if (v === -Infinity) {
								return '-INFINITY';
							}
						}
						return v;
					}).replace(/"(-)?INFINITY"/g, '$1\u221E');
				} catch (e) {
					if (e.message === 'can\'t access dead object') {
						val = 'Console.log: ' + e.message + ': ' + '\n' + type;
					} else {
						// eslint-disable-next-line no-sparse-arrays
						try { val = arg.constructor.name || (arg.constructor.toString().match(/function (\w*)/) || [,])[1]; }
						// eslint-disable-next-line no-unused-vars
						catch (e) { /* empty */ } //NOSONAR
						if (!val) { val = '--unknown type--'; }
					}
				}
			}
			break;
		}
	}
	return val;
};
function popup(msg) { // eslint-disable-line no-unused-vars
	return alert(formatArg(msg));
}