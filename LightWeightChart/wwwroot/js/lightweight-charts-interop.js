var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var _a;
function size(_a2) {
  var width = _a2.width, height = _a2.height;
  if (width < 0) {
    throw new Error("Negative width is not allowed for Size");
  }
  if (height < 0) {
    throw new Error("Negative height is not allowed for Size");
  }
  return {
    width,
    height
  };
}
function equalSizes(first, second) {
  return first.width === second.width && first.height === second.height;
}
var Observable = (
  /** @class */
  (function() {
    function Observable2(win) {
      var _this = this;
      this._resolutionListener = function() {
        return _this._onResolutionChanged();
      };
      this._resolutionMediaQueryList = null;
      this._observers = [];
      this._window = win;
      this._installResolutionListener();
    }
    Observable2.prototype.dispose = function() {
      this._uninstallResolutionListener();
      this._window = null;
    };
    Object.defineProperty(Observable2.prototype, "value", {
      get: function() {
        return this._window.devicePixelRatio;
      },
      enumerable: false,
      configurable: true
    });
    Observable2.prototype.subscribe = function(next) {
      var _this = this;
      var observer = { next };
      this._observers.push(observer);
      return {
        unsubscribe: function() {
          _this._observers = _this._observers.filter(function(o2) {
            return o2 !== observer;
          });
        }
      };
    };
    Observable2.prototype._installResolutionListener = function() {
      if (this._resolutionMediaQueryList !== null) {
        throw new Error("Resolution listener is already installed");
      }
      var dppx = this._window.devicePixelRatio;
      this._resolutionMediaQueryList = this._window.matchMedia("all and (resolution: ".concat(dppx, "dppx)"));
      this._resolutionMediaQueryList.addListener(this._resolutionListener);
    };
    Observable2.prototype._uninstallResolutionListener = function() {
      if (this._resolutionMediaQueryList !== null) {
        this._resolutionMediaQueryList.removeListener(this._resolutionListener);
        this._resolutionMediaQueryList = null;
      }
    };
    Observable2.prototype._reinstallResolutionListener = function() {
      this._uninstallResolutionListener();
      this._installResolutionListener();
    };
    Observable2.prototype._onResolutionChanged = function() {
      var _this = this;
      this._observers.forEach(function(observer) {
        return observer.next(_this._window.devicePixelRatio);
      });
      this._reinstallResolutionListener();
    };
    return Observable2;
  })()
);
function createObservable(win) {
  return new Observable(win);
}
var DevicePixelContentBoxBinding = (
  /** @class */
  (function() {
    function DevicePixelContentBoxBinding2(canvasElement, transformBitmapSize, options) {
      var _a2;
      this._canvasElement = null;
      this._bitmapSizeChangedListeners = [];
      this._suggestedBitmapSize = null;
      this._suggestedBitmapSizeChangedListeners = [];
      this._devicePixelRatioObservable = null;
      this._canvasElementResizeObserver = null;
      this._canvasElement = canvasElement;
      this._canvasElementClientSize = size({
        width: this._canvasElement.clientWidth,
        height: this._canvasElement.clientHeight
      });
      this._transformBitmapSize = transformBitmapSize !== null && transformBitmapSize !== void 0 ? transformBitmapSize : (function(size2) {
        return size2;
      });
      this._allowResizeObserver = (_a2 = options === null || options === void 0 ? void 0 : options.allowResizeObserver) !== null && _a2 !== void 0 ? _a2 : true;
      this._chooseAndInitObserver();
    }
    DevicePixelContentBoxBinding2.prototype.dispose = function() {
      var _a2, _b;
      if (this._canvasElement === null) {
        throw new Error("Object is disposed");
      }
      (_a2 = this._canvasElementResizeObserver) === null || _a2 === void 0 ? void 0 : _a2.disconnect();
      this._canvasElementResizeObserver = null;
      (_b = this._devicePixelRatioObservable) === null || _b === void 0 ? void 0 : _b.dispose();
      this._devicePixelRatioObservable = null;
      this._suggestedBitmapSizeChangedListeners.length = 0;
      this._bitmapSizeChangedListeners.length = 0;
      this._canvasElement = null;
    };
    Object.defineProperty(DevicePixelContentBoxBinding2.prototype, "canvasElement", {
      get: function() {
        if (this._canvasElement === null) {
          throw new Error("Object is disposed");
        }
        return this._canvasElement;
      },
      enumerable: false,
      configurable: true
    });
    Object.defineProperty(DevicePixelContentBoxBinding2.prototype, "canvasElementClientSize", {
      get: function() {
        return this._canvasElementClientSize;
      },
      enumerable: false,
      configurable: true
    });
    Object.defineProperty(DevicePixelContentBoxBinding2.prototype, "bitmapSize", {
      get: function() {
        return size({
          width: this.canvasElement.width,
          height: this.canvasElement.height
        });
      },
      enumerable: false,
      configurable: true
    });
    DevicePixelContentBoxBinding2.prototype.resizeCanvasElement = function(clientSize) {
      this._canvasElementClientSize = size(clientSize);
      this.canvasElement.style.width = "".concat(this._canvasElementClientSize.width, "px");
      this.canvasElement.style.height = "".concat(this._canvasElementClientSize.height, "px");
      this._invalidateBitmapSize();
    };
    DevicePixelContentBoxBinding2.prototype.subscribeBitmapSizeChanged = function(listener) {
      this._bitmapSizeChangedListeners.push(listener);
    };
    DevicePixelContentBoxBinding2.prototype.unsubscribeBitmapSizeChanged = function(listener) {
      this._bitmapSizeChangedListeners = this._bitmapSizeChangedListeners.filter(function(l2) {
        return l2 !== listener;
      });
    };
    Object.defineProperty(DevicePixelContentBoxBinding2.prototype, "suggestedBitmapSize", {
      get: function() {
        return this._suggestedBitmapSize;
      },
      enumerable: false,
      configurable: true
    });
    DevicePixelContentBoxBinding2.prototype.subscribeSuggestedBitmapSizeChanged = function(listener) {
      this._suggestedBitmapSizeChangedListeners.push(listener);
    };
    DevicePixelContentBoxBinding2.prototype.unsubscribeSuggestedBitmapSizeChanged = function(listener) {
      this._suggestedBitmapSizeChangedListeners = this._suggestedBitmapSizeChangedListeners.filter(function(l2) {
        return l2 !== listener;
      });
    };
    DevicePixelContentBoxBinding2.prototype.applySuggestedBitmapSize = function() {
      if (this._suggestedBitmapSize === null) {
        return;
      }
      var oldSuggestedSize = this._suggestedBitmapSize;
      this._suggestedBitmapSize = null;
      this._resizeBitmap(oldSuggestedSize);
      this._emitSuggestedBitmapSizeChanged(oldSuggestedSize, this._suggestedBitmapSize);
    };
    DevicePixelContentBoxBinding2.prototype._resizeBitmap = function(newSize) {
      var oldSize = this.bitmapSize;
      if (equalSizes(oldSize, newSize)) {
        return;
      }
      this.canvasElement.width = newSize.width;
      this.canvasElement.height = newSize.height;
      this._emitBitmapSizeChanged(oldSize, newSize);
    };
    DevicePixelContentBoxBinding2.prototype._emitBitmapSizeChanged = function(oldSize, newSize) {
      var _this = this;
      this._bitmapSizeChangedListeners.forEach(function(listener) {
        return listener.call(_this, oldSize, newSize);
      });
    };
    DevicePixelContentBoxBinding2.prototype._suggestNewBitmapSize = function(newSize) {
      var oldSuggestedSize = this._suggestedBitmapSize;
      var finalNewSize = size(this._transformBitmapSize(newSize, this._canvasElementClientSize));
      var newSuggestedSize = equalSizes(this.bitmapSize, finalNewSize) ? null : finalNewSize;
      if (oldSuggestedSize === null && newSuggestedSize === null) {
        return;
      }
      if (oldSuggestedSize !== null && newSuggestedSize !== null && equalSizes(oldSuggestedSize, newSuggestedSize)) {
        return;
      }
      this._suggestedBitmapSize = newSuggestedSize;
      this._emitSuggestedBitmapSizeChanged(oldSuggestedSize, newSuggestedSize);
    };
    DevicePixelContentBoxBinding2.prototype._emitSuggestedBitmapSizeChanged = function(oldSize, newSize) {
      var _this = this;
      this._suggestedBitmapSizeChangedListeners.forEach(function(listener) {
        return listener.call(_this, oldSize, newSize);
      });
    };
    DevicePixelContentBoxBinding2.prototype._chooseAndInitObserver = function() {
      var _this = this;
      if (!this._allowResizeObserver) {
        this._initDevicePixelRatioObservable();
        return;
      }
      isDevicePixelContentBoxSupported().then(function(isSupported) {
        return isSupported ? _this._initResizeObserver() : _this._initDevicePixelRatioObservable();
      });
    };
    DevicePixelContentBoxBinding2.prototype._initDevicePixelRatioObservable = function() {
      var _this = this;
      if (this._canvasElement === null) {
        return;
      }
      var win = canvasElementWindow(this._canvasElement);
      if (win === null) {
        throw new Error("No window is associated with the canvas");
      }
      this._devicePixelRatioObservable = createObservable(win);
      this._devicePixelRatioObservable.subscribe(function() {
        return _this._invalidateBitmapSize();
      });
      this._invalidateBitmapSize();
    };
    DevicePixelContentBoxBinding2.prototype._invalidateBitmapSize = function() {
      var _a2, _b;
      if (this._canvasElement === null) {
        return;
      }
      var win = canvasElementWindow(this._canvasElement);
      if (win === null) {
        return;
      }
      var ratio = (_b = (_a2 = this._devicePixelRatioObservable) === null || _a2 === void 0 ? void 0 : _a2.value) !== null && _b !== void 0 ? _b : win.devicePixelRatio;
      var canvasRects = this._canvasElement.getClientRects();
      var newSize = (
        // eslint-disable-next-line no-negated-condition
        canvasRects[0] !== void 0 ? predictedBitmapSize(canvasRects[0], ratio) : size({
          width: this._canvasElementClientSize.width * ratio,
          height: this._canvasElementClientSize.height * ratio
        })
      );
      this._suggestNewBitmapSize(newSize);
    };
    DevicePixelContentBoxBinding2.prototype._initResizeObserver = function() {
      var _this = this;
      if (this._canvasElement === null) {
        return;
      }
      this._canvasElementResizeObserver = new ResizeObserver(function(entries) {
        var entry = entries.find(function(entry2) {
          return entry2.target === _this._canvasElement;
        });
        if (!entry || !entry.devicePixelContentBoxSize || !entry.devicePixelContentBoxSize[0]) {
          return;
        }
        var entrySize = entry.devicePixelContentBoxSize[0];
        var newSize = size({
          width: entrySize.inlineSize,
          height: entrySize.blockSize
        });
        _this._suggestNewBitmapSize(newSize);
      });
      this._canvasElementResizeObserver.observe(this._canvasElement, { box: "device-pixel-content-box" });
    };
    return DevicePixelContentBoxBinding2;
  })()
);
function bindTo(canvasElement, target) {
  {
    return new DevicePixelContentBoxBinding(canvasElement, target.transform, target.options);
  }
}
function canvasElementWindow(canvasElement) {
  return canvasElement.ownerDocument.defaultView;
}
function isDevicePixelContentBoxSupported() {
  return new Promise(function(resolve) {
    var ro = new ResizeObserver(function(entries) {
      resolve(entries.every(function(entry) {
        return "devicePixelContentBoxSize" in entry;
      }));
      ro.disconnect();
    });
    ro.observe(document.body, { box: "device-pixel-content-box" });
  }).catch(function() {
    return false;
  });
}
function predictedBitmapSize(canvasRect, ratio) {
  return size({
    width: Math.round(canvasRect.left * ratio + canvasRect.width * ratio) - Math.round(canvasRect.left * ratio),
    height: Math.round(canvasRect.top * ratio + canvasRect.height * ratio) - Math.round(canvasRect.top * ratio)
  });
}
var CanvasRenderingTarget2D = (
  /** @class */
  (function() {
    function CanvasRenderingTarget2D2(context, mediaSize, bitmapSize) {
      if (mediaSize.width === 0 || mediaSize.height === 0) {
        throw new TypeError("Rendering target could only be created on a media with positive width and height");
      }
      this._mediaSize = mediaSize;
      if (bitmapSize.width === 0 || bitmapSize.height === 0) {
        throw new TypeError("Rendering target could only be created using a bitmap with positive integer width and height");
      }
      this._bitmapSize = bitmapSize;
      this._context = context;
    }
    CanvasRenderingTarget2D2.prototype.useMediaCoordinateSpace = function(f2) {
      try {
        this._context.save();
        this._context.setTransform(1, 0, 0, 1, 0, 0);
        this._context.scale(this._horizontalPixelRatio, this._verticalPixelRatio);
        return f2({
          context: this._context,
          mediaSize: this._mediaSize
        });
      } finally {
        this._context.restore();
      }
    };
    CanvasRenderingTarget2D2.prototype.useBitmapCoordinateSpace = function(f2) {
      try {
        this._context.save();
        this._context.setTransform(1, 0, 0, 1, 0, 0);
        return f2({
          context: this._context,
          mediaSize: this._mediaSize,
          bitmapSize: this._bitmapSize,
          horizontalPixelRatio: this._horizontalPixelRatio,
          verticalPixelRatio: this._verticalPixelRatio
        });
      } finally {
        this._context.restore();
      }
    };
    Object.defineProperty(CanvasRenderingTarget2D2.prototype, "_horizontalPixelRatio", {
      get: function() {
        return this._bitmapSize.width / this._mediaSize.width;
      },
      enumerable: false,
      configurable: true
    });
    Object.defineProperty(CanvasRenderingTarget2D2.prototype, "_verticalPixelRatio", {
      get: function() {
        return this._bitmapSize.height / this._mediaSize.height;
      },
      enumerable: false,
      configurable: true
    });
    return CanvasRenderingTarget2D2;
  })()
);
function tryCreateCanvasRenderingTarget2D(binding, contextOptions) {
  var mediaSize = binding.canvasElementClientSize;
  if (mediaSize.width === 0 || mediaSize.height === 0) {
    return null;
  }
  var bitmapSize = binding.bitmapSize;
  if (bitmapSize.width === 0 || bitmapSize.height === 0) {
    return null;
  }
  var context = binding.canvasElement.getContext("2d", contextOptions);
  if (context === null) {
    return null;
  }
  return new CanvasRenderingTarget2D(context, mediaSize, bitmapSize);
}
/*!
 * @license
 * TradingView Lightweight Charts™ v5.0.7
 * Copyright (c) 2025 TradingView, Inc.
 * Licensed under Apache License 2.0 https://www.apache.org/licenses/LICENSE-2.0
 */
const e = { title: "", visible: true, lastValueVisible: true, priceLineVisible: true, priceLineSource: 0, priceLineWidth: 1, priceLineColor: "", priceLineStyle: 2, baseLineVisible: true, baseLineWidth: 1, baseLineColor: "#B2B5BE", baseLineStyle: 0, priceFormat: { type: "price", precision: 2, minMove: 0.01 } };
var r, h;
function a(t, i) {
  const s = { 0: [], 1: [t.lineWidth, t.lineWidth], 2: [2 * t.lineWidth, 2 * t.lineWidth], 3: [6 * t.lineWidth, 6 * t.lineWidth], 4: [t.lineWidth, 4 * t.lineWidth] }[i];
  t.setLineDash(s);
}
function l(t, i, s, n) {
  t.beginPath();
  const e2 = t.lineWidth % 2 ? 0.5 : 0;
  t.moveTo(s, i + e2), t.lineTo(n, i + e2), t.stroke();
}
function o(t, i) {
  if (!t) throw new Error("Assertion failed" + (i ? ": " + i : ""));
}
function _(t) {
  if (void 0 === t) throw new Error("Value is undefined");
  return t;
}
function u(t) {
  if (null === t) throw new Error("Value is null");
  return t;
}
function c(t) {
  return u(_(t));
}
!(function(t) {
  t[t.Simple = 0] = "Simple", t[t.WithSteps = 1] = "WithSteps", t[t.Curved = 2] = "Curved";
})(r || (r = {})), (function(t) {
  t[t.Solid = 0] = "Solid", t[t.Dotted = 1] = "Dotted", t[t.Dashed = 2] = "Dashed", t[t.LargeDashed = 3] = "LargeDashed", t[t.SparseDotted = 4] = "SparseDotted";
})(h || (h = {}));
class d {
  constructor() {
    this.t = [];
  }
  i(t, i, s) {
    const n = { h: t, l: i, o: true === s };
    this.t.push(n);
  }
  _(t) {
    const i = this.t.findIndex(((i2) => t === i2.h));
    i > -1 && this.t.splice(i, 1);
  }
  u(t) {
    this.t = this.t.filter(((i) => i.l !== t));
  }
  p(t, i, s) {
    const n = [...this.t];
    this.t = this.t.filter(((t2) => !t2.o)), n.forEach(((n2) => n2.h(t, i, s)));
  }
  v() {
    return this.t.length > 0;
  }
  m() {
    this.t = [];
  }
}
function f(t, ...i) {
  for (const s of i) for (const i2 in s) void 0 !== s[i2] && Object.prototype.hasOwnProperty.call(s, i2) && !["__proto__", "constructor", "prototype"].includes(i2) && ("object" != typeof s[i2] || void 0 === t[i2] || Array.isArray(s[i2]) ? t[i2] = s[i2] : f(t[i2], s[i2]));
  return t;
}
function p(t) {
  return "number" == typeof t && isFinite(t);
}
function v(t) {
  return "number" == typeof t && t % 1 == 0;
}
function m(t) {
  return "string" == typeof t;
}
function w(t) {
  return "boolean" == typeof t;
}
function g(t) {
  const i = t;
  if (!i || "object" != typeof i) return i;
  let s, n, e2;
  for (n in s = Array.isArray(i) ? [] : {}, i) i.hasOwnProperty(n) && (e2 = i[n], s[n] = e2 && "object" == typeof e2 ? g(e2) : e2);
  return s;
}
function M(t) {
  return null !== t;
}
function b(t) {
  return null === t ? void 0 : t;
}
const S = "-apple-system, BlinkMacSystemFont, 'Trebuchet MS', Roboto, Ubuntu, sans-serif";
function x(t, i, s) {
  return void 0 === i && (i = S), `${s = void 0 !== s ? `${s} ` : ""}${t}px ${i}`;
}
class C {
  constructor(t) {
    this.M = { S: 1, C: 5, k: NaN, P: "", T: "", R: "", D: "", V: 0, I: 0, B: 0, A: 0, L: 0 }, this.O = t;
  }
  N() {
    const t = this.M, i = this.W(), s = this.F();
    return t.k === i && t.T === s || (t.k = i, t.T = s, t.P = x(i, s), t.A = 2.5 / 12 * i, t.V = t.A, t.I = i / 12 * t.C, t.B = i / 12 * t.C, t.L = 0), t.R = this.H(), t.D = this.U(), this.M;
  }
  H() {
    return this.O.N().layout.textColor;
  }
  U() {
    return this.O.$();
  }
  W() {
    return this.O.N().layout.fontSize;
  }
  F() {
    return this.O.N().layout.fontFamily;
  }
}
function y(t) {
  return t < 0 ? 0 : t > 255 ? 255 : Math.round(t) || 0;
}
function k(t) {
  return 0.199 * t[0] + 0.687 * t[1] + 0.114 * t[2];
}
class P {
  constructor(t, i) {
    this.q = /* @__PURE__ */ new Map(), this.Y = t, i && (this.q = i);
  }
  j(t, i) {
    if ("transparent" === t) return t;
    const s = this.K(t), n = s[3];
    return `rgba(${s[0]}, ${s[1]}, ${s[2]}, ${i * n})`;
  }
  X(t) {
    const i = this.K(t);
    return { Z: `rgb(${i[0]}, ${i[1]}, ${i[2]})`, G: k(i) > 160 ? "black" : "white" };
  }
  J(t) {
    return k(this.K(t));
  }
  tt(t, i, s) {
    const [n, e2, r2, h2] = this.K(t), [a2, l2, o2, _2] = this.K(i), u2 = [y(n + s * (a2 - n)), y(e2 + s * (l2 - e2)), y(r2 + s * (o2 - r2)), (c2 = h2 + s * (_2 - h2), c2 <= 0 || c2 > 1 ? Math.min(Math.max(c2, 0), 1) : Math.round(1e4 * c2) / 1e4)];
    var c2;
    return `rgba(${u2[0]}, ${u2[1]}, ${u2[2]}, ${u2[3]})`;
  }
  K(t) {
    const i = this.q.get(t);
    if (i) return i;
    const s = (function(t2) {
      const i2 = document.createElement("div");
      i2.style.display = "none", document.body.appendChild(i2), i2.style.color = t2;
      const s2 = window.getComputedStyle(i2).color;
      return document.body.removeChild(i2), s2;
    })(t), n = s.match(/^rgba?\s*\((\d+),\s*(\d+),\s*(\d+)(?:,\s*(\d*\.?\d+))?\)$/);
    if (!n) {
      if (this.Y.length) for (const i2 of this.Y) {
        const s2 = i2(t);
        if (s2) return this.q.set(t, s2), s2;
      }
      throw new Error(`Failed to parse color: ${t}`);
    }
    const e2 = [parseInt(n[1], 10), parseInt(n[2], 10), parseInt(n[3], 10), n[4] ? parseFloat(n[4]) : 1];
    return this.q.set(t, e2), e2;
  }
}
class T {
  constructor() {
    this.it = [];
  }
  st(t) {
    this.it = t;
  }
  nt(t, i, s) {
    this.it.forEach(((n) => {
      n.nt(t, i, s);
    }));
  }
}
class R {
  nt(t, i, s) {
    t.useBitmapCoordinateSpace(((t2) => this.et(t2, i, s)));
  }
}
class D extends R {
  constructor() {
    super(...arguments), this.rt = null;
  }
  ht(t) {
    this.rt = t;
  }
  et({ context: t, horizontalPixelRatio: i, verticalPixelRatio: s }) {
    if (null === this.rt || null === this.rt.lt) return;
    const n = this.rt.lt, e2 = this.rt, r2 = Math.max(1, Math.floor(i)) % 2 / 2, h2 = (h3) => {
      t.beginPath();
      for (let a2 = n.to - 1; a2 >= n.from; --a2) {
        const n2 = e2.ot[a2], l2 = Math.round(n2._t * i) + r2, o2 = n2.ut * s, _2 = h3 * s + r2;
        t.moveTo(l2, o2), t.arc(l2, o2, _2, 0, 2 * Math.PI);
      }
      t.fill();
    };
    e2.ct > 0 && (t.fillStyle = e2.dt, h2(e2.ft + e2.ct)), t.fillStyle = e2.vt, h2(e2.ft);
  }
}
function V() {
  return { ot: [{ _t: 0, ut: 0, wt: 0, gt: 0 }], vt: "", dt: "", ft: 0, ct: 0, lt: null };
}
const I = { from: 0, to: 1 };
class B {
  constructor(t, i, s) {
    this.Mt = new T(), this.bt = [], this.St = [], this.xt = true, this.O = t, this.Ct = i, this.yt = s, this.Mt.st(this.bt);
  }
  kt(t) {
    this.Pt(), this.xt = true;
  }
  Tt() {
    return this.xt && (this.Rt(), this.xt = false), this.Mt;
  }
  Pt() {
    const t = this.yt.Dt();
    t.length !== this.bt.length && (this.St = t.map(V), this.bt = this.St.map(((t2) => {
      const i = new D();
      return i.ht(t2), i;
    })), this.Mt.st(this.bt));
  }
  Rt() {
    const t = 2 === this.Ct.N().mode || !this.Ct.Vt(), i = this.yt.It(), s = this.Ct.Bt(), n = this.O.At();
    this.Pt(), i.forEach(((i2, e2) => {
      const r2 = this.St[e2], h2 = i2.Et(s), a2 = i2.zt();
      !t && null !== h2 && i2.Vt() && null !== a2 ? (r2.vt = h2.Lt, r2.ft = h2.ft, r2.ct = h2.Ot, r2.ot[0].gt = h2.gt, r2.ot[0].ut = i2.Wt().Nt(h2.gt, a2.Ft), r2.dt = h2.Ht ?? this.O.Ut(r2.ot[0].ut / i2.Wt().$t()), r2.ot[0].wt = s, r2.ot[0]._t = n.qt(s), r2.lt = I) : r2.lt = null;
    }));
  }
}
class A extends R {
  constructor(t) {
    super(), this.Yt = t;
  }
  et({ context: t, bitmapSize: i, horizontalPixelRatio: s, verticalPixelRatio: n }) {
    if (null === this.Yt) return;
    const e2 = this.Yt.jt.Vt, r2 = this.Yt.Kt.Vt;
    if (!e2 && !r2) return;
    const h2 = Math.round(this.Yt._t * s), o2 = Math.round(this.Yt.ut * n);
    t.lineCap = "butt", e2 && h2 >= 0 && (t.lineWidth = Math.floor(this.Yt.jt.ct * s), t.strokeStyle = this.Yt.jt.R, t.fillStyle = this.Yt.jt.R, a(t, this.Yt.jt.Xt), (function(t2, i2, s2, n2) {
      t2.beginPath();
      const e3 = t2.lineWidth % 2 ? 0.5 : 0;
      t2.moveTo(i2 + e3, s2), t2.lineTo(i2 + e3, n2), t2.stroke();
    })(t, h2, 0, i.height)), r2 && o2 >= 0 && (t.lineWidth = Math.floor(this.Yt.Kt.ct * n), t.strokeStyle = this.Yt.Kt.R, t.fillStyle = this.Yt.Kt.R, a(t, this.Yt.Kt.Xt), l(t, o2, 0, i.width));
  }
}
class E {
  constructor(t, i) {
    this.xt = true, this.Zt = { jt: { ct: 1, Xt: 0, R: "", Vt: false }, Kt: { ct: 1, Xt: 0, R: "", Vt: false }, _t: 0, ut: 0 }, this.Gt = new A(this.Zt), this.Jt = t, this.yt = i;
  }
  kt() {
    this.xt = true;
  }
  Tt(t) {
    return this.xt && (this.Rt(), this.xt = false), this.Gt;
  }
  Rt() {
    const t = this.Jt.Vt(), i = this.yt.Qt().N().crosshair, s = this.Zt;
    if (2 === i.mode) return s.Kt.Vt = false, void (s.jt.Vt = false);
    s.Kt.Vt = t && this.Jt.ti(this.yt), s.jt.Vt = t && this.Jt.ii(), s.Kt.ct = i.horzLine.width, s.Kt.Xt = i.horzLine.style, s.Kt.R = i.horzLine.color, s.jt.ct = i.vertLine.width, s.jt.Xt = i.vertLine.style, s.jt.R = i.vertLine.color, s._t = this.Jt.si(), s.ut = this.Jt.ni();
  }
}
function z(t, i, s, n, e2, r2) {
  t.fillRect(i + r2, s, n - 2 * r2, r2), t.fillRect(i + r2, s + e2 - r2, n - 2 * r2, r2), t.fillRect(i, s, r2, e2), t.fillRect(i + n - r2, s, r2, e2);
}
function L(t, i, s, n, e2, r2) {
  t.save(), t.globalCompositeOperation = "copy", t.fillStyle = r2, t.fillRect(i, s, n, e2), t.restore();
}
function O(t, i, s, n, e2, r2) {
  t.beginPath(), t.roundRect ? t.roundRect(i, s, n, e2, r2) : (t.lineTo(i + n - r2[1], s), 0 !== r2[1] && t.arcTo(i + n, s, i + n, s + r2[1], r2[1]), t.lineTo(i + n, s + e2 - r2[2]), 0 !== r2[2] && t.arcTo(i + n, s + e2, i + n - r2[2], s + e2, r2[2]), t.lineTo(i + r2[3], s + e2), 0 !== r2[3] && t.arcTo(i, s + e2, i, s + e2 - r2[3], r2[3]), t.lineTo(i, s + r2[0]), 0 !== r2[0] && t.arcTo(i, s, i + r2[0], s, r2[0]));
}
function N(t, i, s, n, e2, r2, h2 = 0, a2 = [0, 0, 0, 0], l2 = "") {
  if (t.save(), !h2 || !l2 || l2 === r2) return O(t, i, s, n, e2, a2), t.fillStyle = r2, t.fill(), void t.restore();
  const o2 = h2 / 2;
  var _2;
  O(t, i + o2, s + o2, n - h2, e2 - h2, (_2 = -o2, a2.map(((t2) => 0 === t2 ? t2 : t2 + _2)))), "transparent" !== r2 && (t.fillStyle = r2, t.fill()), "transparent" !== l2 && (t.lineWidth = h2, t.strokeStyle = l2, t.closePath(), t.stroke()), t.restore();
}
function W(t, i, s, n, e2, r2, h2) {
  t.save(), t.globalCompositeOperation = "copy";
  const a2 = t.createLinearGradient(0, 0, 0, e2);
  a2.addColorStop(0, r2), a2.addColorStop(1, h2), t.fillStyle = a2, t.fillRect(i, s, n, e2), t.restore();
}
class F {
  constructor(t, i) {
    this.ht(t, i);
  }
  ht(t, i) {
    this.Yt = t, this.ei = i;
  }
  $t(t, i) {
    return this.Yt.Vt ? t.k + t.A + t.V : 0;
  }
  nt(t, i, s, n) {
    if (!this.Yt.Vt || 0 === this.Yt.ri.length) return;
    const e2 = this.Yt.R, r2 = this.ei.Z, h2 = t.useBitmapCoordinateSpace(((t2) => {
      const h3 = t2.context;
      h3.font = i.P;
      const a2 = this.hi(t2, i, s, n), l2 = a2.ai;
      return a2.li ? N(h3, l2.oi, l2._i, l2.ui, l2.ci, r2, l2.di, [l2.ft, 0, 0, l2.ft], r2) : N(h3, l2.fi, l2._i, l2.ui, l2.ci, r2, l2.di, [0, l2.ft, l2.ft, 0], r2), this.Yt.pi && (h3.fillStyle = e2, h3.fillRect(l2.fi, l2.mi, l2.wi - l2.fi, l2.gi)), this.Yt.Mi && (h3.fillStyle = i.D, h3.fillRect(a2.li ? l2.bi - l2.di : 0, l2._i, l2.di, l2.Si - l2._i)), a2;
    }));
    t.useMediaCoordinateSpace((({ context: t2 }) => {
      const s2 = h2.xi;
      t2.font = i.P, t2.textAlign = h2.li ? "right" : "left", t2.textBaseline = "middle", t2.fillStyle = e2, t2.fillText(this.Yt.ri, s2.Ci, (s2._i + s2.Si) / 2 + s2.yi);
    }));
  }
  hi(t, i, s, n) {
    const { context: e2, bitmapSize: r2, mediaSize: h2, horizontalPixelRatio: a2, verticalPixelRatio: l2 } = t, o2 = this.Yt.pi || !this.Yt.ki ? i.C : 0, _2 = this.Yt.Pi ? i.S : 0, u2 = i.A + this.ei.Ti, c2 = i.V + this.ei.Ri, d2 = i.I, f2 = i.B, p2 = this.Yt.ri, v2 = i.k, m2 = s.Di(e2, p2), w2 = Math.ceil(s.Vi(e2, p2)), g2 = v2 + u2 + c2, M2 = i.S + d2 + f2 + w2 + o2, b2 = Math.max(1, Math.floor(l2));
    let S2 = Math.round(g2 * l2);
    S2 % 2 != b2 % 2 && (S2 += 1);
    const x2 = _2 > 0 ? Math.max(1, Math.floor(_2 * a2)) : 0, C2 = Math.round(M2 * a2), y2 = Math.round(o2 * a2), k2 = this.ei.Ii ?? this.ei.Bi, P2 = Math.round(k2 * l2) - Math.floor(0.5 * l2), T2 = Math.floor(P2 + b2 / 2 - S2 / 2), R2 = T2 + S2, D2 = "right" === n, V2 = D2 ? h2.width - _2 : _2, I2 = D2 ? r2.width - x2 : x2;
    let B2, A2, E2;
    return D2 ? (B2 = I2 - C2, A2 = I2 - y2, E2 = V2 - o2 - d2 - _2) : (B2 = I2 + C2, A2 = I2 + y2, E2 = V2 + o2 + d2), { li: D2, ai: { _i: T2, mi: P2, Si: R2, ui: C2, ci: S2, ft: 2 * a2, di: x2, oi: B2, fi: I2, wi: A2, gi: b2, bi: r2.width }, xi: { _i: T2 / l2, Si: R2 / l2, Ci: E2, yi: m2 } };
  }
}
class H {
  constructor(t) {
    this.Ai = { Bi: 0, Z: "#000", Ri: 0, Ti: 0 }, this.Ei = { ri: "", Vt: false, pi: true, ki: false, Ht: "", R: "#FFF", Mi: false, Pi: false }, this.zi = { ri: "", Vt: false, pi: false, ki: true, Ht: "", R: "#FFF", Mi: true, Pi: true }, this.xt = true, this.Li = new (t || F)(this.Ei, this.Ai), this.Oi = new (t || F)(this.zi, this.Ai);
  }
  ri() {
    return this.Ni(), this.Ei.ri;
  }
  Bi() {
    return this.Ni(), this.Ai.Bi;
  }
  kt() {
    this.xt = true;
  }
  $t(t, i = false) {
    return Math.max(this.Li.$t(t, i), this.Oi.$t(t, i));
  }
  Wi() {
    return this.Ai.Ii || 0;
  }
  Fi(t) {
    this.Ai.Ii = t;
  }
  Hi() {
    return this.Ni(), this.Ei.Vt || this.zi.Vt;
  }
  Ui() {
    return this.Ni(), this.Ei.Vt;
  }
  Tt(t) {
    return this.Ni(), this.Ei.pi = this.Ei.pi && t.N().ticksVisible, this.zi.pi = this.zi.pi && t.N().ticksVisible, this.Li.ht(this.Ei, this.Ai), this.Oi.ht(this.zi, this.Ai), this.Li;
  }
  $i() {
    return this.Ni(), this.Li.ht(this.Ei, this.Ai), this.Oi.ht(this.zi, this.Ai), this.Oi;
  }
  Ni() {
    this.xt && (this.Ei.pi = true, this.zi.pi = false, this.qi(this.Ei, this.zi, this.Ai));
  }
}
class U extends H {
  constructor(t, i, s) {
    super(), this.Jt = t, this.Yi = i, this.ji = s;
  }
  qi(t, i, s) {
    if (t.Vt = false, 2 === this.Jt.N().mode) return;
    const n = this.Jt.N().horzLine;
    if (!n.labelVisible) return;
    const e2 = this.Yi.zt();
    if (!this.Jt.Vt() || this.Yi.Ki() || null === e2) return;
    const r2 = this.Yi.Xi().X(n.labelBackgroundColor);
    s.Z = r2.Z, t.R = r2.G;
    const h2 = 2 / 12 * this.Yi.k();
    s.Ti = h2, s.Ri = h2;
    const a2 = this.ji(this.Yi);
    s.Bi = a2.Bi, t.ri = this.Yi.Zi(a2.gt, e2), t.Vt = true;
  }
}
const $ = /[1-9]/g;
class q {
  constructor() {
    this.Yt = null;
  }
  ht(t) {
    this.Yt = t;
  }
  nt(t, i) {
    if (null === this.Yt || false === this.Yt.Vt || 0 === this.Yt.ri.length) return;
    const s = t.useMediaCoordinateSpace((({ context: t2 }) => (t2.font = i.P, Math.round(i.Gi.Vi(t2, u(this.Yt).ri, $)))));
    if (s <= 0) return;
    const n = i.Ji, e2 = s + 2 * n, r2 = e2 / 2, h2 = this.Yt.Qi;
    let a2 = this.Yt.Bi, l2 = Math.floor(a2 - r2) + 0.5;
    l2 < 0 ? (a2 += Math.abs(0 - l2), l2 = Math.floor(a2 - r2) + 0.5) : l2 + e2 > h2 && (a2 -= Math.abs(h2 - (l2 + e2)), l2 = Math.floor(a2 - r2) + 0.5);
    const o2 = l2 + e2, _2 = Math.ceil(0 + i.S + i.C + i.A + i.k + i.V);
    t.useBitmapCoordinateSpace((({ context: t2, horizontalPixelRatio: s2, verticalPixelRatio: n2 }) => {
      const e3 = u(this.Yt);
      t2.fillStyle = e3.Z;
      const r3 = Math.round(l2 * s2), h3 = Math.round(0 * n2), a3 = Math.round(o2 * s2), c2 = Math.round(_2 * n2), d2 = Math.round(2 * s2);
      if (t2.beginPath(), t2.moveTo(r3, h3), t2.lineTo(r3, c2 - d2), t2.arcTo(r3, c2, r3 + d2, c2, d2), t2.lineTo(a3 - d2, c2), t2.arcTo(a3, c2, a3, c2 - d2, d2), t2.lineTo(a3, h3), t2.fill(), e3.pi) {
        const r4 = Math.round(e3.Bi * s2), a4 = h3, l3 = Math.round((a4 + i.C) * n2);
        t2.fillStyle = e3.R;
        const o3 = Math.max(1, Math.floor(s2)), _3 = Math.floor(0.5 * s2);
        t2.fillRect(r4 - _3, a4, o3, l3 - a4);
      }
    })), t.useMediaCoordinateSpace((({ context: t2 }) => {
      const s2 = u(this.Yt), e3 = 0 + i.S + i.C + i.A + i.k / 2;
      t2.font = i.P, t2.textAlign = "left", t2.textBaseline = "middle", t2.fillStyle = s2.R;
      const r3 = i.Gi.Di(t2, "Apr0");
      t2.translate(l2 + n, e3 + r3), t2.fillText(s2.ri, 0, 0);
    }));
  }
}
class Y {
  constructor(t, i, s) {
    this.xt = true, this.Gt = new q(), this.Zt = { Vt: false, Z: "#4c525e", R: "white", ri: "", Qi: 0, Bi: NaN, pi: true }, this.Ct = t, this.ts = i, this.ji = s;
  }
  kt() {
    this.xt = true;
  }
  Tt() {
    return this.xt && (this.Rt(), this.xt = false), this.Gt.ht(this.Zt), this.Gt;
  }
  Rt() {
    const t = this.Zt;
    if (t.Vt = false, 2 === this.Ct.N().mode) return;
    const i = this.Ct.N().vertLine;
    if (!i.labelVisible) return;
    const s = this.ts.At();
    if (s.Ki()) return;
    t.Qi = s.Qi();
    const n = this.ji();
    if (null === n) return;
    t.Bi = n.Bi;
    const e2 = s.ss(this.Ct.Bt());
    t.ri = s.ns(u(e2)), t.Vt = true;
    const r2 = this.ts.Xi().X(i.labelBackgroundColor);
    t.Z = r2.Z, t.R = r2.G, t.pi = s.N().ticksVisible;
  }
}
class j {
  constructor() {
    this.es = null, this.rs = 0;
  }
  hs() {
    return this.rs;
  }
  ls(t) {
    this.rs = t;
  }
  Wt() {
    return this.es;
  }
  _s(t) {
    this.es = t;
  }
  us(t) {
    return [];
  }
  cs() {
    return [];
  }
  Vt() {
    return true;
  }
}
var K;
!(function(t) {
  t[t.Normal = 0] = "Normal", t[t.Magnet = 1] = "Magnet", t[t.Hidden = 2] = "Hidden", t[t.MagnetOHLC = 3] = "MagnetOHLC";
})(K || (K = {}));
class X extends j {
  constructor(t, i) {
    super(), this.yt = null, this.ds = NaN, this.fs = 0, this.ps = false, this.vs = /* @__PURE__ */ new Map(), this.ws = false, this.gs = /* @__PURE__ */ new WeakMap(), this.Ms = /* @__PURE__ */ new WeakMap(), this.bs = NaN, this.Ss = NaN, this.xs = NaN, this.Cs = NaN, this.ts = t, this.ys = i;
    this.ks = /* @__PURE__ */ ((t2, i2) => (s2) => {
      const n = i2(), e2 = t2();
      if (s2 === u(this.yt).Ps()) return { gt: e2, Bi: n };
      {
        const t3 = u(s2.zt());
        return { gt: s2.Ts(n, t3), Bi: n };
      }
    })((() => this.ds), (() => this.Ss));
    const s = /* @__PURE__ */ ((t2, i2) => () => {
      const s2 = this.ts.At().Rs(t2()), n = i2();
      return s2 && Number.isFinite(n) ? { wt: s2, Bi: n } : null;
    })((() => this.fs), (() => this.si()));
    this.Ds = new Y(this, t, s);
  }
  N() {
    return this.ys;
  }
  Vs(t, i) {
    this.xs = t, this.Cs = i;
  }
  Is() {
    this.xs = NaN, this.Cs = NaN;
  }
  Bs() {
    return this.xs;
  }
  As() {
    return this.Cs;
  }
  Es(t, i, s) {
    this.ws || (this.ws = true), this.ps = true, this.zs(t, i, s);
  }
  Bt() {
    return this.fs;
  }
  si() {
    return this.bs;
  }
  ni() {
    return this.Ss;
  }
  Vt() {
    return this.ps;
  }
  Ls() {
    this.ps = false, this.Os(), this.ds = NaN, this.bs = NaN, this.Ss = NaN, this.yt = null, this.Is(), this.Ns();
  }
  Ws(t) {
    let i = this.gs.get(t);
    i || (i = new E(this, t), this.gs.set(t, i));
    let s = this.Ms.get(t);
    return s || (s = new B(this.ts, this, t), this.Ms.set(t, s)), [i, s];
  }
  ti(t) {
    return t === this.yt && this.ys.horzLine.visible;
  }
  ii() {
    return this.ys.vertLine.visible;
  }
  Fs(t, i) {
    this.ps && this.yt === t || this.vs.clear();
    const s = [];
    return this.yt === t && s.push(this.Hs(this.vs, i, this.ks)), s;
  }
  cs() {
    return this.ps ? [this.Ds] : [];
  }
  Us() {
    return this.yt;
  }
  Ns() {
    this.ts.$s().forEach(((t) => {
      var _a2, _b;
      (_a2 = this.gs.get(t)) == null ? void 0 : _a2.kt(), (_b = this.Ms.get(t)) == null ? void 0 : _b.kt();
    })), this.vs.forEach(((t) => t.kt())), this.Ds.kt();
  }
  qs(t) {
    return t && !t.Ps().Ki() ? t.Ps() : null;
  }
  zs(t, i, s) {
    this.Ys(t, i, s) && this.Ns();
  }
  Ys(t, i, s) {
    const n = this.bs, e2 = this.Ss, r2 = this.ds, h2 = this.fs, a2 = this.yt, l2 = this.qs(s);
    this.fs = t, this.bs = isNaN(t) ? NaN : this.ts.At().qt(t), this.yt = s;
    const o2 = null !== l2 ? l2.zt() : null;
    return null !== l2 && null !== o2 ? (this.ds = i, this.Ss = l2.Nt(i, o2)) : (this.ds = NaN, this.Ss = NaN), n !== this.bs || e2 !== this.Ss || h2 !== this.fs || r2 !== this.ds || a2 !== this.yt;
  }
  Os() {
    const t = this.ts.js().map(((t2) => t2.Xs().Ks())).filter(M), i = 0 === t.length ? null : Math.max(...t);
    this.fs = null !== i ? i : NaN;
  }
  Hs(t, i, s) {
    let n = t.get(i);
    return void 0 === n && (n = new U(this, i, s), t.set(i, n)), n;
  }
}
function Z(t) {
  return "left" === t || "right" === t;
}
class G {
  constructor(t) {
    this.Zs = /* @__PURE__ */ new Map(), this.Gs = [], this.Js = t;
  }
  Qs(t, i) {
    const s = (function(t2, i2) {
      return void 0 === t2 ? i2 : { tn: Math.max(t2.tn, i2.tn), sn: t2.sn || i2.sn };
    })(this.Zs.get(t), i);
    this.Zs.set(t, s);
  }
  nn() {
    return this.Js;
  }
  en(t) {
    const i = this.Zs.get(t);
    return void 0 === i ? { tn: this.Js } : { tn: Math.max(this.Js, i.tn), sn: i.sn };
  }
  rn() {
    this.hn(), this.Gs = [{ an: 0 }];
  }
  ln(t) {
    this.hn(), this.Gs = [{ an: 1, Ft: t }];
  }
  _n(t) {
    this.un(), this.Gs.push({ an: 5, Ft: t });
  }
  hn() {
    this.un(), this.Gs.push({ an: 6 });
  }
  cn() {
    this.hn(), this.Gs = [{ an: 4 }];
  }
  dn(t) {
    this.hn(), this.Gs.push({ an: 2, Ft: t });
  }
  fn(t) {
    this.hn(), this.Gs.push({ an: 3, Ft: t });
  }
  pn() {
    return this.Gs;
  }
  vn(t) {
    for (const i of t.Gs) this.mn(i);
    this.Js = Math.max(this.Js, t.Js), t.Zs.forEach(((t2, i) => {
      this.Qs(i, t2);
    }));
  }
  static wn() {
    return new G(2);
  }
  static gn() {
    return new G(3);
  }
  mn(t) {
    switch (t.an) {
      case 0:
        this.rn();
        break;
      case 1:
        this.ln(t.Ft);
        break;
      case 2:
        this.dn(t.Ft);
        break;
      case 3:
        this.fn(t.Ft);
        break;
      case 4:
        this.cn();
        break;
      case 5:
        this._n(t.Ft);
        break;
      case 6:
        this.un();
    }
  }
  un() {
    const t = this.Gs.findIndex(((t2) => 5 === t2.an));
    -1 !== t && this.Gs.splice(t, 1);
  }
}
const J = ".";
function Q(t, i) {
  if (!p(t)) return "n/a";
  if (!v(i)) throw new TypeError("invalid length");
  if (i < 0 || i > 16) throw new TypeError("invalid length");
  if (0 === i) return t.toString();
  return ("0000000000000000" + t.toString()).slice(-i);
}
class tt {
  constructor(t, i) {
    if (i || (i = 1), p(t) && v(t) || (t = 100), t < 0) throw new TypeError("invalid base");
    this.Yi = t, this.Mn = i, this.bn();
  }
  format(t) {
    const i = t < 0 ? "−" : "";
    return t = Math.abs(t), i + this.Sn(t);
  }
  bn() {
    if (this.xn = 0, this.Yi > 0 && this.Mn > 0) {
      let t = this.Yi;
      for (; t > 1; ) t /= 10, this.xn++;
    }
  }
  Sn(t) {
    const i = this.Yi / this.Mn;
    let s = Math.floor(t), n = "";
    const e2 = void 0 !== this.xn ? this.xn : NaN;
    if (i > 1) {
      let r2 = +(Math.round(t * i) - s * i).toFixed(this.xn);
      r2 >= i && (r2 -= i, s += 1), n = J + Q(+r2.toFixed(this.xn) * this.Mn, e2);
    } else s = Math.round(s * i) / i, e2 > 0 && (n = J + Q(0, e2));
    return s.toFixed(0) + n;
  }
}
class it extends tt {
  constructor(t = 100) {
    super(t);
  }
  format(t) {
    return `${super.format(t)}%`;
  }
}
class st {
  constructor(t) {
    this.Cn = t;
  }
  format(t) {
    let i = "";
    return t < 0 && (i = "-", t = -t), t < 995 ? i + this.yn(t) : t < 999995 ? i + this.yn(t / 1e3) + "K" : t < 999999995 ? (t = 1e3 * Math.round(t / 1e3), i + this.yn(t / 1e6) + "M") : (t = 1e6 * Math.round(t / 1e6), i + this.yn(t / 1e9) + "B");
  }
  yn(t) {
    let i;
    const s = Math.pow(10, this.Cn);
    return i = (t = Math.round(t * s) / s) >= 1e-15 && t < 1 ? t.toFixed(this.Cn).replace(/\.?0+$/, "") : String(t), i.replace(/(\.[1-9]*)0+$/, ((t2, i2) => i2));
  }
}
const nt = /[2-9]/g;
class et {
  constructor(t = 50) {
    this.kn = 0, this.Pn = 1, this.Tn = 1, this.Rn = {}, this.Dn = /* @__PURE__ */ new Map(), this.Vn = t;
  }
  In() {
    this.kn = 0, this.Dn.clear(), this.Pn = 1, this.Tn = 1, this.Rn = {};
  }
  Vi(t, i, s) {
    return this.Bn(t, i, s).width;
  }
  Di(t, i, s) {
    const n = this.Bn(t, i, s);
    return ((n.actualBoundingBoxAscent || 0) - (n.actualBoundingBoxDescent || 0)) / 2;
  }
  Bn(t, i, s) {
    const n = s || nt, e2 = String(i).replace(n, "0");
    if (this.Dn.has(e2)) return _(this.Dn.get(e2)).An;
    if (this.kn === this.Vn) {
      const t2 = this.Rn[this.Tn];
      delete this.Rn[this.Tn], this.Dn.delete(t2), this.Tn++, this.kn--;
    }
    t.save(), t.textBaseline = "middle";
    const r2 = t.measureText(e2);
    return t.restore(), 0 === r2.width && i.length || (this.Dn.set(e2, { An: r2, En: this.Pn }), this.Rn[this.Pn] = e2, this.kn++, this.Pn++), r2;
  }
}
class rt {
  constructor(t) {
    this.zn = null, this.M = null, this.Ln = "right", this.On = t;
  }
  Nn(t, i, s) {
    this.zn = t, this.M = i, this.Ln = s;
  }
  nt(t) {
    null !== this.M && null !== this.zn && this.zn.nt(t, this.M, this.On, this.Ln);
  }
}
class ht {
  constructor(t, i, s) {
    this.Wn = t, this.On = new et(50), this.Fn = i, this.O = s, this.W = -1, this.Gt = new rt(this.On);
  }
  Tt() {
    const t = this.O.Hn(this.Fn);
    if (null === t) return null;
    const i = t.Un(this.Fn) ? t.$n() : this.Fn.Wt();
    if (null === i) return null;
    const s = t.qn(i);
    if ("overlay" === s) return null;
    const n = this.O.Yn();
    return n.k !== this.W && (this.W = n.k, this.On.In()), this.Gt.Nn(this.Wn.$i(), n, s), this.Gt;
  }
}
class at extends R {
  constructor() {
    super(...arguments), this.Yt = null;
  }
  ht(t) {
    this.Yt = t;
  }
  jn(t, i) {
    var _a2;
    if (!((_a2 = this.Yt) == null ? void 0 : _a2.Vt)) return null;
    const { ut: s, ct: n, Kn: e2 } = this.Yt;
    return i >= s - n - 7 && i <= s + n + 7 ? { Xn: this.Yt, Kn: e2 } : null;
  }
  et({ context: t, bitmapSize: i, horizontalPixelRatio: s, verticalPixelRatio: n }) {
    if (null === this.Yt) return;
    if (false === this.Yt.Vt) return;
    const e2 = Math.round(this.Yt.ut * n);
    e2 < 0 || e2 > i.height || (t.lineCap = "butt", t.strokeStyle = this.Yt.R, t.lineWidth = Math.floor(this.Yt.ct * s), a(t, this.Yt.Xt), l(t, e2, 0, i.width));
  }
}
class lt {
  constructor(t) {
    this.Zn = { ut: 0, R: "rgba(0, 0, 0, 0)", ct: 1, Xt: 0, Vt: false }, this.Gn = new at(), this.xt = true, this.Jn = t, this.Qn = t.Qt(), this.Gn.ht(this.Zn);
  }
  kt() {
    this.xt = true;
  }
  Tt() {
    return this.Jn.Vt() ? (this.xt && (this.te(), this.xt = false), this.Gn) : null;
  }
}
class ot extends lt {
  constructor(t) {
    super(t);
  }
  te() {
    this.Zn.Vt = false;
    const t = this.Jn.Wt(), i = t.ie().ie;
    if (2 !== i && 3 !== i) return;
    const s = this.Jn.N();
    if (!s.baseLineVisible || !this.Jn.Vt()) return;
    const n = this.Jn.zt();
    null !== n && (this.Zn.Vt = true, this.Zn.ut = t.Nt(n.Ft, n.Ft), this.Zn.R = s.baseLineColor, this.Zn.ct = s.baseLineWidth, this.Zn.Xt = s.baseLineStyle);
  }
}
class _t extends R {
  constructor() {
    super(...arguments), this.Yt = null;
  }
  ht(t) {
    this.Yt = t;
  }
  se() {
    return this.Yt;
  }
  et({ context: t, horizontalPixelRatio: i, verticalPixelRatio: s }) {
    const n = this.Yt;
    if (null === n) return;
    const e2 = Math.max(1, Math.floor(i)), r2 = e2 % 2 / 2, h2 = Math.round(n.ne.x * i) + r2, a2 = n.ne.y * s;
    t.fillStyle = n.ee, t.beginPath();
    const l2 = Math.max(2, 1.5 * n.re) * i;
    t.arc(h2, a2, l2, 0, 2 * Math.PI, false), t.fill(), t.fillStyle = n.he, t.beginPath(), t.arc(h2, a2, n.ft * i, 0, 2 * Math.PI, false), t.fill(), t.lineWidth = e2, t.strokeStyle = n.ae, t.beginPath(), t.arc(h2, a2, n.ft * i + e2 / 2, 0, 2 * Math.PI, false), t.stroke();
  }
}
const ut = [{ le: 0, oe: 0.25, _e: 4, ue: 10, ce: 0.25, de: 0, fe: 0.4, pe: 0.8 }, { le: 0.25, oe: 0.525, _e: 10, ue: 14, ce: 0, de: 0, fe: 0.8, pe: 0 }, { le: 0.525, oe: 1, _e: 14, ue: 14, ce: 0, de: 0, fe: 0, pe: 0 }];
class ct {
  constructor(t) {
    this.Gt = new _t(), this.xt = true, this.ve = true, this.me = performance.now(), this.we = this.me - 1, this.ge = t;
  }
  Me() {
    this.we = this.me - 1, this.kt();
  }
  be() {
    if (this.kt(), 2 === this.ge.N().lastPriceAnimation) {
      const t = performance.now(), i = this.we - t;
      if (i > 0) return void (i < 650 && (this.we += 2600));
      this.me = t, this.we = t + 2600;
    }
  }
  kt() {
    this.xt = true;
  }
  Se() {
    this.ve = true;
  }
  Vt() {
    return 0 !== this.ge.N().lastPriceAnimation;
  }
  xe() {
    switch (this.ge.N().lastPriceAnimation) {
      case 0:
        return false;
      case 1:
        return true;
      case 2:
        return performance.now() <= this.we;
    }
  }
  Tt() {
    return this.xt ? (this.Rt(), this.xt = false, this.ve = false) : this.ve && (this.Ce(), this.ve = false), this.Gt;
  }
  Rt() {
    this.Gt.ht(null);
    const t = this.ge.Qt().At(), i = t.ye(), s = this.ge.zt();
    if (null === i || null === s) return;
    const n = this.ge.ke(true);
    if (n.Pe || !i.Te(n.Re)) return;
    const e2 = { x: t.qt(n.Re), y: this.ge.Wt().Nt(n.gt, s.Ft) }, r2 = n.R, h2 = this.ge.N().lineWidth, a2 = this.De(this.Ve(), r2);
    this.Gt.ht({ ee: r2, re: h2, he: a2.he, ae: a2.ae, ft: a2.ft, ne: e2 });
  }
  Ce() {
    const t = this.Gt.se();
    if (null !== t) {
      const i = this.De(this.Ve(), t.ee);
      t.he = i.he, t.ae = i.ae, t.ft = i.ft;
    }
  }
  Ve() {
    return this.xe() ? performance.now() - this.me : 2599;
  }
  Ie(t, i, s, n) {
    const e2 = s + (n - s) * i;
    return this.ge.Qt().Xi().j(t, e2);
  }
  De(t, i) {
    const s = t % 2600 / 2600;
    let n;
    for (const t2 of ut) if (s >= t2.le && s <= t2.oe) {
      n = t2;
      break;
    }
    o(void 0 !== n, "Last price animation internal logic error");
    const e2 = (s - n.le) / (n.oe - n.le);
    return { he: this.Ie(i, e2, n.ce, n.de), ae: this.Ie(i, e2, n.fe, n.pe), ft: (r2 = e2, h2 = n._e, a2 = n.ue, h2 + (a2 - h2) * r2) };
    var r2, h2, a2;
  }
}
class dt extends lt {
  constructor(t) {
    super(t);
  }
  te() {
    const t = this.Zn;
    t.Vt = false;
    const i = this.Jn.N();
    if (!i.priceLineVisible || !this.Jn.Vt()) return;
    const s = this.Jn.ke(0 === i.priceLineSource);
    s.Pe || (t.Vt = true, t.ut = s.Bi, t.R = this.Jn.Be(s.R), t.ct = i.priceLineWidth, t.Xt = i.priceLineStyle);
  }
}
class ft extends H {
  constructor(t) {
    super(), this.Jt = t;
  }
  qi(t, i, s) {
    t.Vt = false, i.Vt = false;
    const n = this.Jt;
    if (!n.Vt()) return;
    const e2 = n.N(), r2 = e2.lastValueVisible, h2 = "" !== n.Ae(), a2 = 0 === e2.seriesLastValueMode, l2 = n.ke(false);
    if (l2.Pe) return;
    r2 && (t.ri = this.Ee(l2, r2, a2), t.Vt = 0 !== t.ri.length), (h2 || a2) && (i.ri = this.ze(l2, r2, h2, a2), i.Vt = i.ri.length > 0);
    const o2 = n.Be(l2.R), _2 = this.Jt.Qt().Xi().X(o2);
    s.Z = _2.Z, s.Bi = l2.Bi, i.Ht = n.Qt().Ut(l2.Bi / n.Wt().$t()), t.Ht = o2, t.R = _2.G, i.R = _2.G;
  }
  ze(t, i, s, n) {
    let e2 = "";
    const r2 = this.Jt.Ae();
    return s && 0 !== r2.length && (e2 += `${r2} `), i && n && (e2 += this.Jt.Wt().Le() ? t.Oe : t.Ne), e2.trim();
  }
  Ee(t, i, s) {
    return i ? s ? this.Jt.Wt().Le() ? t.Ne : t.Oe : t.ri : "";
  }
}
function pt(t, i, s, n) {
  const e2 = Number.isFinite(i), r2 = Number.isFinite(s);
  return e2 && r2 ? t(i, s) : e2 || r2 ? e2 ? i : s : n;
}
class vt {
  constructor(t, i) {
    this.We = t, this.Fe = i;
  }
  He(t) {
    return null !== t && (this.We === t.We && this.Fe === t.Fe);
  }
  Ue() {
    return new vt(this.We, this.Fe);
  }
  $e() {
    return this.We;
  }
  qe() {
    return this.Fe;
  }
  Ye() {
    return this.Fe - this.We;
  }
  Ki() {
    return this.Fe === this.We || Number.isNaN(this.Fe) || Number.isNaN(this.We);
  }
  vn(t) {
    return null === t ? this : new vt(pt(Math.min, this.$e(), t.$e(), -1 / 0), pt(Math.max, this.qe(), t.qe(), 1 / 0));
  }
  je(t) {
    if (!p(t)) return;
    if (0 === this.Fe - this.We) return;
    const i = 0.5 * (this.Fe + this.We);
    let s = this.Fe - i, n = this.We - i;
    s *= t, n *= t, this.Fe = i + s, this.We = i + n;
  }
  Ke(t) {
    p(t) && (this.Fe += t, this.We += t);
  }
  Xe() {
    return { minValue: this.We, maxValue: this.Fe };
  }
  static Ze(t) {
    return null === t ? null : new vt(t.minValue, t.maxValue);
  }
}
class mt {
  constructor(t, i) {
    this.Ge = t, this.Je = i || null;
  }
  Qe() {
    return this.Ge;
  }
  tr() {
    return this.Je;
  }
  Xe() {
    return { priceRange: null === this.Ge ? null : this.Ge.Xe(), margins: this.Je || void 0 };
  }
  static Ze(t) {
    return null === t ? null : new mt(vt.Ze(t.priceRange), t.margins);
  }
}
class wt extends lt {
  constructor(t, i) {
    super(t), this.ir = i;
  }
  te() {
    const t = this.Zn;
    t.Vt = false;
    const i = this.ir.N();
    if (!this.Jn.Vt() || !i.lineVisible) return;
    const s = this.ir.sr();
    null !== s && (t.Vt = true, t.ut = s, t.R = i.color, t.ct = i.lineWidth, t.Xt = i.lineStyle, t.Kn = this.ir.N().id);
  }
}
class gt extends H {
  constructor(t, i) {
    super(), this.ge = t, this.ir = i;
  }
  qi(t, i, s) {
    t.Vt = false, i.Vt = false;
    const n = this.ir.N(), e2 = n.axisLabelVisible, r2 = "" !== n.title, h2 = this.ge;
    if (!e2 || !h2.Vt()) return;
    const a2 = this.ir.sr();
    if (null === a2) return;
    r2 && (i.ri = n.title, i.Vt = true), i.Ht = h2.Qt().Ut(a2 / h2.Wt().$t()), t.ri = this.nr(n.price), t.Vt = true;
    const l2 = this.ge.Qt().Xi().X(n.axisLabelColor || n.color);
    s.Z = l2.Z;
    const o2 = n.axisLabelTextColor || l2.G;
    t.R = o2, i.R = o2, s.Bi = a2;
  }
  nr(t) {
    const i = this.ge.zt();
    return null === i ? "" : this.ge.Wt().Zi(t, i.Ft);
  }
}
class Mt {
  constructor(t, i) {
    this.ge = t, this.ys = i, this.er = new wt(t, this), this.Wn = new gt(t, this), this.rr = new ht(this.Wn, t, t.Qt());
  }
  hr(t) {
    f(this.ys, t), this.kt(), this.ge.Qt().ar();
  }
  N() {
    return this.ys;
  }
  lr() {
    return this.er;
  }
  _r() {
    return this.rr;
  }
  ur() {
    return this.Wn;
  }
  kt() {
    this.er.kt(), this.Wn.kt();
  }
  sr() {
    const t = this.ge, i = t.Wt();
    if (t.Qt().At().Ki() || i.Ki()) return null;
    const s = t.zt();
    return null === s ? null : i.Nt(this.ys.price, s.Ft);
  }
}
class bt extends j {
  constructor(t) {
    super(), this.ts = t;
  }
  Qt() {
    return this.ts;
  }
}
const St = { Bar: (t, i, s, n) => {
  const e2 = i.upColor, r2 = i.downColor, h2 = u(t(s, n)), a2 = c(h2.Ft[0]) <= c(h2.Ft[3]);
  return { cr: h2.R ?? (a2 ? e2 : r2) };
}, Candlestick: (t, i, s, n) => {
  const e2 = i.upColor, r2 = i.downColor, h2 = i.borderUpColor, a2 = i.borderDownColor, l2 = i.wickUpColor, o2 = i.wickDownColor, _2 = u(t(s, n)), d2 = c(_2.Ft[0]) <= c(_2.Ft[3]);
  return { cr: _2.R ?? (d2 ? e2 : r2), dr: _2.Ht ?? (d2 ? h2 : a2), pr: _2.vr ?? (d2 ? l2 : o2) };
}, Custom: (t, i, s, n) => ({ cr: u(t(s, n)).R ?? i.color }), Area: (t, i, s, n) => {
  const e2 = u(t(s, n));
  return { cr: e2.vt ?? i.lineColor, vt: e2.vt ?? i.lineColor, mr: e2.mr ?? i.topColor, wr: e2.wr ?? i.bottomColor };
}, Baseline: (t, i, s, n) => {
  const e2 = u(t(s, n));
  return { cr: e2.Ft[3] >= i.baseValue.price ? i.topLineColor : i.bottomLineColor, gr: e2.gr ?? i.topLineColor, Mr: e2.Mr ?? i.bottomLineColor, br: e2.br ?? i.topFillColor1, Sr: e2.Sr ?? i.topFillColor2, Cr: e2.Cr ?? i.bottomFillColor1, yr: e2.yr ?? i.bottomFillColor2 };
}, Line: (t, i, s, n) => {
  const e2 = u(t(s, n));
  return { cr: e2.R ?? i.color, vt: e2.R ?? i.color };
}, Histogram: (t, i, s, n) => ({ cr: u(t(s, n)).R ?? i.color }) };
class xt {
  constructor(t) {
    this.kr = (t2, i) => void 0 !== i ? i.Ft : this.ge.Xs().Pr(t2), this.ge = t, this.Tr = St[t.Rr()];
  }
  Dr(t, i) {
    return this.Tr(this.kr, this.ge.N(), t, i);
  }
}
function Ct(t, i, s, n, e2 = 0, r2 = i.length) {
  let h2 = r2 - e2;
  for (; 0 < h2; ) {
    const r3 = h2 >> 1, a2 = e2 + r3;
    n(i[a2], s) === t ? (e2 = a2 + 1, h2 -= r3 + 1) : h2 = r3;
  }
  return e2;
}
const yt = Ct.bind(null, true), kt = Ct.bind(null, false);
var Pt;
!(function(t) {
  t[t.NearestLeft = -1] = "NearestLeft", t[t.None = 0] = "None", t[t.NearestRight = 1] = "NearestRight";
})(Pt || (Pt = {}));
const Tt = 30;
class Rt {
  constructor() {
    this.Vr = [], this.Ir = /* @__PURE__ */ new Map(), this.Br = /* @__PURE__ */ new Map(), this.Ar = [];
  }
  Er() {
    return this.zr() > 0 ? this.Vr[this.Vr.length - 1] : null;
  }
  Lr() {
    return this.zr() > 0 ? this.Or(0) : null;
  }
  Ks() {
    return this.zr() > 0 ? this.Or(this.Vr.length - 1) : null;
  }
  zr() {
    return this.Vr.length;
  }
  Ki() {
    return 0 === this.zr();
  }
  Te(t) {
    return null !== this.Nr(t, 0);
  }
  Pr(t) {
    return this.Wr(t);
  }
  Wr(t, i = 0) {
    const s = this.Nr(t, i);
    return null === s ? null : { ...this.Fr(s), Re: this.Or(s) };
  }
  Hr() {
    return this.Vr;
  }
  Ur(t, i, s) {
    if (this.Ki()) return null;
    let n = null;
    for (const e2 of s) {
      n = Dt(n, this.$r(t, i, e2));
    }
    return n;
  }
  ht(t) {
    this.Br.clear(), this.Ir.clear(), this.Vr = t, this.Ar = t.map(((t2) => t2.Re));
  }
  qr() {
    return this.Ar;
  }
  Or(t) {
    return this.Vr[t].Re;
  }
  Fr(t) {
    return this.Vr[t];
  }
  Nr(t, i) {
    const s = this.Yr(t);
    if (null === s && 0 !== i) switch (i) {
      case -1:
        return this.jr(t);
      case 1:
        return this.Kr(t);
      default:
        throw new TypeError("Unknown search mode");
    }
    return s;
  }
  jr(t) {
    let i = this.Xr(t);
    return i > 0 && (i -= 1), i !== this.Vr.length && this.Or(i) < t ? i : null;
  }
  Kr(t) {
    const i = this.Zr(t);
    return i !== this.Vr.length && t < this.Or(i) ? i : null;
  }
  Yr(t) {
    const i = this.Xr(t);
    return i === this.Vr.length || t < this.Vr[i].Re ? null : i;
  }
  Xr(t) {
    return yt(this.Vr, t, ((t2, i) => t2.Re < i));
  }
  Zr(t) {
    return kt(this.Vr, t, ((t2, i) => t2.Re > i));
  }
  Gr(t, i, s) {
    let n = null;
    for (let e2 = t; e2 < i; e2++) {
      const t2 = this.Vr[e2].Ft[s];
      Number.isNaN(t2) || (null === n ? n = { Jr: t2, Qr: t2 } : (t2 < n.Jr && (n.Jr = t2), t2 > n.Qr && (n.Qr = t2)));
    }
    return n;
  }
  $r(t, i, s) {
    if (this.Ki()) return null;
    let n = null;
    const e2 = u(this.Lr()), r2 = u(this.Ks()), h2 = Math.max(t, e2), a2 = Math.min(i, r2), l2 = Math.ceil(h2 / Tt) * Tt, o2 = Math.max(l2, Math.floor(a2 / Tt) * Tt);
    {
      const t2 = this.Xr(h2), e3 = this.Zr(Math.min(a2, l2, i));
      n = Dt(n, this.Gr(t2, e3, s));
    }
    let _2 = this.Ir.get(s);
    void 0 === _2 && (_2 = /* @__PURE__ */ new Map(), this.Ir.set(s, _2));
    for (let t2 = Math.max(l2 + 1, h2); t2 < o2; t2 += Tt) {
      const i2 = Math.floor(t2 / Tt);
      let e3 = _2.get(i2);
      if (void 0 === e3) {
        const t3 = this.Xr(i2 * Tt), n2 = this.Zr((i2 + 1) * Tt - 1);
        e3 = this.Gr(t3, n2, s), _2.set(i2, e3);
      }
      n = Dt(n, e3);
    }
    {
      const t2 = this.Xr(o2), i2 = this.Zr(a2);
      n = Dt(n, this.Gr(t2, i2, s));
    }
    return n;
  }
}
function Dt(t, i) {
  if (null === t) return i;
  if (null === i) return t;
  return { Jr: Math.min(t.Jr, i.Jr), Qr: Math.max(t.Qr, i.Qr) };
}
class Vt {
  constructor(t) {
    this.th = t;
  }
  nt(t, i, s) {
    this.th.draw(t);
  }
  ih(t, i, s) {
    var _a2, _b;
    (_b = (_a2 = this.th).drawBackground) == null ? void 0 : _b.call(_a2, t);
  }
}
class It {
  constructor(t) {
    this.Dn = null, this.sh = t;
  }
  Tt() {
    var _a2;
    const t = this.sh.renderer();
    if (null === t) return null;
    if (((_a2 = this.Dn) == null ? void 0 : _a2.nh) === t) return this.Dn.eh;
    const i = new Vt(t);
    return this.Dn = { nh: t, eh: i }, i;
  }
  rh() {
    var _a2, _b;
    return ((_b = (_a2 = this.sh).zOrder) == null ? void 0 : _b.call(_a2)) ?? "normal";
  }
}
class Bt {
  constructor(t) {
    this.hh = null, this.ah = t;
  }
  oh() {
    return this.ah;
  }
  Ns() {
    var _a2, _b;
    (_b = (_a2 = this.ah).updateAllViews) == null ? void 0 : _b.call(_a2);
  }
  Ws() {
    var _a2, _b, _c;
    const t = ((_b = (_a2 = this.ah).paneViews) == null ? void 0 : _b.call(_a2)) ?? [];
    if (((_c = this.hh) == null ? void 0 : _c.nh) === t) return this.hh.eh;
    const i = t.map(((t2) => new It(t2)));
    return this.hh = { nh: t, eh: i }, i;
  }
  jn(t, i) {
    var _a2, _b;
    return ((_b = (_a2 = this.ah).hitTest) == null ? void 0 : _b.call(_a2, t, i)) ?? null;
  }
}
let At = class extends Bt {
  us() {
    return [];
  }
};
class Et {
  constructor(t) {
    this.th = t;
  }
  nt(t, i, s) {
    this.th.draw(t);
  }
  ih(t, i, s) {
    var _a2, _b;
    (_b = (_a2 = this.th).drawBackground) == null ? void 0 : _b.call(_a2, t);
  }
}
class zt {
  constructor(t) {
    this.Dn = null, this.sh = t;
  }
  Tt() {
    var _a2;
    const t = this.sh.renderer();
    if (null === t) return null;
    if (((_a2 = this.Dn) == null ? void 0 : _a2.nh) === t) return this.Dn.eh;
    const i = new Et(t);
    return this.Dn = { nh: t, eh: i }, i;
  }
  rh() {
    var _a2, _b;
    return ((_b = (_a2 = this.sh).zOrder) == null ? void 0 : _b.call(_a2)) ?? "normal";
  }
}
function Lt(t) {
  var _a2, _b, _c;
  return { ri: t.text(), Bi: t.coordinate(), Ii: (_a2 = t.fixedCoordinate) == null ? void 0 : _a2.call(t), R: t.textColor(), Z: t.backColor(), Vt: ((_b = t.visible) == null ? void 0 : _b.call(t)) ?? true, pi: ((_c = t.tickVisible) == null ? void 0 : _c.call(t)) ?? true };
}
class Ot {
  constructor(t, i) {
    this.Gt = new q(), this._h = t, this.uh = i;
  }
  Tt() {
    return this.Gt.ht({ Qi: this.uh.Qi(), ...Lt(this._h) }), this.Gt;
  }
}
class Nt extends H {
  constructor(t, i) {
    super(), this._h = t, this.Yi = i;
  }
  qi(t, i, s) {
    const n = Lt(this._h);
    s.Z = n.Z, t.R = n.R;
    const e2 = 2 / 12 * this.Yi.k();
    s.Ti = e2, s.Ri = e2, s.Bi = n.Bi, s.Ii = n.Ii, t.ri = n.ri, t.Vt = n.Vt, t.pi = n.pi;
  }
}
class Wt extends Bt {
  constructor(t, i) {
    super(t), this.dh = null, this.fh = null, this.ph = null, this.mh = null, this.ge = i;
  }
  cs() {
    var _a2, _b, _c;
    const t = ((_b = (_a2 = this.ah).timeAxisViews) == null ? void 0 : _b.call(_a2)) ?? [];
    if (((_c = this.dh) == null ? void 0 : _c.nh) === t) return this.dh.eh;
    const i = this.ge.Qt().At(), s = t.map(((t2) => new Ot(t2, i)));
    return this.dh = { nh: t, eh: s }, s;
  }
  Fs() {
    var _a2, _b, _c;
    const t = ((_b = (_a2 = this.ah).priceAxisViews) == null ? void 0 : _b.call(_a2)) ?? [];
    if (((_c = this.fh) == null ? void 0 : _c.nh) === t) return this.fh.eh;
    const i = this.ge.Wt(), s = t.map(((t2) => new Nt(t2, i)));
    return this.fh = { nh: t, eh: s }, s;
  }
  wh() {
    var _a2, _b, _c;
    const t = ((_b = (_a2 = this.ah).priceAxisPaneViews) == null ? void 0 : _b.call(_a2)) ?? [];
    if (((_c = this.ph) == null ? void 0 : _c.nh) === t) return this.ph.eh;
    const i = t.map(((t2) => new zt(t2)));
    return this.ph = { nh: t, eh: i }, i;
  }
  gh() {
    var _a2, _b, _c;
    const t = ((_b = (_a2 = this.ah).timeAxisPaneViews) == null ? void 0 : _b.call(_a2)) ?? [];
    if (((_c = this.mh) == null ? void 0 : _c.nh) === t) return this.mh.eh;
    const i = t.map(((t2) => new zt(t2)));
    return this.mh = { nh: t, eh: i }, i;
  }
  Mh(t, i) {
    var _a2, _b;
    return ((_b = (_a2 = this.ah).autoscaleInfo) == null ? void 0 : _b.call(_a2, t, i)) ?? null;
  }
}
function Ft(t, i, s, n) {
  t.forEach(((t2) => {
    i(t2).forEach(((t3) => {
      t3.rh() === s && n.push(t3);
    }));
  }));
}
function Ht(t) {
  return t.Ws();
}
function Ut(t) {
  return t.wh();
}
function $t(t) {
  return t.gh();
}
const qt = ["Area", "Line", "Baseline"];
class Yt extends bt {
  constructor(t, i, s, n, e2) {
    super(t), this.Yt = new Rt(), this.er = new dt(this), this.bh = [], this.Sh = new ot(this), this.xh = null, this.Ch = null, this.yh = null, this.kh = [], this.ys = s, this.Ph = i;
    const r2 = new ft(this);
    this.vs = [r2], this.rr = new ht(r2, this, t), qt.includes(this.Ph) && (this.xh = new ct(this)), this.Th(), this.sh = n(this, this.Qt(), e2);
  }
  m() {
    null !== this.yh && clearTimeout(this.yh);
  }
  Be(t) {
    return this.ys.priceLineColor || t;
  }
  ke(t) {
    const i = { Pe: true }, s = this.Wt();
    if (this.Qt().At().Ki() || s.Ki() || this.Yt.Ki()) return i;
    const n = this.Qt().At().ye(), e2 = this.zt();
    if (null === n || null === e2) return i;
    let r2, h2;
    if (t) {
      const t2 = this.Yt.Er();
      if (null === t2) return i;
      r2 = t2, h2 = t2.Re;
    } else {
      const t2 = this.Yt.Wr(n.bi(), -1);
      if (null === t2) return i;
      if (r2 = this.Yt.Pr(t2.Re), null === r2) return i;
      h2 = t2.Re;
    }
    const a2 = r2.Ft[3], l2 = this.Rh().Dr(h2, { Ft: r2 }), o2 = s.Nt(a2, e2.Ft);
    return { Pe: false, gt: a2, ri: s.Zi(a2, e2.Ft), Oe: s.Dh(a2), Ne: s.Vh(a2, e2.Ft), R: l2.cr, Bi: o2, Re: h2 };
  }
  Rh() {
    return null !== this.Ch || (this.Ch = new xt(this)), this.Ch;
  }
  N() {
    return this.ys;
  }
  hr(t) {
    const i = t.priceScaleId;
    void 0 !== i && i !== this.ys.priceScaleId && this.Qt().Ih(this, i), f(this.ys, t), void 0 !== t.priceFormat && (this.Th(), this.Qt().Bh()), this.Qt().Ah(this), this.Qt().Eh(), this.sh.kt("options");
  }
  ht(t, i) {
    this.Yt.ht(t), this.sh.kt("data"), null !== this.xh && (i && i.zh ? this.xh.be() : 0 === t.length && this.xh.Me());
    const s = this.Qt().Hn(this);
    this.Qt().Lh(s), this.Qt().Ah(this), this.Qt().Eh(), this.Qt().ar();
  }
  Oh(t) {
    const i = new Mt(this, t);
    return this.bh.push(i), this.Qt().Ah(this), i;
  }
  Nh(t) {
    const i = this.bh.indexOf(t);
    -1 !== i && this.bh.splice(i, 1), this.Qt().Ah(this);
  }
  Wh() {
    return this.bh;
  }
  Rr() {
    return this.Ph;
  }
  zt() {
    const t = this.Fh();
    return null === t ? null : { Ft: t.Ft[3], Hh: t.wt };
  }
  Fh() {
    const t = this.Qt().At().ye();
    if (null === t) return null;
    const i = t.Uh();
    return this.Yt.Wr(i, 1);
  }
  Xs() {
    return this.Yt;
  }
  $h(t) {
    const i = this.Yt.Pr(t);
    return null === i ? null : "Bar" === this.Ph || "Candlestick" === this.Ph || "Custom" === this.Ph ? { qh: i.Ft[0], Yh: i.Ft[1], jh: i.Ft[2], Kh: i.Ft[3] } : i.Ft[3];
  }
  Xh(t) {
    const i = [];
    Ft(this.kh, Ht, "top", i);
    const s = this.xh;
    return null !== s && s.Vt() ? (null === this.yh && s.xe() && (this.yh = setTimeout((() => {
      this.yh = null, this.Qt().Zh();
    }), 0)), s.Se(), i.unshift(s), i) : i;
  }
  Ws() {
    const t = [];
    this.Gh() || t.push(this.Sh), t.push(this.sh, this.er);
    const i = this.bh.map(((t2) => t2.lr()));
    return t.push(...i), Ft(this.kh, Ht, "normal", t), t;
  }
  Jh() {
    return this.Qh(Ht, "bottom");
  }
  ta(t) {
    return this.Qh(Ut, t);
  }
  ia(t) {
    return this.Qh($t, t);
  }
  sa(t, i) {
    return this.kh.map(((s) => s.jn(t, i))).filter(((t2) => null !== t2));
  }
  us() {
    return [this.rr, ...this.bh.map(((t) => t._r()))];
  }
  Fs(t, i) {
    if (i !== this.es && !this.Gh()) return [];
    const s = [...this.vs];
    for (const t2 of this.bh) s.push(t2.ur());
    return this.kh.forEach(((t2) => {
      s.push(...t2.Fs());
    })), s;
  }
  cs() {
    const t = [];
    return this.kh.forEach(((i) => {
      t.push(...i.cs());
    })), t;
  }
  Mh(t, i) {
    if (void 0 !== this.ys.autoscaleInfoProvider) {
      const s = this.ys.autoscaleInfoProvider((() => {
        const s2 = this.na(t, i);
        return null === s2 ? null : s2.Xe();
      }));
      return mt.Ze(s);
    }
    return this.na(t, i);
  }
  ea() {
    return this.ys.priceFormat.minMove;
  }
  ra() {
    return this.ha;
  }
  Ns() {
    var _a2;
    this.sh.kt();
    for (const t of this.vs) t.kt();
    for (const t of this.bh) t.kt();
    this.er.kt(), this.Sh.kt(), (_a2 = this.xh) == null ? void 0 : _a2.kt(), this.kh.forEach(((t) => t.Ns()));
  }
  Wt() {
    return u(super.Wt());
  }
  Et(t) {
    if (!(("Line" === this.Ph || "Area" === this.Ph || "Baseline" === this.Ph) && this.ys.crosshairMarkerVisible)) return null;
    const i = this.Yt.Pr(t);
    if (null === i) return null;
    return { gt: i.Ft[3], ft: this.aa(), Ht: this.la(), Ot: this.oa(), Lt: this._a(t) };
  }
  Ae() {
    return this.ys.title;
  }
  Vt() {
    return this.ys.visible;
  }
  ua(t) {
    this.kh.push(new Wt(t, this));
  }
  ca(t) {
    this.kh = this.kh.filter(((i) => i.oh() !== t));
  }
  da() {
    if ("Custom" === this.Ph) return (t) => this.sh.fa(t);
  }
  pa() {
    if ("Custom" === this.Ph) return (t) => this.sh.va(t);
  }
  ma() {
    return this.Yt.qr();
  }
  Gh() {
    return !Z(this.Wt().wa());
  }
  na(t, i) {
    if (!v(t) || !v(i) || this.Yt.Ki()) return null;
    const s = "Line" === this.Ph || "Area" === this.Ph || "Baseline" === this.Ph || "Histogram" === this.Ph ? [3] : [2, 1], n = this.Yt.Ur(t, i, s);
    let e2 = null !== n ? new vt(n.Jr, n.Qr) : null, r2 = null;
    if ("Histogram" === this.Rr()) {
      const t2 = this.ys.base, i2 = new vt(t2, t2);
      e2 = null !== e2 ? e2.vn(i2) : i2;
    }
    return this.kh.forEach(((s2) => {
      const n2 = s2.Mh(t, i);
      if (n2 == null ? void 0 : n2.priceRange) {
        const t2 = new vt(n2.priceRange.minValue, n2.priceRange.maxValue);
        e2 = null !== e2 ? e2.vn(t2) : t2;
      }
      (n2 == null ? void 0 : n2.margins) && (r2 = n2.margins);
    })), new mt(e2, r2);
  }
  aa() {
    switch (this.Ph) {
      case "Line":
      case "Area":
      case "Baseline":
        return this.ys.crosshairMarkerRadius;
    }
    return 0;
  }
  la() {
    switch (this.Ph) {
      case "Line":
      case "Area":
      case "Baseline": {
        const t = this.ys.crosshairMarkerBorderColor;
        if (0 !== t.length) return t;
      }
    }
    return null;
  }
  oa() {
    switch (this.Ph) {
      case "Line":
      case "Area":
      case "Baseline":
        return this.ys.crosshairMarkerBorderWidth;
    }
    return 0;
  }
  _a(t) {
    switch (this.Ph) {
      case "Line":
      case "Area":
      case "Baseline": {
        const t2 = this.ys.crosshairMarkerBackgroundColor;
        if (0 !== t2.length) return t2;
      }
    }
    return this.Rh().Dr(t).cr;
  }
  Th() {
    switch (this.ys.priceFormat.type) {
      case "custom":
        this.ha = { format: this.ys.priceFormat.formatter };
        break;
      case "volume":
        this.ha = new st(this.ys.priceFormat.precision);
        break;
      case "percent":
        this.ha = new it(this.ys.priceFormat.precision);
        break;
      default: {
        const t = Math.pow(10, this.ys.priceFormat.precision);
        this.ha = new tt(t, this.ys.priceFormat.minMove * t);
      }
    }
    null !== this.es && this.es.ga();
  }
  Qh(t, i) {
    const s = [];
    return Ft(this.kh, t, i, s), s;
  }
}
const jt = [3], Kt = [0, 1, 2, 3];
class Xt {
  constructor(t) {
    this.ys = t;
  }
  Ma(t, i, s) {
    let n = t;
    if (0 === this.ys.mode) return n;
    const e2 = s.Ps(), r2 = e2.zt();
    if (null === r2) return n;
    const h2 = e2.Nt(t, r2), a2 = s.ba().filter(((t2) => t2 instanceof Yt)).reduce(((t2, n2) => {
      if (s.Un(n2) || !n2.Vt()) return t2;
      const e3 = n2.Wt(), r3 = n2.Xs();
      if (e3.Ki() || !r3.Te(i)) return t2;
      const h3 = r3.Pr(i);
      if (null === h3) return t2;
      const a3 = c(n2.zt()), l3 = 3 === this.ys.mode ? Kt : jt;
      return t2.concat(l3.map(((t3) => e3.Nt(h3.Ft[t3], a3.Ft))));
    }), []);
    if (0 === a2.length) return n;
    a2.sort(((t2, i2) => Math.abs(t2 - h2) - Math.abs(i2 - h2)));
    const l2 = a2[0];
    return n = e2.Ts(l2, r2), n;
  }
}
function Zt(t, i, s) {
  return Math.min(Math.max(t, i), s);
}
function Gt(t, i, s) {
  return i - t <= s;
}
function Jt(t) {
  const i = Math.ceil(t);
  return i % 2 == 0 ? i - 1 : i;
}
class Qt extends R {
  constructor() {
    super(...arguments), this.Yt = null;
  }
  ht(t) {
    this.Yt = t;
  }
  et({ context: t, bitmapSize: i, horizontalPixelRatio: s, verticalPixelRatio: n }) {
    if (null === this.Yt) return;
    const e2 = Math.max(1, Math.floor(s));
    t.lineWidth = e2, (function(t2, i2) {
      t2.save(), t2.lineWidth % 2 && t2.translate(0.5, 0.5), i2(), t2.restore();
    })(t, (() => {
      const r2 = u(this.Yt);
      if (r2.Sa) {
        t.strokeStyle = r2.xa, a(t, r2.Ca), t.beginPath();
        for (const n2 of r2.ya) {
          const r3 = Math.round(n2.ka * s);
          t.moveTo(r3, -e2), t.lineTo(r3, i.height + e2);
        }
        t.stroke();
      }
      if (r2.Pa) {
        t.strokeStyle = r2.Ta, a(t, r2.Ra), t.beginPath();
        for (const s2 of r2.Da) {
          const r3 = Math.round(s2.ka * n);
          t.moveTo(-e2, r3), t.lineTo(i.width + e2, r3);
        }
        t.stroke();
      }
    }));
  }
}
class ti {
  constructor(t) {
    this.Gt = new Qt(), this.xt = true, this.yt = t;
  }
  kt() {
    this.xt = true;
  }
  Tt() {
    if (this.xt) {
      const t = this.yt.Qt().N().grid, i = { Pa: t.horzLines.visible, Sa: t.vertLines.visible, Ta: t.horzLines.color, xa: t.vertLines.color, Ra: t.horzLines.style, Ca: t.vertLines.style, Da: this.yt.Ps().Va(), ya: (this.yt.Qt().At().Va() || []).map(((t2) => ({ ka: t2.coord }))) };
      this.Gt.ht(i), this.xt = false;
    }
    return this.Gt;
  }
}
class ii {
  constructor(t) {
    this.sh = new ti(t);
  }
  lr() {
    return this.sh;
  }
}
const si = { Ia: 4, Ba: 1e-4 };
function ni(t, i) {
  const s = 100 * (t - i) / i;
  return i < 0 ? -s : s;
}
function ei(t, i) {
  const s = ni(t.$e(), i), n = ni(t.qe(), i);
  return new vt(s, n);
}
function ri(t, i) {
  const s = 100 * (t - i) / i + 100;
  return i < 0 ? -s : s;
}
function hi(t, i) {
  const s = ri(t.$e(), i), n = ri(t.qe(), i);
  return new vt(s, n);
}
function ai(t, i) {
  const s = Math.abs(t);
  if (s < 1e-15) return 0;
  const n = Math.log10(s + i.Ba) + i.Ia;
  return t < 0 ? -n : n;
}
function li(t, i) {
  const s = Math.abs(t);
  if (s < 1e-15) return 0;
  const n = Math.pow(10, s - i.Ia) - i.Ba;
  return t < 0 ? -n : n;
}
function oi(t, i) {
  if (null === t) return null;
  const s = ai(t.$e(), i), n = ai(t.qe(), i);
  return new vt(s, n);
}
function _i(t, i) {
  if (null === t) return null;
  const s = li(t.$e(), i), n = li(t.qe(), i);
  return new vt(s, n);
}
function ui(t) {
  if (null === t) return si;
  const i = Math.abs(t.qe() - t.$e());
  if (i >= 1 || i < 1e-15) return si;
  const s = Math.ceil(Math.abs(Math.log10(i))), n = si.Ia + s;
  return { Ia: n, Ba: 1 / Math.pow(10, n) };
}
class ci {
  constructor(t, i) {
    if (this.Aa = t, this.Ea = i, (function(t2) {
      if (t2 < 0) return false;
      for (let i2 = t2; i2 > 1; i2 /= 10) if (i2 % 10 != 0) return false;
      return true;
    })(this.Aa)) this.za = [2, 2.5, 2];
    else {
      this.za = [];
      for (let t2 = this.Aa; 1 !== t2; ) {
        if (t2 % 2 == 0) this.za.push(2), t2 /= 2;
        else {
          if (t2 % 5 != 0) throw new Error("unexpected base");
          this.za.push(2, 2.5), t2 /= 5;
        }
        if (this.za.length > 100) throw new Error("something wrong with base");
      }
    }
  }
  La(t, i, s) {
    const n = 0 === this.Aa ? 0 : 1 / this.Aa;
    let e2 = Math.pow(10, Math.max(0, Math.ceil(Math.log10(t - i)))), r2 = 0, h2 = this.Ea[0];
    for (; ; ) {
      const t2 = Gt(e2, n, 1e-14) && e2 > n + 1e-14, i2 = Gt(e2, s * h2, 1e-14), a3 = Gt(e2, 1, 1e-14);
      if (!(t2 && i2 && a3)) break;
      e2 /= h2, h2 = this.Ea[++r2 % this.Ea.length];
    }
    if (e2 <= n + 1e-14 && (e2 = n), e2 = Math.max(1, e2), this.za.length > 0 && (a2 = e2, l2 = 1, o2 = 1e-14, Math.abs(a2 - l2) < o2)) for (r2 = 0, h2 = this.za[0]; Gt(e2, s * h2, 1e-14) && e2 > n + 1e-14; ) e2 /= h2, h2 = this.za[++r2 % this.za.length];
    var a2, l2, o2;
    return e2;
  }
}
class di {
  constructor(t, i, s, n) {
    this.Oa = [], this.Yi = t, this.Aa = i, this.Na = s, this.Wa = n;
  }
  La(t, i) {
    if (t < i) throw new Error("high < low");
    const s = this.Yi.$t(), n = (t - i) * this.Fa() / s, e2 = new ci(this.Aa, [2, 2.5, 2]), r2 = new ci(this.Aa, [2, 2, 2.5]), h2 = new ci(this.Aa, [2.5, 2, 2]), a2 = [];
    return a2.push(e2.La(t, i, n), r2.La(t, i, n), h2.La(t, i, n)), (function(t2) {
      if (t2.length < 1) throw Error("array is empty");
      let i2 = t2[0];
      for (let s2 = 1; s2 < t2.length; ++s2) t2[s2] < i2 && (i2 = t2[s2]);
      return i2;
    })(a2);
  }
  Ha() {
    const t = this.Yi, i = t.zt();
    if (null === i) return void (this.Oa = []);
    const s = t.$t(), n = this.Na(s - 1, i), e2 = this.Na(0, i), r2 = this.Yi.N().entireTextOnly ? this.Ua() / 2 : 0, h2 = r2, a2 = s - 1 - r2, l2 = Math.max(n, e2), o2 = Math.min(n, e2);
    if (l2 === o2) return void (this.Oa = []);
    const _2 = this.La(l2, o2);
    if (this.$a(i, _2, l2, o2, h2, a2), t.qa() && this.Ya(_2, o2, l2)) {
      const t2 = this.Yi.ja();
      this.Ka(i, _2, h2, a2, t2, 2 * t2);
    }
  }
  Va() {
    return this.Oa;
  }
  Ua() {
    return this.Yi.k();
  }
  Fa() {
    return Math.ceil(2.5 * this.Ua());
  }
  $a(t, i, s, n, e2, r2) {
    const h2 = this.Oa, a2 = this.Yi;
    let l2 = s % i;
    l2 += l2 < 0 ? i : 0;
    const o2 = s >= n ? 1 : -1;
    let _2 = null, u2 = 0;
    for (let c2 = s - l2; c2 > n; c2 -= i) {
      const s2 = this.Wa(c2, t, true);
      null !== _2 && Math.abs(s2 - _2) < this.Fa() || (s2 < e2 || s2 > r2 || (u2 < h2.length ? (h2[u2].ka = s2, h2[u2].Xa = a2.Za(c2)) : h2.push({ ka: s2, Xa: a2.Za(c2) }), u2++, _2 = s2, a2.Ga() && (i = this.La(c2 * o2, n))));
    }
    h2.length = u2;
  }
  Ka(t, i, s, n, e2, r2) {
    const h2 = this.Oa, a2 = this.Ja(t, s, e2, r2), l2 = this.Ja(t, n, -r2, -e2), o2 = this.Wa(0, t, true) - this.Wa(i, t, true);
    h2.length > 0 && h2[0].ka - a2.ka < o2 / 2 && h2.shift(), h2.length > 0 && l2.ka - h2[h2.length - 1].ka < o2 / 2 && h2.pop(), h2.unshift(a2), h2.push(l2);
  }
  Ja(t, i, s, n) {
    const e2 = (s + n) / 2, r2 = this.Na(i + s, t), h2 = this.Na(i + n, t), a2 = Math.min(r2, h2), l2 = Math.max(r2, h2), o2 = Math.max(0.1, this.La(l2, a2)), _2 = this.Na(i + e2, t), u2 = _2 - _2 % o2, c2 = this.Wa(u2, t, true);
    return { Xa: this.Yi.Za(u2), ka: c2 };
  }
  Ya(t, i, s) {
    let n = c(this.Yi.Qe());
    return this.Yi.Ga() && (n = _i(n, this.Yi.Qa())), n.$e() - i < t && s - n.qe() < t;
  }
}
function fi(t) {
  return t.slice().sort(((t2, i) => u(t2.hs()) - u(i.hs())));
}
var pi;
!(function(t) {
  t[t.Normal = 0] = "Normal", t[t.Logarithmic = 1] = "Logarithmic", t[t.Percentage = 2] = "Percentage", t[t.IndexedTo100 = 3] = "IndexedTo100";
})(pi || (pi = {}));
const vi = new it(), mi = new tt(100, 1);
class wi {
  constructor(t, i, s, n, e2) {
    this.tl = 0, this.il = null, this.Ge = null, this.sl = null, this.nl = { el: false, rl: null }, this.hl = false, this.al = 0, this.ll = 0, this.ol = new d(), this._l = new d(), this.ul = [], this.cl = null, this.dl = null, this.fl = null, this.pl = null, this.vl = null, this.ha = mi, this.ml = ui(null), this.wl = t, this.ys = i, this.gl = s, this.Ml = n, this.bl = e2, this.Sl = new di(this, 100, this.xl.bind(this), this.Cl.bind(this));
  }
  wa() {
    return this.wl;
  }
  N() {
    return this.ys;
  }
  hr(t) {
    if (f(this.ys, t), this.ga(), void 0 !== t.mode && this.yl({ ie: t.mode }), void 0 !== t.scaleMargins) {
      const i = _(t.scaleMargins.top), s = _(t.scaleMargins.bottom);
      if (i < 0 || i > 1) throw new Error(`Invalid top margin - expect value between 0 and 1, given=${i}`);
      if (s < 0 || s > 1) throw new Error(`Invalid bottom margin - expect value between 0 and 1, given=${s}`);
      if (i + s > 1) throw new Error(`Invalid margins - sum of margins must be less than 1, given=${i + s}`);
      this.kl(), this.fl = null;
    }
  }
  Pl() {
    return this.ys.autoScale;
  }
  Tl() {
    return this.hl;
  }
  Ga() {
    return 1 === this.ys.mode;
  }
  Le() {
    return 2 === this.ys.mode;
  }
  Rl() {
    return 3 === this.ys.mode;
  }
  Qa() {
    return this.ml;
  }
  ie() {
    return { sn: this.ys.autoScale, Dl: this.ys.invertScale, ie: this.ys.mode };
  }
  yl(t) {
    const i = this.ie();
    let s = null;
    void 0 !== t.sn && (this.ys.autoScale = t.sn), void 0 !== t.ie && (this.ys.mode = t.ie, 2 !== t.ie && 3 !== t.ie || (this.ys.autoScale = true), this.nl.el = false), 1 === i.ie && t.ie !== i.ie && (!(function(t2, i2) {
      if (null === t2) return false;
      const s2 = li(t2.$e(), i2), n2 = li(t2.qe(), i2);
      return isFinite(s2) && isFinite(n2);
    })(this.Ge, this.ml) ? this.ys.autoScale = true : (s = _i(this.Ge, this.ml), null !== s && this.Vl(s))), 1 === t.ie && t.ie !== i.ie && (s = oi(this.Ge, this.ml), null !== s && this.Vl(s));
    const n = i.ie !== this.ys.mode;
    n && (2 === i.ie || this.Le()) && this.ga(), n && (3 === i.ie || this.Rl()) && this.ga(), void 0 !== t.Dl && i.Dl !== t.Dl && (this.ys.invertScale = t.Dl, this.Il()), this._l.p(i, this.ie());
  }
  Bl() {
    return this._l;
  }
  k() {
    return this.gl.fontSize;
  }
  $t() {
    return this.tl;
  }
  Al(t) {
    this.tl !== t && (this.tl = t, this.kl(), this.fl = null);
  }
  El() {
    if (this.il) return this.il;
    const t = this.$t() - this.zl() - this.Ll();
    return this.il = t, t;
  }
  Qe() {
    return this.Ol(), this.Ge;
  }
  Vl(t, i) {
    const s = this.Ge;
    (i || null === s && null !== t || null !== s && !s.He(t)) && (this.fl = null, this.Ge = t);
  }
  Nl(t) {
    this.Vl(t), this.Wl(null !== t);
  }
  Ki() {
    return this.Ol(), 0 === this.tl || !this.Ge || this.Ge.Ki();
  }
  Fl(t) {
    return this.Dl() ? t : this.$t() - 1 - t;
  }
  Nt(t, i) {
    return this.Le() ? t = ni(t, i) : this.Rl() && (t = ri(t, i)), this.Cl(t, i);
  }
  Hl(t, i, s) {
    this.Ol();
    const n = this.Ll(), e2 = u(this.Qe()), r2 = e2.$e(), h2 = e2.qe(), a2 = this.El() - 1, l2 = this.Dl(), o2 = a2 / (h2 - r2), _2 = void 0 === s ? 0 : s.from, c2 = void 0 === s ? t.length : s.to, d2 = this.Ul();
    for (let s2 = _2; s2 < c2; s2++) {
      const e3 = t[s2], h3 = e3.gt;
      if (isNaN(h3)) continue;
      let a3 = h3;
      null !== d2 && (a3 = d2(e3.gt, i));
      const _3 = n + o2 * (a3 - r2), u2 = l2 ? _3 : this.tl - 1 - _3;
      e3.ut = u2;
    }
  }
  $l(t, i, s) {
    this.Ol();
    const n = this.Ll(), e2 = u(this.Qe()), r2 = e2.$e(), h2 = e2.qe(), a2 = this.El() - 1, l2 = this.Dl(), o2 = a2 / (h2 - r2), _2 = void 0 === s ? 0 : s.from, c2 = void 0 === s ? t.length : s.to, d2 = this.Ul();
    for (let s2 = _2; s2 < c2; s2++) {
      const e3 = t[s2];
      let h3 = e3.qh, a3 = e3.Yh, _3 = e3.jh, u2 = e3.Kh;
      null !== d2 && (h3 = d2(e3.qh, i), a3 = d2(e3.Yh, i), _3 = d2(e3.jh, i), u2 = d2(e3.Kh, i));
      let c3 = n + o2 * (h3 - r2), f2 = l2 ? c3 : this.tl - 1 - c3;
      e3.ql = f2, c3 = n + o2 * (a3 - r2), f2 = l2 ? c3 : this.tl - 1 - c3, e3.Yl = f2, c3 = n + o2 * (_3 - r2), f2 = l2 ? c3 : this.tl - 1 - c3, e3.jl = f2, c3 = n + o2 * (u2 - r2), f2 = l2 ? c3 : this.tl - 1 - c3, e3.Kl = f2;
    }
  }
  Ts(t, i) {
    const s = this.xl(t, i);
    return this.Xl(s, i);
  }
  Xl(t, i) {
    let s = t;
    return this.Le() ? s = (function(t2, i2) {
      return i2 < 0 && (t2 = -t2), t2 / 100 * i2 + i2;
    })(s, i) : this.Rl() && (s = (function(t2, i2) {
      return t2 -= 100, i2 < 0 && (t2 = -t2), t2 / 100 * i2 + i2;
    })(s, i)), s;
  }
  ba() {
    return this.ul;
  }
  Dt() {
    return this.dl || (this.dl = fi(this.ul)), this.dl;
  }
  Zl(t) {
    -1 === this.ul.indexOf(t) && (this.ul.push(t), this.ga(), this.Gl());
  }
  Jl(t) {
    const i = this.ul.indexOf(t);
    if (-1 === i) throw new Error("source is not attached to scale");
    this.ul.splice(i, 1), 0 === this.ul.length && (this.yl({ sn: true }), this.Vl(null)), this.ga(), this.Gl();
  }
  zt() {
    let t = null;
    for (const i of this.ul) {
      const s = i.zt();
      null !== s && ((null === t || s.Hh < t.Hh) && (t = s));
    }
    return null === t ? null : t.Ft;
  }
  Dl() {
    return this.ys.invertScale;
  }
  Va() {
    const t = null === this.zt();
    if (null !== this.fl && (t || this.fl.Ql === t)) return this.fl.Va;
    this.Sl.Ha();
    const i = this.Sl.Va();
    return this.fl = { Va: i, Ql: t }, this.ol.p(), i;
  }
  io() {
    return this.ol;
  }
  so(t) {
    this.Le() || this.Rl() || null === this.pl && null === this.sl && (this.Ki() || (this.pl = this.tl - t, this.sl = u(this.Qe()).Ue()));
  }
  no(t) {
    if (this.Le() || this.Rl()) return;
    if (null === this.pl) return;
    this.yl({ sn: false }), (t = this.tl - t) < 0 && (t = 0);
    let i = (this.pl + 0.2 * (this.tl - 1)) / (t + 0.2 * (this.tl - 1));
    const s = u(this.sl).Ue();
    i = Math.max(i, 0.1), s.je(i), this.Vl(s);
  }
  eo() {
    this.Le() || this.Rl() || (this.pl = null, this.sl = null);
  }
  ro(t) {
    this.Pl() || null === this.vl && null === this.sl && (this.Ki() || (this.vl = t, this.sl = u(this.Qe()).Ue()));
  }
  ho(t) {
    if (this.Pl()) return;
    if (null === this.vl) return;
    const i = u(this.Qe()).Ye() / (this.El() - 1);
    let s = t - this.vl;
    this.Dl() && (s *= -1);
    const n = s * i, e2 = u(this.sl).Ue();
    e2.Ke(n), this.Vl(e2, true), this.fl = null;
  }
  ao() {
    this.Pl() || null !== this.vl && (this.vl = null, this.sl = null);
  }
  ra() {
    return this.ha || this.ga(), this.ha;
  }
  Zi(t, i) {
    switch (this.ys.mode) {
      case 2:
        return this.lo(ni(t, i));
      case 3:
        return this.ra().format(ri(t, i));
      default:
        return this.nr(t);
    }
  }
  Za(t) {
    switch (this.ys.mode) {
      case 2:
        return this.lo(t);
      case 3:
        return this.ra().format(t);
      default:
        return this.nr(t);
    }
  }
  Dh(t) {
    return this.nr(t, u(this.cl).ra());
  }
  Vh(t, i) {
    return t = ni(t, i), this.lo(t, vi);
  }
  oo() {
    return this.ul;
  }
  _o(t) {
    this.nl = { rl: t, el: false };
  }
  Ns() {
    this.ul.forEach(((t) => t.Ns()));
  }
  qa() {
    return this.ys.ensureEdgeTickMarksVisible && this.Pl();
  }
  ja() {
    return this.k() / 2;
  }
  ga() {
    this.fl = null;
    let t = 1 / 0;
    this.cl = null;
    for (const i2 of this.ul) i2.hs() < t && (t = i2.hs(), this.cl = i2);
    let i = 100;
    null !== this.cl && (i = Math.round(1 / this.cl.ea())), this.ha = mi, this.Le() ? (this.ha = vi, i = 100) : this.Rl() ? (this.ha = new tt(100, 1), i = 100) : null !== this.cl && (this.ha = this.cl.ra()), this.Sl = new di(this, i, this.xl.bind(this), this.Cl.bind(this)), this.Sl.Ha();
  }
  Gl() {
    this.dl = null;
  }
  Xi() {
    return this.bl;
  }
  Wl(t) {
    this.hl = t;
  }
  zl() {
    return this.Dl() ? this.ys.scaleMargins.bottom * this.$t() + this.ll : this.ys.scaleMargins.top * this.$t() + this.al;
  }
  Ll() {
    return this.Dl() ? this.ys.scaleMargins.top * this.$t() + this.al : this.ys.scaleMargins.bottom * this.$t() + this.ll;
  }
  Ol() {
    this.nl.el || (this.nl.el = true, this.uo());
  }
  kl() {
    this.il = null;
  }
  Cl(t, i) {
    if (this.Ol(), this.Ki()) return 0;
    t = this.Ga() && t ? ai(t, this.ml) : t;
    const s = u(this.Qe()), n = this.Ll() + (this.El() - 1) * (t - s.$e()) / s.Ye();
    return this.Fl(n);
  }
  xl(t, i) {
    if (this.Ol(), this.Ki()) return 0;
    const s = this.Fl(t), n = u(this.Qe()), e2 = n.$e() + n.Ye() * ((s - this.Ll()) / (this.El() - 1));
    return this.Ga() ? li(e2, this.ml) : e2;
  }
  Il() {
    this.fl = null, this.Sl.Ha();
  }
  uo() {
    if (this.Tl() && !this.Pl()) return;
    const t = this.nl.rl;
    if (null === t) return;
    let i = null;
    const s = this.oo();
    let n = 0, e2 = 0;
    for (const r3 of s) {
      if (!r3.Vt()) continue;
      const s2 = r3.zt();
      if (null === s2) continue;
      const h3 = r3.Mh(t.Uh(), t.bi());
      let a2 = h3 && h3.Qe();
      if (null !== a2) {
        switch (this.ys.mode) {
          case 1:
            a2 = oi(a2, this.ml);
            break;
          case 2:
            a2 = ei(a2, s2.Ft);
            break;
          case 3:
            a2 = hi(a2, s2.Ft);
        }
        if (i = null === i ? a2 : i.vn(u(a2)), null !== h3) {
          const t2 = h3.tr();
          null !== t2 && (n = Math.max(n, t2.above), e2 = Math.max(e2, t2.below));
        }
      }
    }
    if (this.qa() && (n = Math.max(n, this.ja()), e2 = Math.max(e2, this.ja())), n === this.al && e2 === this.ll || (this.al = n, this.ll = e2, this.fl = null, this.kl()), null !== i) {
      if (i.$e() === i.qe()) {
        const t2 = this.cl, s2 = 5 * (null === t2 || this.Le() || this.Rl() ? 1 : t2.ea());
        this.Ga() && (i = _i(i, this.ml)), i = new vt(i.$e() - s2, i.qe() + s2), this.Ga() && (i = oi(i, this.ml));
      }
      if (this.Ga()) {
        const t2 = _i(i, this.ml), s2 = ui(t2);
        if (r2 = s2, h2 = this.ml, r2.Ia !== h2.Ia || r2.Ba !== h2.Ba) {
          const n2 = null !== this.sl ? _i(this.sl, this.ml) : null;
          this.ml = s2, i = oi(t2, s2), null !== n2 && (this.sl = oi(n2, s2));
        }
      }
      this.Vl(i);
    } else null === this.Ge && (this.Vl(new vt(-0.5, 0.5)), this.ml = ui(null));
    var r2, h2;
  }
  Ul() {
    return this.Le() ? ni : this.Rl() ? ri : this.Ga() ? (t) => ai(t, this.ml) : null;
  }
  co(t, i, s) {
    return void 0 === i ? (void 0 === s && (s = this.ra()), s.format(t)) : i(t);
  }
  nr(t, i) {
    return this.co(t, this.Ml.priceFormatter, i);
  }
  lo(t, i) {
    return this.co(t, this.Ml.percentageFormatter, i);
  }
}
function gi(t) {
  return t instanceof Yt;
}
class Mi {
  constructor(t, i) {
    this.ul = [], this.do = /* @__PURE__ */ new Map(), this.tl = 0, this.fo = 0, this.po = 1e3, this.dl = null, this.vo = new d(), this.kh = [], this.uh = t, this.ts = i, this.mo = new ii(this);
    const s = i.N();
    this.wo = this.Mo("left", s.leftPriceScale), this.bo = this.Mo("right", s.rightPriceScale), this.wo.Bl().i(this.So.bind(this, this.wo), this), this.bo.Bl().i(this.So.bind(this, this.bo), this), this.xo(s);
  }
  xo(t) {
    if (t.leftPriceScale && this.wo.hr(t.leftPriceScale), t.rightPriceScale && this.bo.hr(t.rightPriceScale), t.localization && (this.wo.ga(), this.bo.ga()), t.overlayPriceScales) {
      const i = Array.from(this.do.values());
      for (const s of i) {
        const i2 = u(s[0].Wt());
        i2.hr(t.overlayPriceScales), t.localization && i2.ga();
      }
    }
  }
  Co(t) {
    switch (t) {
      case "left":
        return this.wo;
      case "right":
        return this.bo;
    }
    return this.do.has(t) ? _(this.do.get(t))[0].Wt() : null;
  }
  m() {
    this.Qt().yo().u(this), this.wo.Bl().u(this), this.bo.Bl().u(this), this.ul.forEach(((t) => {
      t.m && t.m();
    })), this.kh = this.kh.filter(((t) => {
      const i = t.oh();
      return i.detached && i.detached(), false;
    })), this.vo.p();
  }
  ko() {
    return this.po;
  }
  Po(t) {
    this.po = t;
  }
  Qt() {
    return this.ts;
  }
  Qi() {
    return this.fo;
  }
  $t() {
    return this.tl;
  }
  To(t) {
    this.fo = t, this.Ro();
  }
  Al(t) {
    this.tl = t, this.wo.Al(t), this.bo.Al(t), this.ul.forEach(((i) => {
      if (this.Un(i)) {
        const s = i.Wt();
        null !== s && s.Al(t);
      }
    })), this.Ro();
  }
  Do() {
    return this.ul.filter(gi);
  }
  ba() {
    return this.ul;
  }
  Un(t) {
    const i = t.Wt();
    return null === i || this.wo !== i && this.bo !== i;
  }
  Zl(t, i, s) {
    this.Vo(t, i, s ? t.hs() : this.ul.length);
  }
  Jl(t, i) {
    const s = this.ul.indexOf(t);
    o(-1 !== s, "removeDataSource: invalid data source"), this.ul.splice(s, 1), i || this.ul.forEach(((t2, i2) => t2.ls(i2)));
    const n = u(t.Wt()).wa();
    if (this.do.has(n)) {
      const i2 = _(this.do.get(n)), s2 = i2.indexOf(t);
      -1 !== s2 && (i2.splice(s2, 1), 0 === i2.length && this.do.delete(n));
    }
    const e2 = t.Wt();
    e2 && e2.ba().indexOf(t) >= 0 && (e2.Jl(t), this.Io(e2)), this.dl = null;
  }
  qn(t) {
    return t === this.wo ? "left" : t === this.bo ? "right" : "overlay";
  }
  Bo() {
    return this.wo;
  }
  Ao() {
    return this.bo;
  }
  Eo(t, i) {
    t.so(i);
  }
  zo(t, i) {
    t.no(i), this.Ro();
  }
  Lo(t) {
    t.eo();
  }
  Oo(t, i) {
    t.ro(i);
  }
  No(t, i) {
    t.ho(i), this.Ro();
  }
  Wo(t) {
    t.ao();
  }
  Ro() {
    this.ul.forEach(((t) => {
      t.Ns();
    }));
  }
  Ps() {
    let t = null;
    return this.ts.N().rightPriceScale.visible && 0 !== this.bo.ba().length ? t = this.bo : this.ts.N().leftPriceScale.visible && 0 !== this.wo.ba().length ? t = this.wo : 0 !== this.ul.length && (t = this.ul[0].Wt()), null === t && (t = this.bo), t;
  }
  $n() {
    let t = null;
    return this.ts.N().rightPriceScale.visible ? t = this.bo : this.ts.N().leftPriceScale.visible && (t = this.wo), t;
  }
  Io(t) {
    null !== t && t.Pl() && this.Fo(t);
  }
  Ho(t) {
    const i = this.uh.ye();
    t.yl({ sn: true }), null !== i && t._o(i), this.Ro();
  }
  Uo() {
    this.Fo(this.wo), this.Fo(this.bo);
  }
  $o() {
    this.Io(this.wo), this.Io(this.bo), this.ul.forEach(((t) => {
      this.Un(t) && this.Io(t.Wt());
    })), this.Ro(), this.ts.ar();
  }
  Dt() {
    return null === this.dl && (this.dl = fi(this.ul)), this.dl;
  }
  qo(t, i) {
    i = Zt(i, 0, this.ul.length - 1);
    const s = this.ul.indexOf(t);
    o(-1 !== s, "setSeriesOrder: invalid data source"), this.ul.splice(s, 1), this.ul.splice(i, 0, t), this.ul.forEach(((t2, i2) => t2.ls(i2))), this.dl = null;
    for (const t2 of [this.wo, this.bo]) t2.Gl(), t2.ga();
    this.ts.ar();
  }
  It() {
    return this.Dt().filter(gi);
  }
  Yo() {
    return this.vo;
  }
  jo() {
    return this.mo;
  }
  ua(t) {
    this.kh.push(new At(t));
  }
  ca(t) {
    this.kh = this.kh.filter(((i) => i.oh() !== t)), t.detached && t.detached(), this.ts.ar();
  }
  Ko() {
    return this.kh;
  }
  sa(t, i) {
    return this.kh.map(((s) => s.jn(t, i))).filter(((t2) => null !== t2));
  }
  Fo(t) {
    const i = t.oo();
    if (i && i.length > 0 && !this.uh.Ki()) {
      const i2 = this.uh.ye();
      null !== i2 && t._o(i2);
    }
    t.Ns();
  }
  Vo(t, i, s) {
    let n = this.Co(i);
    if (null === n && (n = this.Mo(i, this.ts.N().overlayPriceScales)), this.ul.splice(s, 0, t), !Z(i)) {
      const s2 = this.do.get(i) || [];
      s2.push(t), this.do.set(i, s2);
    }
    t.ls(s), n.Zl(t), t._s(n), this.Io(n), this.dl = null;
  }
  So(t, i, s) {
    i.ie !== s.ie && this.Fo(t);
  }
  Mo(t, i) {
    const s = { visible: true, autoScale: true, ...g(i) }, n = new wi(t, s, this.ts.N().layout, this.ts.N().localization, this.ts.Xi());
    return n.Al(this.$t()), n;
  }
}
function bi(t) {
  return { Xo: t.Xo, Zo: { Kn: t.Go.externalId }, Jo: t.Go.cursorStyle };
}
function Si(t, i, s, n) {
  for (const e2 of t) {
    const t2 = e2.Tt(n);
    if (null !== t2 && t2.jn) {
      const n2 = t2.jn(i, s);
      if (null !== n2) return { Qo: e2, Zo: n2 };
    }
  }
  return null;
}
function xi(t) {
  return void 0 !== t.Ws;
}
function Ci(t, i, s) {
  const n = [t, ...t.Dt()], e2 = (function(t2, i2, s2) {
    var _a2;
    let n2, e3;
    for (const a2 of t2) {
      const t3 = ((_a2 = a2.sa) == null ? void 0 : _a2.call(a2, i2, s2)) ?? [];
      for (const i3 of t3) r2 = i3.zOrder, h2 = n2 == null ? void 0 : n2.zOrder, (!h2 || "top" === r2 && "top" !== h2 || "normal" === r2 && "bottom" === h2) && (n2 = i3, e3 = a2);
    }
    var r2, h2;
    return n2 && e3 ? { Go: n2, Xo: e3 } : null;
  })(n, i, s);
  if ("top" === (e2 == null ? void 0 : e2.Go.zOrder)) return bi(e2);
  for (const r2 of n) {
    if (e2 && e2.Xo === r2 && "bottom" !== e2.Go.zOrder && !e2.Go.isBackground) return bi(e2);
    if (xi(r2)) {
      const n2 = Si(r2.Ws(t), i, s, t);
      if (null !== n2) return { Xo: r2, Qo: n2.Qo, Zo: n2.Zo };
    }
    if (e2 && e2.Xo === r2 && "bottom" !== e2.Go.zOrder && e2.Go.isBackground) return bi(e2);
  }
  return (e2 == null ? void 0 : e2.Go) ? bi(e2) : null;
}
class yi {
  constructor(t, i, s = 50) {
    this.kn = 0, this.Pn = 1, this.Tn = 1, this.Dn = /* @__PURE__ */ new Map(), this.Rn = /* @__PURE__ */ new Map(), this.t_ = t, this.i_ = i, this.Vn = s;
  }
  s_(t) {
    const i = t.time, s = this.i_.cacheKey(i), n = this.Dn.get(s);
    if (void 0 !== n) return n.n_;
    if (this.kn === this.Vn) {
      const t2 = this.Rn.get(this.Tn);
      this.Rn.delete(this.Tn), this.Dn.delete(_(t2)), this.Tn++, this.kn--;
    }
    const e2 = this.t_(t);
    return this.Dn.set(s, { n_: e2, En: this.Pn }), this.Rn.set(this.Pn, s), this.kn++, this.Pn++, e2;
  }
}
class ki {
  constructor(t, i) {
    o(t <= i, "right should be >= left"), this.e_ = t, this.r_ = i;
  }
  Uh() {
    return this.e_;
  }
  bi() {
    return this.r_;
  }
  h_() {
    return this.r_ - this.e_ + 1;
  }
  Te(t) {
    return this.e_ <= t && t <= this.r_;
  }
  He(t) {
    return this.e_ === t.Uh() && this.r_ === t.bi();
  }
}
function Pi(t, i) {
  return null === t || null === i ? t === i : t.He(i);
}
class Ti {
  constructor() {
    this.a_ = /* @__PURE__ */ new Map(), this.Dn = null, this.l_ = false;
  }
  o_(t) {
    this.l_ = t, this.Dn = null;
  }
  __(t, i) {
    this.u_(i), this.Dn = null;
    for (let s = i; s < t.length; ++s) {
      const i2 = t[s];
      let n = this.a_.get(i2.timeWeight);
      void 0 === n && (n = [], this.a_.set(i2.timeWeight, n)), n.push({ index: s, time: i2.time, weight: i2.timeWeight, originalTime: i2.originalTime });
    }
  }
  c_(t, i, s, n, e2) {
    const r2 = Math.ceil(i / t);
    return null !== this.Dn && this.Dn.d_ === r2 && e2 === this.Dn.f_ && s === this.Dn.p_ || (this.Dn = { f_: e2, p_: s, Va: this.v_(r2, s, n), d_: r2 }), this.Dn.Va;
  }
  u_(t) {
    if (0 === t) return void this.a_.clear();
    const i = [];
    this.a_.forEach(((s, n) => {
      t <= s[0].index ? i.push(n) : s.splice(yt(s, t, ((i2) => i2.index < t)), 1 / 0);
    }));
    for (const t2 of i) this.a_.delete(t2);
  }
  v_(t, i, s) {
    let n = [];
    const e2 = (t2) => !i || s.has(t2.index);
    for (const i2 of Array.from(this.a_.keys()).sort(((t2, i3) => i3 - t2))) {
      if (!this.a_.get(i2)) continue;
      const s2 = n;
      n = [];
      const r2 = s2.length;
      let h2 = 0;
      const a2 = _(this.a_.get(i2)), l2 = a2.length;
      let o2 = 1 / 0, u2 = -1 / 0;
      for (let i3 = 0; i3 < l2; i3++) {
        const l3 = a2[i3], _2 = l3.index;
        for (; h2 < r2; ) {
          const t2 = s2[h2], i4 = t2.index;
          if (!(i4 < _2 && e2(t2))) {
            o2 = i4;
            break;
          }
          h2++, n.push(t2), u2 = i4, o2 = 1 / 0;
        }
        if (o2 - _2 >= t && _2 - u2 >= t && e2(l3)) n.push(l3), u2 = _2;
        else if (this.l_) return s2;
      }
      for (; h2 < r2; h2++) e2(s2[h2]) && n.push(s2[h2]);
    }
    return n;
  }
}
class Ri {
  constructor(t) {
    this.m_ = t;
  }
  w_() {
    return null === this.m_ ? null : new ki(Math.floor(this.m_.Uh()), Math.ceil(this.m_.bi()));
  }
  g_() {
    return this.m_;
  }
  static M_() {
    return new Ri(null);
  }
}
function Di(t, i) {
  return t.weight > i.weight ? t : i;
}
class Vi {
  constructor(t, i, s, n) {
    this.fo = 0, this.b_ = null, this.S_ = [], this.vl = null, this.pl = null, this.x_ = new Ti(), this.C_ = /* @__PURE__ */ new Map(), this.y_ = Ri.M_(), this.k_ = true, this.P_ = new d(), this.T_ = new d(), this.R_ = new d(), this.D_ = null, this.V_ = null, this.I_ = /* @__PURE__ */ new Map(), this.B_ = -1, this.A_ = [], this.ys = i, this.Ml = s, this.E_ = i.rightOffset, this.z_ = i.barSpacing, this.ts = t, this.i_ = n, this.L_(), this.x_.o_(i.uniformDistribution), this.O_();
  }
  N() {
    return this.ys;
  }
  N_(t) {
    f(this.Ml, t), this.W_(), this.L_();
  }
  hr(t, i) {
    f(this.ys, t), this.ys.fixLeftEdge && this.F_(), this.ys.fixRightEdge && this.H_(), void 0 !== t.barSpacing && this.ts.dn(t.barSpacing), void 0 !== t.rightOffset && this.ts.fn(t.rightOffset), void 0 === t.minBarSpacing && void 0 === t.maxBarSpacing || this.ts.dn(t.barSpacing ?? this.z_), void 0 !== t.ignoreWhitespaceIndices && t.ignoreWhitespaceIndices !== this.ys.ignoreWhitespaceIndices && this.O_(), this.W_(), this.L_(), this.R_.p();
  }
  Rs(t) {
    var _a2;
    return ((_a2 = this.S_[t]) == null ? void 0 : _a2.time) ?? null;
  }
  ss(t) {
    return this.S_[t] ?? null;
  }
  U_(t, i) {
    if (this.S_.length < 1) return null;
    if (this.i_.key(t) > this.i_.key(this.S_[this.S_.length - 1].time)) return i ? this.S_.length - 1 : null;
    const s = yt(this.S_, this.i_.key(t), ((t2, i2) => this.i_.key(t2.time) < i2));
    return this.i_.key(t) < this.i_.key(this.S_[s].time) ? i ? s : null : s;
  }
  Ki() {
    return 0 === this.fo || 0 === this.S_.length || null === this.b_;
  }
  q_() {
    return this.S_.length > 0;
  }
  ye() {
    return this.Y_(), this.y_.w_();
  }
  j_() {
    return this.Y_(), this.y_.g_();
  }
  K_() {
    const t = this.ye();
    if (null === t) return null;
    const i = { from: t.Uh(), to: t.bi() };
    return this.X_(i);
  }
  X_(t) {
    const i = Math.round(t.from), s = Math.round(t.to), n = u(this.Z_()), e2 = u(this.G_());
    return { from: u(this.ss(Math.max(n, i))), to: u(this.ss(Math.min(e2, s))) };
  }
  J_(t) {
    return { from: u(this.U_(t.from, true)), to: u(this.U_(t.to, true)) };
  }
  Qi() {
    return this.fo;
  }
  To(t) {
    if (!isFinite(t) || t <= 0) return;
    if (this.fo === t) return;
    const i = this.j_(), s = this.fo;
    if (this.fo = t, this.k_ = true, this.ys.lockVisibleTimeRangeOnResize && 0 !== s) {
      const i2 = this.z_ * t / s;
      this.z_ = i2;
    }
    if (this.ys.fixLeftEdge && null !== i && i.Uh() <= 0) {
      const i2 = s - t;
      this.E_ -= Math.round(i2 / this.z_) + 1, this.k_ = true;
    }
    this.Q_(), this.tu();
  }
  qt(t) {
    if (this.Ki() || !v(t)) return 0;
    const i = this.iu() + this.E_ - t;
    return this.fo - (i + 0.5) * this.z_ - 1;
  }
  su(t, i) {
    const s = this.iu(), n = void 0 === i ? 0 : i.from, e2 = void 0 === i ? t.length : i.to;
    for (let i2 = n; i2 < e2; i2++) {
      const n2 = t[i2].wt, e3 = s + this.E_ - n2, r2 = this.fo - (e3 + 0.5) * this.z_ - 1;
      t[i2]._t = r2;
    }
  }
  nu(t, i) {
    const s = Math.ceil(this.eu(t));
    return i && this.ys.ignoreWhitespaceIndices && !this.ru(s) ? this.hu(s) : s;
  }
  fn(t) {
    this.k_ = true, this.E_ = t, this.tu(), this.ts.au(), this.ts.ar();
  }
  lu() {
    return this.z_;
  }
  dn(t) {
    this.ou(t), this.tu(), this.ts.au(), this.ts.ar();
  }
  _u() {
    return this.E_;
  }
  Va() {
    if (this.Ki()) return null;
    if (null !== this.V_) return this.V_;
    const t = this.z_, i = 5 * (this.ts.N().layout.fontSize + 4) / 8 * (this.ys.tickMarkMaxCharacterLength || 8), s = Math.round(i / t), n = u(this.ye()), e2 = Math.max(n.Uh(), n.Uh() - s), r2 = Math.max(n.bi(), n.bi() - s), h2 = this.x_.c_(t, i, this.ys.ignoreWhitespaceIndices, this.I_, this.B_), a2 = this.Z_() + s, l2 = this.G_() - s, o2 = this.uu(), _2 = this.ys.fixLeftEdge || o2, c2 = this.ys.fixRightEdge || o2;
    let d2 = 0;
    for (const t2 of h2) {
      if (!(e2 <= t2.index && t2.index <= r2)) continue;
      let s2;
      d2 < this.A_.length ? (s2 = this.A_[d2], s2.coord = this.qt(t2.index), s2.label = this.cu(t2), s2.weight = t2.weight) : (s2 = { needAlignCoordinate: false, coord: this.qt(t2.index), label: this.cu(t2), weight: t2.weight }, this.A_.push(s2)), this.z_ > i / 2 && !o2 ? s2.needAlignCoordinate = false : s2.needAlignCoordinate = _2 && t2.index <= a2 || c2 && t2.index >= l2, d2++;
    }
    return this.A_.length = d2, this.V_ = this.A_, this.A_;
  }
  du() {
    this.k_ = true, this.dn(this.ys.barSpacing), this.fn(this.ys.rightOffset);
  }
  fu(t) {
    this.k_ = true, this.b_ = t, this.tu(), this.F_();
  }
  pu(t, i) {
    const s = this.eu(t), n = this.lu(), e2 = n + i * (n / 10);
    this.dn(e2), this.ys.rightBarStaysOnScroll || this.fn(this._u() + (s - this.eu(t)));
  }
  so(t) {
    this.vl && this.ao(), null === this.pl && null === this.D_ && (this.Ki() || (this.pl = t, this.vu()));
  }
  no(t) {
    if (null === this.D_) return;
    const i = Zt(this.fo - t, 0, this.fo), s = Zt(this.fo - u(this.pl), 0, this.fo);
    0 !== i && 0 !== s && this.dn(this.D_.lu * i / s);
  }
  eo() {
    null !== this.pl && (this.pl = null, this.mu());
  }
  ro(t) {
    null === this.vl && null === this.D_ && (this.Ki() || (this.vl = t, this.vu()));
  }
  ho(t) {
    if (null === this.vl) return;
    const i = (this.vl - t) / this.lu();
    this.E_ = u(this.D_)._u + i, this.k_ = true, this.tu();
  }
  ao() {
    null !== this.vl && (this.vl = null, this.mu());
  }
  wu() {
    this.gu(this.ys.rightOffset);
  }
  gu(t, i = 400) {
    if (!isFinite(t)) throw new RangeError("offset is required and must be finite number");
    if (!isFinite(i) || i <= 0) throw new RangeError("animationDuration (optional) must be finite positive number");
    const s = this.E_, n = performance.now();
    this.ts._n({ Mu: (t2) => (t2 - n) / i >= 1, bu: (e2) => {
      const r2 = (e2 - n) / i;
      return r2 >= 1 ? t : s + (t - s) * r2;
    } });
  }
  kt(t, i) {
    this.k_ = true, this.S_ = t, this.x_.__(t, i), this.tu();
  }
  Su() {
    return this.P_;
  }
  xu() {
    return this.T_;
  }
  Cu() {
    return this.R_;
  }
  iu() {
    return this.b_ || 0;
  }
  yu(t) {
    const i = t.h_();
    this.ou(this.fo / i), this.E_ = t.bi() - this.iu(), this.tu(), this.k_ = true, this.ts.au(), this.ts.ar();
  }
  ku() {
    const t = this.Z_(), i = this.G_();
    null !== t && null !== i && this.yu(new ki(t, i + this.ys.rightOffset));
  }
  Pu(t) {
    const i = new ki(t.from, t.to);
    this.yu(i);
  }
  ns(t) {
    return void 0 !== this.Ml.timeFormatter ? this.Ml.timeFormatter(t.originalTime) : this.i_.formatHorzItem(t.time);
  }
  O_() {
    if (!this.ys.ignoreWhitespaceIndices) return;
    this.I_.clear();
    const t = this.ts.js();
    for (const i of t) for (const t2 of i.ma()) this.I_.set(t2, true);
    this.B_++;
  }
  uu() {
    const t = this.ts.N().handleScroll, i = this.ts.N().handleScale;
    return !(t.horzTouchDrag || t.mouseWheel || t.pressedMouseMove || t.vertTouchDrag || i.axisDoubleClickReset.time || i.axisPressedMouseMove.time || i.mouseWheel || i.pinch);
  }
  Z_() {
    return 0 === this.S_.length ? null : 0;
  }
  G_() {
    return 0 === this.S_.length ? null : this.S_.length - 1;
  }
  Tu(t) {
    return (this.fo - 1 - t) / this.z_;
  }
  eu(t) {
    const i = this.Tu(t), s = this.iu() + this.E_ - i;
    return Math.round(1e6 * s) / 1e6;
  }
  ou(t) {
    const i = this.z_;
    this.z_ = t, this.Q_(), i !== this.z_ && (this.k_ = true, this.Ru());
  }
  Y_() {
    if (!this.k_) return;
    if (this.k_ = false, this.Ki()) return void this.Du(Ri.M_());
    const t = this.iu(), i = this.fo / this.z_, s = this.E_ + t, n = new ki(s - i + 1, s);
    this.Du(new Ri(n));
  }
  Q_() {
    const t = Zt(this.z_, this.Vu(), this.Iu());
    this.z_ !== t && (this.z_ = t, this.k_ = true);
  }
  Iu() {
    return this.ys.maxBarSpacing > 0 ? this.ys.maxBarSpacing : 0.5 * this.fo;
  }
  Vu() {
    return this.ys.fixLeftEdge && this.ys.fixRightEdge && 0 !== this.S_.length ? this.fo / this.S_.length : this.ys.minBarSpacing;
  }
  tu() {
    const t = this.Bu();
    null !== t && this.E_ < t && (this.E_ = t, this.k_ = true);
    const i = this.Au();
    this.E_ > i && (this.E_ = i, this.k_ = true);
  }
  Bu() {
    const t = this.Z_(), i = this.b_;
    if (null === t || null === i) return null;
    return t - i - 1 + (this.ys.fixLeftEdge ? this.fo / this.z_ : Math.min(2, this.S_.length));
  }
  Au() {
    return this.ys.fixRightEdge ? 0 : this.fo / this.z_ - Math.min(2, this.S_.length);
  }
  vu() {
    this.D_ = { lu: this.lu(), _u: this._u() };
  }
  mu() {
    this.D_ = null;
  }
  cu(t) {
    let i = this.C_.get(t.weight);
    return void 0 === i && (i = new yi(((t2) => this.Eu(t2)), this.i_), this.C_.set(t.weight, i)), i.s_(t);
  }
  Eu(t) {
    return this.i_.formatTickmark(t, this.Ml);
  }
  Du(t) {
    const i = this.y_;
    this.y_ = t, Pi(i.w_(), this.y_.w_()) || this.P_.p(), Pi(i.g_(), this.y_.g_()) || this.T_.p(), this.Ru();
  }
  Ru() {
    this.V_ = null;
  }
  W_() {
    this.Ru(), this.C_.clear();
  }
  L_() {
    this.i_.updateFormatter(this.Ml);
  }
  F_() {
    if (!this.ys.fixLeftEdge) return;
    const t = this.Z_();
    if (null === t) return;
    const i = this.ye();
    if (null === i) return;
    const s = i.Uh() - t;
    if (s < 0) {
      const t2 = this.E_ - s - 1;
      this.fn(t2);
    }
    this.Q_();
  }
  H_() {
    this.tu(), this.Q_();
  }
  ru(t) {
    return !this.ys.ignoreWhitespaceIndices || (this.I_.get(t) || false);
  }
  hu(t) {
    const i = (function* (t2) {
      const i2 = Math.round(t2), s2 = i2 < t2;
      let n = 1;
      for (; ; ) s2 ? (yield i2 + n, yield i2 - n) : (yield i2 - n, yield i2 + n), n++;
    })(t), s = this.G_();
    for (; s; ) {
      const t2 = i.next().value;
      if (this.I_.get(t2)) return t2;
      if (t2 < 0 || t2 > s) break;
    }
    return t;
  }
}
var Ii, Bi, Ai, Ei, zi;
!(function(t) {
  t[t.OnTouchEnd = 0] = "OnTouchEnd", t[t.OnNextTap = 1] = "OnNextTap";
})(Ii || (Ii = {}));
class Li {
  constructor(t, i, s) {
    this.zu = [], this.Lu = [], this.fo = 0, this.Ou = null, this.Nu = new d(), this.Wu = new d(), this.Fu = null, this.Hu = t, this.ys = i, this.i_ = s, this.bl = new P(this.ys.layout.colorParsers), this.Uu = new C(this), this.uh = new Vi(this, i.timeScale, this.ys.localization, s), this.Ct = new X(this, i.crosshair), this.$u = new Xt(i.crosshair), this.qu(0), this.zu[0].Po(2e3), this.Yu = this.ju(0), this.Ku = this.ju(1);
  }
  Bh() {
    this.Xu(G.gn());
  }
  ar() {
    this.Xu(G.wn());
  }
  Zh() {
    this.Xu(new G(1));
  }
  Ah(t) {
    const i = this.Zu(t);
    this.Xu(i);
  }
  Gu() {
    return this.Ou;
  }
  Ju(t) {
    var _a2, _b, _c, _d;
    if (((_a2 = this.Ou) == null ? void 0 : _a2.Xo) === (t == null ? void 0 : t.Xo) && ((_c = (_b = this.Ou) == null ? void 0 : _b.Zo) == null ? void 0 : _c.Kn) === ((_d = t == null ? void 0 : t.Zo) == null ? void 0 : _d.Kn)) return;
    const i = this.Ou;
    this.Ou = t, null !== i && this.Ah(i.Xo), null !== t && t.Xo !== (i == null ? void 0 : i.Xo) && this.Ah(t.Xo);
  }
  N() {
    return this.ys;
  }
  hr(t) {
    f(this.ys, t), this.zu.forEach(((i) => i.xo(t))), void 0 !== t.timeScale && this.uh.hr(t.timeScale), void 0 !== t.localization && this.uh.N_(t.localization), (t.leftPriceScale || t.rightPriceScale) && this.Nu.p(), this.Yu = this.ju(0), this.Ku = this.ju(1), this.Bh();
  }
  Qu(t, i, s = 0) {
    const n = this.zu[s];
    if (void 0 === n) return;
    if ("left" === t) return f(this.ys, { leftPriceScale: i }), n.xo({ leftPriceScale: i }), this.Nu.p(), void this.Bh();
    if ("right" === t) return f(this.ys, { rightPriceScale: i }), n.xo({ rightPriceScale: i }), this.Nu.p(), void this.Bh();
    const e2 = this.tc(t, s);
    null !== e2 && (e2.Wt.hr(i), this.Nu.p());
  }
  tc(t, i) {
    const s = this.zu[i];
    if (void 0 === s) return null;
    const n = s.Co(t);
    return null !== n ? { Us: s, Wt: n } : null;
  }
  At() {
    return this.uh;
  }
  $s() {
    return this.zu;
  }
  sc() {
    return this.Ct;
  }
  nc() {
    return this.Wu;
  }
  ec(t, i) {
    t.Al(i), this.au();
  }
  To(t) {
    this.fo = t, this.uh.To(this.fo), this.zu.forEach(((i) => i.To(t))), this.au();
  }
  rc(t) {
    1 !== this.zu.length && (o(t >= 0 && t < this.zu.length, "Invalid pane index"), this.zu.splice(t, 1), this.Bh());
  }
  hc(t, i) {
    if (this.zu.length < 2) return;
    o(t >= 0 && t < this.zu.length, "Invalid pane index");
    const s = this.zu[t], n = this.zu.reduce(((t2, i2) => t2 + i2.ko()), 0), e2 = this.zu.reduce(((t2, i2) => t2 + i2.$t()), 0), r2 = e2 - 30 * (this.zu.length - 1);
    i = Math.min(r2, Math.max(30, i));
    const h2 = n / e2, a2 = s.$t();
    s.Po(i * h2);
    let l2 = i - a2, _2 = this.zu.length - 1;
    for (const t2 of this.zu) if (t2 !== s) {
      const i2 = Math.min(r2, Math.max(30, t2.$t() - l2 / _2));
      l2 -= t2.$t() - i2, _2 -= 1;
      const s2 = i2 * h2;
      t2.Po(s2);
    }
    this.Bh();
  }
  ac(t, i) {
    o(t >= 0 && t < this.zu.length && i >= 0 && i < this.zu.length, "Invalid pane index");
    const s = this.zu[t], n = this.zu[i];
    this.zu[t] = n, this.zu[i] = s, this.Bh();
  }
  Eo(t, i, s) {
    t.Eo(i, s);
  }
  zo(t, i, s) {
    t.zo(i, s), this.Eh(), this.Xu(this.lc(t, 2));
  }
  Lo(t, i) {
    t.Lo(i), this.Xu(this.lc(t, 2));
  }
  Oo(t, i, s) {
    i.Pl() || t.Oo(i, s);
  }
  No(t, i, s) {
    i.Pl() || (t.No(i, s), this.Eh(), this.Xu(this.lc(t, 2)));
  }
  Wo(t, i) {
    i.Pl() || (t.Wo(i), this.Xu(this.lc(t, 2)));
  }
  Ho(t, i) {
    t.Ho(i), this.Xu(this.lc(t, 2));
  }
  oc(t) {
    this.uh.so(t);
  }
  _c(t, i) {
    const s = this.At();
    if (s.Ki() || 0 === i) return;
    const n = s.Qi();
    t = Math.max(1, Math.min(t, n)), s.pu(t, i), this.au();
  }
  uc(t) {
    this.cc(0), this.dc(t), this.fc();
  }
  vc(t) {
    this.uh.no(t), this.au();
  }
  mc() {
    this.uh.eo(), this.ar();
  }
  cc(t) {
    this.uh.ro(t);
  }
  dc(t) {
    this.uh.ho(t), this.au();
  }
  fc() {
    this.uh.ao(), this.ar();
  }
  js() {
    return this.Lu;
  }
  wc(t, i, s, n, e2) {
    this.Ct.Vs(t, i);
    let r2 = NaN, h2 = this.uh.nu(t, true);
    const a2 = this.uh.ye();
    null !== a2 && (h2 = Math.min(Math.max(a2.Uh(), h2), a2.bi()));
    const l2 = n.Ps(), o2 = l2.zt();
    if (null !== o2 && (r2 = l2.Ts(i, o2)), r2 = this.$u.Ma(r2, h2, n), this.Ct.Es(h2, r2, n), this.Zh(), !e2) {
      const e3 = Ci(n, t, i);
      this.Ju(e3 && { Xo: e3.Xo, Zo: e3.Zo, Jo: e3.Jo || null }), this.Wu.p(this.Ct.Bt(), { x: t, y: i }, s);
    }
  }
  gc(t, i, s) {
    const n = s.Ps(), e2 = n.zt(), r2 = n.Nt(t, u(e2)), h2 = this.uh.U_(i, true), a2 = this.uh.qt(u(h2));
    this.wc(a2, r2, null, s, true);
  }
  Mc(t) {
    this.sc().Ls(), this.Zh(), t || this.Wu.p(null, null, null);
  }
  Eh() {
    const t = this.Ct.Us();
    if (null !== t) {
      const i = this.Ct.Bs(), s = this.Ct.As();
      this.wc(i, s, null, t);
    }
    this.Ct.Ns();
  }
  bc(t, i, s) {
    const n = this.uh.Rs(0);
    void 0 !== i && void 0 !== s && this.uh.kt(i, s);
    const e2 = this.uh.Rs(0), r2 = this.uh.iu(), h2 = this.uh.ye();
    if (null !== h2 && null !== n && null !== e2) {
      const i2 = h2.Te(r2), a2 = this.i_.key(n) > this.i_.key(e2), l2 = null !== t && t > r2 && !a2, o2 = this.uh.N().allowShiftVisibleRangeOnWhitespaceReplacement, _2 = i2 && (!(void 0 === s) || o2) && this.uh.N().shiftVisibleRangeOnNewBar;
      if (l2 && !_2) {
        const i3 = t - r2;
        this.uh.fn(this.uh._u() - i3);
      }
    }
    this.uh.fu(t);
  }
  Lh(t) {
    null !== t && t.$o();
  }
  Hn(t) {
    if ((function(t2) {
      return t2 instanceof Mi;
    })(t)) return t;
    const i = this.zu.find(((i2) => i2.Dt().includes(t)));
    return void 0 === i ? null : i;
  }
  au() {
    this.zu.forEach(((t) => t.$o())), this.Eh();
  }
  m() {
    this.zu.forEach(((t) => t.m())), this.zu.length = 0, this.ys.localization.priceFormatter = void 0, this.ys.localization.percentageFormatter = void 0, this.ys.localization.timeFormatter = void 0;
  }
  Sc() {
    return this.Uu;
  }
  Yn() {
    return this.Uu.N();
  }
  yo() {
    return this.Nu;
  }
  xc(t, i) {
    const s = this.qu(i);
    this.Cc(t, s), this.Lu.push(t), 1 === this.Lu.length ? this.Bh() : this.ar();
  }
  yc(t) {
    const i = this.Hn(t), s = this.Lu.indexOf(t);
    o(-1 !== s, "Series not found");
    const n = u(i);
    this.Lu.splice(s, 1), n.Jl(t), t.m && t.m(), this.uh.O_(), this.kc(n);
  }
  Ih(t, i) {
    const s = u(this.Hn(t));
    s.Jl(t, true), s.Zl(t, i, true);
  }
  ku() {
    const t = G.wn();
    t.rn(), this.Xu(t);
  }
  Pc(t) {
    const i = G.wn();
    i.ln(t), this.Xu(i);
  }
  cn() {
    const t = G.wn();
    t.cn(), this.Xu(t);
  }
  dn(t) {
    const i = G.wn();
    i.dn(t), this.Xu(i);
  }
  fn(t) {
    const i = G.wn();
    i.fn(t), this.Xu(i);
  }
  _n(t) {
    const i = G.wn();
    i._n(t), this.Xu(i);
  }
  hn() {
    const t = G.wn();
    t.hn(), this.Xu(t);
  }
  Tc() {
    return this.ys.rightPriceScale.visible ? "right" : "left";
  }
  Rc(t, i) {
    o(i >= 0, "Index should be greater or equal to 0");
    if (i === this.Dc(t)) return;
    const s = u(this.Hn(t));
    s.Jl(t);
    const n = this.qu(i);
    this.Cc(t, n), 0 === s.ba().length && this.kc(s);
  }
  Vc() {
    return this.Ku;
  }
  $() {
    return this.Yu;
  }
  Ut(t) {
    const i = this.Ku, s = this.Yu;
    if (i === s) return i;
    if (t = Math.max(0, Math.min(100, Math.round(100 * t))), null === this.Fu || this.Fu.mr !== s || this.Fu.wr !== i) this.Fu = { mr: s, wr: i, Ic: /* @__PURE__ */ new Map() };
    else {
      const i2 = this.Fu.Ic.get(t);
      if (void 0 !== i2) return i2;
    }
    const n = this.bl.tt(s, i, t / 100);
    return this.Fu.Ic.set(t, n), n;
  }
  Bc(t) {
    return this.zu.indexOf(t);
  }
  Xi() {
    return this.bl;
  }
  qu(t) {
    if (o(t >= 0, "Index should be greater or equal to 0"), (t = Math.min(this.zu.length, t)) < this.zu.length) return this.zu[t];
    const i = new Mi(this.uh, this);
    this.zu.push(i);
    const s = G.gn();
    return s.Qs(t, { tn: 0, sn: true }), this.Xu(s), i;
  }
  Dc(t) {
    return this.zu.findIndex(((i) => i.Do().includes(t)));
  }
  lc(t, i) {
    const s = new G(i);
    if (null !== t) {
      const n = this.zu.indexOf(t);
      s.Qs(n, { tn: i });
    }
    return s;
  }
  Zu(t, i) {
    return void 0 === i && (i = 2), this.lc(this.Hn(t), i);
  }
  Xu(t) {
    this.Hu && this.Hu(t), this.zu.forEach(((t2) => t2.jo().lr().kt()));
  }
  Cc(t, i) {
    const s = t.N().priceScaleId, n = void 0 !== s ? s : this.Tc();
    i.Zl(t, n), Z(n) || t.hr(t.N());
  }
  ju(t) {
    const i = this.ys.layout;
    return "gradient" === i.background.type ? 0 === t ? i.background.topColor : i.background.bottomColor : i.background.color;
  }
  kc(t) {
    0 === t.ba().length && this.zu.length > 1 && (this.zu.splice(this.Bc(t), 1), this.Bh());
  }
}
function Oi(t) {
  return !p(t) && !m(t);
}
function Ni(t) {
  return p(t);
}
!(function(t) {
  t[t.Disabled = 0] = "Disabled", t[t.Continuous = 1] = "Continuous", t[t.OnDataUpdate = 2] = "OnDataUpdate";
})(Bi || (Bi = {})), (function(t) {
  t[t.LastBar = 0] = "LastBar", t[t.LastVisible = 1] = "LastVisible";
})(Ai || (Ai = {})), (function(t) {
  t.Solid = "solid", t.VerticalGradient = "gradient";
})(Ei || (Ei = {})), (function(t) {
  t[t.Year = 0] = "Year", t[t.Month = 1] = "Month", t[t.DayOfMonth = 2] = "DayOfMonth", t[t.Time = 3] = "Time", t[t.TimeWithSeconds = 4] = "TimeWithSeconds";
})(zi || (zi = {}));
const Wi = (t) => t.getUTCFullYear();
function Fi(t, i, s) {
  return i.replace(/yyyy/g, ((t2) => Q(Wi(t2), 4))(t)).replace(/yy/g, ((t2) => Q(Wi(t2) % 100, 2))(t)).replace(/MMMM/g, ((t2, i2) => new Date(t2.getUTCFullYear(), t2.getUTCMonth(), 1).toLocaleString(i2, { month: "long" }))(t, s)).replace(/MMM/g, ((t2, i2) => new Date(t2.getUTCFullYear(), t2.getUTCMonth(), 1).toLocaleString(i2, { month: "short" }))(t, s)).replace(/MM/g, ((t2) => Q(((t3) => t3.getUTCMonth() + 1)(t2), 2))(t)).replace(/dd/g, ((t2) => Q(((t3) => t3.getUTCDate())(t2), 2))(t));
}
class Hi {
  constructor(t = "yyyy-MM-dd", i = "default") {
    this.Ac = t, this.Ec = i;
  }
  s_(t) {
    return Fi(t, this.Ac, this.Ec);
  }
}
class Ui {
  constructor(t) {
    this.zc = t || "%h:%m:%s";
  }
  s_(t) {
    return this.zc.replace("%h", Q(t.getUTCHours(), 2)).replace("%m", Q(t.getUTCMinutes(), 2)).replace("%s", Q(t.getUTCSeconds(), 2));
  }
}
const $i = { Lc: "yyyy-MM-dd", Oc: "%h:%m:%s", Nc: " ", Wc: "default" };
class qi {
  constructor(t = {}) {
    const i = { ...$i, ...t };
    this.Fc = new Hi(i.Lc, i.Wc), this.Hc = new Ui(i.Oc), this.Uc = i.Nc;
  }
  s_(t) {
    return `${this.Fc.s_(t)}${this.Uc}${this.Hc.s_(t)}`;
  }
}
function Yi(t) {
  return 60 * t * 60 * 1e3;
}
function ji(t) {
  return 60 * t * 1e3;
}
const Ki = [{ $c: (Xi = 1, 1e3 * Xi), qc: 10 }, { $c: ji(1), qc: 20 }, { $c: ji(5), qc: 21 }, { $c: ji(30), qc: 22 }, { $c: Yi(1), qc: 30 }, { $c: Yi(3), qc: 31 }, { $c: Yi(6), qc: 32 }, { $c: Yi(12), qc: 33 }];
var Xi;
function Zi(t, i) {
  if (t.getUTCFullYear() !== i.getUTCFullYear()) return 70;
  if (t.getUTCMonth() !== i.getUTCMonth()) return 60;
  if (t.getUTCDate() !== i.getUTCDate()) return 50;
  for (let s = Ki.length - 1; s >= 0; --s) if (Math.floor(i.getTime() / Ki[s].$c) !== Math.floor(t.getTime() / Ki[s].$c)) return Ki[s].qc;
  return 0;
}
function Gi(t) {
  let i = t;
  if (m(t) && (i = Qi(t)), !Oi(i)) throw new Error("time must be of type BusinessDay");
  const s = new Date(Date.UTC(i.year, i.month - 1, i.day, 0, 0, 0, 0));
  return { Yc: Math.round(s.getTime() / 1e3), jc: i };
}
function Ji(t) {
  if (!Ni(t)) throw new Error("time must be of type isUTCTimestamp");
  return { Yc: t };
}
function Qi(t) {
  const i = new Date(t);
  if (isNaN(i.getTime())) throw new Error(`Invalid date string=${t}, expected format=yyyy-mm-dd`);
  return { day: i.getUTCDate(), month: i.getUTCMonth() + 1, year: i.getUTCFullYear() };
}
function ts(t) {
  m(t.time) && (t.time = Qi(t.time));
}
class is {
  options() {
    return this.ys;
  }
  setOptions(t) {
    this.ys = t, this.updateFormatter(t.localization);
  }
  preprocessData(t) {
    Array.isArray(t) ? (function(t2) {
      t2.forEach(ts);
    })(t) : ts(t);
  }
  createConverterToInternalObj(t) {
    return u((function(t2) {
      return 0 === t2.length ? null : Oi(t2[0].time) || m(t2[0].time) ? Gi : Ji;
    })(t));
  }
  key(t) {
    return "object" == typeof t && "Yc" in t ? t.Yc : this.key(this.convertHorzItemToInternal(t));
  }
  cacheKey(t) {
    const i = t;
    return void 0 === i.jc ? new Date(1e3 * i.Yc).getTime() : new Date(Date.UTC(i.jc.year, i.jc.month - 1, i.jc.day)).getTime();
  }
  convertHorzItemToInternal(t) {
    return Ni(i = t) ? Ji(i) : Oi(i) ? Gi(i) : Gi(Qi(i));
    var i;
  }
  updateFormatter(t) {
    if (!this.ys) return;
    const i = t.dateFormat;
    this.ys.timeScale.timeVisible ? this.Kc = new qi({ Lc: i, Oc: this.ys.timeScale.secondsVisible ? "%h:%m:%s" : "%h:%m", Nc: "   ", Wc: t.locale }) : this.Kc = new Hi(i, t.locale);
  }
  formatHorzItem(t) {
    const i = t;
    return this.Kc.s_(new Date(1e3 * i.Yc));
  }
  formatTickmark(t, i) {
    const s = (function(t2, i2, s2) {
      switch (t2) {
        case 0:
        case 10:
          return i2 ? s2 ? 4 : 3 : 2;
        case 20:
        case 21:
        case 22:
        case 30:
        case 31:
        case 32:
        case 33:
          return i2 ? 3 : 2;
        case 50:
          return 2;
        case 60:
          return 1;
        case 70:
          return 0;
      }
    })(t.weight, this.ys.timeScale.timeVisible, this.ys.timeScale.secondsVisible), n = this.ys.timeScale;
    if (void 0 !== n.tickMarkFormatter) {
      const e2 = n.tickMarkFormatter(t.originalTime, s, i.locale);
      if (null !== e2) return e2;
    }
    return (function(t2, i2, s2) {
      const n2 = {};
      switch (i2) {
        case 0:
          n2.year = "numeric";
          break;
        case 1:
          n2.month = "short";
          break;
        case 2:
          n2.day = "numeric";
          break;
        case 3:
          n2.hour12 = false, n2.hour = "2-digit", n2.minute = "2-digit";
          break;
        case 4:
          n2.hour12 = false, n2.hour = "2-digit", n2.minute = "2-digit", n2.second = "2-digit";
      }
      const e2 = void 0 === t2.jc ? new Date(1e3 * t2.Yc) : new Date(Date.UTC(t2.jc.year, t2.jc.month - 1, t2.jc.day));
      return new Date(e2.getUTCFullYear(), e2.getUTCMonth(), e2.getUTCDate(), e2.getUTCHours(), e2.getUTCMinutes(), e2.getUTCSeconds(), e2.getUTCMilliseconds()).toLocaleString(s2, n2);
    })(t.time, s, i.locale);
  }
  maxTickMarkWeight(t) {
    let i = t.reduce(Di, t[0]).weight;
    return i > 30 && i < 50 && (i = 30), i;
  }
  fillWeightsForPoints(t, i) {
    !(function(t2, i2 = 0) {
      if (0 === t2.length) return;
      let s = 0 === i2 ? null : t2[i2 - 1].time.Yc, n = null !== s ? new Date(1e3 * s) : null, e2 = 0;
      for (let r2 = i2; r2 < t2.length; ++r2) {
        const i3 = t2[r2], h2 = new Date(1e3 * i3.time.Yc);
        null !== n && (i3.timeWeight = Zi(h2, n)), e2 += i3.time.Yc - (s || i3.time.Yc), s = i3.time.Yc, n = h2;
      }
      if (0 === i2 && t2.length > 1) {
        const i3 = Math.ceil(e2 / (t2.length - 1)), s2 = new Date(1e3 * (t2[0].time.Yc - i3));
        t2[0].timeWeight = Zi(new Date(1e3 * t2[0].time.Yc), s2);
      }
    })(t, i);
  }
  static Xc(t) {
    return f({ localization: { dateFormat: "dd MMM 'yy" } }, t ?? {});
  }
}
const ss = "undefined" != typeof window;
function ns() {
  return !!ss && window.navigator.userAgent.toLowerCase().indexOf("firefox") > -1;
}
function es() {
  return !!ss && /iPhone|iPad|iPod/.test(window.navigator.platform);
}
function rs(t) {
  return t + t % 2;
}
function hs(t) {
  ss && void 0 !== window.chrome && t.addEventListener("mousedown", ((t2) => {
    if (1 === t2.button) return t2.preventDefault(), false;
  }));
}
class as {
  constructor(t, i, s) {
    this.Zc = 0, this.Gc = null, this.Jc = { _t: Number.NEGATIVE_INFINITY, ut: Number.POSITIVE_INFINITY }, this.Qc = 0, this.td = null, this.sd = { _t: Number.NEGATIVE_INFINITY, ut: Number.POSITIVE_INFINITY }, this.nd = null, this.ed = false, this.rd = null, this.hd = null, this.ad = false, this.ld = false, this.od = false, this._d = null, this.ud = null, this.dd = null, this.fd = null, this.pd = null, this.vd = null, this.md = null, this.wd = 0, this.gd = false, this.Md = false, this.bd = false, this.Sd = 0, this.xd = null, this.Cd = !es(), this.yd = (t2) => {
      this.kd(t2);
    }, this.Pd = (t2) => {
      if (this.Td(t2)) {
        const i2 = this.Rd(t2);
        if (++this.Qc, this.td && this.Qc > 1) {
          const { Dd: s2 } = this.Vd(_s(t2), this.sd);
          s2 < 30 && !this.od && this.Id(i2, this.Ad.Bd), this.Ed();
        }
      } else {
        const i2 = this.Rd(t2);
        if (++this.Zc, this.Gc && this.Zc > 1) {
          const { Dd: s2 } = this.Vd(_s(t2), this.Jc);
          s2 < 5 && !this.ld && this.zd(i2, this.Ad.Ld), this.Od();
        }
      }
    }, this.Nd = t, this.Ad = i, this.ys = s, this.Wd();
  }
  m() {
    null !== this._d && (this._d(), this._d = null), null !== this.ud && (this.ud(), this.ud = null), null !== this.fd && (this.fd(), this.fd = null), null !== this.pd && (this.pd(), this.pd = null), null !== this.vd && (this.vd(), this.vd = null), null !== this.dd && (this.dd(), this.dd = null), this.Fd(), this.Od();
  }
  Hd(t) {
    this.fd && this.fd();
    const i = this.Ud.bind(this);
    if (this.fd = () => {
      this.Nd.removeEventListener("mousemove", i);
    }, this.Nd.addEventListener("mousemove", i), this.Td(t)) return;
    const s = this.Rd(t);
    this.zd(s, this.Ad.$d), this.Cd = true;
  }
  Od() {
    null !== this.Gc && clearTimeout(this.Gc), this.Zc = 0, this.Gc = null, this.Jc = { _t: Number.NEGATIVE_INFINITY, ut: Number.POSITIVE_INFINITY };
  }
  Ed() {
    null !== this.td && clearTimeout(this.td), this.Qc = 0, this.td = null, this.sd = { _t: Number.NEGATIVE_INFINITY, ut: Number.POSITIVE_INFINITY };
  }
  Ud(t) {
    if (this.bd || null !== this.hd) return;
    if (this.Td(t)) return;
    const i = this.Rd(t);
    this.zd(i, this.Ad.qd), this.Cd = true;
  }
  Yd(t) {
    const i = cs(t.changedTouches, u(this.xd));
    if (null === i) return;
    if (this.Sd = us(t), null !== this.md) return;
    if (this.Md) return;
    this.gd = true;
    const s = this.Vd(_s(i), u(this.hd)), { jd: n, Kd: e2, Dd: r2 } = s;
    if (this.ad || !(r2 < 5)) {
      if (!this.ad) {
        const t2 = 0.5 * n, i2 = e2 >= t2 && !this.ys.Xd(), s2 = t2 > e2 && !this.ys.Zd();
        i2 || s2 || (this.Md = true), this.ad = true, this.od = true, this.Fd(), this.Ed();
      }
      if (!this.Md) {
        const s2 = this.Rd(t, i);
        this.Id(s2, this.Ad.Gd), os(t);
      }
    }
  }
  Jd(t) {
    if (0 !== t.button) return;
    const i = this.Vd(_s(t), u(this.rd)), { Dd: s } = i;
    if (s >= 5 && (this.ld = true, this.Od()), this.ld) {
      const i2 = this.Rd(t);
      this.zd(i2, this.Ad.Qd);
    }
  }
  Vd(t, i) {
    const s = Math.abs(i._t - t._t), n = Math.abs(i.ut - t.ut);
    return { jd: s, Kd: n, Dd: s + n };
  }
  tf(t) {
    let i = cs(t.changedTouches, u(this.xd));
    if (null === i && 0 === t.touches.length && (i = t.changedTouches[0]), null === i) return;
    this.xd = null, this.Sd = us(t), this.Fd(), this.hd = null, this.vd && (this.vd(), this.vd = null);
    const s = this.Rd(t, i);
    if (this.Id(s, this.Ad.if), ++this.Qc, this.td && this.Qc > 1) {
      const { Dd: t2 } = this.Vd(_s(i), this.sd);
      t2 < 30 && !this.od && this.Id(s, this.Ad.Bd), this.Ed();
    } else this.od || (this.Id(s, this.Ad.sf), this.Ad.sf && os(t));
    0 === this.Qc && os(t), 0 === t.touches.length && this.ed && (this.ed = false, os(t));
  }
  kd(t) {
    if (0 !== t.button) return;
    const i = this.Rd(t);
    if (this.rd = null, this.bd = false, this.pd && (this.pd(), this.pd = null), ns()) {
      this.Nd.ownerDocument.documentElement.removeEventListener("mouseleave", this.yd);
    }
    if (!this.Td(t)) if (this.zd(i, this.Ad.nf), ++this.Zc, this.Gc && this.Zc > 1) {
      const { Dd: s } = this.Vd(_s(t), this.Jc);
      s < 5 && !this.ld && this.zd(i, this.Ad.Ld), this.Od();
    } else this.ld || this.zd(i, this.Ad.ef);
  }
  Fd() {
    null !== this.nd && (clearTimeout(this.nd), this.nd = null);
  }
  rf(t) {
    if (null !== this.xd) return;
    const i = t.changedTouches[0];
    this.xd = i.identifier, this.Sd = us(t);
    const s = this.Nd.ownerDocument.documentElement;
    this.od = false, this.ad = false, this.Md = false, this.hd = _s(i), this.vd && (this.vd(), this.vd = null);
    {
      const i2 = this.Yd.bind(this), n2 = this.tf.bind(this);
      this.vd = () => {
        s.removeEventListener("touchmove", i2), s.removeEventListener("touchend", n2);
      }, s.addEventListener("touchmove", i2, { passive: false }), s.addEventListener("touchend", n2, { passive: false }), this.Fd(), this.nd = setTimeout(this.hf.bind(this, t), 240);
    }
    const n = this.Rd(t, i);
    this.Id(n, this.Ad.af), this.td || (this.Qc = 0, this.td = setTimeout(this.Ed.bind(this), 500), this.sd = _s(i));
  }
  lf(t) {
    if (0 !== t.button) return;
    const i = this.Nd.ownerDocument.documentElement;
    ns() && i.addEventListener("mouseleave", this.yd), this.ld = false, this.rd = _s(t), this.pd && (this.pd(), this.pd = null);
    {
      const t2 = this.Jd.bind(this), s2 = this.kd.bind(this);
      this.pd = () => {
        i.removeEventListener("mousemove", t2), i.removeEventListener("mouseup", s2);
      }, i.addEventListener("mousemove", t2), i.addEventListener("mouseup", s2);
    }
    if (this.bd = true, this.Td(t)) return;
    const s = this.Rd(t);
    this.zd(s, this.Ad._f), this.Gc || (this.Zc = 0, this.Gc = setTimeout(this.Od.bind(this), 500), this.Jc = _s(t));
  }
  Wd() {
    this.Nd.addEventListener("mouseenter", this.Hd.bind(this)), this.Nd.addEventListener("touchcancel", this.Fd.bind(this));
    {
      const t = this.Nd.ownerDocument, i = (t2) => {
        this.Ad.uf && (t2.composed && this.Nd.contains(t2.composedPath()[0]) || t2.target && this.Nd.contains(t2.target) || this.Ad.uf());
      };
      this.ud = () => {
        t.removeEventListener("touchstart", i);
      }, this._d = () => {
        t.removeEventListener("mousedown", i);
      }, t.addEventListener("mousedown", i), t.addEventListener("touchstart", i, { passive: true });
    }
    es() && (this.dd = () => {
      this.Nd.removeEventListener("dblclick", this.Pd);
    }, this.Nd.addEventListener("dblclick", this.Pd)), this.Nd.addEventListener("mouseleave", this.cf.bind(this)), this.Nd.addEventListener("touchstart", this.rf.bind(this), { passive: true }), hs(this.Nd), this.Nd.addEventListener("mousedown", this.lf.bind(this)), this.df(), this.Nd.addEventListener("touchmove", (() => {
    }), { passive: false });
  }
  df() {
    void 0 === this.Ad.ff && void 0 === this.Ad.pf && void 0 === this.Ad.vf || (this.Nd.addEventListener("touchstart", ((t) => this.mf(t.touches)), { passive: true }), this.Nd.addEventListener("touchmove", ((t) => {
      if (2 === t.touches.length && null !== this.md && void 0 !== this.Ad.pf) {
        const i = ls(t.touches[0], t.touches[1]) / this.wd;
        this.Ad.pf(this.md, i), os(t);
      }
    }), { passive: false }), this.Nd.addEventListener("touchend", ((t) => {
      this.mf(t.touches);
    })));
  }
  mf(t) {
    1 === t.length && (this.gd = false), 2 !== t.length || this.gd || this.ed ? this.wf() : this.gf(t);
  }
  gf(t) {
    const i = this.Nd.getBoundingClientRect() || { left: 0, top: 0 };
    this.md = { _t: (t[0].clientX - i.left + (t[1].clientX - i.left)) / 2, ut: (t[0].clientY - i.top + (t[1].clientY - i.top)) / 2 }, this.wd = ls(t[0], t[1]), void 0 !== this.Ad.ff && this.Ad.ff(), this.Fd();
  }
  wf() {
    null !== this.md && (this.md = null, void 0 !== this.Ad.vf && this.Ad.vf());
  }
  cf(t) {
    if (this.fd && this.fd(), this.Td(t)) return;
    if (!this.Cd) return;
    const i = this.Rd(t);
    this.zd(i, this.Ad.Mf), this.Cd = !es();
  }
  hf(t) {
    const i = cs(t.touches, u(this.xd));
    if (null === i) return;
    const s = this.Rd(t, i);
    this.Id(s, this.Ad.bf), this.od = true, this.ed = true;
  }
  Td(t) {
    return t.sourceCapabilities && void 0 !== t.sourceCapabilities.firesTouchEvents ? t.sourceCapabilities.firesTouchEvents : us(t) < this.Sd + 500;
  }
  Id(t, i) {
    i && i.call(this.Ad, t);
  }
  zd(t, i) {
    i && i.call(this.Ad, t);
  }
  Rd(t, i) {
    const s = i || t, n = this.Nd.getBoundingClientRect() || { left: 0, top: 0 };
    return { clientX: s.clientX, clientY: s.clientY, pageX: s.pageX, pageY: s.pageY, screenX: s.screenX, screenY: s.screenY, localX: s.clientX - n.left, localY: s.clientY - n.top, ctrlKey: t.ctrlKey, altKey: t.altKey, shiftKey: t.shiftKey, metaKey: t.metaKey, Sf: !t.type.startsWith("mouse") && "contextmenu" !== t.type && "click" !== t.type, xf: t.type, Cf: s.target, Qo: t.view, yf: () => {
      "touchstart" !== t.type && os(t);
    } };
  }
}
function ls(t, i) {
  const s = t.clientX - i.clientX, n = t.clientY - i.clientY;
  return Math.sqrt(s * s + n * n);
}
function os(t) {
  t.cancelable && t.preventDefault();
}
function _s(t) {
  return { _t: t.pageX, ut: t.pageY };
}
function us(t) {
  return t.timeStamp || performance.now();
}
function cs(t, i) {
  for (let s = 0; s < t.length; ++s) if (t[s].identifier === i) return t[s];
  return null;
}
class ds {
  constructor(t, i, s) {
    this.kf = null, this.Pf = null, this.Tf = true, this.Rf = null, this.Df = t, this.Vf = t.If()[i], this.Bf = t.If()[s], this.Af = document.createElement("tr"), this.Af.style.height = "1px", this.Ef = document.createElement("td"), this.Ef.style.position = "relative", this.Ef.style.padding = "0", this.Ef.style.margin = "0", this.Ef.setAttribute("colspan", "3"), this.zf(), this.Af.appendChild(this.Ef), this.Tf = this.Df.N().layout.panes.enableResize, this.Tf ? this.Lf() : (this.kf = null, this.Pf = null);
  }
  m() {
    null !== this.Pf && this.Pf.m();
  }
  Of() {
    return this.Af;
  }
  Nf() {
    return size({ width: this.Vf.Nf().width, height: 1 });
  }
  Wf() {
    return size({ width: this.Vf.Wf().width, height: 1 * window.devicePixelRatio });
  }
  Ff(t, i, s) {
    const n = this.Wf();
    t.fillStyle = this.Df.N().layout.panes.separatorColor, t.fillRect(i, s, n.width, n.height);
  }
  kt() {
    this.zf(), this.Df.N().layout.panes.enableResize !== this.Tf && (this.Tf = this.Df.N().layout.panes.enableResize, this.Tf ? this.Lf() : (null !== this.kf && (this.Ef.removeChild(this.kf.Hf), this.Ef.removeChild(this.kf.Uf), this.kf = null), null !== this.Pf && (this.Pf.m(), this.Pf = null)));
  }
  Lf() {
    const t = document.createElement("div"), i = t.style;
    i.position = "fixed", i.display = "none", i.zIndex = "49", i.top = "0", i.left = "0", i.width = "100%", i.height = "100%", i.cursor = "row-resize", this.Ef.appendChild(t);
    const s = document.createElement("div"), n = s.style;
    n.position = "absolute", n.zIndex = "50", n.top = "-4px", n.height = "9px", n.width = "100%", n.backgroundColor = "", n.cursor = "row-resize", this.Ef.appendChild(s);
    const e2 = { $d: this.$f.bind(this), Mf: this.qf.bind(this), _f: this.Yf.bind(this), af: this.Yf.bind(this), Qd: this.jf.bind(this), Gd: this.jf.bind(this), nf: this.Kf.bind(this), if: this.Kf.bind(this) };
    this.Pf = new as(s, e2, { Xd: () => false, Zd: () => true }), this.kf = { Uf: s, Hf: t };
  }
  zf() {
    this.Ef.style.background = this.Df.N().layout.panes.separatorColor;
  }
  $f(t) {
    null !== this.kf && (this.kf.Uf.style.backgroundColor = this.Df.N().layout.panes.separatorHoverColor);
  }
  qf(t) {
    null !== this.kf && null === this.Rf && (this.kf.Uf.style.backgroundColor = "");
  }
  Yf(t) {
    if (null === this.kf) return;
    const i = this.Vf.Xf().ko() + this.Bf.Xf().ko(), s = i / (this.Vf.Nf().height + this.Bf.Nf().height), n = 30 * s;
    i <= 2 * n || (this.Rf = { Zf: t.pageY, Gf: this.Vf.Xf().ko(), Jf: i - n, Qf: i, tp: s, ip: n }, this.kf.Hf.style.display = "block");
  }
  jf(t) {
    const i = this.Rf;
    if (null === i) return;
    const s = (t.pageY - i.Zf) * i.tp, n = Zt(i.Gf + s, i.ip, i.Jf);
    this.Vf.Xf().Po(n), this.Bf.Xf().Po(i.Qf - n), this.Df.Qt().Bh();
  }
  Kf(t) {
    null !== this.Rf && null !== this.kf && (this.Rf = null, this.kf.Hf.style.display = "none");
  }
}
function fs(t, i) {
  return t.sp - i.sp;
}
function ps(t, i, s) {
  const n = (t.sp - i.sp) / (t.wt - i.wt);
  return Math.sign(n) * Math.min(Math.abs(n), s);
}
class vs {
  constructor(t, i, s, n) {
    this.np = null, this.ep = null, this.rp = null, this.hp = null, this.ap = null, this.lp = 0, this.op = 0, this._p = t, this.up = i, this.cp = s, this.Mn = n;
  }
  dp(t, i) {
    if (null !== this.np) {
      if (this.np.wt === i) return void (this.np.sp = t);
      if (Math.abs(this.np.sp - t) < this.Mn) return;
    }
    this.hp = this.rp, this.rp = this.ep, this.ep = this.np, this.np = { wt: i, sp: t };
  }
  le(t, i) {
    if (null === this.np || null === this.ep) return;
    if (i - this.np.wt > 50) return;
    let s = 0;
    const n = ps(this.np, this.ep, this.up), e2 = fs(this.np, this.ep), r2 = [n], h2 = [e2];
    if (s += e2, null !== this.rp) {
      const t2 = ps(this.ep, this.rp, this.up);
      if (Math.sign(t2) === Math.sign(n)) {
        const i2 = fs(this.ep, this.rp);
        if (r2.push(t2), h2.push(i2), s += i2, null !== this.hp) {
          const t3 = ps(this.rp, this.hp, this.up);
          if (Math.sign(t3) === Math.sign(n)) {
            const i3 = fs(this.rp, this.hp);
            r2.push(t3), h2.push(i3), s += i3;
          }
        }
      }
    }
    let a2 = 0;
    for (let t2 = 0; t2 < r2.length; ++t2) a2 += h2[t2] / s * r2[t2];
    Math.abs(a2) < this._p || (this.ap = { sp: t, wt: i }, this.op = a2, this.lp = (function(t2, i2) {
      const s2 = Math.log(i2);
      return Math.log(1 * s2 / -t2) / s2;
    })(Math.abs(a2), this.cp));
  }
  bu(t) {
    const i = u(this.ap), s = t - i.wt;
    return i.sp + this.op * (Math.pow(this.cp, s) - 1) / Math.log(this.cp);
  }
  Mu(t) {
    return null === this.ap || this.fp(t) === this.lp;
  }
  fp(t) {
    const i = t - u(this.ap).wt;
    return Math.min(i, this.lp);
  }
}
class ms {
  constructor(t, i) {
    this.pp = void 0, this.vp = void 0, this.mp = void 0, this.ps = false, this.wp = t, this.gp = i, this.Mp();
  }
  kt() {
    this.Mp();
  }
  bp() {
    this.pp && this.wp.removeChild(this.pp), this.vp && this.wp.removeChild(this.vp), this.pp = void 0, this.vp = void 0;
  }
  Sp() {
    return this.ps !== this.xp() || this.mp !== this.Cp();
  }
  Cp() {
    return this.gp.Qt().Xi().J(this.gp.N().layout.textColor) > 160 ? "dark" : "light";
  }
  xp() {
    return this.gp.N().layout.attributionLogo;
  }
  yp() {
    const t = new URL(location.href);
    return t.hostname ? "&utm_source=" + t.hostname + t.pathname : "";
  }
  Mp() {
    this.Sp() && (this.bp(), this.ps = this.xp(), this.ps && (this.mp = this.Cp(), this.vp = document.createElement("style"), this.vp.innerText = "a#tv-attr-logo{--fill:#131722;--stroke:#fff;position:absolute;left:10px;bottom:10px;height:19px;width:35px;margin:0;padding:0;border:0;z-index:3;}a#tv-attr-logo[data-dark]{--fill:#D1D4DC;--stroke:#131722;}", this.pp = document.createElement("a"), this.pp.href = `https://www.tradingview.com/?utm_medium=lwc-link&utm_campaign=lwc-chart${this.yp()}`, this.pp.title = "Charting by TradingView", this.pp.id = "tv-attr-logo", this.pp.target = "_blank", this.pp.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="35" height="19" fill="none"><g fill-rule="evenodd" clip-path="url(#a)" clip-rule="evenodd"><path fill="var(--stroke)" d="M2 0H0v10h6v9h21.4l.5-1.3 6-15 1-2.7H23.7l-.5 1.3-.2.6a5 5 0 0 0-7-.9V0H2Zm20 17h4l5.2-13 .8-2h-7l-1 2.5-.2.5-1.5 3.8-.3.7V17Zm-.8-10a3 3 0 0 0 .7-2.7A3 3 0 1 0 16.8 7h4.4ZM14 7V2H2v6h6v9h4V7h2Z"/><path fill="var(--fill)" d="M14 2H2v6h6v9h6V2Zm12 15h-7l6-15h7l-6 15Zm-7-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/></g><defs><clipPath id="a"><path fill="var(--stroke)" d="M0 0h35v19H0z"/></clipPath></defs></svg>', this.pp.toggleAttribute("data-dark", "dark" === this.mp), this.wp.appendChild(this.vp), this.wp.appendChild(this.pp)));
  }
}
function ws(t, s) {
  const n = u(t.ownerDocument).createElement("canvas");
  t.appendChild(n);
  const e2 = bindTo(n, { options: { allowResizeObserver: true }, transform: (t2, i) => ({ width: Math.max(t2.width, i.width), height: Math.max(t2.height, i.height) }) });
  return e2.resizeCanvasElement(s), e2;
}
function gs(t) {
  var _a2;
  t.width = 1, t.height = 1, (_a2 = t.getContext("2d")) == null ? void 0 : _a2.clearRect(0, 0, 1, 1);
}
function Ms(t, i, s, n) {
  t.ih && t.ih(i, s, n);
}
function bs(t, i, s, n) {
  t.nt(i, s, n);
}
function Ss(t, i, s, n) {
  const e2 = t(s, n);
  for (const t2 of e2) {
    const s2 = t2.Tt(n);
    null !== s2 && i(s2);
  }
}
function xs(t, i) {
  return (s) => {
    var _a2, _b;
    if (!(function(t2) {
      return void 0 !== t2.Wt;
    })(s)) return [];
    return (((_a2 = s.Wt()) == null ? void 0 : _a2.wa()) ?? "") !== i ? [] : ((_b = s.ta) == null ? void 0 : _b.call(s, t)) ?? [];
  };
}
function Cs(t, i, s, n) {
  if (!t.length) return;
  let e2 = 0;
  const r2 = t[0].$t(n, true);
  let h2 = 1 === i ? s / 2 - (t[0].Wi() - r2 / 2) : t[0].Wi() - r2 / 2 - s / 2;
  h2 = Math.max(0, h2);
  for (let r3 = 1; r3 < t.length; r3++) {
    const a2 = t[r3], l2 = t[r3 - 1], o2 = l2.$t(n, false), _2 = a2.Wi(), u2 = l2.Wi();
    if (1 === i ? _2 > u2 - o2 : _2 < u2 + o2) {
      const n2 = u2 - o2 * i;
      a2.Fi(n2);
      const r4 = n2 - i * o2 / 2;
      if ((1 === i ? r4 < 0 : r4 > s) && h2 > 0) {
        const n3 = 1 === i ? -1 - r4 : r4 - s, a3 = Math.min(n3, h2);
        for (let s2 = e2; s2 < t.length; s2++) t[s2].Fi(t[s2].Wi() + i * a3);
        h2 -= a3;
      }
    } else e2 = r3, h2 = 1 === i ? u2 - o2 - _2 : _2 - (u2 + o2);
  }
}
class ys {
  constructor(i, s, n, e2) {
    this.Yi = null, this.kp = null, this.Pp = false, this.Tp = new et(200), this.Rp = null, this.Dp = 0, this.Vp = false, this.Ip = () => {
      this.Vp || this.yt.Bp().Qt().ar();
    }, this.Ap = () => {
      this.Vp || this.yt.Bp().Qt().ar();
    }, this.yt = i, this.ys = s, this.gl = s.layout, this.Uu = n, this.Ep = "left" === e2, this.zp = xs("normal", e2), this.Lp = xs("top", e2), this.Op = xs("bottom", e2), this.Ef = document.createElement("div"), this.Ef.style.height = "100%", this.Ef.style.overflow = "hidden", this.Ef.style.width = "25px", this.Ef.style.left = "0", this.Ef.style.position = "relative", this.Np = ws(this.Ef, size({ width: 16, height: 16 })), this.Np.subscribeSuggestedBitmapSizeChanged(this.Ip);
    const r2 = this.Np.canvasElement;
    r2.style.position = "absolute", r2.style.zIndex = "1", r2.style.left = "0", r2.style.top = "0", this.Wp = ws(this.Ef, size({ width: 16, height: 16 })), this.Wp.subscribeSuggestedBitmapSizeChanged(this.Ap);
    const h2 = this.Wp.canvasElement;
    h2.style.position = "absolute", h2.style.zIndex = "2", h2.style.left = "0", h2.style.top = "0";
    const a2 = { _f: this.Yf.bind(this), af: this.Yf.bind(this), Qd: this.jf.bind(this), Gd: this.jf.bind(this), uf: this.Fp.bind(this), nf: this.Kf.bind(this), if: this.Kf.bind(this), Ld: this.Hp.bind(this), Bd: this.Hp.bind(this), $d: this.Up.bind(this), Mf: this.qf.bind(this) };
    this.Pf = new as(this.Wp.canvasElement, a2, { Xd: () => !this.ys.handleScroll.vertTouchDrag, Zd: () => true });
  }
  m() {
    this.Pf.m(), this.Wp.unsubscribeSuggestedBitmapSizeChanged(this.Ap), gs(this.Wp.canvasElement), this.Wp.dispose(), this.Np.unsubscribeSuggestedBitmapSizeChanged(this.Ip), gs(this.Np.canvasElement), this.Np.dispose(), null !== this.Yi && this.Yi.io().u(this), this.Yi = null;
  }
  Of() {
    return this.Ef;
  }
  k() {
    return this.gl.fontSize;
  }
  $p() {
    const t = this.Uu.N();
    return this.Rp !== t.P && (this.Tp.In(), this.Rp = t.P), t;
  }
  qp() {
    if (null === this.Yi) return 0;
    let t = 0;
    const i = this.$p(), s = u(this.Np.canvasElement.getContext("2d", { colorSpace: this.yt.Bp().N().layout.colorSpace }));
    s.save();
    const n = this.Yi.Va();
    s.font = this.Yp(), n.length > 0 && (t = Math.max(this.Tp.Vi(s, n[0].Xa), this.Tp.Vi(s, n[n.length - 1].Xa)));
    const e2 = this.jp();
    for (let i2 = e2.length; i2--; ) {
      const n2 = this.Tp.Vi(s, e2[i2].ri());
      n2 > t && (t = n2);
    }
    const r2 = this.Yi.zt();
    if (null !== r2 && null !== this.kp && (2 !== (h2 = this.ys.crosshair).mode && h2.horzLine.visible && h2.horzLine.labelVisible)) {
      const i2 = this.Yi.Ts(1, r2), n2 = this.Yi.Ts(this.kp.height - 2, r2);
      t = Math.max(t, this.Tp.Vi(s, this.Yi.Zi(Math.floor(Math.min(i2, n2)) + 0.11111111111111, r2)), this.Tp.Vi(s, this.Yi.Zi(Math.ceil(Math.max(i2, n2)) - 0.11111111111111, r2)));
    }
    var h2;
    s.restore();
    const a2 = t || 34;
    return rs(Math.ceil(i.S + i.C + i.I + i.B + 5 + a2));
  }
  Kp(t) {
    null !== this.kp && equalSizes(this.kp, t) || (this.kp = t, this.Vp = true, this.Np.resizeCanvasElement(t), this.Wp.resizeCanvasElement(t), this.Vp = false, this.Ef.style.width = `${t.width}px`, this.Ef.style.height = `${t.height}px`);
  }
  Xp() {
    return u(this.kp).width;
  }
  _s(t) {
    this.Yi !== t && (null !== this.Yi && this.Yi.io().u(this), this.Yi = t, t.io().i(this.ol.bind(this), this));
  }
  Wt() {
    return this.Yi;
  }
  In() {
    const t = this.yt.Xf();
    this.yt.Bp().Qt().Ho(t, u(this.Wt()));
  }
  Zp(t) {
    if (null === this.kp) return;
    const i = { colorSpace: this.yt.Bp().N().layout.colorSpace };
    if (1 !== t) {
      this.Gp(), this.Np.applySuggestedBitmapSize();
      const t2 = tryCreateCanvasRenderingTarget2D(this.Np, i);
      null !== t2 && (t2.useBitmapCoordinateSpace(((t3) => {
        this.Jp(t3), this.Qp(t3);
      })), this.yt.tv(t2, this.Op), this.iv(t2), this.yt.tv(t2, this.zp), this.sv(t2));
    }
    this.Wp.applySuggestedBitmapSize();
    const s = tryCreateCanvasRenderingTarget2D(this.Wp, i);
    null !== s && (s.useBitmapCoordinateSpace((({ context: t2, bitmapSize: i2 }) => {
      t2.clearRect(0, 0, i2.width, i2.height);
    })), this.nv(s), this.yt.tv(s, this.Lp));
  }
  Wf() {
    return this.Np.bitmapSize;
  }
  Ff(t, i, s) {
    const n = this.Wf();
    n.width > 0 && n.height > 0 && t.drawImage(this.Np.canvasElement, i, s);
  }
  kt() {
    var _a2;
    (_a2 = this.Yi) == null ? void 0 : _a2.Va();
  }
  Yf(t) {
    if (null === this.Yi || this.Yi.Ki() || !this.ys.handleScale.axisPressedMouseMove.price) return;
    const i = this.yt.Bp().Qt(), s = this.yt.Xf();
    this.Pp = true, i.Eo(s, this.Yi, t.localY);
  }
  jf(t) {
    if (null === this.Yi || !this.ys.handleScale.axisPressedMouseMove.price) return;
    const i = this.yt.Bp().Qt(), s = this.yt.Xf(), n = this.Yi;
    i.zo(s, n, t.localY);
  }
  Fp() {
    if (null === this.Yi || !this.ys.handleScale.axisPressedMouseMove.price) return;
    const t = this.yt.Bp().Qt(), i = this.yt.Xf(), s = this.Yi;
    this.Pp && (this.Pp = false, t.Lo(i, s));
  }
  Kf(t) {
    if (null === this.Yi || !this.ys.handleScale.axisPressedMouseMove.price) return;
    const i = this.yt.Bp().Qt(), s = this.yt.Xf();
    this.Pp = false, i.Lo(s, this.Yi);
  }
  Hp(t) {
    this.ys.handleScale.axisDoubleClickReset.price && this.In();
  }
  Up(t) {
    if (null === this.Yi) return;
    !this.yt.Bp().Qt().N().handleScale.axisPressedMouseMove.price || this.Yi.Le() || this.Yi.Rl() || this.ev(1);
  }
  qf(t) {
    this.ev(0);
  }
  jp() {
    const t = [], i = null === this.Yi ? void 0 : this.Yi;
    return ((s) => {
      for (let n = 0; n < s.length; ++n) {
        const e2 = s[n].Fs(this.yt.Xf(), i);
        for (let i2 = 0; i2 < e2.length; i2++) t.push(e2[i2]);
      }
    })(this.yt.Xf().Dt()), t;
  }
  Jp({ context: t, bitmapSize: i }) {
    const { width: s, height: n } = i, e2 = this.yt.Xf().Qt(), r2 = e2.$(), h2 = e2.Vc();
    r2 === h2 ? L(t, 0, 0, s, n, r2) : W(t, 0, 0, s, n, r2, h2);
  }
  Qp({ context: t, bitmapSize: i, horizontalPixelRatio: s }) {
    if (null === this.kp || null === this.Yi || !this.Yi.N().borderVisible) return;
    t.fillStyle = this.Yi.N().borderColor;
    const n = Math.max(1, Math.floor(this.$p().S * s));
    let e2;
    e2 = this.Ep ? i.width - n : 0, t.fillRect(e2, 0, n, i.height);
  }
  iv(t) {
    if (null === this.kp || null === this.Yi) return;
    const i = this.Yi.Va(), s = this.Yi.N(), n = this.$p(), e2 = this.Ep ? this.kp.width - n.C : 0;
    s.borderVisible && s.ticksVisible && t.useBitmapCoordinateSpace((({ context: t2, horizontalPixelRatio: r2, verticalPixelRatio: h2 }) => {
      t2.fillStyle = s.borderColor;
      const a2 = Math.max(1, Math.floor(h2)), l2 = Math.floor(0.5 * h2), o2 = Math.round(n.C * r2);
      t2.beginPath();
      for (const s2 of i) t2.rect(Math.floor(e2 * r2), Math.round(s2.ka * h2) - l2, o2, a2);
      t2.fill();
    })), t.useMediaCoordinateSpace((({ context: t2 }) => {
      t2.font = this.Yp(), t2.fillStyle = s.textColor ?? this.gl.textColor, t2.textAlign = this.Ep ? "right" : "left", t2.textBaseline = "middle";
      const r2 = this.Ep ? Math.round(e2 - n.I) : Math.round(e2 + n.C + n.I), h2 = i.map(((i2) => this.Tp.Di(t2, i2.Xa)));
      for (let s2 = i.length; s2--; ) {
        const n2 = i[s2];
        t2.fillText(n2.Xa, r2, n2.ka + h2[s2]);
      }
    }));
  }
  Gp() {
    if (null === this.kp || null === this.Yi) return;
    let t = this.kp.height / 2;
    const i = [], s = this.Yi.Dt().slice(), n = this.yt.Xf(), e2 = this.$p();
    this.Yi === n.$n() && this.yt.Xf().Dt().forEach(((t2) => {
      n.Un(t2) && s.push(t2);
    }));
    const r2 = this.Yi.ba()[0], h2 = this.Yi;
    s.forEach(((s2) => {
      const e3 = s2.Fs(n, h2);
      e3.forEach(((t2) => {
        t2.Fi(null), t2.Hi() && i.push(t2);
      })), r2 === s2 && e3.length > 0 && (t = e3[0].Bi());
    })), i.forEach(((t2) => t2.Fi(t2.Bi())));
    this.Yi.N().alignLabels && this.rv(i, e2, t);
  }
  rv(t, i, s) {
    if (null === this.kp) return;
    const n = t.filter(((t2) => t2.Bi() <= s)), e2 = t.filter(((t2) => t2.Bi() > s));
    n.sort(((t2, i2) => i2.Bi() - t2.Bi())), n.length && e2.length && e2.push(n[0]), e2.sort(((t2, i2) => t2.Bi() - i2.Bi()));
    for (const s2 of t) {
      const t2 = Math.floor(s2.$t(i) / 2), n2 = s2.Bi();
      n2 > -t2 && n2 < t2 && s2.Fi(t2), n2 > this.kp.height - t2 && n2 < this.kp.height + t2 && s2.Fi(this.kp.height - t2);
    }
    Cs(n, 1, this.kp.height, i), Cs(e2, -1, this.kp.height, i);
  }
  sv(t) {
    if (null === this.kp) return;
    const i = this.jp(), s = this.$p(), n = this.Ep ? "right" : "left";
    i.forEach(((i2) => {
      if (i2.Ui()) {
        i2.Tt(u(this.Yi)).nt(t, s, this.Tp, n);
      }
    }));
  }
  nv(t) {
    if (null === this.kp || null === this.Yi) return;
    const i = this.yt.Bp().Qt(), s = [], n = this.yt.Xf(), e2 = i.sc().Fs(n, this.Yi);
    e2.length && s.push(e2);
    const r2 = this.$p(), h2 = this.Ep ? "right" : "left";
    s.forEach(((i2) => {
      i2.forEach(((i3) => {
        i3.Tt(u(this.Yi)).nt(t, r2, this.Tp, h2);
      }));
    }));
  }
  ev(t) {
    this.Ef.style.cursor = 1 === t ? "ns-resize" : "default";
  }
  ol() {
    const t = this.qp();
    this.Dp < t && this.yt.Bp().Qt().Bh(), this.Dp = t;
  }
  Yp() {
    return x(this.gl.fontSize, this.gl.fontFamily);
  }
}
function ks(t, i) {
  var _a2;
  return ((_a2 = t.Jh) == null ? void 0 : _a2.call(t, i)) ?? [];
}
function Ps(t, i) {
  var _a2;
  return ((_a2 = t.Ws) == null ? void 0 : _a2.call(t, i)) ?? [];
}
function Ts(t, i) {
  var _a2;
  return ((_a2 = t.us) == null ? void 0 : _a2.call(t, i)) ?? [];
}
function Rs(t, i) {
  var _a2;
  return ((_a2 = t.Xh) == null ? void 0 : _a2.call(t, i)) ?? [];
}
class Ds {
  constructor(i, s) {
    this.kp = size({ width: 0, height: 0 }), this.hv = null, this.av = null, this.lv = null, this.ov = null, this._v = false, this.uv = new d(), this.cv = new d(), this.dv = 0, this.fv = false, this.pv = null, this.vv = false, this.mv = null, this.wv = null, this.Vp = false, this.Ip = () => {
      this.Vp || null === this.gv || this.ts().ar();
    }, this.Ap = () => {
      this.Vp || null === this.gv || this.ts().ar();
    }, this.gp = i, this.gv = s, this.gv.Yo().i(this.Mv.bind(this), this, true), this.bv = document.createElement("td"), this.bv.style.padding = "0", this.bv.style.position = "relative";
    const n = document.createElement("div");
    n.style.width = "100%", n.style.height = "100%", n.style.position = "relative", n.style.overflow = "hidden", this.Sv = document.createElement("td"), this.Sv.style.padding = "0", this.xv = document.createElement("td"), this.xv.style.padding = "0", this.bv.appendChild(n), this.Np = ws(n, size({ width: 16, height: 16 })), this.Np.subscribeSuggestedBitmapSizeChanged(this.Ip);
    const e2 = this.Np.canvasElement;
    e2.style.position = "absolute", e2.style.zIndex = "1", e2.style.left = "0", e2.style.top = "0", this.Wp = ws(n, size({ width: 16, height: 16 })), this.Wp.subscribeSuggestedBitmapSizeChanged(this.Ap);
    const r2 = this.Wp.canvasElement;
    r2.style.position = "absolute", r2.style.zIndex = "2", r2.style.left = "0", r2.style.top = "0", this.Af = document.createElement("tr"), this.Af.appendChild(this.Sv), this.Af.appendChild(this.bv), this.Af.appendChild(this.xv), this.Cv(), this.Pf = new as(this.Wp.canvasElement, this, { Xd: () => null === this.pv && !this.gp.N().handleScroll.vertTouchDrag, Zd: () => null === this.pv && !this.gp.N().handleScroll.horzTouchDrag });
  }
  m() {
    null !== this.hv && this.hv.m(), null !== this.av && this.av.m(), this.lv = null, this.Wp.unsubscribeSuggestedBitmapSizeChanged(this.Ap), gs(this.Wp.canvasElement), this.Wp.dispose(), this.Np.unsubscribeSuggestedBitmapSizeChanged(this.Ip), gs(this.Np.canvasElement), this.Np.dispose(), null !== this.gv && (this.gv.Yo().u(this), this.gv.m()), this.Pf.m();
  }
  Xf() {
    return u(this.gv);
  }
  yv(t) {
    var _a2;
    null !== this.gv && this.gv.Yo().u(this), this.gv = t, null !== this.gv && this.gv.Yo().i(Ds.prototype.Mv.bind(this), this, true), this.Cv(), this.gp.If().indexOf(this) === this.gp.If().length - 1 ? (this.lv = this.lv ?? new ms(this.bv, this.gp), this.lv.kt()) : ((_a2 = this.lv) == null ? void 0 : _a2.bp(), this.lv = null);
  }
  Bp() {
    return this.gp;
  }
  Of() {
    return this.Af;
  }
  Cv() {
    if (null !== this.gv && (this.kv(), 0 !== this.ts().js().length)) {
      if (null !== this.hv) {
        const t = this.gv.Bo();
        this.hv._s(u(t));
      }
      if (null !== this.av) {
        const t = this.gv.Ao();
        this.av._s(u(t));
      }
    }
  }
  Pv() {
    null !== this.hv && this.hv.kt(), null !== this.av && this.av.kt();
  }
  ko() {
    return null !== this.gv ? this.gv.ko() : 0;
  }
  Po(t) {
    this.gv && this.gv.Po(t);
  }
  $d(t) {
    if (!this.gv) return;
    this.Tv();
    const i = t.localX, s = t.localY;
    this.Rv(i, s, t);
  }
  _f(t) {
    this.Tv(), this.Dv(), this.Rv(t.localX, t.localY, t);
  }
  qd(t) {
    if (!this.gv) return;
    this.Tv();
    const i = t.localX, s = t.localY;
    this.Rv(i, s, t);
  }
  ef(t) {
    null !== this.gv && (this.Tv(), this.Vv(t));
  }
  Ld(t) {
    null !== this.gv && this.Iv(this.cv, t);
  }
  Bd(t) {
    this.Ld(t);
  }
  Qd(t) {
    this.Tv(), this.Bv(t), this.Rv(t.localX, t.localY, t);
  }
  nf(t) {
    null !== this.gv && (this.Tv(), this.fv = false, this.Av(t));
  }
  sf(t) {
    null !== this.gv && this.Vv(t);
  }
  bf(t) {
    if (this.fv = true, null === this.pv) {
      const i = { x: t.localX, y: t.localY };
      this.Ev(i, i, t);
    }
  }
  Mf(t) {
    null !== this.gv && (this.Tv(), this.gv.Qt().Ju(null), this.zv());
  }
  Lv() {
    return this.uv;
  }
  Ov() {
    return this.cv;
  }
  ff() {
    this.dv = 1, this.ts().hn();
  }
  pf(t, i) {
    if (!this.gp.N().handleScale.pinch) return;
    const s = 5 * (i - this.dv);
    this.dv = i, this.ts()._c(t._t, s);
  }
  af(t) {
    this.fv = false, this.vv = null !== this.pv, this.Dv();
    const i = this.ts().sc();
    null !== this.pv && i.Vt() && (this.mv = { x: i.si(), y: i.ni() }, this.pv = { x: t.localX, y: t.localY });
  }
  Gd(t) {
    if (null === this.gv) return;
    const i = t.localX, s = t.localY;
    if (null === this.pv) this.Bv(t);
    else {
      this.vv = false;
      const n = u(this.mv), e2 = n.x + (i - this.pv.x), r2 = n.y + (s - this.pv.y);
      this.Rv(e2, r2, t);
    }
  }
  if(t) {
    0 === this.Bp().N().trackingMode.exitMode && (this.vv = true), this.Nv(), this.Av(t);
  }
  jn(t, i) {
    const s = this.gv;
    return null === s ? null : Ci(s, t, i);
  }
  Wv(i, s) {
    u("left" === s ? this.hv : this.av).Kp(size({ width: i, height: this.kp.height }));
  }
  Nf() {
    return this.kp;
  }
  Kp(t) {
    equalSizes(this.kp, t) || (this.kp = t, this.Vp = true, this.Np.resizeCanvasElement(t), this.Wp.resizeCanvasElement(t), this.Vp = false, this.bv.style.width = t.width + "px", this.bv.style.height = t.height + "px");
  }
  Fv() {
    const t = u(this.gv);
    t.Io(t.Bo()), t.Io(t.Ao());
    for (const i of t.ba()) if (t.Un(i)) {
      const s = i.Wt();
      null !== s && t.Io(s), i.Ns();
    }
    for (const i of t.Ko()) i.Ns();
  }
  Wf() {
    return this.Np.bitmapSize;
  }
  Ff(t, i, s) {
    const n = this.Wf();
    n.width > 0 && n.height > 0 && t.drawImage(this.Np.canvasElement, i, s);
  }
  Zp(t) {
    if (0 === t) return;
    if (null === this.gv) return;
    t > 1 && this.Fv(), null !== this.hv && this.hv.Zp(t), null !== this.av && this.av.Zp(t);
    const i = { colorSpace: this.gp.N().layout.colorSpace };
    if (1 !== t) {
      this.Np.applySuggestedBitmapSize();
      const t2 = tryCreateCanvasRenderingTarget2D(this.Np, i);
      null !== t2 && (t2.useBitmapCoordinateSpace(((t3) => {
        this.Jp(t3);
      })), this.gv && (this.Hv(t2, ks), this.Uv(t2), this.Hv(t2, Ps), this.Hv(t2, Ts)));
    }
    this.Wp.applySuggestedBitmapSize();
    const s = tryCreateCanvasRenderingTarget2D(this.Wp, i);
    null !== s && (s.useBitmapCoordinateSpace((({ context: t2, bitmapSize: i2 }) => {
      t2.clearRect(0, 0, i2.width, i2.height);
    })), this.$v(s), this.Hv(s, Rs), this.Hv(s, Ts));
  }
  qv() {
    return this.hv;
  }
  Yv() {
    return this.av;
  }
  tv(t, i) {
    this.Hv(t, i);
  }
  Mv() {
    null !== this.gv && this.gv.Yo().u(this), this.gv = null;
  }
  Vv(t) {
    this.Iv(this.uv, t);
  }
  Iv(t, i) {
    const s = i.localX, n = i.localY;
    t.v() && t.p(this.ts().At().nu(s), { x: s, y: n }, i);
  }
  Jp({ context: t, bitmapSize: i }) {
    const { width: s, height: n } = i, e2 = this.ts(), r2 = e2.$(), h2 = e2.Vc();
    r2 === h2 ? L(t, 0, 0, s, n, h2) : W(t, 0, 0, s, n, r2, h2);
  }
  Uv(t) {
    const i = u(this.gv), s = i.jo().lr().Tt(i);
    null !== s && s.nt(t, false);
  }
  $v(t) {
    this.jv(t, Ps, bs, this.ts().sc());
  }
  Hv(t, i) {
    const s = u(this.gv), n = s.Dt(), e2 = s.Ko();
    for (const s2 of e2) this.jv(t, i, Ms, s2);
    for (const s2 of n) this.jv(t, i, Ms, s2);
    for (const s2 of e2) this.jv(t, i, bs, s2);
    for (const s2 of n) this.jv(t, i, bs, s2);
  }
  jv(t, i, s, n) {
    const e2 = u(this.gv), r2 = e2.Qt().Gu(), h2 = null !== r2 && r2.Xo === n, a2 = null !== r2 && h2 && void 0 !== r2.Zo ? r2.Zo.Xn : void 0;
    Ss(i, ((i2) => s(i2, t, h2, a2)), n, e2);
  }
  kv() {
    if (null === this.gv) return;
    const t = this.gp, i = this.gv.Bo().N().visible, s = this.gv.Ao().N().visible;
    i || null === this.hv || (this.Sv.removeChild(this.hv.Of()), this.hv.m(), this.hv = null), s || null === this.av || (this.xv.removeChild(this.av.Of()), this.av.m(), this.av = null);
    const n = t.Qt().Sc();
    i && null === this.hv && (this.hv = new ys(this, t.N(), n, "left"), this.Sv.appendChild(this.hv.Of())), s && null === this.av && (this.av = new ys(this, t.N(), n, "right"), this.xv.appendChild(this.av.Of()));
  }
  Kv(t) {
    return t.Sf && this.fv || null !== this.pv;
  }
  Xv(t) {
    return Math.max(0, Math.min(t, this.kp.width - 1));
  }
  Zv(t) {
    return Math.max(0, Math.min(t, this.kp.height - 1));
  }
  Rv(t, i, s) {
    this.ts().wc(this.Xv(t), this.Zv(i), s, u(this.gv));
  }
  zv() {
    this.ts().Mc();
  }
  Nv() {
    this.vv && (this.pv = null, this.zv());
  }
  Ev(t, i, s) {
    this.pv = t, this.vv = false, this.Rv(i.x, i.y, s);
    const n = this.ts().sc();
    this.mv = { x: n.si(), y: n.ni() };
  }
  ts() {
    return this.gp.Qt();
  }
  Av(t) {
    if (!this._v) return;
    const i = this.ts(), s = this.Xf();
    if (i.Wo(s, s.Ps()), this.ov = null, this._v = false, i.fc(), null !== this.wv) {
      const t2 = performance.now(), s2 = i.At();
      this.wv.le(s2._u(), t2), this.wv.Mu(t2) || i._n(this.wv);
    }
  }
  Tv() {
    this.pv = null;
  }
  Dv() {
    if (!this.gv) return;
    if (this.ts().hn(), document.activeElement !== document.body && document.activeElement !== document.documentElement) u(document.activeElement).blur();
    else {
      const t = document.getSelection();
      null !== t && t.removeAllRanges();
    }
    !this.gv.Ps().Ki() && this.ts().At().Ki();
  }
  Bv(t) {
    if (null === this.gv) return;
    const i = this.ts(), s = i.At();
    if (s.Ki()) return;
    const n = this.gp.N(), e2 = n.handleScroll, r2 = n.kineticScroll;
    if ((!e2.pressedMouseMove || t.Sf) && (!e2.horzTouchDrag && !e2.vertTouchDrag || !t.Sf)) return;
    const h2 = this.gv.Ps(), a2 = performance.now();
    if (null !== this.ov || this.Kv(t) || (this.ov = { x: t.clientX, y: t.clientY, Yc: a2, Gv: t.localX, Jv: t.localY }), null !== this.ov && !this._v && (this.ov.x !== t.clientX || this.ov.y !== t.clientY)) {
      if (t.Sf && r2.touch || !t.Sf && r2.mouse) {
        const t2 = s.lu();
        this.wv = new vs(0.2 / t2, 7 / t2, 0.997, 15 / t2), this.wv.dp(s._u(), this.ov.Yc);
      } else this.wv = null;
      h2.Ki() || i.Oo(this.gv, h2, t.localY), i.cc(t.localX), this._v = true;
    }
    this._v && (h2.Ki() || i.No(this.gv, h2, t.localY), i.dc(t.localX), null !== this.wv && this.wv.dp(s._u(), a2));
  }
}
class Vs {
  constructor(i, s, n, e2, r2) {
    this.xt = true, this.kp = size({ width: 0, height: 0 }), this.Ip = () => this.Zp(3), this.Ep = "left" === i, this.Uu = n.Sc, this.ys = s, this.Qv = e2, this.tm = r2, this.Ef = document.createElement("div"), this.Ef.style.width = "25px", this.Ef.style.height = "100%", this.Ef.style.overflow = "hidden", this.Np = ws(this.Ef, size({ width: 16, height: 16 })), this.Np.subscribeSuggestedBitmapSizeChanged(this.Ip);
  }
  m() {
    this.Np.unsubscribeSuggestedBitmapSizeChanged(this.Ip), gs(this.Np.canvasElement), this.Np.dispose();
  }
  Of() {
    return this.Ef;
  }
  Nf() {
    return this.kp;
  }
  Kp(t) {
    equalSizes(this.kp, t) || (this.kp = t, this.Np.resizeCanvasElement(t), this.Ef.style.width = `${t.width}px`, this.Ef.style.height = `${t.height}px`, this.xt = true);
  }
  Zp(t) {
    if (t < 3 && !this.xt) return;
    if (0 === this.kp.width || 0 === this.kp.height) return;
    this.xt = false, this.Np.applySuggestedBitmapSize();
    const i = tryCreateCanvasRenderingTarget2D(this.Np, { colorSpace: this.ys.layout.colorSpace });
    null !== i && i.useBitmapCoordinateSpace(((t2) => {
      this.Jp(t2), this.Qp(t2);
    }));
  }
  Wf() {
    return this.Np.bitmapSize;
  }
  Ff(t, i, s) {
    const n = this.Wf();
    n.width > 0 && n.height > 0 && t.drawImage(this.Np.canvasElement, i, s);
  }
  Qp({ context: t, bitmapSize: i, horizontalPixelRatio: s, verticalPixelRatio: n }) {
    if (!this.Qv()) return;
    t.fillStyle = this.ys.timeScale.borderColor;
    const e2 = Math.floor(this.Uu.N().S * s), r2 = Math.floor(this.Uu.N().S * n), h2 = this.Ep ? i.width - e2 : 0;
    t.fillRect(h2, 0, e2, r2);
  }
  Jp({ context: t, bitmapSize: i }) {
    L(t, 0, 0, i.width, i.height, this.tm());
  }
}
function Is(t) {
  return (i) => {
    var _a2;
    return ((_a2 = i.ia) == null ? void 0 : _a2.call(i, t)) ?? [];
  };
}
const Bs = Is("normal"), As = Is("top"), Es = Is("bottom");
class zs {
  constructor(i, s) {
    this.im = null, this.sm = null, this.M = null, this.nm = false, this.kp = size({ width: 0, height: 0 }), this.rm = new d(), this.Tp = new et(5), this.Vp = false, this.Ip = () => {
      this.Vp || this.gp.Qt().ar();
    }, this.Ap = () => {
      this.Vp || this.gp.Qt().ar();
    }, this.gp = i, this.i_ = s, this.ys = i.N().layout, this.pp = document.createElement("tr"), this.hm = document.createElement("td"), this.hm.style.padding = "0", this.am = document.createElement("td"), this.am.style.padding = "0", this.Ef = document.createElement("td"), this.Ef.style.height = "25px", this.Ef.style.padding = "0", this.lm = document.createElement("div"), this.lm.style.width = "100%", this.lm.style.height = "100%", this.lm.style.position = "relative", this.lm.style.overflow = "hidden", this.Ef.appendChild(this.lm), this.Np = ws(this.lm, size({ width: 16, height: 16 })), this.Np.subscribeSuggestedBitmapSizeChanged(this.Ip);
    const n = this.Np.canvasElement;
    n.style.position = "absolute", n.style.zIndex = "1", n.style.left = "0", n.style.top = "0", this.Wp = ws(this.lm, size({ width: 16, height: 16 })), this.Wp.subscribeSuggestedBitmapSizeChanged(this.Ap);
    const e2 = this.Wp.canvasElement;
    e2.style.position = "absolute", e2.style.zIndex = "2", e2.style.left = "0", e2.style.top = "0", this.pp.appendChild(this.hm), this.pp.appendChild(this.Ef), this.pp.appendChild(this.am), this.om(), this.gp.Qt().yo().i(this.om.bind(this), this), this.Pf = new as(this.Wp.canvasElement, this, { Xd: () => true, Zd: () => !this.gp.N().handleScroll.horzTouchDrag });
  }
  m() {
    this.Pf.m(), null !== this.im && this.im.m(), null !== this.sm && this.sm.m(), this.Wp.unsubscribeSuggestedBitmapSizeChanged(this.Ap), gs(this.Wp.canvasElement), this.Wp.dispose(), this.Np.unsubscribeSuggestedBitmapSizeChanged(this.Ip), gs(this.Np.canvasElement), this.Np.dispose();
  }
  Of() {
    return this.pp;
  }
  _m() {
    return this.im;
  }
  um() {
    return this.sm;
  }
  _f(t) {
    if (this.nm) return;
    this.nm = true;
    const i = this.gp.Qt();
    !i.At().Ki() && this.gp.N().handleScale.axisPressedMouseMove.time && i.oc(t.localX);
  }
  af(t) {
    this._f(t);
  }
  uf() {
    const t = this.gp.Qt();
    !t.At().Ki() && this.nm && (this.nm = false, this.gp.N().handleScale.axisPressedMouseMove.time && t.mc());
  }
  Qd(t) {
    const i = this.gp.Qt();
    !i.At().Ki() && this.gp.N().handleScale.axisPressedMouseMove.time && i.vc(t.localX);
  }
  Gd(t) {
    this.Qd(t);
  }
  nf() {
    this.nm = false;
    const t = this.gp.Qt();
    t.At().Ki() && !this.gp.N().handleScale.axisPressedMouseMove.time || t.mc();
  }
  if() {
    this.nf();
  }
  Ld() {
    this.gp.N().handleScale.axisDoubleClickReset.time && this.gp.Qt().cn();
  }
  Bd() {
    this.Ld();
  }
  $d() {
    this.gp.Qt().N().handleScale.axisPressedMouseMove.time && this.ev(1);
  }
  Mf() {
    this.ev(0);
  }
  Nf() {
    return this.kp;
  }
  dm() {
    return this.rm;
  }
  fm(i, n, e2) {
    equalSizes(this.kp, i) || (this.kp = i, this.Vp = true, this.Np.resizeCanvasElement(i), this.Wp.resizeCanvasElement(i), this.Vp = false, this.Ef.style.width = `${i.width}px`, this.Ef.style.height = `${i.height}px`, this.rm.p(i)), null !== this.im && this.im.Kp(size({ width: n, height: i.height })), null !== this.sm && this.sm.Kp(size({ width: e2, height: i.height }));
  }
  pm() {
    const t = this.vm();
    return Math.ceil(t.S + t.C + t.k + t.A + t.V + t.wm);
  }
  kt() {
    this.gp.Qt().At().Va();
  }
  Wf() {
    return this.Np.bitmapSize;
  }
  Ff(t, i, s) {
    const n = this.Wf();
    n.width > 0 && n.height > 0 && t.drawImage(this.Np.canvasElement, i, s);
  }
  Zp(t) {
    if (0 === t) return;
    const i = { colorSpace: this.ys.colorSpace };
    if (1 !== t) {
      this.Np.applySuggestedBitmapSize();
      const s2 = tryCreateCanvasRenderingTarget2D(this.Np, i);
      null !== s2 && (s2.useBitmapCoordinateSpace(((t2) => {
        this.Jp(t2), this.Qp(t2), this.gm(s2, Es);
      })), this.iv(s2), this.gm(s2, Bs)), null !== this.im && this.im.Zp(t), null !== this.sm && this.sm.Zp(t);
    }
    this.Wp.applySuggestedBitmapSize();
    const s = tryCreateCanvasRenderingTarget2D(this.Wp, i);
    null !== s && (s.useBitmapCoordinateSpace((({ context: t2, bitmapSize: i2 }) => {
      t2.clearRect(0, 0, i2.width, i2.height);
    })), this.Mm([...this.gp.Qt().js(), this.gp.Qt().sc()], s), this.gm(s, As));
  }
  gm(t, i) {
    const s = this.gp.Qt().js();
    for (const n of s) Ss(i, ((i2) => Ms(i2, t, false, void 0)), n, void 0);
    for (const n of s) Ss(i, ((i2) => bs(i2, t, false, void 0)), n, void 0);
  }
  Jp({ context: t, bitmapSize: i }) {
    L(t, 0, 0, i.width, i.height, this.gp.Qt().Vc());
  }
  Qp({ context: t, bitmapSize: i, verticalPixelRatio: s }) {
    if (this.gp.N().timeScale.borderVisible) {
      t.fillStyle = this.bm();
      const n = Math.max(1, Math.floor(this.vm().S * s));
      t.fillRect(0, 0, i.width, n);
    }
  }
  iv(t) {
    const i = this.gp.Qt().At(), s = i.Va();
    if (!s || 0 === s.length) return;
    const n = this.i_.maxTickMarkWeight(s), e2 = this.vm(), r2 = i.N();
    r2.borderVisible && r2.ticksVisible && t.useBitmapCoordinateSpace((({ context: t2, horizontalPixelRatio: i2, verticalPixelRatio: n2 }) => {
      t2.strokeStyle = this.bm(), t2.fillStyle = this.bm();
      const r3 = Math.max(1, Math.floor(i2)), h2 = Math.floor(0.5 * i2);
      t2.beginPath();
      const a2 = Math.round(e2.C * n2);
      for (let n3 = s.length; n3--; ) {
        const e3 = Math.round(s[n3].coord * i2);
        t2.rect(e3 - h2, 0, r3, a2);
      }
      t2.fill();
    })), t.useMediaCoordinateSpace((({ context: t2 }) => {
      const i2 = e2.S + e2.C + e2.A + e2.k / 2;
      t2.textAlign = "center", t2.textBaseline = "middle", t2.fillStyle = this.H(), t2.font = this.Yp();
      for (const e3 of s) if (e3.weight < n) {
        const s2 = e3.needAlignCoordinate ? this.Sm(t2, e3.coord, e3.label) : e3.coord;
        t2.fillText(e3.label, s2, i2);
      }
      this.gp.N().timeScale.allowBoldLabels && (t2.font = this.xm());
      for (const e3 of s) if (e3.weight >= n) {
        const s2 = e3.needAlignCoordinate ? this.Sm(t2, e3.coord, e3.label) : e3.coord;
        t2.fillText(e3.label, s2, i2);
      }
    }));
  }
  Sm(t, i, s) {
    const n = this.Tp.Vi(t, s), e2 = n / 2, r2 = Math.floor(i - e2) + 0.5;
    return r2 < 0 ? i += Math.abs(0 - r2) : r2 + n > this.kp.width && (i -= Math.abs(this.kp.width - (r2 + n))), i;
  }
  Mm(t, i) {
    const s = this.vm();
    for (const n of t) for (const t2 of n.cs()) t2.Tt().nt(i, s);
  }
  bm() {
    return this.gp.N().timeScale.borderColor;
  }
  H() {
    return this.ys.textColor;
  }
  W() {
    return this.ys.fontSize;
  }
  Yp() {
    return x(this.W(), this.ys.fontFamily);
  }
  xm() {
    return x(this.W(), this.ys.fontFamily, "bold");
  }
  vm() {
    null === this.M && (this.M = { S: 1, L: NaN, A: NaN, V: NaN, Ji: NaN, C: 5, k: NaN, P: "", Gi: new et(), wm: 0 });
    const t = this.M, i = this.Yp();
    if (t.P !== i) {
      const s = this.W();
      t.k = s, t.P = i, t.A = 3 * s / 12, t.V = 3 * s / 12, t.Ji = 9 * s / 12, t.L = 0, t.wm = 4 * s / 12, t.Gi.In();
    }
    return this.M;
  }
  ev(t) {
    this.Ef.style.cursor = 1 === t ? "ew-resize" : "default";
  }
  om() {
    const t = this.gp.Qt(), i = t.N();
    i.leftPriceScale.visible || null === this.im || (this.hm.removeChild(this.im.Of()), this.im.m(), this.im = null), i.rightPriceScale.visible || null === this.sm || (this.am.removeChild(this.sm.Of()), this.sm.m(), this.sm = null);
    const s = { Sc: this.gp.Qt().Sc() }, n = () => i.leftPriceScale.borderVisible && t.At().N().borderVisible, e2 = () => t.Vc();
    i.leftPriceScale.visible && null === this.im && (this.im = new Vs("left", i, s, n, e2), this.hm.appendChild(this.im.Of())), i.rightPriceScale.visible && null === this.sm && (this.sm = new Vs("right", i, s, n, e2), this.am.appendChild(this.sm.Of()));
  }
}
const Ls = !!ss && !!navigator.userAgentData && navigator.userAgentData.brands.some(((t) => t.brand.includes("Chromium"))) && !!ss && (((_a = navigator == null ? void 0 : navigator.userAgentData) == null ? void 0 : _a.platform) ? "Windows" === navigator.userAgentData.platform : navigator.userAgent.toLowerCase().indexOf("win") >= 0);
class Os {
  constructor(t, i, s) {
    var n;
    this.Cm = [], this.ym = [], this.km = 0, this.tl = 0, this.fo = 0, this.Pm = 0, this.Tm = 0, this.Rm = null, this.Dm = false, this.uv = new d(), this.cv = new d(), this.Wu = new d(), this.Vm = null, this.Im = null, this.wp = t, this.ys = i, this.i_ = s, this.pp = document.createElement("div"), this.pp.classList.add("tv-lightweight-charts"), this.pp.style.overflow = "hidden", this.pp.style.direction = "ltr", this.pp.style.width = "100%", this.pp.style.height = "100%", (n = this.pp).style.userSelect = "none", n.style.webkitUserSelect = "none", n.style.msUserSelect = "none", n.style.MozUserSelect = "none", n.style.webkitTapHighlightColor = "transparent", this.Bm = document.createElement("table"), this.Bm.setAttribute("cellspacing", "0"), this.pp.appendChild(this.Bm), this.Am = this.Em.bind(this), Ns(this.ys) && this.zm(true), this.ts = new Li(this.Hu.bind(this), this.ys, s), this.Qt().nc().i(this.Lm.bind(this), this), this.Om = new zs(this, this.i_), this.Bm.appendChild(this.Om.Of());
    const e2 = i.autoSize && this.Nm();
    let r2 = this.ys.width, h2 = this.ys.height;
    if (e2 || 0 === r2 || 0 === h2) {
      const i2 = t.getBoundingClientRect();
      r2 = r2 || i2.width, h2 = h2 || i2.height;
    }
    this.Wm(r2, h2), this.Fm(), t.appendChild(this.pp), this.Hm(), this.ts.At().Cu().i(this.ts.Bh.bind(this.ts), this), this.ts.yo().i(this.ts.Bh.bind(this.ts), this);
  }
  Qt() {
    return this.ts;
  }
  N() {
    return this.ys;
  }
  If() {
    return this.Cm;
  }
  Um() {
    return this.Om;
  }
  m() {
    this.zm(false), 0 !== this.km && window.cancelAnimationFrame(this.km), this.ts.nc().u(this), this.ts.At().Cu().u(this), this.ts.yo().u(this), this.ts.m();
    for (const t of this.Cm) this.Bm.removeChild(t.Of()), t.Lv().u(this), t.Ov().u(this), t.m();
    this.Cm = [];
    for (const t of this.ym) this.$m(t);
    this.ym = [], u(this.Om).m(), null !== this.pp.parentElement && this.pp.parentElement.removeChild(this.pp), this.Wu.m(), this.uv.m(), this.cv.m(), this.qm();
  }
  Wm(i, s, n = false) {
    if (this.tl === s && this.fo === i) return;
    const e2 = (function(i2) {
      const s2 = Math.floor(i2.width), n2 = Math.floor(i2.height);
      return size({ width: s2 - s2 % 2, height: n2 - n2 % 2 });
    })(size({ width: i, height: s }));
    this.tl = e2.height, this.fo = e2.width;
    const r2 = this.tl + "px", h2 = this.fo + "px";
    u(this.pp).style.height = r2, u(this.pp).style.width = h2, this.Bm.style.height = r2, this.Bm.style.width = h2, n ? this.Ym(G.gn(), performance.now()) : this.ts.Bh();
  }
  Zp(t) {
    void 0 === t && (t = G.gn());
    for (let i = 0; i < this.Cm.length; i++) this.Cm[i].Zp(t.en(i).tn);
    this.ys.timeScale.visible && this.Om.Zp(t.nn());
  }
  hr(t) {
    var _a2;
    const i = Ns(this.ys);
    this.ts.hr(t);
    const s = Ns(this.ys);
    s !== i && this.zm(s), ((_a2 = t.layout) == null ? void 0 : _a2.panes) && this.jm(), this.Hm(), this.Km(t);
  }
  Lv() {
    return this.uv;
  }
  Ov() {
    return this.cv;
  }
  nc() {
    return this.Wu;
  }
  Xm() {
    null !== this.Rm && (this.Ym(this.Rm, performance.now()), this.Rm = null);
    const t = this.Zm(null), i = document.createElement("canvas");
    i.width = t.width, i.height = t.height;
    const s = u(i.getContext("2d"));
    return this.Zm(s), i;
  }
  Gm(t) {
    if ("left" === t && !this.Jm()) return 0;
    if ("right" === t && !this.Qm()) return 0;
    if (0 === this.Cm.length) return 0;
    return u("left" === t ? this.Cm[0].qv() : this.Cm[0].Yv()).Xp();
  }
  tw() {
    return this.ys.autoSize && null !== this.Vm;
  }
  Uf() {
    return this.pp;
  }
  iw(t) {
    this.Im = t, this.Im ? this.Uf().style.setProperty("cursor", t) : this.Uf().style.removeProperty("cursor");
  }
  sw() {
    return this.Im;
  }
  nw(t) {
    return _(this.Cm[t]).Nf();
  }
  jm() {
    this.ym.forEach(((t) => {
      t.kt();
    }));
  }
  Km(t) {
    (void 0 !== t.autoSize || !this.Vm || void 0 === t.width && void 0 === t.height) && (t.autoSize && !this.Vm && this.Nm(), false === t.autoSize && null !== this.Vm && this.qm(), t.autoSize || void 0 === t.width && void 0 === t.height || this.Wm(t.width || this.fo, t.height || this.tl));
  }
  Zm(i) {
    let s = 0, n = 0;
    const e2 = this.Cm[0], r2 = (t, s2) => {
      let n2 = 0;
      for (let e3 = 0; e3 < this.Cm.length; e3++) {
        const r3 = this.Cm[e3], h3 = u("left" === t ? r3.qv() : r3.Yv()), a2 = h3.Wf();
        if (null !== i && h3.Ff(i, s2, n2), n2 += a2.height, e3 < this.Cm.length - 1) {
          const t2 = this.ym[e3], r4 = t2.Wf();
          null !== i && t2.Ff(i, s2, n2), n2 += r4.height;
        }
      }
    };
    if (this.Jm()) {
      r2("left", 0);
      s += u(e2.qv()).Wf().width;
    }
    for (let t = 0; t < this.Cm.length; t++) {
      const e3 = this.Cm[t], r3 = e3.Wf();
      if (null !== i && e3.Ff(i, s, n), n += r3.height, t < this.Cm.length - 1) {
        const e4 = this.ym[t], r4 = e4.Wf();
        null !== i && e4.Ff(i, s, n), n += r4.height;
      }
    }
    if (s += e2.Wf().width, this.Qm()) {
      r2("right", s);
      s += u(e2.Yv()).Wf().width;
    }
    const h2 = (t, s2, n2) => {
      u("left" === t ? this.Om._m() : this.Om.um()).Ff(u(i), s2, n2);
    };
    if (this.ys.timeScale.visible) {
      const t = this.Om.Wf();
      if (null !== i) {
        let s2 = 0;
        this.Jm() && (h2("left", s2, n), s2 = u(e2.qv()).Wf().width), this.Om.Ff(i, s2, n), s2 += t.width, this.Qm() && h2("right", s2, n);
      }
      n += t.height;
    }
    return size({ width: s, height: n });
  }
  ew() {
    let i = 0, s = 0, n = 0;
    for (const t of this.Cm) this.Jm() && (s = Math.max(s, u(t.qv()).qp(), this.ys.leftPriceScale.minimumWidth)), this.Qm() && (n = Math.max(n, u(t.Yv()).qp(), this.ys.rightPriceScale.minimumWidth)), i += t.ko();
    s = rs(s), n = rs(n);
    const e2 = this.fo, r2 = this.tl, h2 = Math.max(e2 - s - n, 0), a2 = 1 * this.ym.length, l2 = this.ys.timeScale.visible;
    let o2 = l2 ? Math.max(this.Om.pm(), this.ys.timeScale.minimumHeight) : 0;
    var _2;
    o2 = (_2 = o2) + _2 % 2;
    const c2 = a2 + o2, d2 = r2 < c2 ? 0 : r2 - c2, f2 = d2 / i;
    let p2 = 0;
    const v2 = window.devicePixelRatio || 1;
    for (let i2 = 0; i2 < this.Cm.length; ++i2) {
      const e3 = this.Cm[i2];
      e3.yv(this.ts.$s()[i2]);
      let r3 = 0, a3 = 0;
      a3 = i2 === this.Cm.length - 1 ? Math.ceil((d2 - p2) * v2) / v2 : Math.round(e3.ko() * f2 * v2) / v2, r3 = Math.max(a3, 2), p2 += r3, e3.Kp(size({ width: h2, height: r3 })), this.Jm() && e3.Wv(s, "left"), this.Qm() && e3.Wv(n, "right"), e3.Xf() && this.ts.ec(e3.Xf(), r3);
    }
    this.Om.fm(size({ width: l2 ? h2 : 0, height: o2 }), l2 ? s : 0, l2 ? n : 0), this.ts.To(h2), this.Pm !== s && (this.Pm = s), this.Tm !== n && (this.Tm = n);
  }
  zm(t) {
    t ? this.pp.addEventListener("wheel", this.Am, { passive: false }) : this.pp.removeEventListener("wheel", this.Am);
  }
  rw(t) {
    switch (t.deltaMode) {
      case t.DOM_DELTA_PAGE:
        return 120;
      case t.DOM_DELTA_LINE:
        return 32;
    }
    return Ls ? 1 / window.devicePixelRatio : 1;
  }
  Em(t) {
    if (!(0 !== t.deltaX && this.ys.handleScroll.mouseWheel || 0 !== t.deltaY && this.ys.handleScale.mouseWheel)) return;
    const i = this.rw(t), s = i * t.deltaX / 100, n = -i * t.deltaY / 100;
    if (t.cancelable && t.preventDefault(), 0 !== n && this.ys.handleScale.mouseWheel) {
      const i2 = Math.sign(n) * Math.min(1, Math.abs(n)), s2 = t.clientX - this.pp.getBoundingClientRect().left;
      this.Qt()._c(s2, i2);
    }
    0 !== s && this.ys.handleScroll.mouseWheel && this.Qt().uc(-80 * s);
  }
  Ym(t, i) {
    var _a2;
    const s = t.nn();
    3 === s && this.hw(), 3 !== s && 2 !== s || (this.aw(t), this.lw(t, i), this.Om.kt(), this.Cm.forEach(((t2) => {
      t2.Pv();
    })), 3 === ((_a2 = this.Rm) == null ? void 0 : _a2.nn()) && (this.Rm.vn(t), this.hw(), this.aw(this.Rm), this.lw(this.Rm, i), t = this.Rm, this.Rm = null)), this.Zp(t);
  }
  lw(t, i) {
    for (const s of t.pn()) this.mn(s, i);
  }
  aw(t) {
    const i = this.ts.$s();
    for (let s = 0; s < i.length; s++) t.en(s).sn && i[s].Uo();
  }
  mn(t, i) {
    const s = this.ts.At();
    switch (t.an) {
      case 0:
        s.ku();
        break;
      case 1:
        s.Pu(t.Ft);
        break;
      case 2:
        s.dn(t.Ft);
        break;
      case 3:
        s.fn(t.Ft);
        break;
      case 4:
        s.du();
        break;
      case 5:
        t.Ft.Mu(i) || s.fn(t.Ft.bu(i));
    }
  }
  Hu(t) {
    null !== this.Rm ? this.Rm.vn(t) : this.Rm = t, this.Dm || (this.Dm = true, this.km = window.requestAnimationFrame(((t2) => {
      if (this.Dm = false, this.km = 0, null !== this.Rm) {
        const i = this.Rm;
        this.Rm = null, this.Ym(i, t2);
        for (const s of i.pn()) if (5 === s.an && !s.Ft.Mu(t2)) {
          this.Qt()._n(s.Ft);
          break;
        }
      }
    })));
  }
  hw() {
    this.Fm();
  }
  $m(t) {
    this.Bm.removeChild(t.Of()), t.m();
  }
  Fm() {
    const t = this.ts.$s(), i = t.length, s = this.Cm.length;
    for (let t2 = i; t2 < s; t2++) {
      const t3 = _(this.Cm.pop());
      this.Bm.removeChild(t3.Of()), t3.Lv().u(this), t3.Ov().u(this), t3.m();
      const i2 = this.ym.pop();
      void 0 !== i2 && this.$m(i2);
    }
    for (let n = s; n < i; n++) {
      const i2 = new Ds(this, t[n]);
      if (i2.Lv().i(this.ow.bind(this, i2), this), i2.Ov().i(this._w.bind(this, i2), this), this.Cm.push(i2), n > 0) {
        const t2 = new ds(this, n - 1, n);
        this.ym.push(t2), this.Bm.insertBefore(t2.Of(), this.Om.Of());
      }
      this.Bm.insertBefore(i2.Of(), this.Om.Of());
    }
    for (let s2 = 0; s2 < i; s2++) {
      const i2 = t[s2], n = this.Cm[s2];
      n.Xf() !== i2 ? n.yv(i2) : n.Cv();
    }
    this.Hm(), this.ew();
  }
  uw(t, i, s, n) {
    var _a2;
    const e2 = /* @__PURE__ */ new Map();
    if (null !== t) {
      this.ts.js().forEach(((i2) => {
        const s2 = i2.Xs().Wr(t);
        null !== s2 && e2.set(i2, s2);
      }));
    }
    let r2;
    if (null !== t) {
      const i2 = (_a2 = this.ts.At().ss(t)) == null ? void 0 : _a2.originalTime;
      void 0 !== i2 && (r2 = i2);
    }
    const h2 = this.Qt().Gu(), a2 = null !== h2 && h2.Xo instanceof Yt ? h2.Xo : void 0, l2 = null !== h2 && void 0 !== h2.Zo ? h2.Zo.Kn : void 0, o2 = this.cw(n);
    return { dw: r2, Re: t ?? void 0, fw: i ?? void 0, pw: -1 !== o2 ? o2 : void 0, mw: a2, ww: e2, gw: l2, Mw: s ?? void 0 };
  }
  cw(t) {
    let i = -1;
    if (t) i = this.Cm.indexOf(t);
    else {
      const t2 = this.Qt().sc().Us();
      null !== t2 && (i = this.Qt().$s().indexOf(t2));
    }
    return i;
  }
  ow(t, i, s, n) {
    this.uv.p((() => this.uw(i, s, n, t)));
  }
  _w(t, i, s, n) {
    this.cv.p((() => this.uw(i, s, n, t)));
  }
  Lm(t, i, s) {
    var _a2;
    this.iw(((_a2 = this.Qt().Gu()) == null ? void 0 : _a2.Jo) ?? null), this.Wu.p((() => this.uw(t, i, s)));
  }
  Hm() {
    const t = this.ys.timeScale.visible ? "" : "none";
    this.Om.Of().style.display = t;
  }
  Jm() {
    return this.Cm[0].Xf().Bo().N().visible;
  }
  Qm() {
    return this.Cm[0].Xf().Ao().N().visible;
  }
  Nm() {
    return "ResizeObserver" in window && (this.Vm = new ResizeObserver(((t) => {
      const i = t[t.length - 1];
      i && this.Wm(i.contentRect.width, i.contentRect.height);
    })), this.Vm.observe(this.wp, { box: "border-box" }), true);
  }
  qm() {
    null !== this.Vm && this.Vm.disconnect(), this.Vm = null;
  }
}
function Ns(t) {
  return Boolean(t.handleScroll.mouseWheel || t.handleScale.mouseWheel);
}
function Ws(t) {
  return void 0 === t.open && void 0 === t.value;
}
function Fs(t) {
  return (function(t2) {
    return void 0 !== t2.open;
  })(t) || (function(t2) {
    return void 0 !== t2.value;
  })(t);
}
function Hs(t, i, s, n) {
  const e2 = s.value, r2 = { Re: i, wt: t, Ft: [e2, e2, e2, e2], dw: n };
  return void 0 !== s.color && (r2.R = s.color), r2;
}
function Us(t, i, s, n) {
  const e2 = s.value, r2 = { Re: i, wt: t, Ft: [e2, e2, e2, e2], dw: n };
  return void 0 !== s.lineColor && (r2.vt = s.lineColor), void 0 !== s.topColor && (r2.mr = s.topColor), void 0 !== s.bottomColor && (r2.wr = s.bottomColor), r2;
}
function $s(t, i, s, n) {
  const e2 = s.value, r2 = { Re: i, wt: t, Ft: [e2, e2, e2, e2], dw: n };
  return void 0 !== s.topLineColor && (r2.gr = s.topLineColor), void 0 !== s.bottomLineColor && (r2.Mr = s.bottomLineColor), void 0 !== s.topFillColor1 && (r2.br = s.topFillColor1), void 0 !== s.topFillColor2 && (r2.Sr = s.topFillColor2), void 0 !== s.bottomFillColor1 && (r2.Cr = s.bottomFillColor1), void 0 !== s.bottomFillColor2 && (r2.yr = s.bottomFillColor2), r2;
}
function qs(t, i, s, n) {
  const e2 = { Re: i, wt: t, Ft: [s.open, s.high, s.low, s.close], dw: n };
  return void 0 !== s.color && (e2.R = s.color), e2;
}
function Ys(t, i, s, n) {
  const e2 = { Re: i, wt: t, Ft: [s.open, s.high, s.low, s.close], dw: n };
  return void 0 !== s.color && (e2.R = s.color), void 0 !== s.borderColor && (e2.Ht = s.borderColor), void 0 !== s.wickColor && (e2.vr = s.wickColor), e2;
}
function js(t, i, s, n, e2) {
  const r2 = _(e2)(s), h2 = Math.max(...r2), a2 = Math.min(...r2), l2 = r2[r2.length - 1], o2 = [l2, h2, a2, l2], { time: u2, color: c2, ...d2 } = s;
  return { Re: i, wt: t, Ft: o2, dw: n, se: d2, R: c2 };
}
function Ks(t) {
  return void 0 !== t.Ft;
}
function Xs(t, i) {
  return void 0 !== i.customValues && (t.bw = i.customValues), t;
}
function Zs(t) {
  return (i, s, n, e2, r2, h2) => (function(t2, i2) {
    return i2 ? i2(t2) : Ws(t2);
  })(n, h2) ? Xs({ wt: i, Re: s, dw: e2 }, n) : Xs(t(i, s, n, e2, r2), n);
}
function Gs(t) {
  return { Candlestick: Zs(Ys), Bar: Zs(qs), Area: Zs(Us), Baseline: Zs($s), Histogram: Zs(Hs), Line: Zs(Hs), Custom: Zs(js) }[t];
}
function Js(t) {
  return { Re: 0, Sw: /* @__PURE__ */ new Map(), Hh: t };
}
function Qs(t, i) {
  if (void 0 !== t && 0 !== t.length) return { xw: i.key(t[0].wt), Cw: i.key(t[t.length - 1].wt) };
}
function tn(t) {
  let i;
  return t.forEach(((t2) => {
    void 0 === i && (i = t2.dw);
  })), _(i);
}
class sn {
  constructor(t) {
    this.yw = /* @__PURE__ */ new Map(), this.kw = /* @__PURE__ */ new Map(), this.Pw = /* @__PURE__ */ new Map(), this.Tw = [], this.i_ = t;
  }
  m() {
    this.yw.clear(), this.kw.clear(), this.Pw.clear(), this.Tw = [];
  }
  Rw(t, i) {
    let s = 0 !== this.yw.size, n = false;
    const e2 = this.kw.get(t);
    if (void 0 !== e2) if (1 === this.kw.size) s = false, n = true, this.yw.clear();
    else for (const i2 of this.Tw) i2.pointData.Sw.delete(t) && (n = true);
    let r2 = [];
    if (0 !== i.length) {
      const s2 = i.map(((t2) => t2.time)), e3 = this.i_.createConverterToInternalObj(i), h3 = Gs(t.Rr()), a2 = t.da(), l2 = t.pa();
      r2 = i.map(((i2, r3) => {
        const o2 = e3(i2.time), _2 = this.i_.key(o2);
        let u2 = this.yw.get(_2);
        void 0 === u2 && (u2 = Js(o2), this.yw.set(_2, u2), n = true);
        const c2 = h3(o2, u2.Re, i2, s2[r3], a2, l2);
        return u2.Sw.set(t, c2), c2;
      }));
    }
    s && this.Dw(), this.Vw(t, r2);
    let h2 = -1;
    if (n) {
      const t2 = [];
      this.yw.forEach(((i2) => {
        t2.push({ timeWeight: 0, time: i2.Hh, pointData: i2, originalTime: tn(i2.Sw) });
      })), t2.sort(((t3, i2) => this.i_.key(t3.time) - this.i_.key(i2.time))), h2 = this.Iw(t2);
    }
    return this.Bw(t, h2, (function(t2, i2, s2) {
      const n2 = Qs(t2, s2), e3 = Qs(i2, s2);
      if (void 0 !== n2 && void 0 !== e3) return { Aw: false, zh: n2.Cw >= e3.Cw && n2.xw >= e3.xw };
    })(this.kw.get(t), e2, this.i_));
  }
  yc(t) {
    return this.Rw(t, []);
  }
  Ew(t, i, s) {
    const n = i;
    !(function(t2) {
      void 0 === t2.dw && (t2.dw = t2.time);
    })(n), this.i_.preprocessData(i);
    const e2 = this.i_.createConverterToInternalObj([i])(i.time), r2 = this.Pw.get(t);
    if (!s && void 0 !== r2 && this.i_.key(e2) < this.i_.key(r2)) throw new Error(`Cannot update oldest data, last time=${r2}, new time=${e2}`);
    let h2 = this.yw.get(this.i_.key(e2));
    if (s && void 0 === h2) throw new Error("Cannot update non-existing data point when historicalUpdate is true");
    const a2 = void 0 === h2;
    void 0 === h2 && (h2 = Js(e2), this.yw.set(this.i_.key(e2), h2));
    const l2 = Gs(t.Rr()), o2 = t.da(), _2 = t.pa(), u2 = l2(e2, h2.Re, i, n.dw, o2, _2);
    h2.Sw.set(t, u2), s ? this.zw(t, u2, h2.Re) : this.Lw(t, u2);
    const c2 = { zh: Ks(u2), Aw: s };
    if (!a2) return this.Bw(t, -1, c2);
    const d2 = { timeWeight: 0, time: h2.Hh, pointData: h2, originalTime: tn(h2.Sw) }, f2 = yt(this.Tw, this.i_.key(d2.time), ((t2, i2) => this.i_.key(t2.time) < i2));
    this.Tw.splice(f2, 0, d2);
    for (let t2 = f2; t2 < this.Tw.length; ++t2) nn(this.Tw[t2].pointData, t2);
    return this.i_.fillWeightsForPoints(this.Tw, f2), this.Bw(t, f2, c2);
  }
  Lw(t, i) {
    let s = this.kw.get(t);
    void 0 === s && (s = [], this.kw.set(t, s));
    const n = 0 !== s.length ? s[s.length - 1] : null;
    null === n || this.i_.key(i.wt) > this.i_.key(n.wt) ? Ks(i) && s.push(i) : Ks(i) ? s[s.length - 1] = i : s.splice(-1, 1), this.Pw.set(t, i.wt);
  }
  zw(t, i, s) {
    const n = this.kw.get(t);
    if (void 0 === n) return;
    const e2 = yt(n, s, ((t2, i2) => t2.Re < i2));
    Ks(i) ? n[e2] = i : n.splice(e2, 1);
  }
  Vw(t, i) {
    0 !== i.length ? (this.kw.set(t, i.filter(Ks)), this.Pw.set(t, i[i.length - 1].wt)) : (this.kw.delete(t), this.Pw.delete(t));
  }
  Dw() {
    for (const t of this.Tw) 0 === t.pointData.Sw.size && this.yw.delete(this.i_.key(t.time));
  }
  Iw(t) {
    let i = -1;
    for (let s = 0; s < this.Tw.length && s < t.length; ++s) {
      const n = this.Tw[s], e2 = t[s];
      if (this.i_.key(n.time) !== this.i_.key(e2.time)) {
        i = s;
        break;
      }
      e2.timeWeight = n.timeWeight, nn(e2.pointData, s);
    }
    if (-1 === i && this.Tw.length !== t.length && (i = Math.min(this.Tw.length, t.length)), -1 === i) return -1;
    for (let s = i; s < t.length; ++s) nn(t[s].pointData, s);
    return this.i_.fillWeightsForPoints(t, i), this.Tw = t, i;
  }
  Ow() {
    if (0 === this.kw.size) return null;
    let t = 0;
    return this.kw.forEach(((i) => {
      0 !== i.length && (t = Math.max(t, i[i.length - 1].Re));
    })), t;
  }
  Bw(t, i, s) {
    const n = { Do: /* @__PURE__ */ new Map(), At: { iu: this.Ow() } };
    if (-1 !== i) this.kw.forEach(((i2, e2) => {
      n.Do.set(e2, { se: i2, Nw: e2 === t ? s : void 0 });
    })), this.kw.has(t) || n.Do.set(t, { se: [], Nw: s }), n.At.Ww = this.Tw, n.At.Fw = i;
    else {
      const i2 = this.kw.get(t);
      n.Do.set(t, { se: i2 || [], Nw: s });
    }
    return n;
  }
}
function nn(t, i) {
  t.Re = i, t.Sw.forEach(((t2) => {
    t2.Re = i;
  }));
}
function en(t, i) {
  return t.wt < i;
}
function rn(t, i) {
  return i < t.wt;
}
function hn(t, i, s) {
  const n = i.Uh(), e2 = i.bi(), r2 = yt(t, n, en), h2 = kt(t, e2, rn);
  if (!s) return { from: r2, to: h2 };
  let a2 = r2, l2 = h2;
  return r2 > 0 && r2 < t.length && t[r2].wt >= n && (a2 = r2 - 1), h2 > 0 && h2 < t.length && t[h2 - 1].wt <= e2 && (l2 = h2 + 1), { from: a2, to: l2 };
}
class an {
  constructor(t, i, s) {
    this.Hw = true, this.Uw = true, this.$w = true, this.qw = [], this.Yw = null, this.Jn = t, this.Qn = i, this.jw = s;
  }
  kt(t) {
    this.Hw = true, "data" === t && (this.Uw = true), "options" === t && (this.$w = true);
  }
  Tt() {
    return this.Jn.Vt() ? (this.Kw(), null === this.Yw ? null : this.Xw) : null;
  }
  Zw() {
    this.qw = this.qw.map(((t) => ({ ...t, ...this.Jn.Rh().Dr(t.wt) })));
  }
  Gw() {
    this.Yw = null;
  }
  Kw() {
    this.Uw && (this.Jw(), this.Uw = false), this.$w && (this.Zw(), this.$w = false), this.Hw && (this.Qw(), this.Hw = false);
  }
  Qw() {
    const t = this.Jn.Wt(), i = this.Qn.At();
    if (this.Gw(), i.Ki() || t.Ki()) return;
    const s = i.ye();
    if (null === s) return;
    if (0 === this.Jn.Xs().zr()) return;
    const n = this.Jn.zt();
    null !== n && (this.Yw = hn(this.qw, s, this.jw), this.tg(t, i, n.Ft), this.ig());
  }
}
class ln {
  constructor(t, i) {
    this.sg = t, this.Yi = i;
  }
  nt(t, i, s) {
    this.sg.draw(t, this.Yi, i, s);
  }
}
class on extends an {
  constructor(t, i, s) {
    super(t, i, false), this.sh = s, this.Xw = new ln(this.sh.renderer(), ((i2) => {
      const s2 = t.zt();
      return null === s2 ? null : t.Wt().Nt(i2, s2.Ft);
    }));
  }
  fa(t) {
    return this.sh.priceValueBuilder(t);
  }
  va(t) {
    return this.sh.isWhitespace(t);
  }
  Jw() {
    const t = this.Jn.Rh();
    this.qw = this.Jn.Xs().Hr().map(((i) => ({ wt: i.Re, _t: NaN, ...t.Dr(i.Re), ng: i.se })));
  }
  tg(t, i) {
    i.su(this.qw, b(this.Yw));
  }
  ig() {
    this.sh.update({ bars: this.qw.map(_n), barSpacing: this.Qn.At().lu(), visibleRange: this.Yw }, this.Jn.N());
  }
}
function _n(t) {
  return { x: t._t, time: t.wt, originalData: t.ng, barColor: t.cr };
}
const un = { color: "#2196f3" }, cn = (t, i, s) => {
  const n = c(s);
  return new on(t, i, n);
};
function dn(t) {
  const i = { value: t.Ft[3], time: t.dw };
  return void 0 !== t.bw && (i.customValues = t.bw), i;
}
function fn(t) {
  const i = dn(t);
  return void 0 !== t.R && (i.color = t.R), i;
}
function pn(t) {
  const i = dn(t);
  return void 0 !== t.vt && (i.lineColor = t.vt), void 0 !== t.mr && (i.topColor = t.mr), void 0 !== t.wr && (i.bottomColor = t.wr), i;
}
function vn(t) {
  const i = dn(t);
  return void 0 !== t.gr && (i.topLineColor = t.gr), void 0 !== t.Mr && (i.bottomLineColor = t.Mr), void 0 !== t.br && (i.topFillColor1 = t.br), void 0 !== t.Sr && (i.topFillColor2 = t.Sr), void 0 !== t.Cr && (i.bottomFillColor1 = t.Cr), void 0 !== t.yr && (i.bottomFillColor2 = t.yr), i;
}
function mn(t) {
  const i = { open: t.Ft[0], high: t.Ft[1], low: t.Ft[2], close: t.Ft[3], time: t.dw };
  return void 0 !== t.bw && (i.customValues = t.bw), i;
}
function wn(t) {
  const i = mn(t);
  return void 0 !== t.R && (i.color = t.R), i;
}
function gn(t) {
  const i = mn(t), { R: s, Ht: n, vr: e2 } = t;
  return void 0 !== s && (i.color = s), void 0 !== n && (i.borderColor = n), void 0 !== e2 && (i.wickColor = e2), i;
}
function Mn(t) {
  return { Area: pn, Line: fn, Baseline: vn, Histogram: fn, Bar: wn, Candlestick: gn, Custom: bn }[t];
}
function bn(t) {
  const i = t.dw;
  return { ...t.se, time: i };
}
const Sn = { vertLine: { color: "#9598A1", width: 1, style: 3, visible: true, labelVisible: true, labelBackgroundColor: "#131722" }, horzLine: { color: "#9598A1", width: 1, style: 3, visible: true, labelVisible: true, labelBackgroundColor: "#131722" }, mode: 1 }, xn = { vertLines: { color: "#D6DCDE", style: 0, visible: true }, horzLines: { color: "#D6DCDE", style: 0, visible: true } }, Cn = { background: { type: "solid", color: "#FFFFFF" }, textColor: "#191919", fontSize: 12, fontFamily: S, panes: { enableResize: true, separatorColor: "#E0E3EB", separatorHoverColor: "rgba(178, 181, 189, 0.2)" }, attributionLogo: true, colorSpace: "srgb", colorParsers: [] }, yn = { autoScale: true, mode: 0, invertScale: false, alignLabels: true, borderVisible: true, borderColor: "#2B2B43", entireTextOnly: false, visible: false, ticksVisible: false, scaleMargins: { bottom: 0.1, top: 0.2 }, minimumWidth: 0, ensureEdgeTickMarksVisible: false }, kn = { rightOffset: 0, barSpacing: 6, minBarSpacing: 0.5, maxBarSpacing: 0, fixLeftEdge: false, fixRightEdge: false, lockVisibleTimeRangeOnResize: false, rightBarStaysOnScroll: false, borderVisible: true, borderColor: "#2B2B43", visible: true, timeVisible: false, secondsVisible: true, shiftVisibleRangeOnNewBar: true, allowShiftVisibleRangeOnWhitespaceReplacement: false, ticksVisible: false, uniformDistribution: false, minimumHeight: 0, allowBoldLabels: true, ignoreWhitespaceIndices: false };
function Pn() {
  return { width: 0, height: 0, autoSize: false, layout: Cn, crosshair: Sn, grid: xn, overlayPriceScales: { ...yn }, leftPriceScale: { ...yn, visible: false }, rightPriceScale: { ...yn, visible: true }, timeScale: kn, localization: { locale: ss ? navigator.language : "", dateFormat: "dd MMM 'yy" }, handleScroll: { mouseWheel: true, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: true }, handleScale: { axisPressedMouseMove: { time: true, price: true }, axisDoubleClickReset: { time: true, price: true }, mouseWheel: true, pinch: true }, kineticScroll: { mouse: false, touch: true }, trackingMode: { exitMode: 1 } };
}
class Tn {
  constructor(t, i, s) {
    this.Df = t, this.eg = i, this.rg = s ?? 0;
  }
  applyOptions(t) {
    this.Df.Qt().Qu(this.eg, t, this.rg);
  }
  options() {
    return this.Yi().N();
  }
  width() {
    return Z(this.eg) ? this.Df.Gm(this.eg) : 0;
  }
  setVisibleRange(t) {
    this.setAutoScale(false), this.Yi().Nl(new vt(t.from, t.to));
  }
  getVisibleRange() {
    const t = this.Yi().Qe();
    return null === t ? null : { from: t.$e(), to: t.qe() };
  }
  setAutoScale(t) {
    this.applyOptions({ autoScale: t });
  }
  Yi() {
    return u(this.Df.Qt().tc(this.eg, this.rg)).Wt;
  }
}
class Rn {
  constructor(t, i, s, n) {
    this.Df = t, this.yt = s, this.hg = i, this.ag = n;
  }
  getHeight() {
    return this.yt.$t();
  }
  setHeight(t) {
    const i = this.Df.Qt(), s = i.Bc(this.yt);
    i.hc(s, t);
  }
  paneIndex() {
    return this.Df.Qt().Bc(this.yt);
  }
  moveTo(t) {
    const i = this.paneIndex();
    i !== t && (o(t >= 0 && t < this.Df.If().length, "Invalid pane index"), this.Df.Qt().ac(i, t));
  }
  getSeries() {
    return this.yt.Do().map(((t) => this.hg(t))) ?? [];
  }
  getHTMLElement() {
    return this.Df.If()[this.paneIndex()].Of();
  }
  attachPrimitive(t) {
    this.yt.ua(t), t.attached && t.attached({ chart: this.ag, requestUpdate: () => this.yt.Qt().Bh() });
  }
  detachPrimitive(t) {
    this.yt.ca(t);
  }
  priceScale(t) {
    if (null === this.yt.Co(t)) throw new Error(`Cannot find price scale with id: ${t}`);
    return new Tn(this.Df, t, this.paneIndex());
  }
}
const Dn = { color: "#FF0000", price: 0, lineStyle: 2, lineWidth: 1, lineVisible: true, axisLabelVisible: true, title: "", axisLabelColor: "", axisLabelTextColor: "" };
class Vn {
  constructor(t) {
    this.ir = t;
  }
  applyOptions(t) {
    this.ir.hr(t);
  }
  options() {
    return this.ir.N();
  }
  lg() {
    return this.ir;
  }
}
class In {
  constructor(t, i, s, n, e2, r2) {
    this.og = new d(), this.Jn = t, this._g = i, this.ug = s, this.i_ = e2, this.ag = n, this.cg = r2;
  }
  m() {
    this.og.m();
  }
  priceFormatter() {
    return this.Jn.ra();
  }
  priceToCoordinate(t) {
    const i = this.Jn.zt();
    return null === i ? null : this.Jn.Wt().Nt(t, i.Ft);
  }
  coordinateToPrice(t) {
    const i = this.Jn.zt();
    return null === i ? null : this.Jn.Wt().Ts(t, i.Ft);
  }
  barsInLogicalRange(t) {
    if (null === t) return null;
    const i = new Ri(new ki(t.from, t.to)).w_(), s = this.Jn.Xs();
    if (s.Ki()) return null;
    const n = s.Wr(i.Uh(), 1), e2 = s.Wr(i.bi(), -1), r2 = u(s.Lr()), h2 = u(s.Ks());
    if (null !== n && null !== e2 && n.Re > e2.Re) return { barsBefore: t.from - r2, barsAfter: h2 - t.to };
    const a2 = { barsBefore: null === n || n.Re === r2 ? t.from - r2 : n.Re - r2, barsAfter: null === e2 || e2.Re === h2 ? h2 - t.to : h2 - e2.Re };
    return null !== n && null !== e2 && (a2.from = n.dw, a2.to = e2.dw), a2;
  }
  setData(t) {
    this.i_, this.Jn.Rr(), this._g.dg(this.Jn, t), this.fg("full");
  }
  update(t, i = false) {
    this.Jn.Rr(), this._g.pg(this.Jn, t, i), this.fg("update");
  }
  dataByIndex(t, i) {
    const s = this.Jn.Xs().Wr(t, i);
    if (null === s) return null;
    return Mn(this.seriesType())(s);
  }
  data() {
    const t = Mn(this.seriesType());
    return this.Jn.Xs().Hr().map(((i) => t(i)));
  }
  subscribeDataChanged(t) {
    this.og.i(t);
  }
  unsubscribeDataChanged(t) {
    this.og._(t);
  }
  applyOptions(t) {
    this.Jn.hr(t);
  }
  options() {
    return g(this.Jn.N());
  }
  priceScale() {
    return this.ug.priceScale(this.Jn.Wt().wa(), this.getPane().paneIndex());
  }
  createPriceLine(t) {
    const i = f(g(Dn), t), s = this.Jn.Oh(i);
    return new Vn(s);
  }
  removePriceLine(t) {
    this.Jn.Nh(t.lg());
  }
  priceLines() {
    return this.Jn.Wh().map(((t) => new Vn(t)));
  }
  seriesType() {
    return this.Jn.Rr();
  }
  attachPrimitive(t) {
    this.Jn.ua(t), t.attached && t.attached({ chart: this.ag, series: this, requestUpdate: () => this.Jn.Qt().Bh(), horzScaleBehavior: this.i_ });
  }
  detachPrimitive(t) {
    this.Jn.ca(t), t.detached && t.detached(), this.Jn.Qt().Bh();
  }
  getPane() {
    const t = this.Jn, i = u(this.Jn.Qt().Hn(t));
    return this.cg(i);
  }
  moveToPane(t) {
    this.Jn.Qt().Rc(this.Jn, t);
  }
  seriesOrder() {
    const t = this.Jn.Qt().Hn(this.Jn);
    return null === t ? -1 : t.Do().indexOf(this.Jn);
  }
  setSeriesOrder(t) {
    const i = this.Jn.Qt().Hn(this.Jn);
    null !== i && i.qo(this.Jn, t);
  }
  fg(t) {
    this.og.v() && this.og.p(t);
  }
}
class Bn {
  constructor(t, i, s) {
    this.vg = new d(), this.T_ = new d(), this.rm = new d(), this.ts = t, this.uh = t.At(), this.Om = i, this.uh.Su().i(this.mg.bind(this)), this.uh.xu().i(this.wg.bind(this)), this.Om.dm().i(this.gg.bind(this)), this.i_ = s;
  }
  m() {
    this.uh.Su().u(this), this.uh.xu().u(this), this.Om.dm().u(this), this.vg.m(), this.T_.m(), this.rm.m();
  }
  scrollPosition() {
    return this.uh._u();
  }
  scrollToPosition(t, i) {
    i ? this.uh.gu(t, 1e3) : this.ts.fn(t);
  }
  scrollToRealTime() {
    this.uh.wu();
  }
  getVisibleRange() {
    const t = this.uh.K_();
    return null === t ? null : { from: t.from.originalTime, to: t.to.originalTime };
  }
  setVisibleRange(t) {
    const i = { from: this.i_.convertHorzItemToInternal(t.from), to: this.i_.convertHorzItemToInternal(t.to) }, s = this.uh.J_(i);
    this.ts.Pc(s);
  }
  getVisibleLogicalRange() {
    const t = this.uh.j_();
    return null === t ? null : { from: t.Uh(), to: t.bi() };
  }
  setVisibleLogicalRange(t) {
    o(t.from <= t.to, "The from index cannot be after the to index."), this.ts.Pc(t);
  }
  resetTimeScale() {
    this.ts.cn();
  }
  fitContent() {
    this.ts.ku();
  }
  logicalToCoordinate(t) {
    const i = this.ts.At();
    return i.Ki() ? null : i.qt(t);
  }
  coordinateToLogical(t) {
    return this.uh.Ki() ? null : this.uh.nu(t);
  }
  timeToIndex(t, i) {
    const s = this.i_.convertHorzItemToInternal(t);
    return this.uh.U_(s, i);
  }
  timeToCoordinate(t) {
    const i = this.timeToIndex(t, false);
    return null === i ? null : this.uh.qt(i);
  }
  coordinateToTime(t) {
    const i = this.ts.At(), s = i.nu(t), n = i.ss(s);
    return null === n ? null : n.originalTime;
  }
  width() {
    return this.Om.Nf().width;
  }
  height() {
    return this.Om.Nf().height;
  }
  subscribeVisibleTimeRangeChange(t) {
    this.vg.i(t);
  }
  unsubscribeVisibleTimeRangeChange(t) {
    this.vg._(t);
  }
  subscribeVisibleLogicalRangeChange(t) {
    this.T_.i(t);
  }
  unsubscribeVisibleLogicalRangeChange(t) {
    this.T_._(t);
  }
  subscribeSizeChange(t) {
    this.rm.i(t);
  }
  unsubscribeSizeChange(t) {
    this.rm._(t);
  }
  applyOptions(t) {
    this.uh.hr(t);
  }
  options() {
    return { ...g(this.uh.N()), barSpacing: this.uh.lu() };
  }
  mg() {
    this.vg.v() && this.vg.p(this.getVisibleRange());
  }
  wg() {
    this.T_.v() && this.T_.p(this.getVisibleLogicalRange());
  }
  gg(t) {
    this.rm.p(t.width, t.height);
  }
}
function An(t) {
  if (void 0 === t || "custom" === t.type) return;
  const i = t;
  void 0 !== i.minMove && void 0 === i.precision && (i.precision = (function(t2) {
    if (t2 >= 1) return 0;
    let i2 = 0;
    for (; i2 < 8; i2++) {
      const s = Math.round(t2);
      if (Math.abs(s - t2) < 1e-8) return i2;
      t2 *= 10;
    }
    return i2;
  })(i.minMove));
}
function En(t) {
  return (function(t2) {
    if (w(t2.handleScale)) {
      const i2 = t2.handleScale;
      t2.handleScale = { axisDoubleClickReset: { time: i2, price: i2 }, axisPressedMouseMove: { time: i2, price: i2 }, mouseWheel: i2, pinch: i2 };
    } else if (void 0 !== t2.handleScale) {
      const { axisPressedMouseMove: i2, axisDoubleClickReset: s } = t2.handleScale;
      w(i2) && (t2.handleScale.axisPressedMouseMove = { time: i2, price: i2 }), w(s) && (t2.handleScale.axisDoubleClickReset = { time: s, price: s });
    }
    const i = t2.handleScroll;
    w(i) && (t2.handleScroll = { horzTouchDrag: i, vertTouchDrag: i, mouseWheel: i, pressedMouseMove: i });
  })(t), t;
}
class zn {
  constructor(t, i, s) {
    this.Mg = /* @__PURE__ */ new Map(), this.bg = /* @__PURE__ */ new Map(), this.Sg = new d(), this.xg = new d(), this.Cg = new d(), this.zu = /* @__PURE__ */ new WeakMap(), this.yg = new sn(i);
    const n = void 0 === s ? g(Pn()) : f(g(Pn()), En(s));
    this.kg = i, this.Df = new Os(t, n, i), this.Df.Lv().i(((t2) => {
      this.Sg.v() && this.Sg.p(this.Pg(t2()));
    }), this), this.Df.Ov().i(((t2) => {
      this.xg.v() && this.xg.p(this.Pg(t2()));
    }), this), this.Df.nc().i(((t2) => {
      this.Cg.v() && this.Cg.p(this.Pg(t2()));
    }), this);
    const e2 = this.Df.Qt();
    this.Tg = new Bn(e2, this.Df.Um(), this.kg);
  }
  remove() {
    this.Df.Lv().u(this), this.Df.Ov().u(this), this.Df.nc().u(this), this.Tg.m(), this.Df.m(), this.Mg.clear(), this.bg.clear(), this.Sg.m(), this.xg.m(), this.Cg.m(), this.yg.m();
  }
  resize(t, i, s) {
    this.autoSizeActive() || this.Df.Wm(t, i, s);
  }
  addCustomSeries(t, i = {}, s = 0) {
    const n = ((t2) => ({ type: "Custom", isBuiltIn: false, defaultOptions: { ...un, ...t2.defaultOptions() }, Rg: cn, Dg: t2 }))(c(t));
    return this.Vg(n, i, s);
  }
  addSeries(t, i = {}, s = 0) {
    return this.Vg(t, i, s);
  }
  removeSeries(t) {
    const i = _(this.Mg.get(t)), s = this.yg.yc(i);
    this.Df.Qt().yc(i), this.Ig(s), this.Mg.delete(t), this.bg.delete(i);
  }
  dg(t, i) {
    this.Ig(this.yg.Rw(t, i));
  }
  pg(t, i, s) {
    this.Ig(this.yg.Ew(t, i, s));
  }
  subscribeClick(t) {
    this.Sg.i(t);
  }
  unsubscribeClick(t) {
    this.Sg._(t);
  }
  subscribeCrosshairMove(t) {
    this.Cg.i(t);
  }
  unsubscribeCrosshairMove(t) {
    this.Cg._(t);
  }
  subscribeDblClick(t) {
    this.xg.i(t);
  }
  unsubscribeDblClick(t) {
    this.xg._(t);
  }
  priceScale(t, i = 0) {
    return new Tn(this.Df, t, i);
  }
  timeScale() {
    return this.Tg;
  }
  applyOptions(t) {
    this.Df.hr(En(t));
  }
  options() {
    return this.Df.N();
  }
  takeScreenshot() {
    return this.Df.Xm();
  }
  removePane(t) {
    this.Df.Qt().rc(t);
  }
  swapPanes(t, i) {
    this.Df.Qt().ac(t, i);
  }
  autoSizeActive() {
    return this.Df.tw();
  }
  chartElement() {
    return this.Df.Uf();
  }
  panes() {
    return this.Df.Qt().$s().map(((t) => this.Bg(t)));
  }
  paneSize(t = 0) {
    const i = this.Df.nw(t);
    return { height: i.height, width: i.width };
  }
  setCrosshairPosition(t, i, s) {
    const n = this.Mg.get(s);
    if (void 0 === n) return;
    const e2 = this.Df.Qt().Hn(n);
    null !== e2 && this.Df.Qt().gc(t, i, e2);
  }
  clearCrosshairPosition() {
    this.Df.Qt().Mc(true);
  }
  horzBehaviour() {
    return this.kg;
  }
  Vg(t, i = {}, s = 0) {
    o(void 0 !== t.Rg), An(i.priceFormat), "Candlestick" === t.type && (function(t2) {
      void 0 !== t2.borderColor && (t2.borderUpColor = t2.borderColor, t2.borderDownColor = t2.borderColor), void 0 !== t2.wickColor && (t2.wickUpColor = t2.wickColor, t2.wickDownColor = t2.wickColor);
    })(i);
    const n = f(g(e), g(t.defaultOptions), i), r2 = t.Rg, h2 = new Yt(this.Df.Qt(), t.type, n, r2, t.Dg);
    this.Df.Qt().xc(h2, s);
    const a2 = new In(h2, this, this, this, this.kg, ((t2) => this.Bg(t2)));
    return this.Mg.set(a2, h2), this.bg.set(h2, a2), a2;
  }
  Ig(t) {
    const i = this.Df.Qt();
    i.bc(t.At.iu, t.At.Ww, t.At.Fw), t.Do.forEach(((t2, i2) => i2.ht(t2.se, t2.Nw))), i.At().O_(), i.au();
  }
  Ag(t) {
    return _(this.bg.get(t));
  }
  Pg(t) {
    const i = /* @__PURE__ */ new Map();
    t.ww.forEach(((t2, s2) => {
      const n = s2.Rr(), e2 = Mn(n)(t2);
      if ("Custom" !== n) o(Fs(e2));
      else {
        const t3 = s2.pa();
        o(!t3 || false === t3(e2));
      }
      i.set(this.Ag(s2), e2);
    }));
    const s = void 0 !== t.mw && this.bg.has(t.mw) ? this.Ag(t.mw) : void 0;
    return { time: t.dw, logical: t.Re, point: t.fw, paneIndex: t.pw, hoveredSeries: s, hoveredObjectId: t.gw, seriesData: i, sourceEvent: t.Mw };
  }
  Bg(t) {
    let i = this.zu.get(t);
    return i || (i = new Rn(this.Df, ((t2) => this.Ag(t2)), t, this), this.zu.set(t, i)), i;
  }
}
function Ln(t) {
  if (m(t)) {
    const i = document.getElementById(t);
    return o(null !== i, `Cannot find element in DOM with id=${t}`), i;
  }
  return t;
}
function On(t, i, s) {
  const n = Ln(t), e2 = new zn(n, i, s);
  return i.setOptions(e2.options()), e2;
}
function Nn(t, i) {
  return On(t, new is(), is.Xc(i));
}
function Wn() {
  return is;
}
class Fn extends an {
  constructor(t, i) {
    super(t, i, true);
  }
  tg(t, i, s) {
    i.su(this.qw, b(this.Yw)), t.Hl(this.qw, s, b(this.Yw));
  }
  Eg(t, i) {
    return { wt: t, gt: i, _t: NaN, ut: NaN };
  }
  Jw() {
    const t = this.Jn.Rh();
    this.qw = this.Jn.Xs().Hr().map(((i) => {
      const s = i.Ft[3];
      return this.zg(i.Re, s, t);
    }));
  }
}
function Hn(t, i, s, n, e2, r2, h2) {
  if (0 === i.length || n.from >= i.length || n.to <= 0) return;
  const { context: a2, horizontalPixelRatio: l2, verticalPixelRatio: o2 } = t, _2 = i[n.from];
  let u2 = r2(t, _2), c2 = _2;
  if (n.to - n.from < 2) {
    const i2 = e2 / 2;
    a2.beginPath();
    const s2 = { _t: _2._t - i2, ut: _2.ut }, n2 = { _t: _2._t + i2, ut: _2.ut };
    a2.moveTo(s2._t * l2, s2.ut * o2), a2.lineTo(n2._t * l2, n2.ut * o2), h2(t, u2, s2, n2);
  } else {
    const e3 = (i2, s2) => {
      h2(t, u2, c2, s2), a2.beginPath(), u2 = i2, c2 = s2;
    };
    let d2 = c2;
    a2.beginPath(), a2.moveTo(_2._t * l2, _2.ut * o2);
    for (let h3 = n.from + 1; h3 < n.to; ++h3) {
      d2 = i[h3];
      const n2 = r2(t, d2);
      switch (s) {
        case 0:
          a2.lineTo(d2._t * l2, d2.ut * o2);
          break;
        case 1:
          a2.lineTo(d2._t * l2, i[h3 - 1].ut * o2), n2 !== u2 && (e3(n2, d2), a2.lineTo(d2._t * l2, i[h3 - 1].ut * o2)), a2.lineTo(d2._t * l2, d2.ut * o2);
          break;
        case 2: {
          const [t2, s2] = Yn(i, h3 - 1, h3);
          a2.bezierCurveTo(t2._t * l2, t2.ut * o2, s2._t * l2, s2.ut * o2, d2._t * l2, d2.ut * o2);
          break;
        }
      }
      1 !== s && n2 !== u2 && (e3(n2, d2), a2.moveTo(d2._t * l2, d2.ut * o2));
    }
    (c2 !== d2 || c2 === d2 && 1 === s) && h2(t, u2, c2, d2);
  }
}
const Un = 6;
function $n(t, i) {
  return { _t: t._t - i._t, ut: t.ut - i.ut };
}
function qn(t, i) {
  return { _t: t._t / i, ut: t.ut / i };
}
function Yn(t, i, s) {
  const n = Math.max(0, i - 1), e2 = Math.min(t.length - 1, s + 1);
  var r2, h2;
  return [(r2 = t[i], h2 = qn($n(t[s], t[n]), Un), { _t: r2._t + h2._t, ut: r2.ut + h2.ut }), $n(t[s], qn($n(t[e2], t[i]), Un))];
}
function jn(t, i) {
  const s = t.context;
  s.strokeStyle = i, s.stroke();
}
class Kn extends R {
  constructor() {
    super(...arguments), this.rt = null;
  }
  ht(t) {
    this.rt = t;
  }
  et(t) {
    if (null === this.rt) return;
    const { ot: i, lt: s, Lg: n, Og: e2, ct: r2, Xt: h2, Ng: l2 } = this.rt;
    if (null === s) return;
    const o2 = t.context;
    o2.lineCap = "butt", o2.lineWidth = r2 * t.verticalPixelRatio, a(o2, h2), o2.lineJoin = "round";
    const _2 = this.Wg.bind(this);
    void 0 !== e2 && Hn(t, i, e2, s, n, _2, jn), l2 && (function(t2, i2, s2, n2, e3) {
      if (n2.to - n2.from <= 0) return;
      const { horizontalPixelRatio: r3, verticalPixelRatio: h3, context: a2 } = t2;
      let l3 = null;
      const o3 = Math.max(1, Math.floor(r3)) % 2 / 2, _3 = s2 * h3 + o3;
      for (let s3 = n2.to - 1; s3 >= n2.from; --s3) {
        const n3 = i2[s3];
        if (n3) {
          const i3 = e3(t2, n3);
          i3 !== l3 && (a2.beginPath(), null !== l3 && a2.fill(), a2.fillStyle = i3, l3 = i3);
          const s4 = Math.round(n3._t * r3) + o3, u2 = n3.ut * h3;
          a2.moveTo(s4, u2), a2.arc(s4, u2, _3, 0, 2 * Math.PI);
        }
      }
      a2.fill();
    })(t, i, l2, s, _2);
  }
}
class Xn extends Kn {
  Wg(t, i) {
    return i.vt;
  }
}
class Zn extends Fn {
  constructor() {
    super(...arguments), this.Xw = new Xn();
  }
  zg(t, i, s) {
    return { ...this.Eg(t, i), ...s.Dr(t) };
  }
  ig() {
    const t = this.Jn.N(), i = { ot: this.qw, Xt: t.lineStyle, Og: t.lineVisible ? t.lineType : void 0, ct: t.lineWidth, Ng: t.pointMarkersVisible ? t.pointMarkersRadius || t.lineWidth / 2 + 2 : void 0, lt: this.Yw, Lg: this.Qn.At().lu() };
    this.Xw.ht(i);
  }
}
const Gn = { type: "Line", isBuiltIn: true, defaultOptions: { color: "#2196f3", lineStyle: 0, lineWidth: 3, lineType: 0, lineVisible: true, crosshairMarkerVisible: true, crosshairMarkerRadius: 4, crosshairMarkerBorderColor: "", crosshairMarkerBorderWidth: 2, crosshairMarkerBackgroundColor: "", lastPriceAnimation: 0, pointMarkersVisible: false }, Rg: (t, i) => new Zn(t, i) };
function Jn(t, i) {
  return t.weight > i.weight ? t : i;
}
class Qn {
  constructor() {
    this.Fg = new d(), this.Hg = /* @__PURE__ */ (function(t) {
      let i = false;
      return function(...s) {
        i || (i = true, queueMicrotask((() => {
          t(...s), i = false;
        })));
      };
    })((() => this.Fg.p(this.Ug))), this.Ug = 0;
  }
  $g() {
    return this.Fg;
  }
  m() {
    this.Fg.m();
  }
  options() {
    return this.ys;
  }
  setOptions(t) {
    this.ys = t;
  }
  preprocessData(t) {
  }
  updateFormatter(t) {
    this.ys && (this.ys.localization = t);
  }
  createConverterToInternalObj(t) {
    return this.Hg(), (t2) => (t2 > this.Ug && (this.Ug = t2), t2);
  }
  key(t) {
    return t;
  }
  cacheKey(t) {
    return t;
  }
  convertHorzItemToInternal(t) {
    return t;
  }
  formatHorzItem(t) {
    return this.qg(t);
  }
  formatTickmark(t) {
    return this.qg(t.time);
  }
  maxTickMarkWeight(t) {
    return t.reduce(Jn, t[0]).weight;
  }
  fillWeightsForPoints(t, i) {
    for (let n = i; n < t.length; ++n) t[n].timeWeight = (s = t[n].time) % 120 == 0 ? 10 : s % 60 == 0 ? 9 : s % 36 == 0 ? 8 : s % 12 == 0 ? 7 : s % 6 == 0 ? 6 : s % 3 == 0 ? 5 : s % 1 == 0 ? 4 : 0;
    var s;
    this.Ug = t[t.length - 1].time, this.Hg();
  }
  qg(t) {
    var _a2;
    if ((_a2 = this.ys.localization) == null ? void 0 : _a2.timeFormatter) return this.ys.localization.timeFormatter(t);
    if (t < 12) return `${t}M`;
    const i = Math.floor(t / 12), s = t % 12;
    return 0 === s ? `${i}Y` : `${i}Y${s}M`;
  }
}
const te = { yieldCurve: { baseResolution: 1, minimumTimeRange: 120, startTimeRange: 0 }, timeScale: { ignoreWhitespaceIndices: true }, leftPriceScale: { visible: true }, rightPriceScale: { visible: false }, localization: { priceFormatter: (t) => t.toFixed(3) + "%" } }, ie = { lastValueVisible: false, priceLineVisible: false };
class se extends zn {
  constructor(t, i) {
    const s = f(te, i || {}), n = new Qn();
    super(t, n, s), n.setOptions(this.options()), this._initWhitespaceSeries();
  }
  addSeries(t, i = {}, s = 0) {
    if (t.isBuiltIn && false === ["Area", "Line"].includes(t.type)) throw new Error("Yield curve only support Area and Line series");
    const n = { ...ie, ...i };
    return super.addSeries(t, n, s);
  }
  _initWhitespaceSeries() {
    const t = this.horzBehaviour(), i = this.addSeries(Gn);
    let s;
    function n(n2) {
      const e2 = (function(t2, i2) {
        return { le: Math.max(0, t2.startTimeRange), oe: Math.max(0, t2.minimumTimeRange, i2 || 0), Yg: Math.max(1, t2.baseResolution) };
      })(t.options().yieldCurve, n2), r2 = (({ le: t2, oe: i2, Yg: s2 }) => `${t2}~${i2}~${s2}`)(e2);
      r2 !== s && (s = r2, i.setData((function({ le: t2, oe: i2, Yg: s2 }) {
        return Array.from({ length: Math.floor((i2 - t2) / s2) + 1 }, ((i3, n3) => ({ time: t2 + n3 * s2 })));
      })(e2)));
    }
    n(0), t.$g().i(n);
  }
}
function ne(t, i) {
  const s = Ln(t);
  return new se(s, i);
}
function ee(t, i) {
  return t.weight > i.weight ? t : i;
}
class re {
  options() {
    return this.ys;
  }
  setOptions(t) {
    this.ys = t;
  }
  preprocessData(t) {
  }
  updateFormatter(t) {
    this.ys && (this.ys.localization = t);
  }
  createConverterToInternalObj(t) {
    return (t2) => t2;
  }
  key(t) {
    return t;
  }
  cacheKey(t) {
    return t;
  }
  convertHorzItemToInternal(t) {
    return t;
  }
  formatHorzItem(t) {
    return t.toFixed(this.Cn());
  }
  formatTickmark(t, i) {
    return t.time.toFixed(this.Cn());
  }
  maxTickMarkWeight(t) {
    return t.reduce(ee, t[0]).weight;
  }
  fillWeightsForPoints(t, i) {
    for (let n = i; n < t.length; ++n) t[n].timeWeight = (s = t[n].time) === 100 * Math.ceil(s / 100) ? 8 : s === 50 * Math.ceil(s / 50) ? 7 : s === 25 * Math.ceil(s / 25) ? 6 : s === 10 * Math.ceil(s / 10) ? 5 : s === 5 * Math.ceil(s / 5) ? 4 : s === Math.ceil(s) ? 3 : 2 * s === Math.ceil(2 * s) ? 1 : 0;
    var s;
  }
  Cn() {
    return this.ys.localization.precision;
  }
}
function he(t, i) {
  return On(t, new re(), i);
}
function ae(t, i, s, n, e2) {
  const { context: r2, horizontalPixelRatio: h2, verticalPixelRatio: a2 } = i;
  r2.lineTo(e2._t * h2, t * a2), r2.lineTo(n._t * h2, t * a2), r2.closePath(), r2.fillStyle = s, r2.fill();
}
class le extends R {
  constructor() {
    super(...arguments), this.rt = null;
  }
  ht(t) {
    this.rt = t;
  }
  et(t) {
    if (null === this.rt) return;
    const { ot: i, lt: s, Lg: n, ct: e2, Xt: r2, Og: h2 } = this.rt, l2 = this.rt.jg ?? (this.rt.Kg ? 0 : t.mediaSize.height);
    if (null === s) return;
    const o2 = t.context;
    o2.lineCap = "butt", o2.lineJoin = "round", o2.lineWidth = e2, a(o2, r2), o2.lineWidth = 1, Hn(t, i, h2, s, n, this.Xg.bind(this), ae.bind(null, l2));
  }
}
class oe {
  Zg(t, i) {
    const s = this.Gg, { Jg: n, Qg: e2, tM: r2, iM: h2, jg: a2, sM: l2, nM: o2 } = i;
    if (void 0 === this.eM || void 0 === s || s.Jg !== n || s.Qg !== e2 || s.tM !== r2 || s.iM !== h2 || s.jg !== a2 || s.sM !== l2 || s.nM !== o2) {
      const { verticalPixelRatio: s2 } = t, _2 = a2 || l2 > 0 ? s2 : 1, u2 = l2 * _2, c2 = o2 === t.bitmapSize.height ? o2 : o2 * _2, d2 = (a2 ?? 0) * _2, f2 = t.context.createLinearGradient(0, u2, 0, c2);
      if (f2.addColorStop(0, n), null != a2) {
        const t2 = Zt((d2 - u2) / (c2 - u2), 0, 1);
        f2.addColorStop(t2, e2), f2.addColorStop(t2, r2);
      }
      f2.addColorStop(1, h2), this.eM = f2, this.Gg = i;
    }
    return this.eM;
  }
}
class _e extends le {
  constructor() {
    super(...arguments), this.rM = new oe();
  }
  Xg(t, i) {
    const s = this.rt;
    return this.rM.Zg(t, { Jg: i.br, Qg: i.Sr, tM: i.Cr, iM: i.yr, jg: s.jg, sM: s.sM ?? 0, nM: s.nM ?? t.bitmapSize.height });
  }
}
class ue extends Kn {
  constructor() {
    super(...arguments), this.hM = new oe();
  }
  Wg(t, i) {
    const s = this.rt;
    return this.hM.Zg(t, { Jg: i.gr, Qg: i.gr, tM: i.Mr, iM: i.Mr, jg: s.jg, sM: s.sM ?? 0, nM: s.nM ?? t.bitmapSize.height });
  }
}
class ce extends Fn {
  constructor(t, i) {
    super(t, i), this.Xw = new T(), this.aM = new _e(), this.lM = new ue(), this.Xw.st([this.aM, this.lM]);
  }
  zg(t, i, s) {
    return { ...this.Eg(t, i), ...s.Dr(t) };
  }
  ig() {
    const t = this.Jn.zt();
    if (null === t) return;
    const i = this.Jn.N(), s = this.Jn.Wt().Nt(i.baseValue.price, t.Ft), n = this.Qn.At().lu();
    if (null === this.Yw || 0 === this.qw.length) return;
    let e2, r2;
    if (i.relativeGradient) {
      e2 = this.qw[this.Yw.from].ut, r2 = this.qw[this.Yw.from].ut;
      for (let t2 = this.Yw.from; t2 < this.Yw.to; t2++) {
        const i2 = this.qw[t2];
        i2.ut < e2 && (e2 = i2.ut), i2.ut > r2 && (r2 = i2.ut);
      }
    }
    this.aM.ht({ ot: this.qw, ct: i.lineWidth, Xt: i.lineStyle, Og: i.lineType, jg: s, sM: e2, nM: r2, Kg: false, lt: this.Yw, Lg: n }), this.lM.ht({ ot: this.qw, ct: i.lineWidth, Xt: i.lineStyle, Og: i.lineVisible ? i.lineType : void 0, Ng: i.pointMarkersVisible ? i.pointMarkersRadius || i.lineWidth / 2 + 2 : void 0, jg: s, sM: e2, nM: r2, lt: this.Yw, Lg: n });
  }
}
const de = { type: "Baseline", isBuiltIn: true, defaultOptions: { baseValue: { type: "price", price: 0 }, relativeGradient: false, topFillColor1: "rgba(38, 166, 154, 0.28)", topFillColor2: "rgba(38, 166, 154, 0.05)", topLineColor: "rgba(38, 166, 154, 1)", bottomFillColor1: "rgba(239, 83, 80, 0.05)", bottomFillColor2: "rgba(239, 83, 80, 0.28)", bottomLineColor: "rgba(239, 83, 80, 1)", lineWidth: 3, lineStyle: 0, lineType: 0, lineVisible: true, crosshairMarkerVisible: true, crosshairMarkerRadius: 4, crosshairMarkerBorderColor: "", crosshairMarkerBorderWidth: 2, crosshairMarkerBackgroundColor: "", lastPriceAnimation: 0, pointMarkersVisible: false }, Rg: (t, i) => new ce(t, i) };
class fe extends le {
  constructor() {
    super(...arguments), this.rM = new oe();
  }
  Xg(t, i) {
    var _a2;
    return this.rM.Zg(t, { Jg: i.mr, Qg: "", tM: "", iM: i.wr, sM: ((_a2 = this.rt) == null ? void 0 : _a2.sM) ?? 0, nM: t.bitmapSize.height });
  }
}
class pe extends Fn {
  constructor(t, i) {
    super(t, i), this.Xw = new T(), this.oM = new fe(), this._M = new Xn(), this.Xw.st([this.oM, this._M]);
  }
  zg(t, i, s) {
    return { ...this.Eg(t, i), ...s.Dr(t) };
  }
  ig() {
    const t = this.Jn.N();
    if (null === this.Yw || 0 === this.qw.length) return;
    let i;
    if (t.relativeGradient) {
      i = this.qw[this.Yw.from].ut;
      for (let t2 = this.Yw.from; t2 < this.Yw.to; t2++) {
        const s = this.qw[t2];
        s.ut < i && (i = s.ut);
      }
    }
    this.oM.ht({ Og: t.lineType, ot: this.qw, Xt: t.lineStyle, ct: t.lineWidth, jg: null, sM: i, Kg: t.invertFilledArea, lt: this.Yw, Lg: this.Qn.At().lu() }), this._M.ht({ Og: t.lineVisible ? t.lineType : void 0, ot: this.qw, Xt: t.lineStyle, ct: t.lineWidth, lt: this.Yw, Lg: this.Qn.At().lu(), Ng: t.pointMarkersVisible ? t.pointMarkersRadius || t.lineWidth / 2 + 2 : void 0 });
  }
}
const ve = { type: "Area", isBuiltIn: true, defaultOptions: { topColor: "rgba( 46, 220, 135, 0.4)", bottomColor: "rgba( 40, 221, 100, 0)", invertFilledArea: false, relativeGradient: false, lineColor: "#33D778", lineStyle: 0, lineWidth: 3, lineType: 0, lineVisible: true, crosshairMarkerVisible: true, crosshairMarkerRadius: 4, crosshairMarkerBorderColor: "", crosshairMarkerBorderWidth: 2, crosshairMarkerBackgroundColor: "", lastPriceAnimation: 0, pointMarkersVisible: false }, Rg: (t, i) => new pe(t, i) };
class me extends R {
  constructor() {
    super(...arguments), this.Yt = null, this.uM = 0, this.cM = 0;
  }
  ht(t) {
    this.Yt = t;
  }
  et({ context: t, horizontalPixelRatio: i, verticalPixelRatio: s }) {
    if (null === this.Yt || 0 === this.Yt.Xs.length || null === this.Yt.lt) return;
    if (this.uM = this.dM(i), this.uM >= 2) {
      Math.max(1, Math.floor(i)) % 2 != this.uM % 2 && this.uM--;
    }
    this.cM = this.Yt.fM ? Math.min(this.uM, Math.floor(i)) : this.uM;
    let n = null;
    const e2 = this.cM <= this.uM && this.Yt.lu >= Math.floor(1.5 * i);
    for (let r2 = this.Yt.lt.from; r2 < this.Yt.lt.to; ++r2) {
      const h2 = this.Yt.Xs[r2];
      n !== h2.cr && (t.fillStyle = h2.cr, n = h2.cr);
      const a2 = Math.floor(0.5 * this.cM), l2 = Math.round(h2._t * i), o2 = l2 - a2, _2 = this.cM, u2 = o2 + _2 - 1, c2 = Math.min(h2.Yl, h2.jl), d2 = Math.max(h2.Yl, h2.jl), f2 = Math.round(c2 * s) - a2, p2 = Math.round(d2 * s) + a2, v2 = Math.max(p2 - f2, this.cM);
      t.fillRect(o2, f2, _2, v2);
      const m2 = Math.ceil(1.5 * this.uM);
      if (e2) {
        if (this.Yt.pM) {
          const i3 = l2 - m2;
          let n3 = Math.max(f2, Math.round(h2.ql * s) - a2), e4 = n3 + _2 - 1;
          e4 > f2 + v2 - 1 && (e4 = f2 + v2 - 1, n3 = e4 - _2 + 1), t.fillRect(i3, n3, o2 - i3, e4 - n3 + 1);
        }
        const i2 = l2 + m2;
        let n2 = Math.max(f2, Math.round(h2.Kl * s) - a2), e3 = n2 + _2 - 1;
        e3 > f2 + v2 - 1 && (e3 = f2 + v2 - 1, n2 = e3 - _2 + 1), t.fillRect(u2 + 1, n2, i2 - u2, e3 - n2 + 1);
      }
    }
  }
  dM(t) {
    const i = Math.floor(t);
    return Math.max(i, Math.floor((function(t2, i2) {
      return Math.floor(0.3 * t2 * i2);
    })(u(this.Yt).lu, t)));
  }
}
class we extends an {
  constructor(t, i) {
    super(t, i, false);
  }
  tg(t, i, s) {
    i.su(this.qw, b(this.Yw)), t.$l(this.qw, s, b(this.Yw));
  }
  vM(t, i, s) {
    return { wt: t, qh: i.Ft[0], Yh: i.Ft[1], jh: i.Ft[2], Kh: i.Ft[3], _t: NaN, ql: NaN, Yl: NaN, jl: NaN, Kl: NaN };
  }
  Jw() {
    const t = this.Jn.Rh();
    this.qw = this.Jn.Xs().Hr().map(((i) => this.zg(i.Re, i, t)));
  }
}
class ge extends we {
  constructor() {
    super(...arguments), this.Xw = new me();
  }
  zg(t, i, s) {
    return { ...this.vM(t, i, s), ...s.Dr(t) };
  }
  ig() {
    const t = this.Jn.N();
    this.Xw.ht({ Xs: this.qw, lu: this.Qn.At().lu(), pM: t.openVisible, fM: t.thinBars, lt: this.Yw });
  }
}
const Me = { type: "Bar", isBuiltIn: true, defaultOptions: { upColor: "#26a69a", downColor: "#ef5350", openVisible: true, thinBars: true }, Rg: (t, i) => new ge(t, i) };
class be extends R {
  constructor() {
    super(...arguments), this.Yt = null, this.uM = 0;
  }
  ht(t) {
    this.Yt = t;
  }
  et(t) {
    if (null === this.Yt || 0 === this.Yt.Xs.length || null === this.Yt.lt) return;
    const { horizontalPixelRatio: i } = t;
    if (this.uM = (function(t2, i2) {
      if (t2 >= 2.5 && t2 <= 4) return Math.floor(3 * i2);
      const s2 = 1 - 0.2 * Math.atan(Math.max(4, t2) - 4) / (0.5 * Math.PI), n2 = Math.floor(t2 * s2 * i2), e2 = Math.floor(t2 * i2), r2 = Math.min(n2, e2);
      return Math.max(Math.floor(i2), r2);
    })(this.Yt.lu, i), this.uM >= 2) {
      Math.floor(i) % 2 != this.uM % 2 && this.uM--;
    }
    const s = this.Yt.Xs;
    this.Yt.mM && this.wM(t, s, this.Yt.lt), this.Yt.Mi && this.Qp(t, s, this.Yt.lt);
    const n = this.gM(i);
    (!this.Yt.Mi || this.uM > 2 * n) && this.MM(t, s, this.Yt.lt);
  }
  wM(t, i, s) {
    if (null === this.Yt) return;
    const { context: n, horizontalPixelRatio: e2, verticalPixelRatio: r2 } = t;
    let h2 = "", a2 = Math.min(Math.floor(e2), Math.floor(this.Yt.lu * e2));
    a2 = Math.max(Math.floor(e2), Math.min(a2, this.uM));
    const l2 = Math.floor(0.5 * a2);
    let o2 = null;
    for (let t2 = s.from; t2 < s.to; t2++) {
      const s2 = i[t2];
      s2.pr !== h2 && (n.fillStyle = s2.pr, h2 = s2.pr);
      const _2 = Math.round(Math.min(s2.ql, s2.Kl) * r2), u2 = Math.round(Math.max(s2.ql, s2.Kl) * r2), c2 = Math.round(s2.Yl * r2), d2 = Math.round(s2.jl * r2);
      let f2 = Math.round(e2 * s2._t) - l2;
      const p2 = f2 + a2 - 1;
      null !== o2 && (f2 = Math.max(o2 + 1, f2), f2 = Math.min(f2, p2));
      const v2 = p2 - f2 + 1;
      n.fillRect(f2, c2, v2, _2 - c2), n.fillRect(f2, u2 + 1, v2, d2 - u2), o2 = p2;
    }
  }
  gM(t) {
    let i = Math.floor(1 * t);
    this.uM <= 2 * i && (i = Math.floor(0.5 * (this.uM - 1)));
    const s = Math.max(Math.floor(t), i);
    return this.uM <= 2 * s ? Math.max(Math.floor(t), Math.floor(1 * t)) : s;
  }
  Qp(t, i, s) {
    if (null === this.Yt) return;
    const { context: n, horizontalPixelRatio: e2, verticalPixelRatio: r2 } = t;
    let h2 = "";
    const a2 = this.gM(e2);
    let l2 = null;
    for (let t2 = s.from; t2 < s.to; t2++) {
      const s2 = i[t2];
      s2.dr !== h2 && (n.fillStyle = s2.dr, h2 = s2.dr);
      let o2 = Math.round(s2._t * e2) - Math.floor(0.5 * this.uM);
      const _2 = o2 + this.uM - 1, u2 = Math.round(Math.min(s2.ql, s2.Kl) * r2), c2 = Math.round(Math.max(s2.ql, s2.Kl) * r2);
      if (null !== l2 && (o2 = Math.max(l2 + 1, o2), o2 = Math.min(o2, _2)), this.Yt.lu * e2 > 2 * a2) z(n, o2, u2, _2 - o2 + 1, c2 - u2 + 1, a2);
      else {
        const t3 = _2 - o2 + 1;
        n.fillRect(o2, u2, t3, c2 - u2 + 1);
      }
      l2 = _2;
    }
  }
  MM(t, i, s) {
    if (null === this.Yt) return;
    const { context: n, horizontalPixelRatio: e2, verticalPixelRatio: r2 } = t;
    let h2 = "";
    const a2 = this.gM(e2);
    for (let t2 = s.from; t2 < s.to; t2++) {
      const s2 = i[t2];
      let l2 = Math.round(Math.min(s2.ql, s2.Kl) * r2), o2 = Math.round(Math.max(s2.ql, s2.Kl) * r2), _2 = Math.round(s2._t * e2) - Math.floor(0.5 * this.uM), u2 = _2 + this.uM - 1;
      if (s2.cr !== h2) {
        const t3 = s2.cr;
        n.fillStyle = t3, h2 = t3;
      }
      this.Yt.Mi && (_2 += a2, l2 += a2, u2 -= a2, o2 -= a2), l2 > o2 || n.fillRect(_2, l2, u2 - _2 + 1, o2 - l2 + 1);
    }
  }
}
class Se extends we {
  constructor() {
    super(...arguments), this.Xw = new be();
  }
  zg(t, i, s) {
    return { ...this.vM(t, i, s), ...s.Dr(t) };
  }
  ig() {
    const t = this.Jn.N();
    this.Xw.ht({ Xs: this.qw, lu: this.Qn.At().lu(), mM: t.wickVisible, Mi: t.borderVisible, lt: this.Yw });
  }
}
const xe = { type: "Candlestick", isBuiltIn: true, defaultOptions: { upColor: "#26a69a", downColor: "#ef5350", wickVisible: true, borderVisible: true, borderColor: "#378658", borderUpColor: "#26a69a", borderDownColor: "#ef5350", wickColor: "#737375", wickUpColor: "#26a69a", wickDownColor: "#ef5350" }, Rg: (t, i) => new Se(t, i) };
class Ce extends R {
  constructor() {
    super(...arguments), this.Yt = null, this.bM = [];
  }
  ht(t) {
    this.Yt = t, this.bM = [];
  }
  et({ context: t, horizontalPixelRatio: i, verticalPixelRatio: s }) {
    if (null === this.Yt || 0 === this.Yt.ot.length || null === this.Yt.lt) return;
    this.bM.length || this.SM(i);
    const n = Math.max(1, Math.floor(s)), e2 = Math.round(this.Yt.xM * s) - Math.floor(n / 2), r2 = e2 + n;
    for (let i2 = this.Yt.lt.from; i2 < this.Yt.lt.to; i2++) {
      const h2 = this.Yt.ot[i2], a2 = this.bM[i2 - this.Yt.lt.from], l2 = Math.round(h2.ut * s);
      let o2, _2;
      t.fillStyle = h2.cr, l2 <= e2 ? (o2 = l2, _2 = r2) : (o2 = e2, _2 = l2 - Math.floor(n / 2) + n), t.fillRect(a2.Uh, o2, a2.bi - a2.Uh + 1, _2 - o2);
    }
  }
  SM(t) {
    if (null === this.Yt || 0 === this.Yt.ot.length || null === this.Yt.lt) return void (this.bM = []);
    const i = Math.ceil(this.Yt.lu * t) <= 1 ? 0 : Math.max(1, Math.floor(t)), s = Math.round(this.Yt.lu * t) - i;
    this.bM = new Array(this.Yt.lt.to - this.Yt.lt.from);
    for (let i2 = this.Yt.lt.from; i2 < this.Yt.lt.to; i2++) {
      const n2 = this.Yt.ot[i2], e2 = Math.round(n2._t * t);
      let r2, h2;
      if (s % 2) {
        const t2 = (s - 1) / 2;
        r2 = e2 - t2, h2 = e2 + t2;
      } else {
        const t2 = s / 2;
        r2 = e2 - t2, h2 = e2 + t2 - 1;
      }
      this.bM[i2 - this.Yt.lt.from] = { Uh: r2, bi: h2, CM: e2, ne: n2._t * t, wt: n2.wt };
    }
    for (let t2 = this.Yt.lt.from + 1; t2 < this.Yt.lt.to; t2++) {
      const s2 = this.bM[t2 - this.Yt.lt.from], n2 = this.bM[t2 - this.Yt.lt.from - 1];
      s2.wt === n2.wt + 1 && (s2.Uh - n2.bi !== i + 1 && (n2.CM > n2.ne ? n2.bi = s2.Uh - i - 1 : s2.Uh = n2.bi + i + 1));
    }
    let n = Math.ceil(this.Yt.lu * t);
    for (let t2 = this.Yt.lt.from; t2 < this.Yt.lt.to; t2++) {
      const i2 = this.bM[t2 - this.Yt.lt.from];
      i2.bi < i2.Uh && (i2.bi = i2.Uh);
      const s2 = i2.bi - i2.Uh + 1;
      n = Math.min(s2, n);
    }
    if (i > 0 && n < 4) for (let t2 = this.Yt.lt.from; t2 < this.Yt.lt.to; t2++) {
      const i2 = this.bM[t2 - this.Yt.lt.from];
      i2.bi - i2.Uh + 1 > n && (i2.CM > i2.ne ? i2.bi -= 1 : i2.Uh += 1);
    }
  }
}
class ye extends Fn {
  constructor() {
    super(...arguments), this.Xw = new Ce();
  }
  zg(t, i, s) {
    return { ...this.Eg(t, i), ...s.Dr(t) };
  }
  ig() {
    const t = { ot: this.qw, lu: this.Qn.At().lu(), lt: this.Yw, xM: this.Jn.Wt().Nt(this.Jn.N().base, u(this.Jn.zt()).Ft) };
    this.Xw.ht(t);
  }
}
const ke = { type: "Histogram", isBuiltIn: true, defaultOptions: { color: "#26a69a", base: 0 }, Rg: (t, i) => new ye(t, i) };
class Pe {
  constructor(t, i) {
    this.yt = t, this.yM = i, this.kM();
  }
  detach() {
    this.yt.detachPrimitive(this.yM);
  }
  getPane() {
    return this.yt;
  }
  applyOptions(t) {
    var _a2, _b;
    (_b = (_a2 = this.yM).hr) == null ? void 0 : _b.call(_a2, t);
  }
  kM() {
    this.yt.attachPrimitive(this.yM);
  }
}
const Te = { visible: true, horzAlign: "center", vertAlign: "center", lines: [] }, Re = { color: "rgba(0, 0, 0, 0.5)", fontSize: 48, fontFamily: S, fontStyle: "", text: "" };
class De {
  constructor(t) {
    this.PM = /* @__PURE__ */ new Map(), this.Yt = t;
  }
  draw(t) {
    t.useMediaCoordinateSpace(((t2) => {
      if (!this.Yt.visible) return;
      const { context: i, mediaSize: s } = t2;
      let n = 0;
      for (const t3 of this.Yt.lines) {
        if (0 === t3.text.length) continue;
        i.font = t3.P;
        const e3 = this.TM(i, t3.text);
        e3 > s.width ? t3.pu = s.width / e3 : t3.pu = 1, n += t3.lineHeight * t3.pu;
      }
      let e2 = 0;
      switch (this.Yt.vertAlign) {
        case "top":
          e2 = 0;
          break;
        case "center":
          e2 = Math.max((s.height - n) / 2, 0);
          break;
        case "bottom":
          e2 = Math.max(s.height - n, 0);
      }
      for (const t3 of this.Yt.lines) {
        i.save(), i.fillStyle = t3.color;
        let n2 = 0;
        switch (this.Yt.horzAlign) {
          case "left":
            i.textAlign = "left", n2 = t3.lineHeight / 2;
            break;
          case "center":
            i.textAlign = "center", n2 = s.width / 2;
            break;
          case "right":
            i.textAlign = "right", n2 = s.width - 1 - t3.lineHeight / 2;
        }
        i.translate(n2, e2), i.textBaseline = "top", i.font = t3.P, i.scale(t3.pu, t3.pu), i.fillText(t3.text, 0, t3.RM), i.restore(), e2 += t3.lineHeight * t3.pu;
      }
    }));
  }
  TM(t, i) {
    const s = this.DM(t.font);
    let n = s.get(i);
    return void 0 === n && (n = t.measureText(i).width, s.set(i, n)), n;
  }
  DM(t) {
    let i = this.PM.get(t);
    return void 0 === i && (i = /* @__PURE__ */ new Map(), this.PM.set(t, i)), i;
  }
}
class Ve {
  constructor(t) {
    this.ys = Be(t);
  }
  kt(t) {
    this.ys = Be(t);
  }
  renderer() {
    return new De(this.ys);
  }
}
function Ie(t) {
  return { ...t, P: x(t.fontSize, t.fontFamily, t.fontStyle), lineHeight: t.lineHeight || 1.2 * t.fontSize, RM: 0, pu: 0 };
}
function Be(t) {
  return { ...t, lines: t.lines.map(Ie) };
}
function Ae(t) {
  return { ...Re, ...t };
}
function Ee(t) {
  var _a2;
  return { ...Te, ...t, lines: ((_a2 = t.lines) == null ? void 0 : _a2.map(Ae)) ?? [] };
}
class ze {
  constructor(t) {
    this.ys = Ee(t), this.VM = [new Ve(this.ys)];
  }
  updateAllViews() {
    this.VM.forEach(((t) => t.kt(this.ys)));
  }
  paneViews() {
    return this.VM;
  }
  attached({ requestUpdate: t }) {
    this.IM = t;
  }
  detached() {
    this.IM = void 0;
  }
  hr(t) {
    this.ys = Ee({ ...this.ys, ...t }), this.IM && this.IM();
  }
}
function Le(t, i) {
  return new Pe(t, new ze(i));
}
const Oe = { alpha: 1, padding: 0 };
class Ne {
  constructor(t) {
    this.Yt = t;
  }
  draw(t) {
    t.useMediaCoordinateSpace(((t2) => {
      const i = t2.context, s = this.BM(this.Yt, t2.mediaSize);
      s && this.Yt.AM && (i.globalAlpha = this.Yt.alpha ?? 1, i.drawImage(this.Yt.AM, s._t, s.ut, s.Qi, s.$t));
    }));
  }
  BM(t, i) {
    const { maxHeight: s, maxWidth: n, EM: e2, zM: r2, padding: h2 } = t, a2 = Math.round(i.width / 2), l2 = Math.round(i.height / 2), o2 = h2 ?? 0;
    let _2 = i.width - 2 * o2, u2 = i.height - 2 * o2;
    s && (u2 = Math.min(u2, s)), n && (_2 = Math.min(_2, n));
    const c2 = _2 / r2, d2 = u2 / e2, f2 = Math.min(c2, d2), p2 = r2 * f2, v2 = e2 * f2;
    return { _t: a2 - 0.5 * p2, ut: l2 - 0.5 * v2, $t: v2, Qi: p2 };
  }
}
class We {
  constructor(t) {
    this.LM = null, this.OM = 0, this.NM = 0, this.ys = t, this.M = Fe(this.ys, this.LM, this.OM, this.NM);
  }
  WM(t) {
    void 0 !== t.FM && (this.OM = t.FM), void 0 !== t.HM && (this.NM = t.HM), void 0 !== t.UM && (this.LM = t.UM), this.kt();
  }
  $M(t) {
    this.ys = t, this.kt();
  }
  zOrder() {
    return "bottom";
  }
  kt() {
    this.M = Fe(this.ys, this.LM, this.OM, this.NM);
  }
  renderer() {
    return new Ne(this.M);
  }
}
function Fe(t, i, s, n) {
  return { ...t, AM: i, zM: s, EM: n };
}
function He(t) {
  return { ...Oe, ...t };
}
class Ue {
  constructor(t, i) {
    this.qM = null, this.YM = t, this.ys = He(i), this.VM = [new We(this.ys)];
  }
  updateAllViews() {
    this.VM.forEach(((t) => t.kt()));
  }
  paneViews() {
    return this.VM;
  }
  attached(t) {
    const { requestUpdate: i } = t;
    this.jM = i, this.qM = new Image(), this.qM.onload = () => {
      var _a2, _b;
      const t2 = ((_a2 = this.qM) == null ? void 0 : _a2.naturalHeight) ?? 1, i2 = ((_b = this.qM) == null ? void 0 : _b.naturalWidth) ?? 1;
      this.VM.forEach(((s) => s.WM({ HM: t2, FM: i2, UM: this.qM }))), this.jM && this.jM();
    }, this.qM.src = this.YM;
  }
  detached() {
    this.jM = void 0, this.qM = null;
  }
  hr(t) {
    this.ys = He({ ...this.ys, ...t }), this.KM(), this.IM && this.IM();
  }
  IM() {
    this.jM && this.jM();
  }
  KM() {
    this.VM.forEach(((t) => t.$M(this.ys)));
  }
}
function $e(t, i, s) {
  return new Pe(t, new Ue(i, s));
}
class qe {
  constructor(t, i) {
    this.Jn = t, this.ah = i, this.kM();
  }
  detach() {
    this.Jn.detachPrimitive(this.ah);
  }
  getSeries() {
    return this.Jn;
  }
  applyOptions(t) {
    this.ah && this.ah.hr && this.ah.hr(t);
  }
  kM() {
    this.Jn.attachPrimitive(this.ah);
  }
}
const Ye = { zOrder: "normal" };
function je(t, i) {
  return Jt(Math.min(Math.max(t, 12), 30) * i);
}
function Ke(t, i) {
  switch (t) {
    case "arrowDown":
    case "arrowUp":
      return je(i, 1);
    case "circle":
      return je(i, 0.8);
    case "square":
      return je(i, 0.7);
  }
}
function Xe(t) {
  return (function(t2) {
    const i = Math.ceil(t2);
    return i % 2 != 0 ? i - 1 : i;
  })(je(t, 1));
}
function Ze(t) {
  return Math.max(je(t, 0.1), 3);
}
function Ge(t, i, s) {
  return i ? t : s ? Math.ceil(t / 2) : 0;
}
function Je(t, i, s, n) {
  const e2 = (Ke("arrowUp", n) - 1) / 2 * s.XM, r2 = (Jt(n / 2) - 1) / 2 * s.XM;
  i.beginPath(), t ? (i.moveTo(s._t - e2, s.ut), i.lineTo(s._t, s.ut - e2), i.lineTo(s._t + e2, s.ut), i.lineTo(s._t + r2, s.ut), i.lineTo(s._t + r2, s.ut + e2), i.lineTo(s._t - r2, s.ut + e2), i.lineTo(s._t - r2, s.ut)) : (i.moveTo(s._t - e2, s.ut), i.lineTo(s._t, s.ut + e2), i.lineTo(s._t + e2, s.ut), i.lineTo(s._t + r2, s.ut), i.lineTo(s._t + r2, s.ut - e2), i.lineTo(s._t - r2, s.ut - e2), i.lineTo(s._t - r2, s.ut)), i.fill();
}
function Qe(t, i, s, n, e2, r2) {
  const h2 = (Ke("arrowUp", n) - 1) / 2, a2 = (Jt(n / 2) - 1) / 2;
  if (e2 >= i - a2 - 2 && e2 <= i + a2 + 2 && r2 >= (t ? s : s - h2) - 2 && r2 <= (t ? s + h2 : s) + 2) return true;
  return (() => {
    if (e2 < i - h2 - 3 || e2 > i + h2 + 3 || r2 < (t ? s - h2 - 3 : s) || r2 > (t ? s : s + h2 + 3)) return false;
    const n2 = Math.abs(e2 - i);
    return Math.abs(r2 - s) + 3 >= n2 / 2;
  })();
}
class tr {
  constructor() {
    this.Yt = null, this.On = new et(), this.W = -1, this.F = "", this.Rp = "", this.ZM = "normal";
  }
  ht(t) {
    this.Yt = t;
  }
  Nn(t, i, s) {
    this.W === t && this.F === i || (this.W = t, this.F = i, this.Rp = x(t, i), this.On.In()), this.ZM = s;
  }
  jn(t, i) {
    if (null === this.Yt || null === this.Yt.lt) return null;
    for (let s = this.Yt.lt.from; s < this.Yt.lt.to; s++) {
      const n = this.Yt.ot[s];
      if (n && sr(n, t, i)) return { zOrder: "normal", externalId: n.Kn ?? "" };
    }
    return null;
  }
  draw(t) {
    "aboveSeries" !== this.ZM && t.useBitmapCoordinateSpace(((t2) => {
      this.et(t2);
    }));
  }
  drawBackground(t) {
    "aboveSeries" === this.ZM && t.useBitmapCoordinateSpace(((t2) => {
      this.et(t2);
    }));
  }
  et({ context: t, horizontalPixelRatio: i, verticalPixelRatio: s }) {
    if (null !== this.Yt && null !== this.Yt.lt) {
      t.textBaseline = "middle", t.font = this.Rp;
      for (let n = this.Yt.lt.from; n < this.Yt.lt.to; n++) {
        const e2 = this.Yt.ot[n];
        void 0 !== e2.ri && (e2.ri.Qi = this.On.Vi(t, e2.ri.GM), e2.ri.$t = this.W, e2.ri._t = e2._t - e2.ri.Qi / 2), ir(e2, t, i, s);
      }
    }
  }
}
function ir(t, i, s, n) {
  i.fillStyle = t.R, void 0 !== t.ri && (function(t2, i2, s2, n2, e2, r2) {
    t2.save(), t2.scale(e2, r2), t2.fillText(i2, s2, n2), t2.restore();
  })(i, t.ri.GM, t.ri._t, t.ri.ut, s, n), (function(t2, i2, s2) {
    if (0 === t2.zr) return;
    switch (t2.JM) {
      case "arrowDown":
        return void Je(false, i2, s2, t2.zr);
      case "arrowUp":
        return void Je(true, i2, s2, t2.zr);
      case "circle":
        return void (function(t3, i3, s3) {
          const n2 = (Ke("circle", s3) - 1) / 2;
          t3.beginPath(), t3.arc(i3._t, i3.ut, n2 * i3.XM, 0, 2 * Math.PI, false), t3.fill();
        })(i2, s2, t2.zr);
      case "square":
        return void (function(t3, i3, s3) {
          const n2 = Ke("square", s3), e2 = (n2 - 1) * i3.XM / 2, r2 = i3._t - e2, h2 = i3.ut - e2;
          t3.fillRect(r2, h2, n2 * i3.XM, n2 * i3.XM);
        })(i2, s2, t2.zr);
    }
    t2.JM;
  })(t, i, (function(t2, i2, s2) {
    const n2 = Math.max(1, Math.floor(i2)) % 2 / 2;
    return { _t: Math.round(t2._t * i2) + n2, ut: t2.ut * s2, XM: i2 };
  })(t, s, n));
}
function sr(t, i, s) {
  return !(void 0 === t.ri || !(function(t2, i2, s2, n, e2, r2) {
    const h2 = n / 2;
    return e2 >= t2 && e2 <= t2 + s2 && r2 >= i2 - h2 && r2 <= i2 + h2;
  })(t.ri._t, t.ri.ut, t.ri.Qi, t.ri.$t, i, s)) || (function(t2, i2, s2) {
    if (0 === t2.zr) return false;
    switch (t2.JM) {
      case "arrowDown":
        return Qe(true, t2._t, t2.ut, t2.zr, i2, s2);
      case "arrowUp":
        return Qe(false, t2._t, t2.ut, t2.zr, i2, s2);
      case "circle":
        return (function(t3, i3, s3, n, e2) {
          const r2 = 2 + Ke("circle", s3) / 2, h2 = t3 - n, a2 = i3 - e2;
          return Math.sqrt(h2 * h2 + a2 * a2) <= r2;
        })(t2._t, t2.ut, t2.zr, i2, s2);
      case "square":
        return (function(t3, i3, s3, n, e2) {
          const r2 = Ke("square", s3), h2 = (r2 - 1) / 2, a2 = t3 - h2, l2 = i3 - h2;
          return n >= a2 && n <= a2 + r2 && e2 >= l2 && e2 <= l2 + r2;
        })(t2._t, t2.ut, t2.zr, i2, s2);
    }
  })(t, i, s);
}
function nr(t) {
  return "atPriceTop" === t || "atPriceBottom" === t || "atPriceMiddle" === t;
}
function er(t, i, s, n, e2, r2, h2, a2) {
  const l2 = (function(t2, i2) {
    if (nr(i2.position) && void 0 !== i2.price) return i2.price;
    if ("value" in (s2 = t2) && "number" == typeof s2.value) return t2.value;
    var s2;
    if ((function(t3) {
      return "open" in t3 && "high" in t3 && "low" in t3 && "close" in t3;
    })(t2)) {
      if ("inBar" === i2.position) return t2.close;
      if ("aboveBar" === i2.position) return t2.high;
      if ("belowBar" === i2.position) return t2.low;
    }
  })(s, i);
  if (void 0 === l2) return;
  const o2 = nr(i.position), _2 = a2.timeScale(), c2 = p(i.size) ? Math.max(i.size, 0) : 1, d2 = Xe(_2.options().barSpacing) * c2, f2 = d2 / 2;
  t.zr = d2;
  switch (i.position) {
    case "inBar":
    case "atPriceMiddle":
      return t.ut = u(h2.priceToCoordinate(l2)), void (void 0 !== t.ri && (t.ri.ut = t.ut + f2 + r2 + 0.6 * e2));
    case "aboveBar":
    case "atPriceTop": {
      const i2 = o2 ? 0 : n.QM;
      return t.ut = u(h2.priceToCoordinate(l2)) - f2 - i2, void 0 !== t.ri && (t.ri.ut = t.ut - f2 - 0.6 * e2, n.QM += 1.2 * e2), void (o2 || (n.QM += d2 + r2));
    }
    case "belowBar":
    case "atPriceBottom": {
      const i2 = o2 ? 0 : n.tb;
      return t.ut = u(h2.priceToCoordinate(l2)) + f2 + i2, void 0 !== t.ri && (t.ri.ut = t.ut + f2 + r2 + 0.6 * e2, n.tb += 1.2 * e2), void (o2 || (n.tb += d2 + r2));
    }
  }
}
class rr {
  constructor(t, i, s) {
    this.ib = [], this.xt = true, this.sb = true, this.Gt = new tr(), this.ge = t, this.gp = i, this.Yt = { ot: [], lt: null }, this.ys = s;
  }
  renderer() {
    if (!this.ge.options().visible) return null;
    this.xt && this.nb();
    const t = this.gp.options().layout;
    return this.Gt.Nn(t.fontSize, t.fontFamily, this.ys.zOrder), this.Gt.ht(this.Yt), this.Gt;
  }
  eb(t) {
    this.ib = t, this.kt("data");
  }
  kt(t) {
    this.xt = true, "data" === t && (this.sb = true);
  }
  rb(t) {
    this.xt = true, this.ys = t;
  }
  zOrder() {
    return "aboveSeries" === this.ys.zOrder ? "top" : this.ys.zOrder;
  }
  nb() {
    const t = this.gp.timeScale(), i = this.ib;
    this.sb && (this.Yt.ot = i.map(((t2) => ({ wt: t2.time, _t: 0, ut: 0, zr: 0, JM: t2.shape, R: t2.color, Kn: t2.id, hb: t2.hb, ri: void 0 }))), this.sb = false);
    const s = this.gp.options().layout;
    this.Yt.lt = null;
    const n = t.getVisibleLogicalRange();
    if (null === n) return;
    const e2 = new ki(Math.floor(n.from), Math.ceil(n.to));
    if (null === this.ge.data()[0]) return;
    if (0 === this.Yt.ot.length) return;
    let r2 = NaN;
    const h2 = Ze(t.options().barSpacing), a2 = { QM: h2, tb: h2 };
    this.Yt.lt = hn(this.Yt.ot, e2, true);
    for (let n2 = this.Yt.lt.from; n2 < this.Yt.lt.to; n2++) {
      const e3 = i[n2];
      e3.time !== r2 && (a2.QM = h2, a2.tb = h2, r2 = e3.time);
      const l2 = this.Yt.ot[n2];
      l2._t = u(t.logicalToCoordinate(e3.time)), void 0 !== e3.text && e3.text.length > 0 && (l2.ri = { GM: e3.text, _t: 0, ut: 0, Qi: 0, $t: 0 });
      const o2 = this.ge.dataByIndex(e3.time, 0);
      null !== o2 && er(l2, e3, o2, a2, s.fontSize, h2, this.ge, this.gp);
    }
    this.xt = false;
  }
}
function hr(t) {
  return { ...Ye, ...t };
}
class ar {
  constructor(t) {
    this.sh = null, this.ib = [], this.ab = [], this.lb = null, this.ge = null, this.gp = null, this.ob = true, this._b = null, this.ub = null, this.cb = null, this.fb = true, this.ys = hr(t);
  }
  attached(t) {
    this.pb(), this.gp = t.chart, this.ge = t.series, this.sh = new rr(this.ge, u(this.gp), this.ys), this.jM = t.requestUpdate, this.ge.subscribeDataChanged(((t2) => this.fg(t2))), this.fb = true, this.IM();
  }
  IM() {
    this.jM && this.jM();
  }
  detached() {
    this.ge && this.lb && this.ge.unsubscribeDataChanged(this.lb), this.gp = null, this.ge = null, this.sh = null, this.lb = null;
  }
  eb(t) {
    this.fb = true, this.ib = t, this.pb(), this.ob = true, this.ub = null, this.IM();
  }
  mb() {
    return this.ib;
  }
  paneViews() {
    return this.sh ? [this.sh] : [];
  }
  updateAllViews() {
    this.wb();
  }
  hitTest(t, i) {
    var _a2;
    return this.sh ? ((_a2 = this.sh.renderer()) == null ? void 0 : _a2.jn(t, i)) ?? null : null;
  }
  autoscaleInfo(t, i) {
    if (this.sh) {
      const t2 = this.gb();
      if (t2) return { priceRange: null, margins: t2 };
    }
    return null;
  }
  hr(t) {
    this.ys = hr({ ...this.ys, ...t }), this.IM && this.IM();
  }
  gb() {
    const t = u(this.gp).timeScale().options().barSpacing;
    if (this.ob || t !== this.cb) {
      if (this.cb = t, this.ib.length > 0) {
        const i = Ze(t), s = 1.5 * Xe(t) + 2 * i, n = this.Mb();
        this._b = { above: Ge(s, n.aboveBar, n.inBar), below: Ge(s, n.belowBar, n.inBar) };
      } else this._b = null;
      this.ob = false;
    }
    return this._b;
  }
  Mb() {
    return null === this.ub && (this.ub = this.ib.reduce(((t, i) => (t[i.position] || (t[i.position] = true), t)), { inBar: false, aboveBar: false, belowBar: false, atPriceTop: false, atPriceBottom: false, atPriceMiddle: false })), this.ub;
  }
  pb() {
    var _a2;
    if (!this.fb || !this.gp || !this.ge) return;
    const t = this.gp.timeScale(), i = (_a2 = this.ge) == null ? void 0 : _a2.data();
    if (null == t.getVisibleLogicalRange() || !this.ge || 0 === i.length) return void (this.ab = []);
    const s = t.timeToIndex(u(i[0].time), true);
    this.ab = this.ib.map(((i2, n) => {
      const e2 = t.timeToIndex(i2.time, true), r2 = e2 < s ? 1 : -1, h2 = u(this.ge).dataByIndex(e2, r2), a2 = { time: t.timeToIndex(u(h2).time, false), position: i2.position, shape: i2.shape, color: i2.color, id: i2.id, hb: n, text: i2.text, size: i2.size, price: i2.price, dw: i2.time };
      if ("atPriceTop" === i2.position || "atPriceBottom" === i2.position || "atPriceMiddle" === i2.position) {
        if (void 0 === i2.price) throw new Error(`Price is required for position ${i2.position}`);
        return { ...a2, position: i2.position, price: i2.price };
      }
      return { ...a2, position: i2.position, price: i2.price };
    })), this.fb = false;
  }
  wb(t) {
    this.sh && (this.pb(), this.sh.eb(this.ab), this.sh.rb(this.ys), this.sh.kt(t));
  }
  fg(t) {
    this.fb = true, this.IM();
  }
}
class lr extends qe {
  constructor(t, i, s) {
    super(t, i), s && this.setMarkers(s);
  }
  setMarkers(t) {
    this.ah.eb(t);
  }
  markers() {
    return this.ah.mb();
  }
}
function or(t, i, s) {
  const n = new lr(t, new ar(s ?? {}));
  return i && n.setMarkers(i), n;
}
class _r {
  constructor(t) {
    this.ib = /* @__PURE__ */ new Map(), this.bb = t;
  }
  Sb(t, i, s) {
    if (this.xb(i), void 0 !== s) {
      const n = window.setTimeout((() => {
        this.ib.delete(i), this.Cb();
      }), s), e2 = { ...t, yb: n, kb: Date.now() + s };
      this.ib.set(i, e2);
    } else this.ib.set(i, { ...t, yb: void 0, kb: void 0 });
    this.Cb();
  }
  xb(t) {
    const i = this.ib.get(t);
    i && void 0 !== i.yb && window.clearTimeout(i.yb), this.ib.delete(t), this.Cb();
  }
  Pb() {
    for (const [t] of this.ib) this.xb(t);
  }
  Tb() {
    const t = Date.now(), i = [];
    for (const [s, n] of this.ib) !n.kb || n.kb > t ? i.push({ time: n.time, sign: n.sign, value: n.value }) : this.xb(s);
    return i;
  }
  Rb(t) {
    this.bb = t;
  }
  Cb() {
    this.bb && this.bb();
  }
}
const ur = { positiveColor: "#22AB94", negativeColor: "#F7525F", updateVisibilityDuration: 5e3 };
class cr {
  constructor(t, i, s, n) {
    this.Yt = t, this.Db = i, this.Vb = s, this.Ib = n;
  }
  draw(t) {
    t.useBitmapCoordinateSpace(((t2) => {
      const i = t2.context, s = Math.max(1, Math.floor(t2.horizontalPixelRatio)) % 2 / 2, n = 4 * t2.verticalPixelRatio + s;
      this.Yt.forEach(((e2) => {
        const r2 = Math.round(e2._t * t2.horizontalPixelRatio) + s;
        i.beginPath();
        const h2 = this.Bb(e2.Ab);
        i.fillStyle = h2, i.arc(r2, e2.ut * t2.verticalPixelRatio, n, 0, 2 * Math.PI, false), i.fill(), e2.Ab && (i.strokeStyle = h2, i.lineWidth = Math.floor(2 * t2.horizontalPixelRatio), i.beginPath(), i.moveTo((e2._t - 4.7) * t2.horizontalPixelRatio + s, (e2.ut - 7 * e2.Ab) * t2.verticalPixelRatio), i.lineTo(e2._t * t2.horizontalPixelRatio + s, (e2.ut - 7 * e2.Ab - 7 * e2.Ab * 0.5) * t2.verticalPixelRatio), i.lineTo((e2._t + 4.7) * t2.horizontalPixelRatio + s, (e2.ut - 7 * e2.Ab) * t2.verticalPixelRatio), i.stroke());
      }));
    }));
  }
  Bb(t) {
    return 0 === t ? this.Db : t > 0 ? this.Ib : this.Vb;
  }
}
class dr {
  constructor(t, i, s) {
    this.Yt = [], this.ge = t, this.uh = i, this.ys = s;
  }
  kt(t) {
    this.Yt = t.map(((t2) => {
      const i = this.ge.priceToCoordinate(t2.value);
      if (null === i) return null;
      return { _t: u(this.uh.timeToCoordinate(t2.time)), ut: i, Ab: t2.sign };
    })).filter(M);
  }
  renderer() {
    const t = (function(t2, i) {
      return /* @__PURE__ */ (function(t3, i2) {
        return "Area" === i2;
      })(0, i) ? t2.lineColor : t2.color;
    })(this.ge.options(), this.ge.seriesType());
    return new cr(this.Yt, t, this.ys.negativeColor, this.ys.positiveColor);
  }
}
function fr(t, i) {
  return "Line" === i || "Area" === i;
}
class pr {
  constructor(t) {
    this.gp = void 0, this.ge = void 0, this.VM = [], this.i_ = null, this.Eb = /* @__PURE__ */ new Map(), this.zb = new _r((() => this.IM())), this.ys = { ...ur, ...t };
  }
  hr(t) {
    this.ys = { ...this.ys, ...t }, this.IM();
  }
  eb(t) {
    this.zb.Pb();
    const i = this.i_;
    i && t.forEach(((t2) => {
      this.zb.Sb(t2, i.key(t2.time));
    }));
  }
  mb() {
    return this.zb.Tb();
  }
  IM() {
    var _a2;
    (_a2 = this.jM) == null ? void 0 : _a2.call(this);
  }
  attached(t) {
    const { chart: i, series: s, requestUpdate: n, horzScaleBehavior: e2 } = t;
    this.gp = i, this.ge = s, this.i_ = e2;
    const r2 = this.ge.seriesType();
    if ("Area" !== r2 && "Line" !== r2) throw new Error("UpDownMarkersPrimitive is only supported for Area and Line series types");
    this.VM = [new dr(this.ge, this.gp.timeScale(), this.ys)], this.jM = n, this.IM();
  }
  detached() {
    this.gp = void 0, this.ge = void 0, this.jM = void 0;
  }
  Bp() {
    return _(this.gp);
  }
  Do() {
    return _(this.ge);
  }
  updateAllViews() {
    this.VM.forEach(((t) => t.kt(this.mb())));
  }
  paneViews() {
    return this.VM;
  }
  ht(t) {
    if (!this.ge) throw new Error("Primitive not attached to series");
    const i = this.ge.seriesType();
    this.Eb.clear();
    const s = this.i_;
    s && t.forEach(((t2) => {
      Fs(t2) && fr(0, i) && this.Eb.set(s.key(t2.time), t2.value);
    })), _(this.ge).setData(t);
  }
  kt(t, i) {
    if (!this.ge || !this.i_) throw new Error("Primitive not attached to series");
    const s = this.ge.seriesType(), n = this.i_.key(t.time);
    if (Ws(t) && this.Eb.delete(n), Fs(t) && fr(0, s)) {
      const i2 = this.Eb.get(n);
      i2 && this.zb.Sb({ time: t.time, value: t.value, sign: vr(t.value, i2) }, n, this.ys.updateVisibilityDuration);
    }
    _(this.ge).update(t, i);
  }
  Lb() {
    this.zb.Pb();
  }
}
function vr(t, i) {
  return t === i ? 0 : t - i > 0 ? 1 : -1;
}
class mr extends qe {
  setData(t) {
    return this.ah.ht(t);
  }
  update(t, i) {
    return this.ah.kt(t, i);
  }
  markers() {
    return this.ah.mb();
  }
  setMarkers(t) {
    return this.ah.eb(t);
  }
  clearMarkers() {
    return this.ah.Lb();
  }
}
function wr(t, i = {}) {
  return new mr(t, new pr(i));
}
const gr = { ...e, color: "#2196f3" };
function Mr() {
  return "5.0.7";
}
const LC = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  AreaSeries: ve,
  BarSeries: Me,
  BaselineSeries: de,
  CandlestickSeries: xe,
  get ColorType() {
    return Ei;
  },
  get CrosshairMode() {
    return K;
  },
  HistogramSeries: ke,
  get LastPriceAnimationMode() {
    return Bi;
  },
  LineSeries: Gn,
  get LineStyle() {
    return h;
  },
  get LineType() {
    return r;
  },
  get MismatchDirection() {
    return Pt;
  },
  get PriceLineSource() {
    return Ai;
  },
  get PriceScaleMode() {
    return pi;
  },
  get TickMarkType() {
    return zi;
  },
  get TrackingModeExitMode() {
    return Ii;
  },
  createChart: Nn,
  createChartEx: On,
  createImageWatermark: $e,
  createOptionsChart: he,
  createSeriesMarkers: or,
  createTextWatermark: Le,
  createUpDownMarkers: wr,
  createYieldCurveChart: ne,
  customSeriesDefaultOptions: gr,
  defaultHorzScaleBehavior: Wn,
  isBusinessDay: Oi,
  isUTCTimestamp: Ni,
  version: Mr
}, Symbol.toStringTag, { value: "Module" }));
const FA_VARIANTS = {
  solid: { family: "Font Awesome 7 Free", weight: "900" },
  regular: { family: "Font Awesome 7 Free", weight: "400" },
  brands: { family: "Font Awesome 7 Brands", weight: "400" }
};
let fontAwesomeReady = null;
function ensureFontAwesome() {
  if (fontAwesomeReady) return fontAwesomeReady;
  fontAwesomeReady = (async () => {
    if (!document.querySelector("link[data-fa-markers]")) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "/_content/LightWeightChart/lib/fontawesome/font-awesome-markers.css";
      link.dataset.faMarkers = "true";
      document.head.appendChild(link);
    }
    try {
      await Promise.all([
        document.fonts.load('900 16px "Font Awesome 7 Free"'),
        document.fonts.load('400 16px "Font Awesome 7 Free"'),
        document.fonts.load('400 16px "Font Awesome 7 Brands"')
      ]);
    } catch (_2) {
    }
  })();
  return fontAwesomeReady;
}
const charts = /* @__PURE__ */ new Map();
const series = /* @__PURE__ */ new Map();
const subscriptions = /* @__PURE__ */ new Map();
const dotnetRefs = /* @__PURE__ */ new Map();
function pruneNull(value) {
  if (Array.isArray(value)) return value.map(pruneNull);
  if (value && typeof value === "object") {
    const out = {};
    for (const k2 in value) {
      const v2 = value[k2];
      if (v2 === null || v2 === void 0) continue;
      out[k2] = pruneNull(v2);
    }
    return out;
  }
  return value;
}
const seriesMarkers = /* @__PURE__ */ new Map();
let resizeObserver = null;
function ensureResizeObserver() {
  if (resizeObserver) return resizeObserver;
  resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const guid = entry.target.dataset.chartGuid;
      const handle = guid ? charts.get(guid) : null;
      if (handle) {
        const { width, height } = entry.contentRect;
        handle.api.applyOptions({ width: Math.max(1, Math.floor(width)), height: Math.max(1, Math.floor(height)) });
      }
    }
  });
  return resizeObserver;
}
function resolveSeriesCtor(kind) {
  const ctor = LC[`${kind}Series`];
  if (!ctor) throw new Error(`Unknown series kind: ${kind}`);
  return ctor;
}
function createChart(guid, container, options) {
  if (!container) throw new Error("createChart: container is null");
  container.dataset.chartGuid = guid;
  const opts = Object.assign({}, options || {});
  if (opts.autoSize) {
    const rect = container.getBoundingClientRect();
    opts.width = opts.width || Math.max(1, Math.floor(rect.width));
    opts.height = opts.height || Math.max(1, Math.floor(rect.height));
    ensureResizeObserver().observe(container);
  }
  const api = Nn(container, pruneNull(opts));
  charts.set(guid, { api, container, autoSize: !!opts.autoSize });
  series.set(guid, /* @__PURE__ */ new Map());
  subscriptions.set(guid, /* @__PURE__ */ new Map());
}
function applyChartOptions(guid, options) {
  const handle = charts.get(guid);
  if (handle) handle.api.applyOptions(pruneNull(options || {}));
}
function applyTimeScaleOptions(guid, options) {
  const handle = charts.get(guid);
  if (handle) handle.api.timeScale().applyOptions(options || {});
}
function applyPriceScaleOptions(guid, scaleId, options) {
  const handle = charts.get(guid);
  if (handle) handle.api.priceScale(scaleId).applyOptions(options || {});
}
function fitContent(guid) {
  const handle = charts.get(guid);
  if (handle) handle.api.timeScale().fitContent();
}
function setVisibleRange(guid, range) {
  const handle = charts.get(guid);
  if (handle) handle.api.timeScale().setVisibleRange(range);
}
function setVisibleLogicalRange(guid, range) {
  const handle = charts.get(guid);
  if (handle) handle.api.timeScale().setVisibleLogicalRange(range);
}
function barsInLogicalRange(guid, seriesId, from, to) {
  const map = series.get(guid);
  const s = map ? map.get(seriesId) : null;
  if (!s || typeof s.barsInLogicalRange !== "function") return null;
  const info = s.barsInLogicalRange({ from, to });
  if (!info) return null;
  return {
    barsBefore: info.barsBefore,
    barsAfter: info.barsAfter
  };
}
function addSeries(guid, seriesId, kind, options, data, paneIndex) {
  const handle = charts.get(guid);
  if (!handle) throw new Error(`addSeries: no chart for guid ${guid}`);
  const ctor = resolveSeriesCtor(kind);
  const pane = typeof paneIndex === "number" && paneIndex > 0 ? paneIndex : 0;
  const s = handle.api.addSeries(ctor, options || {}, pane);
  if (Array.isArray(data) && data.length > 0) s.setData(data);
  series.get(guid).set(seriesId, s);
}
function setSeriesData(guid, seriesId, data) {
  const map = series.get(guid);
  const s = map ? map.get(seriesId) : null;
  if (s) s.setData(Array.isArray(data) ? data : []);
}
function pinPriceScale(guid, seriesId, minValue, maxValue) {
  const map = series.get(guid);
  const s = map ? map.get(seriesId) : null;
  if (!s) return;
  if (typeof s.applyOptions === "function") {
    s.applyOptions({
      autoscaleInfoProvider: () => ({
        priceRange: { minValue, maxValue },
        margins: { above: 0, below: 0 }
      })
    });
  }
}
function updateSeries(guid, seriesId, bar) {
  const map = series.get(guid);
  const s = map ? map.get(seriesId) : null;
  if (s) s.update(bar);
}
function setMarkers(guid, seriesId, markers) {
  const map = series.get(guid);
  const s = map ? map.get(seriesId) : null;
  if (!s) return;
  const arr = Array.isArray(markers) ? markers : [];
  const key = `${guid}|${seriesId}`;
  try {
    let primitive = seriesMarkers.get(key);
    if (primitive) {
      primitive.setMarkers(arr);
      return;
    }
    if (arr.length === 0) return;
    if (typeof or === "function") {
      primitive = or(s, arr);
      seriesMarkers.set(key, primitive);
      return;
    }
    if (typeof s.setMarkers === "function") s.setMarkers(arr);
  } catch (e2) {
    console.error("lightweight-charts setMarkers failed", { count: arr.length, first: arr[0], error: e2 });
  }
}
function normalizeLineStyle(value) {
  if (typeof value === "number") return value;
  const styles = h ?? { Solid: 0, Dotted: 1, Dashed: 2, LargeDashed: 3, SparseDotted: 4 };
  if (typeof value === "string") return styles[value] ?? 0;
  return 0;
}
const priceLines = /* @__PURE__ */ new Map();
function addPriceLine(guid, seriesId, lineId, options) {
  const map = series.get(guid);
  const s = map ? map.get(seriesId) : null;
  if (!s) return;
  const key = `${guid}|${seriesId}|${lineId}`;
  const existing = priceLines.get(key);
  if (existing) {
    try {
      s.removePriceLine(existing);
    } catch (_2) {
    }
    priceLines.delete(key);
  }
  const opts = { ...options || {} };
  if (opts.lineStyle !== void 0) opts.lineStyle = normalizeLineStyle(opts.lineStyle);
  const line = s.createPriceLine(opts);
  priceLines.set(key, line);
}
function removePriceLine(guid, seriesId, lineId) {
  const key = `${guid}|${seriesId}|${lineId}`;
  const line = priceLines.get(key);
  const map = series.get(guid);
  const s = map ? map.get(seriesId) : null;
  if (s && line) {
    s.removePriceLine(line);
    priceLines.delete(key);
  }
}
const lineOverBars = /* @__PURE__ */ new Map();
class LineOverBarPaneView {
  constructor() {
    __publicField(this, "_coords", []);
    __publicField(this, "_barSpacing", 6);
    __publicField(this, "_color", "#ffffff");
    __publicField(this, "_lineWidthPx", 2);
    __publicField(this, "_series");
    __publicField(this, "_chart");
    __publicField(this, "_points");
  }
  update(state) {
    this._series = state.series;
    this._chart = state.chart;
    this._points = state.points;
    this._color = state.color;
    this._lineWidthPx = state.lineWidthPx;
    this._barSpacing = state.chart.timeScale().options().barSpacing;
    const xToCoord = (t) => state.chart.timeScale().timeToCoordinate(t);
    const yToCoord = (p2) => state.series.priceToCoordinate(p2);
    this._coords = state.points.map((p2) => ({
      x: xToCoord(p2.time),
      y: yToCoord(p2.value)
    })).filter((c2) => c2.x !== null && c2.y !== null);
  }
  renderer() {
    const coords = this._coords;
    const barSpacing = this._barSpacing;
    const color = this._color;
    const lineWidthPx = this._lineWidthPx;
    return {
      draw(target) {
        target.useBitmapCoordinateSpace((scope) => {
          const ctx = scope.context;
          const hr2 = scope.horizontalPixelRatio;
          const vr2 = scope.verticalPixelRatio;
          ctx.fillStyle = color;
          const halfBar = barSpacing * 0.5 * hr2;
          const thickness = Math.max(1, Math.round(lineWidthPx * vr2));
          for (const c2 of coords) {
            const px = Math.round(c2.x * hr2);
            const py = Math.round(c2.y * vr2) - Math.floor(thickness / 2);
            ctx.fillRect(px - halfBar, py, halfBar * 2, thickness);
          }
        });
      }
    };
  }
  zOrder() {
    return "top";
  }
}
class LineOverBarPrimitive {
  constructor(initial) {
    __publicField(this, "_state");
    __publicField(this, "_view");
    this._state = initial;
    this._view = new LineOverBarPaneView();
    this._view.update(initial);
  }
  attached(param) {
    this._state.series = param.series;
    this._state.chart = param.chart;
    this._view.update(this._state);
  }
  detached() {
  }
  setData(points, color, lineWidthPx) {
    this._state.points = points;
    if (color !== void 0) this._state.color = color;
    if (lineWidthPx !== void 0) this._state.lineWidthPx = lineWidthPx;
    this._view.update(this._state);
    if (this._state.series && typeof this._state.series.attachPrimitive === "function") {
      this._state.chart.applyOptions({});
    }
  }
  updateAllViews() {
    this._view.update(this._state);
  }
  paneViews() {
    return [this._view];
  }
}
function setLineOverBarPrimitive(guid, anchorSeriesId, key, color, lineWidthPx, points) {
  const handle = charts.get(guid);
  const map = series.get(guid);
  const anchor = map ? map.get(anchorSeriesId) : null;
  if (!handle || !anchor) return;
  const mapKey = `${guid}|${key}`;
  const entry = lineOverBars.get(mapKey);
  if (entry) {
    entry.primitive.setData(points, color, lineWidthPx);
    return;
  }
  const state = {
    series: anchor,
    chart: handle.api,
    points: points || [],
    color: color || "#ffffff",
    lineWidthPx: lineWidthPx || 2
  };
  const primitive = new LineOverBarPrimitive(state);
  anchor.attachPrimitive(primitive);
  lineOverBars.set(mapKey, { primitive, anchorSeriesId });
}
const iconMarkers = /* @__PURE__ */ new Map();
class IconMarkerPaneView {
  constructor() {
    __publicField(this, "_items", []);
    __publicField(this, "_series");
    __publicField(this, "_chart");
  }
  update(state) {
    this._series = state.series;
    this._chart = state.chart;
    const ts2 = state.chart.timeScale();
    const priceMap = /* @__PURE__ */ new Map();
    const data = typeof state.series.data === "function" ? state.series.data() : [];
    for (const bar of data) priceMap.set(bar.time, bar);
    const anchorPrice = (bar, position) => {
      if (bar == null) return null;
      if (typeof bar.value === "number") return bar.value;
      if (position === "aboveBar") return bar.high;
      if (position === "belowBar") return bar.low;
      return (bar.high + bar.low) / 2;
    };
    const stackCounters = /* @__PURE__ */ new Map();
    this._items = [];
    for (const m2 of state.markers) {
      const bar = priceMap.get(m2.time);
      const price = anchorPrice(bar, m2.position);
      if (price == null) continue;
      const x2 = ts2.timeToCoordinate(m2.time);
      const y2 = state.series.priceToCoordinate(price);
      if (x2 === null || y2 === null) continue;
      const groupKey = `${m2.time}|${m2.position}`;
      const stackIndex = stackCounters.get(groupKey) || 0;
      stackCounters.set(groupKey, stackIndex + 1);
      const variant = FA_VARIANTS[m2.variant] || FA_VARIANTS.solid;
      this._items.push({
        x: x2,
        y: y2,
        size: m2.size > 0 ? m2.size : 16,
        color: m2.color || "#000000",
        family: variant.family,
        weight: variant.weight,
        glyph: String.fromCodePoint(parseInt(m2.hex, 16)),
        text: m2.text || null,
        position: m2.position,
        stackIndex
      });
    }
  }
  renderer() {
    const items = this._items;
    return {
      draw(target) {
        target.useBitmapCoordinateSpace((scope) => {
          const ctx = scope.context;
          const hr2 = scope.horizontalPixelRatio;
          const vr2 = scope.verticalPixelRatio;
          ctx.textAlign = "center";
          for (const it2 of items) {
            const px = it2.x * hr2;
            const sizePx = it2.size * vr2;
            const marginPx = 4 * vr2;
            const gapPx = 4 * vr2;
            const stackPx = it2.stackIndex * (sizePx + gapPx);
            ctx.font = `${it2.weight} ${Math.round(sizePx)}px "${it2.family}"`;
            ctx.fillStyle = it2.color;
            let glyphY;
            let labelY;
            let labelBaseline;
            if (it2.position === "aboveBar") {
              ctx.textBaseline = "bottom";
              glyphY = it2.y * vr2 - marginPx - stackPx;
              labelY = glyphY - sizePx - 2 * vr2;
              labelBaseline = "bottom";
            } else if (it2.position === "belowBar") {
              ctx.textBaseline = "top";
              glyphY = it2.y * vr2 + marginPx + stackPx;
              labelY = glyphY + sizePx + 2 * vr2;
              labelBaseline = "top";
            } else {
              ctx.textBaseline = "middle";
              glyphY = it2.y * vr2;
              labelY = glyphY + sizePx * 0.5 + 2 * vr2;
              labelBaseline = "top";
            }
            ctx.fillText(it2.glyph, px, glyphY);
            if (it2.text) {
              ctx.font = `${Math.round(11 * vr2)}px sans-serif`;
              ctx.textBaseline = labelBaseline;
              ctx.fillText(it2.text, px, labelY);
            }
          }
        });
      }
    };
  }
  zOrder() {
    return "top";
  }
}
class IconMarkerPrimitive {
  constructor(initial) {
    __publicField(this, "_state");
    __publicField(this, "_view");
    this._state = initial;
    this._view = new IconMarkerPaneView();
    this._view.update(initial);
  }
  attached(param) {
    this._state.series = param.series;
    this._state.chart = param.chart;
    this._view.update(this._state);
  }
  detached() {
  }
  setData(markers) {
    this._state.markers = markers || [];
    this._view.update(this._state);
    if (this._state.chart && typeof this._state.chart.applyOptions === "function") {
      this._state.chart.applyOptions({});
    }
  }
  updateAllViews() {
    this._view.update(this._state);
  }
  paneViews() {
    return [this._view];
  }
}
async function setIconMarkersPrimitive(guid, anchorSeriesId, key, markers) {
  const handle = charts.get(guid);
  const map = series.get(guid);
  const anchor = map ? map.get(anchorSeriesId) : null;
  if (!handle || !anchor) return;
  await ensureFontAwesome();
  const mapKey = `${guid}|${key}`;
  const entry = iconMarkers.get(mapKey);
  if (entry) {
    entry.primitive.setData(markers);
    return;
  }
  const state = {
    series: anchor,
    chart: handle.api,
    markers: markers || []
  };
  const primitive = new IconMarkerPrimitive(state);
  anchor.attachPrimitive(primitive);
  iconMarkers.set(mapKey, { primitive, anchorSeriesId });
}
function removeSeries(guid, seriesId) {
  const handle = charts.get(guid);
  const map = series.get(guid);
  const s = map ? map.get(seriesId) : null;
  if (handle && s) {
    handle.api.removeSeries(s);
    map.delete(seriesId);
    seriesMarkers.delete(`${guid}|${seriesId}`);
    for (const key of [...iconMarkers.keys()]) {
      if (iconMarkers.get(key).anchorSeriesId === seriesId && key.startsWith(`${guid}|`)) {
        iconMarkers.delete(key);
      }
    }
  }
}
function subscribe(guid, eventName, dotnetRef, subscriptionId) {
  const handle = charts.get(guid);
  if (!handle) return;
  dotnetRefs.set(`${guid}|${subscriptionId}`, dotnetRef);
  const handler = (param) => {
    try {
      dotnetRef.invokeMethodAsync("OnChartEvent", eventName, serialise(param));
    } catch (e2) {
      console.error("chart event dispatch failed", e2);
    }
  };
  let unsub = null;
  switch (eventName) {
    case "crosshairMove":
      handle.api.subscribeCrosshairMove(handler);
      unsub = () => handle.api.unsubscribeCrosshairMove(handler);
      break;
    case "click":
      handle.api.subscribeClick(handler);
      unsub = () => handle.api.unsubscribeClick(handler);
      break;
    case "visibleTimeRangeChanged":
      handle.api.timeScale().subscribeVisibleTimeRangeChange(handler);
      unsub = () => handle.api.timeScale().unsubscribeVisibleTimeRangeChange(handler);
      break;
    case "visibleLogicalRangeChanged":
      handle.api.timeScale().subscribeVisibleLogicalRangeChange(handler);
      unsub = () => handle.api.timeScale().unsubscribeVisibleLogicalRangeChange(handler);
      break;
    default:
      return;
  }
  subscriptions.get(guid).set(subscriptionId, unsub);
}
function unsubscribe(guid, subscriptionId) {
  const map = subscriptions.get(guid);
  const unsub = map ? map.get(subscriptionId) : null;
  if (unsub) {
    try {
      unsub();
    } catch (_2) {
    }
    map.delete(subscriptionId);
  }
  dotnetRefs.delete(`${guid}|${subscriptionId}`);
}
function takeScreenshot(guid) {
  const handle = charts.get(guid);
  if (!handle) return null;
  const canvas = handle.api.takeScreenshot();
  return canvas ? canvas.toDataURL("image/png") : null;
}
const disposeCallbacks = [];
function _onDispose(cb) {
  disposeCallbacks.push(cb);
}
function disposeChart(guid) {
  for (const cb of disposeCallbacks) {
    try {
      cb(guid);
    } catch (_2) {
    }
  }
  const subs = subscriptions.get(guid);
  if (subs) {
    for (const unsub of subs.values()) {
      try {
        unsub();
      } catch (_2) {
      }
    }
    subscriptions.delete(guid);
  }
  series.delete(guid);
  const handle = charts.get(guid);
  if (handle) {
    if (handle.autoSize && resizeObserver && handle.container) {
      try {
        resizeObserver.unobserve(handle.container);
      } catch (_2) {
      }
    }
    try {
      handle.api.remove();
    } catch (_2) {
    }
    charts.delete(guid);
  }
  for (const key of [...dotnetRefs.keys()]) {
    if (key.startsWith(`${guid}|`)) dotnetRefs.delete(key);
  }
  for (const key of [...priceLines.keys()]) {
    if (key.startsWith(`${guid}|`)) priceLines.delete(key);
  }
  for (const key of [...seriesMarkers.keys()]) {
    if (key.startsWith(`${guid}|`)) seriesMarkers.delete(key);
  }
  for (const key of [...iconMarkers.keys()]) {
    if (key.startsWith(`${guid}|`)) iconMarkers.delete(key);
  }
}
function serialise(param) {
  if (!param) return null;
  if (typeof param.from !== "undefined" || typeof param.to !== "undefined") {
    return {
      from: param.from ?? null,
      to: param.to ?? null
    };
  }
  const out = { time: param.time ?? null };
  if (param.point) out.point = { x: param.point.x, y: param.point.y };
  if (param.logical !== void 0) out.logical = param.logical;
  if (param.seriesData && typeof param.seriesData.forEach === "function") {
    out.seriesData = [];
    param.seriesData.forEach((value, key) => {
      out.seriesData.push({ id: key.options ? key.options().title : null, value });
    });
  }
  return out;
}
function _liveChartCount() {
  return charts.size;
}
function _liveSubscriptionCount(guid) {
  const map = subscriptions.get(guid);
  return map ? map.size : 0;
}
function _getChartHandle(guid) {
  return charts.get(guid);
}
function _getSeries(guid, seriesId) {
  const map = series.get(guid);
  return map ? map.get(seriesId) : null;
}
class DrawingManager {
  constructor() {
    __publicField(this, "_drawings", /* @__PURE__ */ new Map());
    __publicField(this, "_selectedId", null);
    __publicField(this, "_chart", null);
    __publicField(this, "_series", null);
    __publicField(this, "_container", null);
    __publicField(this, "_listeners", /* @__PURE__ */ new Map());
    __publicField(this, "_isAttached", false);
    // Interaction state
    __publicField(this, "_activeTool", null);
    __publicField(this, "_isDragging", false);
    __publicField(this, "_dragAnchorIndex", null);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleMouseUp = this.handleMouseUp.bind(this);
    this.handleClick = this.handleClick.bind(this);
  }
  // ============ Lifecycle ============
  /**
   * Attach manager to a chart and series
   */
  attach(chart, series2, container) {
    if (this._isAttached) {
      this.detach();
    }
    this._chart = chart;
    this._series = series2;
    this._container = container;
    this._isAttached = true;
    for (const drawing of this._drawings.values()) {
      drawing.attach(series2, chart, this._container ?? void 0);
    }
    chart.subscribeClick(this.handleClick);
    container.addEventListener("mousedown", this.handleMouseDown);
    container.addEventListener("mousemove", this.handleMouseMove);
    container.addEventListener("mouseup", this.handleMouseUp);
  }
  /**
   * Detach manager from chart
   */
  detach() {
    if (!this._isAttached) return;
    for (const drawing of this._drawings.values()) {
      drawing.detach();
    }
    if (this._chart) {
      this._chart.unsubscribeClick(this.handleClick);
    }
    if (this._container) {
      this._container.removeEventListener("mousedown", this.handleMouseDown);
      this._container.removeEventListener("mousemove", this.handleMouseMove);
      this._container.removeEventListener("mouseup", this.handleMouseUp);
    }
    this._chart = null;
    this._series = null;
    this._container = null;
    this._isAttached = false;
  }
  /**
   * Check if manager is attached
   */
  isAttached() {
    return this._isAttached;
  }
  // ============ Drawing Management ============
  /**
   * Add a drawing to the manager
   */
  addDrawing(drawing) {
    if (this._drawings.has(drawing.id)) {
      console.warn(`Drawing with id ${drawing.id} already exists`);
      return;
    }
    this._drawings.set(drawing.id, drawing);
    if (this._isAttached && this._series && this._chart) {
      drawing.attach(this._series, this._chart, this._container ?? void 0);
    }
    this.emit("drawing:added", { drawingId: drawing.id, drawing });
  }
  /**
   * Remove a drawing by id
   */
  removeDrawing(id) {
    const drawing = this._drawings.get(id);
    if (!drawing) return;
    if (this._selectedId === id) {
      this.deselectAll();
    }
    drawing.detach();
    this._drawings.delete(id);
    this.emit("drawing:removed", { drawingId: id });
  }
  /**
   * Get a drawing by id
   */
  getDrawing(id) {
    return this._drawings.get(id);
  }
  /**
   * Get all drawings
   */
  getAllDrawings() {
    return Array.from(this._drawings.values());
  }
  /**
   * Clear all drawings
   */
  clearAll() {
    for (const drawing of this._drawings.values()) {
      drawing.detach();
    }
    this._drawings.clear();
    this._selectedId = null;
    this.emit("drawing:cleared", {});
  }
  // ============ Selection ============
  /**
   * Select a drawing by id
   */
  selectDrawing(id) {
    const drawing = this._drawings.get(id);
    if (!drawing) return;
    if (this._selectedId && this._selectedId !== id) {
      const current = this._drawings.get(this._selectedId);
      if (current) {
        current.setState("normal");
      }
    }
    drawing.setState("selected");
    this._selectedId = id;
    this.emit("drawing:selected", { drawingId: id, drawing });
  }
  /**
   * Deselect all drawings
   */
  deselectAll() {
    if (this._selectedId) {
      const drawing = this._drawings.get(this._selectedId);
      if (drawing) {
        drawing.setState("normal");
      }
      const id = this._selectedId;
      this._selectedId = null;
      this.emit("drawing:deselected", { drawingId: id });
    }
  }
  /**
   * Get selected drawing
   */
  getSelectedDrawing() {
    if (!this._selectedId) return null;
    return this._drawings.get(this._selectedId) || null;
  }
  // ============ Tool Management ============
  /**
   * Set the active drawing tool
   */
  setActiveTool(toolType) {
    this._activeTool = toolType;
    this.emit("tool:changed", { toolType: toolType || void 0 });
  }
  /**
   * Get the active drawing tool
   */
  getActiveTool() {
    return this._activeTool;
  }
  // ============ Hit Testing ============
  /**
   * Find drawing at point
   */
  hitTest(point) {
    const viewport = this.getViewport();
    if (!viewport) return null;
    const drawings = Array.from(this._drawings.values()).reverse();
    for (const drawing of drawings) {
      if (!drawing.options.visible) continue;
      if (drawing.testHit(point, viewport)) {
        return drawing;
      }
    }
    return null;
  }
  /**
   * Find anchor at point for selected drawing
   */
  hitTestAnchor(point) {
    if (!this._selectedId) return null;
    const drawing = this._drawings.get(this._selectedId);
    if (!drawing) return null;
    const viewport = this.getViewport();
    if (!viewport) return null;
    return drawing.hitTestAnchor(point, viewport);
  }
  // ============ Event Handling ============
  handleClick(params) {
    if (!params.point) return;
    const point = { x: params.point.x, y: params.point.y };
    if (!this._activeTool) {
      const hitDrawing = this.hitTest(point);
      if (hitDrawing) {
        this.selectDrawing(hitDrawing.id);
      } else {
        this.deselectAll();
      }
    }
  }
  handleMouseDown(event) {
    const point = this.getPointFromEvent(event);
    if (!point) return;
    if (this._selectedId) {
      const anchorIndex = this.hitTestAnchor(point);
      if (anchorIndex !== null) {
        const drawing = this._drawings.get(this._selectedId);
        if (drawing && !drawing.options.locked) {
          this._isDragging = true;
          this._dragAnchorIndex = anchorIndex;
          drawing.setState("editing");
          return;
        }
      }
    }
  }
  handleMouseMove(event) {
    if (!this._isDragging || this._dragAnchorIndex === null) return;
    if (!this._selectedId) return;
    const drawing = this._drawings.get(this._selectedId);
    if (!drawing) return;
    const point = this.getPointFromEvent(event);
    if (!point) return;
    const viewport = this.getViewport();
    if (!viewport) return;
    const time = viewport.timeScale.coordinateToTime(point.x);
    const price = viewport.priceScale.coordinateToPrice(point.y);
    if (time !== null && price !== null) {
      drawing.updateAnchor(this._dragAnchorIndex, { time, price });
      this.emit("drawing:updated", { drawingId: drawing.id, drawing });
    }
  }
  handleMouseUp(_event) {
    if (this._isDragging && this._selectedId) {
      const drawing = this._drawings.get(this._selectedId);
      if (drawing) {
        drawing.setState("selected");
      }
    }
    this._isDragging = false;
    this._dragAnchorIndex = null;
  }
  getPointFromEvent(event) {
    if (!this._container) return null;
    const rect = this._container.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }
  // ============ Viewport ============
  getViewport() {
    var _a2;
    if (!this._chart || !this._series) return null;
    const timeScale = this._chart.timeScale();
    const height = ((_a2 = this._container) == null ? void 0 : _a2.clientHeight) ?? 400;
    return {
      width: timeScale.width(),
      height,
      timeScale: {
        coordinateToTime: (x2) => timeScale.coordinateToTime(x2),
        timeToCoordinate: (time) => timeScale.timeToCoordinate(time),
        logicalToCoordinate: (logical) => timeScale.logicalToCoordinate(logical)
      },
      priceScale: {
        coordinateToPrice: (y2) => this._series.coordinateToPrice(y2),
        priceToCoordinate: (price) => this._series.priceToCoordinate(price)
      }
    };
  }
  // ============ Serialization ============
  /**
   * Export all drawings as JSON
   */
  exportDrawings() {
    return this.getAllDrawings().map((d2) => d2.toJSON());
  }
  /**
   * Import drawings from JSON (requires a factory function)
   */
  importDrawings(data, factory) {
    for (const item of data) {
      const drawing = factory(item.type, item);
      if (drawing) {
        this.addDrawing(drawing);
      }
    }
  }
  // ============ Events ============
  /**
   * Subscribe to an event
   */
  on(event, callback) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, /* @__PURE__ */ new Set());
    }
    this._listeners.get(event).add(callback);
    return () => {
      var _a2;
      (_a2 = this._listeners.get(event)) == null ? void 0 : _a2.delete(callback);
    };
  }
  /**
   * Emit an event
   */
  emit(type, data) {
    const event = { type, ...data };
    const listeners = this._listeners.get(type);
    if (listeners) {
      for (const callback of listeners) {
        callback(event);
      }
    }
  }
}
const DEFAULT_DRAWING_STYLE = {
  lineColor: "#2962FF",
  lineWidth: 2,
  lineDash: [],
  fillColor: "rgba(41, 98, 255, 0.1)",
  fillOpacity: 0.1,
  showLabels: true,
  labelFont: "12px sans-serif",
  labelColor: "#2962FF"
};
class Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    __publicField(this, "id");
    __publicField(this, "_anchors", []);
    __publicField(this, "_style");
    __publicField(this, "_options");
    __publicField(this, "_state", "normal");
    __publicField(this, "_series", null);
    __publicField(this, "_chart", null);
    __publicField(this, "_container", null);
    __publicField(this, "_requestUpdateFn", null);
    this.id = id;
    this._anchors = [...anchors];
    this._style = { ...DEFAULT_DRAWING_STYLE, ...style };
    this._options = {
      visible: true,
      locked: false,
      zIndex: 0,
      extendLeft: false,
      extendRight: false,
      ...options
    };
  }
  // ============ Getters/Setters ============
  get anchors() {
    return this._anchors;
  }
  get style() {
    return this._style;
  }
  get options() {
    return this._options;
  }
  get state() {
    return this._state;
  }
  set anchors(value) {
    this._anchors = [...value];
    this.requestUpdate();
  }
  set style(value) {
    this._style = { ...value };
    this.requestUpdate();
  }
  set options(value) {
    this._options = { ...value };
    this.requestUpdate();
  }
  set state(value) {
    this._state = value;
    this.requestUpdate();
  }
  // ============ Lifecycle ============
  attach(series2, chart, container) {
    if (this._series) {
      this.detach();
    }
    this._series = series2;
    this._chart = chart;
    this._container = container ?? null;
    series2.attachPrimitive(this);
  }
  detach() {
    if (this._series) {
      this._series.detachPrimitive(this);
      this._series = null;
      this._chart = null;
      this._container = null;
      this._requestUpdateFn = null;
    }
  }
  isAttached() {
    return this._series !== null;
  }
  // ============ ISeriesPrimitive Implementation ============
  requestUpdate() {
    if (this._requestUpdateFn) {
      this._requestUpdateFn();
    }
  }
  attached(params) {
    this._chart = params.chart;
    this._series = params.series;
    this._requestUpdateFn = params.requestUpdate;
  }
  detached() {
    this._chart = null;
    this._series = null;
    this._container = null;
    this._requestUpdateFn = null;
  }
  /**
   * Optional: Provide hit testing for the primitive (lightweight-charts interface)
   */
  hitTest(x2, y2) {
    const viewport = this.getViewport();
    if (!viewport) return null;
    const point = { x: x2, y: y2 };
    const hit = this.testHit(point, viewport);
    if (hit) {
      return {
        cursorStyle: this._options.locked ? "default" : "pointer",
        externalId: this.id,
        zOrder: "normal"
      };
    }
    return null;
  }
  /**
   * Optional: Provide autoscale info
   */
  autoscaleInfo() {
    if (this._anchors.length === 0) return null;
    const prices = this._anchors.map((a2) => a2.price);
    return {
      priceRange: {
        minValue: Math.min(...prices),
        maxValue: Math.max(...prices)
      }
    };
  }
  // ============ State Management ============
  setAnchors(anchors) {
    this._anchors = [...anchors];
    this.requestUpdate();
  }
  updateAnchor(index, anchor) {
    if (index >= 0 && index < this._anchors.length) {
      this._anchors[index] = { ...anchor };
      this.requestUpdate();
    }
  }
  updateStyle(style) {
    this._style = { ...this._style, ...style };
    this.requestUpdate();
  }
  updateOptions(options) {
    this._options = { ...this._options, ...options };
    this.requestUpdate();
  }
  setState(state) {
    this._state = state;
    this.requestUpdate();
  }
  /**
   * Test if point hits an anchor control point
   */
  hitTestAnchor(point, viewport) {
    const controlPoints = this.getControlPoints(viewport);
    const threshold = 8;
    for (const cp of controlPoints) {
      const dx = point.x - cp.x;
      const dy = point.y - cp.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance <= threshold) {
        return cp.index;
      }
    }
    return null;
  }
  /**
   * Get control points for anchor manipulation
   */
  getControlPoints(viewport) {
    const points = [];
    for (let i = 0; i < this._anchors.length; i++) {
      const anchor = this._anchors[i];
      const pixel = this.anchorToPixel(anchor, viewport);
      if (pixel) {
        points.push({
          index: i,
          x: pixel.x,
          y: pixel.y,
          radius: 6
        });
      }
    }
    return points;
  }
  // ============ Coordinate Conversion ============
  anchorToPixel(anchor, viewport) {
    const x2 = viewport.timeScale.timeToCoordinate(anchor.time);
    const y2 = viewport.priceScale.priceToCoordinate(anchor.price);
    if (x2 === null || y2 === null) return null;
    return { x: x2, y: y2 };
  }
  pixelToAnchor(point, viewport) {
    const time = viewport.timeScale.coordinateToTime(point.x);
    const price = viewport.priceScale.coordinateToPrice(point.y);
    if (time === null || price === null) return null;
    return { time, price };
  }
  getViewport() {
    var _a2;
    if (!this._chart || !this._series) return null;
    const timeScale = this._chart.timeScale();
    const height = ((_a2 = this._container) == null ? void 0 : _a2.clientHeight) ?? 400;
    return {
      width: timeScale.width(),
      height,
      timeScale: {
        coordinateToTime: (x2) => timeScale.coordinateToTime(x2),
        timeToCoordinate: (time) => timeScale.timeToCoordinate(time),
        logicalToCoordinate: (logical) => timeScale.logicalToCoordinate(logical)
      },
      priceScale: {
        coordinateToPrice: (y2) => this._series.coordinateToPrice(y2),
        priceToCoordinate: (price) => this._series.priceToCoordinate(price)
      }
    };
  }
  // ============ Serialization ============
  toJSON() {
    return {
      id: this.id,
      type: this.type,
      anchors: [...this._anchors],
      style: { ...this._style },
      options: { ...this._options }
    };
  }
  fromJSON(data) {
    this._anchors = [...data.anchors];
    this._style = { ...DEFAULT_DRAWING_STYLE, ...data.style };
    this._options = { ...this._options, ...data.options };
    this.requestUpdate();
  }
}
function distanceToLineSegment(point, lineStart, lineEnd) {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) {
    const ex = point.x - lineStart.x;
    const ey = point.y - lineStart.y;
    return Math.sqrt(ex * ex + ey * ey);
  }
  let t = ((point.x - lineStart.x) * dx + (point.y - lineStart.y) * dy) / lengthSquared;
  t = Math.max(0, Math.min(1, t));
  const projectionX = lineStart.x + t * dx;
  const projectionY = lineStart.y + t * dy;
  const px = point.x - projectionX;
  const py = point.y - projectionY;
  return Math.sqrt(px * px + py * py);
}
function distanceToLine(point, lineStart, lineEnd) {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) {
    const ex = point.x - lineStart.x;
    const ey = point.y - lineStart.y;
    return Math.sqrt(ex * ex + ey * ey);
  }
  const numerator = Math.abs(
    dy * point.x - dx * point.y + lineEnd.x * lineStart.y - lineEnd.y * lineStart.x
  );
  const denominator = Math.sqrt(lengthSquared);
  return numerator / denominator;
}
function distanceBetweenPoints(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}
function extendLineToViewport(start, end, viewportWidth, viewportHeight, extendLeft, extendRight) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  let newStart = { ...start };
  let newEnd = { ...end };
  if (dx === 0) {
    if (extendLeft) newStart = { x: start.x, y: 0 };
    if (extendRight) newEnd = { x: end.x, y: viewportHeight };
    return { start: newStart, end: newEnd };
  }
  const slope = dy / dx;
  const intercept = start.y - slope * start.x;
  if (extendLeft) {
    const yAtX0 = intercept;
    if (yAtX0 >= 0 && yAtX0 <= viewportHeight) {
      newStart = { x: 0, y: yAtX0 };
    } else if (yAtX0 < 0) {
      newStart = { x: -intercept / slope, y: 0 };
    } else {
      newStart = { x: (viewportHeight - intercept) / slope, y: viewportHeight };
    }
  }
  if (extendRight) {
    const yAtXMax = slope * viewportWidth + intercept;
    if (yAtXMax >= 0 && yAtXMax <= viewportHeight) {
      newEnd = { x: viewportWidth, y: yAtXMax };
    } else if (yAtXMax < 0) {
      newEnd = { x: -intercept / slope, y: 0 };
    } else {
      newEnd = { x: (viewportHeight - intercept) / slope, y: viewportHeight };
    }
  }
  return { start: newStart, end: newEnd };
}
function getLineAngle(start, end) {
  return Math.atan2(end.y - start.y, end.x - start.x);
}
function getLineAngleDegrees(start, end) {
  return getLineAngle(start, end) * (180 / Math.PI);
}
function midpoint(p1, p2) {
  return {
    x: (p1.x + p2.x) / 2,
    y: (p1.y + p2.y) / 2
  };
}
function applyStyle(ctx, style, pixelRatio = 1) {
  ctx.strokeStyle = style.lineColor;
  ctx.lineWidth = style.lineWidth * pixelRatio;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (style.lineDash && style.lineDash.length > 0) {
    ctx.setLineDash(style.lineDash.map((d2) => d2 * pixelRatio));
  } else {
    ctx.setLineDash([]);
  }
  if (style.fillColor) {
    ctx.fillStyle = style.fillColor;
  }
}
function drawLine(ctx, start, end, pixelRatio = 1) {
  ctx.beginPath();
  ctx.moveTo(start.x * pixelRatio, start.y * pixelRatio);
  ctx.lineTo(end.x * pixelRatio, end.y * pixelRatio);
  ctx.stroke();
}
function drawDashedLine(ctx, start, end, dashPattern = [5, 5], pixelRatio = 1) {
  ctx.save();
  ctx.setLineDash(dashPattern.map((d2) => d2 * pixelRatio));
  drawLine(ctx, start, end, pixelRatio);
  ctx.restore();
}
function drawControlPoint(ctx, point, isActive = false, pixelRatio = 1, lineColor = "#2962FF") {
  const x2 = point.x * pixelRatio;
  const y2 = point.y * pixelRatio;
  const radius = 4 * pixelRatio;
  const ringWidth = 1.5 * pixelRatio;
  ctx.beginPath();
  ctx.arc(x2, y2, radius, 0, Math.PI * 2);
  ctx.fillStyle = "#131722";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x2, y2, radius - ringWidth / 2, 0, Math.PI * 2);
  ctx.strokeStyle = isActive ? "#ffffff" : lineColor;
  ctx.lineWidth = ringWidth;
  ctx.stroke();
}
function drawControlPoints(ctx, points, activeIndex = null, pixelRatio = 1, lineColor = "#2962FF") {
  for (const point of points) {
    drawControlPoint(ctx, point, point.index === activeIndex, pixelRatio, lineColor);
  }
}
function drawFilledArrowHead(ctx, from, to, size2 = 10, pixelRatio = 1) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const arrowSize = size2 * pixelRatio;
  const x2 = to.x * pixelRatio;
  const y2 = to.y * pixelRatio;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - arrowSize * Math.cos(angle - Math.PI / 6),
    y2 - arrowSize * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    x2 - arrowSize * Math.cos(angle + Math.PI / 6),
    y2 - arrowSize * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
}
function drawCircle(ctx, center, radius, fill = false, pixelRatio = 1) {
  ctx.beginPath();
  ctx.arc(
    center.x * pixelRatio,
    center.y * pixelRatio,
    radius * pixelRatio,
    0,
    Math.PI * 2
  );
  if (fill) {
    ctx.fill();
  }
  ctx.stroke();
}
function drawRect(ctx, topLeft, width, height, fill = false, pixelRatio = 1) {
  const x2 = topLeft.x * pixelRatio;
  const y2 = topLeft.y * pixelRatio;
  const w2 = width * pixelRatio;
  const h2 = height * pixelRatio;
  if (fill) {
    ctx.fillRect(x2, y2, w2, h2);
  }
  ctx.strokeRect(x2, y2, w2, h2);
}
function drawText(ctx, text, position, font = "12px sans-serif", color = "#000000", align = "left", baseline = "middle", pixelRatio = 1) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, position.x * pixelRatio, position.y * pixelRatio);
  ctx.restore();
}
function drawLabel(ctx, text, position, style = {}, pixelRatio = 1) {
  var _a2;
  const {
    font = "12px sans-serif",
    textColor = "#ffffff",
    backgroundColor = "rgba(0, 0, 0, 0.7)",
    padding = 4,
    borderRadius = 3
  } = style;
  ctx.save();
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const textWidth = metrics.width;
  const textHeight = parseInt(((_a2 = font.match(/(\d+)px/)) == null ? void 0 : _a2[1]) ?? "12");
  const x2 = position.x * pixelRatio;
  const y2 = position.y * pixelRatio;
  const pad = padding * pixelRatio;
  const radius = borderRadius * pixelRatio;
  ctx.fillStyle = backgroundColor;
  ctx.beginPath();
  ctx.roundRect(
    x2 - pad,
    y2 - textHeight / 2 - pad,
    textWidth + pad * 2,
    textHeight + pad * 2,
    radius
  );
  ctx.fill();
  ctx.fillStyle = textColor;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x2, y2);
  ctx.restore();
}
function formatPrice(price, precision) {
  if (precision !== void 0) return price.toFixed(precision);
  const abs = Math.abs(price);
  if (abs === 0 || abs >= 1) return price.toFixed(2);
  if (abs >= 0.01) return price.toFixed(4);
  if (abs >= 1e-4) return price.toFixed(6);
  return price.toFixed(8);
}
class DrawingPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new DrawingPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class DrawingPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    const geometries = this._drawing.computeGeometry(viewport);
    applyStyle(ctx, this._drawing.style, pixelRatio);
    for (const geometry of geometries) {
      this.renderGeometry(ctx, geometry, viewport, pixelRatio);
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing" || state === "hovered") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio, this._drawing.style.lineColor);
    }
  }
  renderGeometry(ctx, geometry, viewport, pixelRatio) {
    switch (geometry.type) {
      case "line":
        this.renderLine(ctx, geometry, viewport, pixelRatio);
        break;
      case "arc":
        this.renderArc(ctx, geometry, pixelRatio);
        break;
      case "rectangle":
        this.renderRectangle(ctx, geometry, pixelRatio);
        break;
      case "polygon":
        this.renderPolygon(ctx, geometry, pixelRatio);
        break;
      case "text":
        this.renderText(ctx, geometry, pixelRatio);
        break;
    }
  }
  renderLine(ctx, line, viewport, pixelRatio) {
    let start = line.start;
    let end = line.end;
    if (line.extendLeft || line.extendRight) {
      const extended = extendLineToViewport(
        start,
        end,
        viewport.width,
        viewport.height,
        line.extendLeft ?? false,
        line.extendRight ?? false
      );
      start = extended.start;
      end = extended.end;
    }
    drawLine(ctx, start, end, pixelRatio);
  }
  renderArc(ctx, arc, pixelRatio) {
    ctx.beginPath();
    ctx.arc(
      arc.center.x * pixelRatio,
      arc.center.y * pixelRatio,
      arc.radius * pixelRatio,
      arc.startAngle,
      arc.endAngle,
      arc.counterClockwise
    );
    ctx.stroke();
  }
  renderRectangle(ctx, rect, pixelRatio) {
    const x2 = rect.topLeft.x * pixelRatio;
    const y2 = rect.topLeft.y * pixelRatio;
    const w2 = rect.width * pixelRatio;
    const h2 = rect.height * pixelRatio;
    if (rect.rotation) {
      ctx.save();
      ctx.translate(x2 + w2 / 2, y2 + h2 / 2);
      ctx.rotate(rect.rotation);
      ctx.strokeRect(-w2 / 2, -h2 / 2, w2, h2);
      ctx.restore();
    } else {
      ctx.strokeRect(x2, y2, w2, h2);
    }
  }
  renderPolygon(ctx, polygon, pixelRatio) {
    if (polygon.points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(polygon.points[0].x * pixelRatio, polygon.points[0].y * pixelRatio);
    for (let i = 1; i < polygon.points.length; i++) {
      ctx.lineTo(polygon.points[i].x * pixelRatio, polygon.points[i].y * pixelRatio);
    }
    if (polygon.closed) {
      ctx.closePath();
      ctx.fill();
    }
    ctx.stroke();
  }
  renderText(ctx, text, pixelRatio) {
    ctx.save();
    if (text.font) ctx.font = text.font;
    if (text.color) ctx.fillStyle = text.color;
    if (text.align) ctx.textAlign = text.align;
    if (text.baseline) ctx.textBaseline = text.baseline;
    const x2 = text.position.x * pixelRatio;
    const y2 = text.position.y * pixelRatio;
    if (text.rotation) {
      ctx.translate(x2, y2);
      ctx.rotate(text.rotation);
      ctx.fillText(text.text, 0, 0);
    } else {
      ctx.fillText(text.text, x2, y2);
    }
    ctx.restore();
  }
}
const _BaseLine = class _BaseLine extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    super(id, anchors, style, options);
  }
  // ============ Validation ============
  isValid() {
    return this._anchors.length >= _BaseLine.REQUIRED_ANCHORS;
  }
  // ============ Pane Views ============
  paneViews() {
    return [new DrawingPaneView(this)];
  }
  // ============ Geometry ============
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const start = this.anchorToPixel(this._anchors[0], viewport);
    const end = this.anchorToPixel(this._anchors[1], viewport);
    if (!start || !end) return [];
    const lineGeometry = {
      type: "line",
      start,
      end,
      extendLeft: this._options.extendLeft,
      extendRight: this._options.extendRight
    };
    return [lineGeometry];
  }
  // ============ Hit Testing ============
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const start = this.anchorToPixel(this._anchors[0], viewport);
    const end = this.anchorToPixel(this._anchors[1], viewport);
    if (!start || !end) return false;
    const isExtended = this._options.extendLeft || this._options.extendRight;
    let distance;
    if (isExtended) {
      distance = distanceToLine(point, start, end);
    } else {
      distance = distanceToLineSegment(point, start, end);
    }
    return distance <= _BaseLine.HIT_THRESHOLD;
  }
  // ============ Utility Methods ============
  /**
   * Convert a Time value to epoch seconds.
   * Handles numeric timestamps, "YYYY-MM-DD" strings, and BusinessDay objects.
   */
  static timeToSeconds(time) {
    if (typeof time === "number") return time;
    if (typeof time === "string") return new Date(time).getTime() / 1e3;
    if (typeof time === "object" && time !== null && "year" in time) {
      return new Date(time.year, time.month - 1, time.day).getTime() / 1e3;
    }
    return NaN;
  }
  /**
   * Get the angle of the line in degrees
   */
  getAngle() {
    if (!this.isValid()) return 0;
    const dx = this._anchors[1].price - this._anchors[0].price;
    const dt2 = _BaseLine.timeToSeconds(this._anchors[1].time) - _BaseLine.timeToSeconds(this._anchors[0].time);
    return Math.atan2(dx, dt2) * (180 / Math.PI);
  }
  /**
   * Get the price change between anchors
   */
  getPriceChange() {
    if (!this.isValid()) return { absolute: 0, percentage: 0 };
    const startPrice = this._anchors[0].price;
    const endPrice = this._anchors[1].price;
    const absolute = endPrice - startPrice;
    const percentage = startPrice !== 0 ? absolute / startPrice * 100 : 0;
    return { absolute, percentage };
  }
  /**
   * Get the time span between anchors in bars (calendar days)
   */
  getTimeSpan() {
    if (!this.isValid()) return 0;
    const t0 = _BaseLine.timeToSeconds(this._anchors[0].time);
    const t1 = _BaseLine.timeToSeconds(this._anchors[1].time);
    return Math.round(Math.abs(t1 - t0) / 86400);
  }
};
__publicField(_BaseLine, "HIT_THRESHOLD", 5);
// pixels
__publicField(_BaseLine, "REQUIRED_ANCHORS", 2);
let BaseLine = _BaseLine;
class TrendLinePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new TrendLinePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class TrendLinePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const start = this._drawing.anchorToPixel(anchors[0], viewport);
    const end = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!start || !end) return;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    this.renderLine(ctx, start, end, viewport, pixelRatio);
    this.renderLabels(ctx, start, end, pixelRatio);
    const state = this._drawing.state;
    if (state === "selected" || state === "editing" || state === "hovered") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio, this._drawing.style.lineColor);
    }
  }
  renderLine(ctx, start, end, viewport, pixelRatio) {
    let drawStart = start;
    let drawEnd = end;
    const options = this._drawing.options;
    if (options.extendLeft || options.extendRight) {
      const extended = extendLineToViewport(
        start,
        end,
        viewport.width,
        viewport.height,
        options.extendLeft ?? false,
        options.extendRight ?? false
      );
      drawStart = extended.start;
      drawEnd = extended.end;
    }
    drawLine(ctx, drawStart, drawEnd, pixelRatio);
  }
  renderLabels(ctx, start, end, pixelRatio) {
    const options = this._drawing.trendLineOptions;
    if (!options.showAngle && !options.showPriceChange && !options.showPercentChange && !options.showBars) {
      return;
    }
    const labelParts = [];
    if (options.showAngle) {
      const angle = getLineAngleDegrees(start, end);
      labelParts.push(`${angle.toFixed(1)}°`);
    }
    if (options.showPriceChange) {
      const { absolute } = this._drawing.getPriceChange();
      const sign = absolute >= 0 ? "+" : "";
      labelParts.push(`${sign}${formatPrice(absolute)}`);
    }
    if (options.showPercentChange) {
      const { percentage } = this._drawing.getPriceChange();
      const sign = percentage >= 0 ? "+" : "";
      labelParts.push(`${sign}${percentage.toFixed(2)}%`);
    }
    if (options.showBars) {
      const bars = this._drawing.getTimeSpan();
      labelParts.push(`${bars} bars`);
    }
    if (labelParts.length === 0) return;
    const labelPosition = midpoint(start, end);
    const offset = 20;
    const goesUp = end.y < start.y;
    const labelY = goesUp ? labelPosition.y - offset : labelPosition.y + offset;
    const text = labelParts.join(" | ");
    drawLabel(
      ctx,
      text,
      { x: labelPosition.x, y: labelY },
      {
        font: this._drawing.style.labelFont || "12px sans-serif",
        textColor: "#ffffff",
        backgroundColor: this._drawing.style.lineColor + "CC",
        padding: 4,
        borderRadius: 3
      },
      pixelRatio
    );
  }
}
class TrendLine extends BaseLine {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showAngle, showPriceChange, showPercentChange, showBars, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "trend-line");
    __publicField(this, "_trendLineOptions");
    this._trendLineOptions = {
      ...this._options,
      showAngle: showAngle ?? false,
      showPriceChange: showPriceChange ?? false,
      showPercentChange: showPercentChange ?? false,
      showBars: showBars ?? false
    };
  }
  // ============ Getters/Setters ============
  get trendLineOptions() {
    return this._trendLineOptions;
  }
  setTrendLineOptions(options) {
    this._trendLineOptions = { ...this._trendLineOptions, ...options };
    this.requestUpdate();
  }
  // ============ Pane Views ============
  paneViews() {
    return [new TrendLinePaneView(this)];
  }
  // ============ Geometry ============
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const start = this.anchorToPixel(this._anchors[0], viewport);
    const end = this.anchorToPixel(this._anchors[1], viewport);
    if (!start || !end) return [];
    const geometries = [];
    const lineGeometry = {
      type: "line",
      start,
      end,
      extendLeft: this._options.extendLeft,
      extendRight: this._options.extendRight
    };
    geometries.push(lineGeometry);
    if (this._trendLineOptions.showAngle || this._trendLineOptions.showPriceChange || this._trendLineOptions.showPercentChange || this._trendLineOptions.showBars) {
      const labelGeometries = this.computeLabelGeometry(start, end);
      geometries.push(...labelGeometries);
    }
    return geometries;
  }
  computeLabelGeometry(start, end) {
    const labels = [];
    const labelPosition = midpoint(start, end);
    const offset = 15;
    const labelParts = [];
    if (this._trendLineOptions.showAngle) {
      const angle = getLineAngleDegrees(start, end);
      labelParts.push(`${angle.toFixed(1)}°`);
    }
    if (this._trendLineOptions.showPriceChange) {
      const { absolute } = this.getPriceChange();
      const sign = absolute >= 0 ? "+" : "";
      labelParts.push(`${sign}${formatPrice(absolute)}`);
    }
    if (this._trendLineOptions.showPercentChange) {
      const { percentage } = this.getPriceChange();
      const sign = percentage >= 0 ? "+" : "";
      labelParts.push(`${sign}${percentage.toFixed(2)}%`);
    }
    if (this._trendLineOptions.showBars) {
      const bars = this.getTimeSpan();
      labelParts.push(`${bars} bars`);
    }
    if (labelParts.length > 0) {
      labels.push({
        type: "text",
        position: { x: labelPosition.x, y: labelPosition.y - offset },
        text: labelParts.join(" | "),
        font: this._style.labelFont,
        color: this._style.labelColor,
        align: "center",
        baseline: "bottom"
      });
    }
    return labels;
  }
  // ============ Clone ============
  clone(newId) {
    return new TrendLine(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._trendLineOptions }
    );
  }
  // ============ Serialization ============
  toJSON() {
    const base = super.toJSON();
    return {
      ...base,
      options: { ...this._trendLineOptions }
    };
  }
  fromJSON(data) {
    super.fromJSON(data);
    if (data.options) {
      this._trendLineOptions = { ...this._trendLineOptions, ...data.options };
    }
  }
  // ============ Static Factory ============
  static create(id, startAnchor, endAnchor, style, options) {
    return new TrendLine(id, [startAnchor, endAnchor], style, options);
  }
}
class HorizontalLinePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new HorizontalLinePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class HorizontalLinePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const y2 = viewport.priceScale.priceToCoordinate(anchor.price);
    if (y2 === null) return;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const start = { x: 0, y: y2 };
    const end = { x: viewport.width, y: y2 };
    drawLine(ctx, start, end, pixelRatio);
    const options = this._drawing.horizontalLineOptions;
    if (options.showPrice) {
      const priceText = options.labelText || formatPrice(anchor.price);
      drawLabel(
        ctx,
        priceText,
        { x: viewport.width - 10, y: y2 },
        {
          font: this._drawing.style.labelFont || "12px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "CC",
          padding: 4,
          borderRadius: 3
        },
        pixelRatio
      );
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _HorizontalLine = class _HorizontalLine extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showPrice, showLabel, labelText, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "horizontal-line");
    __publicField(this, "_horizontalLineOptions");
    this._horizontalLineOptions = {
      ...this._options,
      showPrice: showPrice ?? true,
      showLabel: showLabel ?? false,
      labelText: labelText ?? ""
    };
  }
  get horizontalLineOptions() {
    return this._horizontalLineOptions;
  }
  setHorizontalLineOptions(options) {
    this._horizontalLineOptions = { ...this._horizontalLineOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _HorizontalLine.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new HorizontalLinePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const anchor = this._anchors[0];
    const y2 = viewport.priceScale.priceToCoordinate(anchor.price);
    if (y2 === null) return [];
    const geometries = [];
    const lineGeometry = {
      type: "line",
      start: { x: 0, y: y2 },
      end: { x: viewport.width, y: y2 }
    };
    geometries.push(lineGeometry);
    if (this._horizontalLineOptions.showPrice) {
      const priceText = formatPrice(anchor.price);
      geometries.push({
        type: "text",
        position: { x: viewport.width - 5, y: y2 - 10 },
        text: priceText,
        align: "right",
        baseline: "bottom",
        color: this._style.labelColor,
        font: this._style.labelFont
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const anchor = this._anchors[0];
    const y2 = viewport.priceScale.priceToCoordinate(anchor.price);
    if (y2 === null) return false;
    return Math.abs(point.y - y2) <= _HorizontalLine.HIT_THRESHOLD;
  }
  clone(newId) {
    return new _HorizontalLine(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._horizontalLineOptions }
    );
  }
  static create(id, price, time, style, options) {
    return new _HorizontalLine(id, [{ time, price }], style, options);
  }
};
__publicField(_HorizontalLine, "REQUIRED_ANCHORS", 1);
__publicField(_HorizontalLine, "HIT_THRESHOLD", 5);
let HorizontalLine = _HorizontalLine;
class VerticalLinePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new VerticalLinePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class VerticalLinePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const x2 = viewport.timeScale.timeToCoordinate(anchor.time);
    if (x2 === null) return;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const start = { x: x2, y: 0 };
    const end = { x: x2, y: viewport.height };
    drawLine(ctx, start, end, pixelRatio);
    const options = this._drawing.verticalLineOptions;
    if (options.showTime) {
      const timeText = options.labelText || String(anchor.time);
      drawLabel(
        ctx,
        timeText,
        { x: x2, y: viewport.height - 10 },
        {
          font: this._drawing.style.labelFont || "12px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "CC",
          padding: 4,
          borderRadius: 3
        },
        pixelRatio
      );
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _VerticalLine = class _VerticalLine extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showTime, showLabel, labelText, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "vertical-line");
    __publicField(this, "_verticalLineOptions");
    this._verticalLineOptions = {
      ...this._options,
      showTime: showTime ?? true,
      showLabel: showLabel ?? false,
      labelText: labelText ?? ""
    };
  }
  get verticalLineOptions() {
    return this._verticalLineOptions;
  }
  setVerticalLineOptions(options) {
    this._verticalLineOptions = { ...this._verticalLineOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _VerticalLine.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new VerticalLinePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const anchor = this._anchors[0];
    const x2 = viewport.timeScale.timeToCoordinate(anchor.time);
    if (x2 === null) return [];
    const geometries = [];
    const lineGeometry = {
      type: "line",
      start: { x: x2, y: 0 },
      end: { x: x2, y: viewport.height }
    };
    geometries.push(lineGeometry);
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const anchor = this._anchors[0];
    const x2 = viewport.timeScale.timeToCoordinate(anchor.time);
    if (x2 === null) return false;
    return Math.abs(point.x - x2) <= _VerticalLine.HIT_THRESHOLD;
  }
  clone(newId) {
    return new _VerticalLine(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._verticalLineOptions }
    );
  }
  static create(id, time, price, style, options) {
    return new _VerticalLine(id, [{ time, price }], style, options);
  }
};
__publicField(_VerticalLine, "REQUIRED_ANCHORS", 1);
__publicField(_VerticalLine, "HIT_THRESHOLD", 5);
let VerticalLine = _VerticalLine;
class RayPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new RayPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class RayPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const start = this._drawing.anchorToPixel(anchors[0], viewport);
    const end = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!start || !end) return;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const extended = extendLineToViewport(
      start,
      end,
      viewport.width,
      viewport.height,
      false,
      true
    );
    drawLine(ctx, start, extended.end, pixelRatio);
    if (this._drawing.rayOptions.showAngle) {
      const angle = getLineAngleDegrees(start, end);
      const labelPos = midpoint(start, end);
      drawLabel(
        ctx,
        `${angle.toFixed(1)}°`,
        { x: labelPos.x, y: labelPos.y - 15 },
        {
          font: this._drawing.style.labelFont || "12px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "CC",
          padding: 4,
          borderRadius: 3
        },
        pixelRatio
      );
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
class Ray extends BaseLine {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showAngle, ...baseOptions } = options;
    super(id, anchors, style, { ...baseOptions, extendRight: true });
    __publicField(this, "type", "ray");
    __publicField(this, "_rayOptions");
    this._rayOptions = {
      ...this._options,
      showAngle: showAngle ?? false
    };
  }
  get rayOptions() {
    return this._rayOptions;
  }
  setRayOptions(options) {
    this._rayOptions = { ...this._rayOptions, ...options };
    this.requestUpdate();
  }
  paneViews() {
    return [new RayPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const start = this.anchorToPixel(this._anchors[0], viewport);
    const end = this.anchorToPixel(this._anchors[1], viewport);
    if (!start || !end) return [];
    const lineGeometry = {
      type: "line",
      start,
      end,
      extendLeft: false,
      extendRight: true
      // Always extend right for ray
    };
    return [lineGeometry];
  }
  clone(newId) {
    return new Ray(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._rayOptions }
    );
  }
  static create(id, startAnchor, endAnchor, style, options) {
    return new Ray(id, [startAnchor, endAnchor], style, options);
  }
}
class ArrowPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new ArrowPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class ArrowPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const start = this._drawing.anchorToPixel(anchors[0], viewport);
    const end = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!start || !end) return;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    drawLine(ctx, start, end, pixelRatio);
    ctx.fillStyle = this._drawing.style.lineColor;
    const arrowSize = this._drawing.arrowOptions.arrowSize ?? 12;
    drawFilledArrowHead(ctx, start, end, arrowSize, pixelRatio);
    if (this._drawing.arrowOptions.showBothEnds) {
      drawFilledArrowHead(ctx, end, start, arrowSize, pixelRatio);
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
class Arrow extends BaseLine {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { arrowSize, showBothEnds, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "arrow");
    __publicField(this, "_arrowOptions");
    this._arrowOptions = {
      ...this._options,
      arrowSize: arrowSize ?? 12,
      showBothEnds: showBothEnds ?? false
    };
  }
  get arrowOptions() {
    return this._arrowOptions;
  }
  setArrowOptions(options) {
    this._arrowOptions = { ...this._arrowOptions, ...options };
    this.requestUpdate();
  }
  paneViews() {
    return [new ArrowPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const start = this.anchorToPixel(this._anchors[0], viewport);
    const end = this.anchorToPixel(this._anchors[1], viewport);
    if (!start || !end) return [];
    const lineGeometry = {
      type: "line",
      start,
      end
    };
    return [lineGeometry];
  }
  clone(newId) {
    return new Arrow(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._arrowOptions }
    );
  }
  static create(id, startAnchor, endAnchor, style, options) {
    return new Arrow(id, [startAnchor, endAnchor], style, options);
  }
}
class ExtendedLinePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new ExtendedLinePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class ExtendedLinePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const start = this._drawing.anchorToPixel(anchors[0], viewport);
    const end = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!start || !end) return;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const extended = extendLineToViewport(
      start,
      end,
      viewport.width,
      viewport.height,
      true,
      true
    );
    drawLine(ctx, extended.start, extended.end, pixelRatio);
    if (this._drawing.extendedLineOptions.showAngle) {
      const angle = getLineAngleDegrees(start, end);
      const labelPos = midpoint(start, end);
      drawLabel(
        ctx,
        `${angle.toFixed(1)}°`,
        { x: labelPos.x, y: labelPos.y - 15 },
        {
          font: this._drawing.style.labelFont || "12px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "CC",
          padding: 4,
          borderRadius: 3
        },
        pixelRatio
      );
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
class ExtendedLine extends BaseLine {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showAngle, ...baseOptions } = options;
    super(id, anchors, style, { ...baseOptions, extendLeft: true, extendRight: true });
    __publicField(this, "type", "extended-line");
    __publicField(this, "_extendedLineOptions");
    this._extendedLineOptions = {
      ...this._options,
      showAngle: showAngle ?? false
    };
  }
  get extendedLineOptions() {
    return this._extendedLineOptions;
  }
  setExtendedLineOptions(options) {
    this._extendedLineOptions = { ...this._extendedLineOptions, ...options };
    this.requestUpdate();
  }
  paneViews() {
    return [new ExtendedLinePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const start = this.anchorToPixel(this._anchors[0], viewport);
    const end = this.anchorToPixel(this._anchors[1], viewport);
    if (!start || !end) return [];
    const lineGeometry = {
      type: "line",
      start,
      end,
      extendLeft: true,
      extendRight: true
    };
    return [lineGeometry];
  }
  clone(newId) {
    return new ExtendedLine(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._extendedLineOptions }
    );
  }
  static create(id, startAnchor, endAnchor, style, options) {
    return new ExtendedLine(id, [startAnchor, endAnchor], style, options);
  }
}
class CrossLinePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new CrossLinePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class CrossLinePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const x2 = viewport.timeScale.timeToCoordinate(anchor.time);
    const y2 = viewport.priceScale.priceToCoordinate(anchor.price);
    if (x2 === null || y2 === null) return;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    drawLine(ctx, { x: 0, y: y2 }, { x: viewport.width, y: y2 }, pixelRatio);
    drawLine(ctx, { x: x2, y: 0 }, { x: x2, y: viewport.height }, pixelRatio);
    const options = this._drawing.crossLineOptions;
    if (options.showPrice) {
      drawLabel(
        ctx,
        formatPrice(anchor.price),
        { x: viewport.width - 10, y: y2 },
        {
          font: this._drawing.style.labelFont || "12px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "CC",
          padding: 4,
          borderRadius: 3
        },
        pixelRatio
      );
    }
    if (options.showTime) {
      drawLabel(
        ctx,
        String(anchor.time),
        { x: x2, y: viewport.height - 10 },
        {
          font: this._drawing.style.labelFont || "12px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "CC",
          padding: 4,
          borderRadius: 3
        },
        pixelRatio
      );
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _CrossLine = class _CrossLine extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showPrice, showTime, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "cross-line");
    __publicField(this, "_crossLineOptions");
    this._crossLineOptions = {
      ...this._options,
      showPrice: showPrice ?? true,
      showTime: showTime ?? true
    };
  }
  get crossLineOptions() {
    return this._crossLineOptions;
  }
  setCrossLineOptions(options) {
    this._crossLineOptions = { ...this._crossLineOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _CrossLine.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new CrossLinePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const anchor = this._anchors[0];
    const x2 = viewport.timeScale.timeToCoordinate(anchor.time);
    const y2 = viewport.priceScale.priceToCoordinate(anchor.price);
    if (x2 === null || y2 === null) return [];
    const geometries = [];
    geometries.push({
      type: "line",
      start: { x: 0, y: y2 },
      end: { x: viewport.width, y: y2 }
    });
    geometries.push({
      type: "line",
      start: { x: x2, y: 0 },
      end: { x: x2, y: viewport.height }
    });
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const anchor = this._anchors[0];
    const x2 = viewport.timeScale.timeToCoordinate(anchor.time);
    const y2 = viewport.priceScale.priceToCoordinate(anchor.price);
    if (x2 === null || y2 === null) return false;
    return Math.abs(point.x - x2) <= _CrossLine.HIT_THRESHOLD || Math.abs(point.y - y2) <= _CrossLine.HIT_THRESHOLD;
  }
  clone(newId) {
    return new _CrossLine(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._crossLineOptions }
    );
  }
  static create(id, anchor, style, options) {
    return new _CrossLine(id, [anchor], style, options);
  }
};
__publicField(_CrossLine, "REQUIRED_ANCHORS", 1);
__publicField(_CrossLine, "HIT_THRESHOLD", 5);
let CrossLine = _CrossLine;
class InfoLinePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new InfoLinePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class InfoLinePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const start = this._drawing.anchorToPixel(anchors[0], viewport);
    const end = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!start || !end) return;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    drawLine(ctx, start, end, pixelRatio);
    ctx.fillStyle = this._drawing.style.lineColor;
    ctx.beginPath();
    ctx.arc(start.x * pixelRatio, start.y * pixelRatio, 4 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(end.x * pixelRatio, end.y * pixelRatio, 4 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    const options = this._drawing.infoLineOptions;
    const labelParts = [];
    if (options.showDistance) {
      const distance = distanceBetweenPoints(start, end);
      labelParts.push(`${distance.toFixed(0)}px`);
    }
    if (options.showAngle) {
      const angle = getLineAngleDegrees(start, end);
      labelParts.push(`${angle.toFixed(1)}°`);
    }
    if (options.showPriceChange) {
      const priceChange = this._drawing.getPriceChange();
      const sign = priceChange.absolute >= 0 ? "+" : "";
      labelParts.push(`${sign}${formatPrice(priceChange.absolute)}`);
    }
    if (options.showPercentChange) {
      const priceChange = this._drawing.getPriceChange();
      const sign = priceChange.percentage >= 0 ? "+" : "";
      labelParts.push(`${sign}${priceChange.percentage.toFixed(2)}%`);
    }
    if (options.showBars) {
      const bars = this._drawing.getTimeSpan();
      labelParts.push(`${bars} bars`);
    }
    if (labelParts.length > 0) {
      const labelPos = midpoint(start, end);
      drawLabel(
        ctx,
        labelParts.join(" | "),
        { x: labelPos.x, y: labelPos.y - 20 },
        {
          font: this._drawing.style.labelFont || "11px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "DD",
          padding: 6,
          borderRadius: 4
        },
        pixelRatio
      );
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
class InfoLine extends BaseLine {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showDistance, showAngle, showPriceChange, showPercentChange, showBars, showTime, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "info-line");
    __publicField(this, "_infoLineOptions");
    this._infoLineOptions = {
      ...this._options,
      showDistance: showDistance ?? true,
      showAngle: showAngle ?? true,
      showPriceChange: showPriceChange ?? true,
      showPercentChange: showPercentChange ?? true,
      showBars: showBars ?? true,
      showTime: showTime ?? false
    };
  }
  get infoLineOptions() {
    return this._infoLineOptions;
  }
  setInfoLineOptions(options) {
    this._infoLineOptions = { ...this._infoLineOptions, ...options };
    this.requestUpdate();
  }
  paneViews() {
    return [new InfoLinePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const start = this.anchorToPixel(this._anchors[0], viewport);
    const end = this.anchorToPixel(this._anchors[1], viewport);
    if (!start || !end) return [];
    const geometries = [];
    const lineGeometry = {
      type: "line",
      start,
      end
    };
    geometries.push(lineGeometry);
    const labelGeometries = this.computeLabelGeometry(start, end);
    geometries.push(...labelGeometries);
    return geometries;
  }
  computeLabelGeometry(start, end) {
    const labels = [];
    const labelPosition = midpoint(start, end);
    const offset = 20;
    const labelParts = [];
    if (this._infoLineOptions.showDistance) {
      const distance = distanceBetweenPoints(start, end);
      labelParts.push(`${distance.toFixed(0)}px`);
    }
    if (this._infoLineOptions.showAngle) {
      const angle = getLineAngleDegrees(start, end);
      labelParts.push(`${angle.toFixed(1)}°`);
    }
    if (this._infoLineOptions.showPriceChange) {
      const { absolute } = this.getPriceChange();
      const sign = absolute >= 0 ? "+" : "";
      labelParts.push(`${sign}${formatPrice(absolute)}`);
    }
    if (this._infoLineOptions.showPercentChange) {
      const { percentage } = this.getPriceChange();
      const sign = percentage >= 0 ? "+" : "";
      labelParts.push(`${sign}${percentage.toFixed(2)}%`);
    }
    if (this._infoLineOptions.showBars) {
      const bars = this.getTimeSpan();
      labelParts.push(`${bars} bars`);
    }
    if (labelParts.length > 0) {
      labels.push({
        type: "text",
        position: { x: labelPosition.x, y: labelPosition.y - offset },
        text: labelParts.join(" | "),
        font: this._style.labelFont,
        color: this._style.labelColor,
        align: "center",
        baseline: "bottom"
      });
    }
    return labels;
  }
  /**
   * Get all measurement info as an object
   */
  getMeasurements(viewport) {
    if (!this.isValid()) return null;
    const start = this.anchorToPixel(this._anchors[0], viewport);
    const end = this.anchorToPixel(this._anchors[1], viewport);
    if (!start || !end) return null;
    const { absolute, percentage } = this.getPriceChange();
    return {
      distance: distanceBetweenPoints(start, end),
      angle: getLineAngleDegrees(start, end),
      priceChange: absolute,
      percentChange: percentage,
      bars: this.getTimeSpan()
    };
  }
  clone(newId) {
    return new InfoLine(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._infoLineOptions }
    );
  }
  static create(id, startAnchor, endAnchor, style, options) {
    return new InfoLine(id, [startAnchor, endAnchor], style, options);
  }
}
class TrendAnglePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new TrendAnglePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class TrendAnglePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const start = this._drawing.anchorToPixel(anchors[0], viewport);
    const end = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!start || !end) return;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    drawLine(ctx, start, end, pixelRatio);
    const options = this._drawing.trendAngleOptions;
    if (options.showArc) {
      const arcRadius = (options.arcRadius ?? 40) * pixelRatio;
      const angle = Math.atan2(start.y - end.y, end.x - start.x);
      ctx.save();
      ctx.setLineDash([4 * pixelRatio, 4 * pixelRatio]);
      ctx.strokeStyle = this._drawing.style.lineColor + "80";
      ctx.lineWidth = 1 * pixelRatio;
      ctx.beginPath();
      ctx.moveTo(start.x * pixelRatio, start.y * pixelRatio);
      ctx.lineTo((start.x + arcRadius / pixelRatio + 20) * pixelRatio, start.y * pixelRatio);
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.strokeStyle = this._drawing.style.lineColor;
      ctx.lineWidth = 2 * pixelRatio;
      if (angle >= 0) {
        ctx.arc(start.x * pixelRatio, start.y * pixelRatio, arcRadius, 0, -angle, true);
      } else {
        ctx.arc(start.x * pixelRatio, start.y * pixelRatio, arcRadius, 0, -angle, false);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle = this._drawing.style.lineColor + "20";
      ctx.moveTo(start.x * pixelRatio, start.y * pixelRatio);
      if (angle >= 0) {
        ctx.arc(start.x * pixelRatio, start.y * pixelRatio, arcRadius, 0, -angle, true);
      } else {
        ctx.arc(start.x * pixelRatio, start.y * pixelRatio, arcRadius, 0, -angle, false);
      }
      ctx.closePath();
      ctx.fill();
    }
    if (options.showDegrees) {
      const angleDeg = getLineAngleDegrees(start, end);
      const labelRadius = (options.arcRadius ?? 40) + 15;
      const midAngle = Math.atan2(start.y - end.y, end.x - start.x) / 2;
      const labelX = start.x + labelRadius * Math.cos(-midAngle);
      const labelY = start.y - labelRadius * Math.sin(-midAngle);
      drawLabel(
        ctx,
        `${angleDeg.toFixed(1)}°`,
        { x: labelX, y: labelY },
        {
          font: this._drawing.style.labelFont || "12px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "CC",
          padding: 4,
          borderRadius: 3
        },
        pixelRatio
      );
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
class TrendAngle extends BaseLine {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showArc, arcRadius, showDegrees, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "trend-angle");
    __publicField(this, "_trendAngleOptions");
    this._trendAngleOptions = {
      ...this._options,
      showArc: showArc ?? true,
      arcRadius: arcRadius ?? 40,
      showDegrees: showDegrees ?? true
    };
  }
  get trendAngleOptions() {
    return this._trendAngleOptions;
  }
  setTrendAngleOptions(options) {
    this._trendAngleOptions = { ...this._trendAngleOptions, ...options };
    this.requestUpdate();
  }
  paneViews() {
    return [new TrendAnglePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const start = this.anchorToPixel(this._anchors[0], viewport);
    const end = this.anchorToPixel(this._anchors[1], viewport);
    if (!start || !end) return [];
    const geometries = [];
    const lineGeometry = {
      type: "line",
      start,
      end
    };
    geometries.push(lineGeometry);
    if (this._trendAngleOptions.showArc) {
      const angle = this.getAngleRadians(start, end);
      const arcGeometry = {
        type: "arc",
        center: start,
        radius: this._trendAngleOptions.arcRadius ?? 40,
        startAngle: 0,
        endAngle: angle
      };
      geometries.push(arcGeometry);
    }
    return geometries;
  }
  /**
   * Get the angle in radians (from horizontal)
   */
  getAngleRadians(start, end) {
    return Math.atan2(start.y - end.y, end.x - start.x);
  }
  /**
   * Get the angle in degrees
   */
  getAngle() {
    if (!this.isValid()) return 0;
    return getLineAngleDegrees(
      { x: 0, y: 0 },
      {
        x: this._anchors[1].price - this._anchors[0].price,
        y: 0
      }
    );
  }
  clone(newId) {
    return new TrendAngle(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._trendAngleOptions }
    );
  }
  static create(id, startAnchor, endAnchor, style, options) {
    return new TrendAngle(id, [startAnchor, endAnchor], style, options);
  }
}
class HorizontalRayPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new HorizontalRayPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class HorizontalRayPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const x2 = viewport.timeScale.timeToCoordinate(anchor.time);
    const y2 = viewport.priceScale.priceToCoordinate(anchor.price);
    if (x2 === null || y2 === null) return;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const options = this._drawing.horizontalRayOptions;
    const direction = options.direction ?? "right";
    const start = { x: x2, y: y2 };
    const end = {
      x: direction === "right" ? viewport.width : 0,
      y: y2
    };
    drawLine(ctx, start, end, pixelRatio);
    ctx.fillStyle = this._drawing.style.lineColor;
    ctx.beginPath();
    ctx.arc(x2 * pixelRatio, y2 * pixelRatio, 4 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    const arrowSize = 8 * pixelRatio;
    const arrowX = direction === "right" ? (viewport.width - 15) * pixelRatio : 15 * pixelRatio;
    ctx.beginPath();
    if (direction === "right") {
      ctx.moveTo(arrowX, y2 * pixelRatio);
      ctx.lineTo(arrowX - arrowSize, y2 * pixelRatio - arrowSize / 2);
      ctx.lineTo(arrowX - arrowSize, y2 * pixelRatio + arrowSize / 2);
    } else {
      ctx.moveTo(arrowX, y2 * pixelRatio);
      ctx.lineTo(arrowX + arrowSize, y2 * pixelRatio - arrowSize / 2);
      ctx.lineTo(arrowX + arrowSize, y2 * pixelRatio + arrowSize / 2);
    }
    ctx.closePath();
    ctx.fill();
    if (options.showPrice) {
      const labelX = direction === "right" ? viewport.width - 10 : 10;
      drawLabel(
        ctx,
        formatPrice(anchor.price),
        { x: labelX, y: y2 },
        {
          font: this._drawing.style.labelFont || "12px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "CC",
          padding: 4,
          borderRadius: 3
        },
        pixelRatio
      );
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _HorizontalRay = class _HorizontalRay extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showPrice, direction, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "horizontal-ray");
    __publicField(this, "_horizontalRayOptions");
    this._horizontalRayOptions = {
      ...this._options,
      showPrice: showPrice ?? true,
      direction: direction ?? "right"
    };
  }
  get horizontalRayOptions() {
    return this._horizontalRayOptions;
  }
  setHorizontalRayOptions(options) {
    this._horizontalRayOptions = { ...this._horizontalRayOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _HorizontalRay.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new HorizontalRayPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const anchor = this._anchors[0];
    const x2 = viewport.timeScale.timeToCoordinate(anchor.time);
    const y2 = viewport.priceScale.priceToCoordinate(anchor.price);
    if (x2 === null || y2 === null) return [];
    const geometries = [];
    const lineGeometry = {
      type: "line",
      start: { x: x2, y: y2 },
      end: {
        x: this._horizontalRayOptions.direction === "right" ? viewport.width : 0,
        y: y2
      }
    };
    geometries.push(lineGeometry);
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const anchor = this._anchors[0];
    const x2 = viewport.timeScale.timeToCoordinate(anchor.time);
    const y2 = viewport.priceScale.priceToCoordinate(anchor.price);
    if (x2 === null || y2 === null) return false;
    if (Math.abs(point.y - y2) > _HorizontalRay.HIT_THRESHOLD) return false;
    if (this._horizontalRayOptions.direction === "right") {
      return point.x >= x2;
    } else {
      return point.x <= x2;
    }
  }
  clone(newId) {
    return new _HorizontalRay(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._horizontalRayOptions }
    );
  }
  static create(id, time, price, style, options) {
    return new _HorizontalRay(id, [{ time, price }], style, options);
  }
};
__publicField(_HorizontalRay, "REQUIRED_ANCHORS", 1);
__publicField(_HorizontalRay, "HIT_THRESHOLD", 5);
let HorizontalRay = _HorizontalRay;
class RectanglePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new RectanglePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class RectanglePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const topLeft = {
      x: Math.min(p1.x, p2.x),
      y: Math.min(p1.y, p2.y)
    };
    const width = Math.abs(p2.x - p1.x);
    const height = Math.abs(p2.y - p1.y);
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (this._drawing.rectangleOptions.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.fillRect(
        topLeft.x * pixelRatio,
        topLeft.y * pixelRatio,
        width * pixelRatio,
        height * pixelRatio
      );
    }
    drawRect(ctx, topLeft, width, height, false, pixelRatio);
    if (this._drawing.rectangleOptions.showDimensions) {
      const priceRange = this._drawing.getPriceRange();
      const labelText = `$${formatPrice(priceRange.range)}`;
      const centerX = topLeft.x + width / 2;
      const centerY = topLeft.y + height / 2;
      drawLabel(
        ctx,
        labelText,
        { x: centerX, y: centerY },
        {
          font: this._drawing.style.labelFont || "12px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "CC",
          padding: 4,
          borderRadius: 3
        },
        pixelRatio
      );
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Rectangle = class _Rectangle extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { filled, showDimensions, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "rectangle");
    __publicField(this, "_rectangleOptions");
    this._rectangleOptions = {
      ...this._options,
      filled: filled ?? true,
      showDimensions: showDimensions ?? false
    };
  }
  get rectangleOptions() {
    return this._rectangleOptions;
  }
  setRectangleOptions(options) {
    this._rectangleOptions = { ...this._rectangleOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _Rectangle.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new RectanglePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return [];
    const topLeft = {
      x: Math.min(p1.x, p2.x),
      y: Math.min(p1.y, p2.y)
    };
    const width = Math.abs(p2.x - p1.x);
    const height = Math.abs(p2.y - p1.y);
    const rectGeometry = {
      type: "rectangle",
      topLeft,
      width,
      height
    };
    return [rectGeometry];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    const left = Math.min(p1.x, p2.x);
    const right = Math.max(p1.x, p2.x);
    const top = Math.min(p1.y, p2.y);
    const bottom = Math.max(p1.y, p2.y);
    if (this._rectangleOptions.filled) {
      return point.x >= left && point.x <= right && point.y >= top && point.y <= bottom;
    }
    const nearLeft = Math.abs(point.x - left) <= _Rectangle.HIT_THRESHOLD && point.y >= top && point.y <= bottom;
    const nearRight = Math.abs(point.x - right) <= _Rectangle.HIT_THRESHOLD && point.y >= top && point.y <= bottom;
    const nearTop = Math.abs(point.y - top) <= _Rectangle.HIT_THRESHOLD && point.x >= left && point.x <= right;
    const nearBottom = Math.abs(point.y - bottom) <= _Rectangle.HIT_THRESHOLD && point.x >= left && point.x <= right;
    return nearLeft || nearRight || nearTop || nearBottom;
  }
  /**
   * Get price range of the rectangle
   */
  getPriceRange() {
    if (!this.isValid()) return { min: 0, max: 0, range: 0 };
    const min = Math.min(this._anchors[0].price, this._anchors[1].price);
    const max = Math.max(this._anchors[0].price, this._anchors[1].price);
    return { min, max, range: max - min };
  }
  clone(newId) {
    return new _Rectangle(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._rectangleOptions }
    );
  }
  static create(id, corner1, corner2, style, options) {
    return new _Rectangle(id, [corner1, corner2], style, options);
  }
};
__publicField(_Rectangle, "REQUIRED_ANCHORS", 2);
__publicField(_Rectangle, "HIT_THRESHOLD", 5);
let Rectangle = _Rectangle;
class TimeRangePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new TimeRangePaneRenderer(drawing);
  }
  // Behind the series data — this is a background band.
  zOrder() {
    return "bottom";
  }
  renderer() {
    return this._renderer;
  }
}
class TimeRangePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    if (!this._drawing.options.visible || !this._drawing.isValid()) return;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    const range = this._drawing.getXRange(viewport);
    if (!range) return;
    const { context: ctx, horizontalPixelRatio: hr2, bitmapSize } = scope;
    const style = this._drawing.style;
    const height = bitmapSize.height;
    const x1 = range.x1 * hr2;
    const bandWidth = (range.x2 - range.x1) * hr2;
    ctx.fillStyle = style.fillColor || style.lineColor + "22";
    ctx.fillRect(x1, 0, bandWidth, height);
    ctx.strokeStyle = style.lineColor;
    ctx.lineWidth = Math.max(1, style.lineWidth * hr2);
    ctx.beginPath();
    ctx.moveTo(x1, 0);
    ctx.lineTo(x1, height);
    ctx.moveTo(x1 + bandWidth, 0);
    ctx.lineTo(x1 + bandWidth, height);
    ctx.stroke();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, hr2);
    }
  }
}
const _TimeRange = class _TimeRange extends Drawing {
  constructor() {
    super(...arguments);
    __publicField(this, "type", "time-range");
  }
  isValid() {
    return this._anchors.length >= _TimeRange.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new TimeRangePaneView(this)];
  }
  // Clamped pixel x-range of the band, or null when off-screen / zero-width.
  // Clamps to the viewport so a band with an edge scrolled off still fills the
  // visible portion.
  getXRange(viewport) {
    if (!this.isValid()) return null;
    const t1 = Math.min(this._anchors[0].time, this._anchors[1].time);
    const t2 = Math.max(this._anchors[0].time, this._anchors[1].time);
    const width = viewport.width;
    const visible = this._chart ? this._chart.timeScale().getVisibleRange() : null;
    let x1 = viewport.timeScale.timeToCoordinate(t1);
    let x2 = viewport.timeScale.timeToCoordinate(t2);
    if (x1 === null) {
      if (!visible) return null;
      x1 = t1 >= visible.to ? width : 0;
    }
    if (x2 === null) {
      if (!visible) return null;
      x2 = t2 <= visible.from ? 0 : width;
    }
    const a2 = Math.min(x1, x2);
    const b2 = Math.max(x1, x2);
    if (b2 - a2 < 0.5) return null;
    return { x1: a2, x2: b2 };
  }
  testHit(point, viewport) {
    const range = this.getXRange(viewport);
    if (!range) return false;
    return point.x >= range.x1 && point.x <= range.x2;
  }
  computeGeometry(_viewport) {
    return [];
  }
  clone(newId) {
    return new _TimeRange(newId, [...this._anchors], { ...this._style }, { ...this._options });
  }
  static create(id, start, end, style, options) {
    return new _TimeRange(id, [start, end], style, options);
  }
};
__publicField(_TimeRange, "REQUIRED_ANCHORS", 2);
let TimeRange = _TimeRange;
class CirclePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new CirclePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class CirclePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const center = this._drawing.anchorToPixel(anchors[0], viewport);
    const edge = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!center || !edge) return;
    const radius = distanceBetweenPoints(center, edge);
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (this._drawing.circleOptions.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
    }
    drawCircle(ctx, center, radius, this._drawing.circleOptions.filled ?? false, pixelRatio);
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Circle = class _Circle extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "circle");
    __publicField(this, "_circleOptions");
    this._circleOptions = {
      ...this._options,
      filled: filled ?? true
    };
  }
  get circleOptions() {
    return this._circleOptions;
  }
  setCircleOptions(options) {
    this._circleOptions = { ...this._circleOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _Circle.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new CirclePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const center = this.anchorToPixel(this._anchors[0], viewport);
    const edge = this.anchorToPixel(this._anchors[1], viewport);
    if (!center || !edge) return [];
    const radius = distanceBetweenPoints(center, edge);
    const arcGeometry = {
      type: "arc",
      center,
      radius,
      startAngle: 0,
      endAngle: Math.PI * 2
    };
    return [arcGeometry];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const center = this.anchorToPixel(this._anchors[0], viewport);
    const edge = this.anchorToPixel(this._anchors[1], viewport);
    if (!center || !edge) return false;
    const radius = distanceBetweenPoints(center, edge);
    const distToCenter = distanceBetweenPoints(point, center);
    if (this._circleOptions.filled) {
      return distToCenter <= radius;
    }
    return Math.abs(distToCenter - radius) <= _Circle.HIT_THRESHOLD;
  }
  /**
   * Get the radius in pixels (requires viewport)
   */
  getRadius(viewport) {
    if (!this.isValid()) return 0;
    const center = this.anchorToPixel(this._anchors[0], viewport);
    const edge = this.anchorToPixel(this._anchors[1], viewport);
    if (!center || !edge) return 0;
    return distanceBetweenPoints(center, edge);
  }
  clone(newId) {
    return new _Circle(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._circleOptions }
    );
  }
  static create(id, center, edge, style, options) {
    return new _Circle(id, [center, edge], style, options);
  }
};
__publicField(_Circle, "REQUIRED_ANCHORS", 2);
__publicField(_Circle, "HIT_THRESHOLD", 5);
let Circle = _Circle;
class TrianglePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new TrianglePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class TrianglePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const points = [];
    for (const anchor of anchors) {
      const p2 = this._drawing.anchorToPixel(anchor, viewport);
      if (!p2) return;
      points.push(p2);
    }
    applyStyle(ctx, this._drawing.style, pixelRatio);
    ctx.beginPath();
    ctx.moveTo(points[0].x * pixelRatio, points[0].y * pixelRatio);
    ctx.lineTo(points[1].x * pixelRatio, points[1].y * pixelRatio);
    ctx.lineTo(points[2].x * pixelRatio, points[2].y * pixelRatio);
    ctx.closePath();
    if (this._drawing.triangleOptions.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.fill();
    }
    ctx.stroke();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Triangle = class _Triangle extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "triangle");
    __publicField(this, "_triangleOptions");
    this._triangleOptions = {
      ...this._options,
      filled: filled ?? true
    };
  }
  get triangleOptions() {
    return this._triangleOptions;
  }
  setTriangleOptions(options) {
    this._triangleOptions = { ...this._triangleOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _Triangle.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new TrianglePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const points = [];
    for (const anchor of this._anchors) {
      const p2 = this.anchorToPixel(anchor, viewport);
      if (!p2) return [];
      points.push(p2);
    }
    const polygonGeometry = {
      type: "polygon",
      points,
      closed: true
    };
    return [polygonGeometry];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const points = [];
    for (const anchor of this._anchors) {
      const p2 = this.anchorToPixel(anchor, viewport);
      if (!p2) return false;
      points.push(p2);
    }
    if (this._triangleOptions.filled) {
      return this.isPointInTriangle(point, points[0], points[1], points[2]);
    }
    for (let i = 0; i < 3; i++) {
      const next = (i + 1) % 3;
      const dist = distanceToLineSegment(point, points[i], points[next]);
      if (dist <= _Triangle.HIT_THRESHOLD) return true;
    }
    return false;
  }
  isPointInTriangle(p2, a2, b2, c2) {
    const sign = (p1, p22, p3) => (p1.x - p3.x) * (p22.y - p3.y) - (p22.x - p3.x) * (p1.y - p3.y);
    const d1 = sign(p2, a2, b2);
    const d2 = sign(p2, b2, c2);
    const d3 = sign(p2, c2, a2);
    const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
    const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(hasNeg && hasPos);
  }
  clone(newId) {
    return new _Triangle(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._triangleOptions }
    );
  }
  static create(id, p1, p2, p3, style, options) {
    return new _Triangle(id, [p1, p2, p3], style, options);
  }
};
__publicField(_Triangle, "REQUIRED_ANCHORS", 3);
__publicField(_Triangle, "HIT_THRESHOLD", 5);
let Triangle = _Triangle;
class PriceRangePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new PriceRangePaneRenderer(drawing);
  }
  zOrder() {
    return "bottom";
  }
  renderer() {
    return this._renderer;
  }
}
class PriceRangePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const y1 = viewport.priceScale.priceToCoordinate(anchors[0].price);
    const y2 = viewport.priceScale.priceToCoordinate(anchors[1].price);
    if (y1 === null || y2 === null) return;
    const top = Math.min(y1, y2);
    const bottom = Math.max(y1, y2);
    const height = bottom - top;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.fillRect(0, top * pixelRatio, viewport.width * pixelRatio, height * pixelRatio);
    }
    drawLine(ctx, { x: 0, y: top }, { x: viewport.width, y: top }, pixelRatio);
    drawLine(ctx, { x: 0, y: bottom }, { x: viewport.width, y: bottom }, pixelRatio);
    const options = this._drawing.priceRangeOptions;
    const rangeInfo = this._drawing.getRangeInfo();
    const centerY = (top + bottom) / 2;
    const labelParts = [];
    if (options.showRange) {
      labelParts.push(`$${formatPrice(rangeInfo.range)}`);
    }
    if (options.showPercentage) {
      const sign = rangeInfo.percentage >= 0 ? "+" : "";
      labelParts.push(`${sign}${rangeInfo.percentage.toFixed(2)}%`);
    }
    if (labelParts.length > 0) {
      drawLabel(
        ctx,
        labelParts.join(" | "),
        { x: viewport.width / 2, y: centerY },
        {
          font: this._drawing.style.labelFont || "12px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "CC",
          padding: 6,
          borderRadius: 4
        },
        pixelRatio
      );
    }
    if (options.showPrices) {
      drawLabel(
        ctx,
        formatPrice(rangeInfo.max),
        { x: viewport.width - 10, y: top },
        {
          font: "11px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "AA",
          padding: 3,
          borderRadius: 2
        },
        pixelRatio
      );
      drawLabel(
        ctx,
        formatPrice(rangeInfo.min),
        { x: viewport.width - 10, y: bottom },
        {
          font: "11px sans-serif",
          textColor: "#ffffff",
          backgroundColor: this._drawing.style.lineColor + "AA",
          padding: 3,
          borderRadius: 2
        },
        pixelRatio
      );
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _PriceRange = class _PriceRange extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showPrices, showRange, showPercentage, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "price-range");
    __publicField(this, "_priceRangeOptions");
    this._priceRangeOptions = {
      ...this._options,
      showPrices: showPrices ?? true,
      showRange: showRange ?? true,
      showPercentage: showPercentage ?? true
    };
  }
  get priceRangeOptions() {
    return this._priceRangeOptions;
  }
  setPriceRangeOptions(options) {
    this._priceRangeOptions = { ...this._priceRangeOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _PriceRange.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new PriceRangePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const y1 = viewport.priceScale.priceToCoordinate(this._anchors[0].price);
    const y2 = viewport.priceScale.priceToCoordinate(this._anchors[1].price);
    if (y1 === null || y2 === null) return [];
    const top = Math.min(y1, y2);
    const height = Math.abs(y2 - y1);
    const geometries = [];
    const rectGeometry = {
      type: "rectangle",
      topLeft: { x: 0, y: top },
      width: viewport.width,
      height
    };
    geometries.push(rectGeometry);
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const y1 = viewport.priceScale.priceToCoordinate(this._anchors[0].price);
    const y2 = viewport.priceScale.priceToCoordinate(this._anchors[1].price);
    if (y1 === null || y2 === null) return false;
    const top = Math.min(y1, y2);
    const bottom = Math.max(y1, y2);
    return point.y >= top && point.y <= bottom;
  }
  /**
   * Get the price range information
   */
  getRangeInfo() {
    if (!this.isValid()) return { min: 0, max: 0, range: 0, percentage: 0 };
    const min = Math.min(this._anchors[0].price, this._anchors[1].price);
    const max = Math.max(this._anchors[0].price, this._anchors[1].price);
    const range = max - min;
    const percentage = min !== 0 ? range / min * 100 : 0;
    return { min, max, range, percentage };
  }
  clone(newId) {
    return new _PriceRange(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._priceRangeOptions }
    );
  }
  static create(id, price1, price2, time, style, options) {
    return new _PriceRange(
      id,
      [
        { time, price: price1 },
        { time, price: price2 }
      ],
      style,
      options
    );
  }
};
__publicField(_PriceRange, "REQUIRED_ANCHORS", 2);
__publicField(_PriceRange, "HIT_THRESHOLD", 5);
let PriceRange = _PriceRange;
class ParallelChannelPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new ParallelChannelPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class ParallelChannelPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    const p3 = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!p1 || !p2 || !p3) return;
    const offset = this.calculateOffset(p1, p2, p3);
    const p1Parallel = { x: p1.x + offset.x, y: p1.y + offset.y };
    const p2Parallel = { x: p2.x + offset.x, y: p2.y + offset.y };
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const options = this._drawing.channelOptions;
    let drawP1 = p1, drawP2 = p2;
    let drawP1P = p1Parallel, drawP2P = p2Parallel;
    if (options.extendLines) {
      const extended1 = extendLineToViewport(p1, p2, viewport.width, viewport.height, true, true);
      const extended2 = extendLineToViewport(p1Parallel, p2Parallel, viewport.width, viewport.height, true, true);
      drawP1 = extended1.start;
      drawP2 = extended1.end;
      drawP1P = extended2.start;
      drawP2P = extended2.end;
    }
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.beginPath();
      ctx.moveTo(drawP1.x * pixelRatio, drawP1.y * pixelRatio);
      ctx.lineTo(drawP2.x * pixelRatio, drawP2.y * pixelRatio);
      ctx.lineTo(drawP2P.x * pixelRatio, drawP2P.y * pixelRatio);
      ctx.lineTo(drawP1P.x * pixelRatio, drawP1P.y * pixelRatio);
      ctx.closePath();
      ctx.fill();
    }
    drawLine(ctx, drawP1, drawP2, pixelRatio);
    drawLine(ctx, drawP1P, drawP2P, pixelRatio);
    if (options.showMiddleLine) {
      const p1Middle = { x: (p1.x + p1Parallel.x) / 2, y: (p1.y + p1Parallel.y) / 2 };
      const p2Middle = { x: (p2.x + p2Parallel.x) / 2, y: (p2.y + p2Parallel.y) / 2 };
      let drawP1M = p1Middle, drawP2M = p2Middle;
      if (options.extendLines) {
        const extendedM = extendLineToViewport(p1Middle, p2Middle, viewport.width, viewport.height, true, true);
        drawP1M = extendedM.start;
        drawP2M = extendedM.end;
      }
      drawDashedLine(ctx, drawP1M, drawP2M, [5, 5], pixelRatio);
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
  calculateOffset(p1, p2, p3) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len === 0) return { x: 0, y: p3.y - p1.y };
    const nx = -dy / len;
    const ny = dx / len;
    const vx = p3.x - p1.x;
    const vy = p3.y - p1.y;
    const dist = vx * nx + vy * ny;
    return { x: nx * dist, y: ny * dist };
  }
}
const _ParallelChannel = class _ParallelChannel extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { filled, showMiddleLine, extendLines, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "parallel-channel");
    __publicField(this, "_channelOptions");
    this._channelOptions = {
      ...this._options,
      filled: filled ?? true,
      showMiddleLine: showMiddleLine ?? true,
      extendLines: extendLines ?? false
    };
  }
  get channelOptions() {
    return this._channelOptions;
  }
  setChannelOptions(options) {
    this._channelOptions = { ...this._channelOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _ParallelChannel.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new ParallelChannelPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return [];
    const geometries = [];
    geometries.push({
      type: "line",
      start: p1,
      end: p2,
      extendLeft: this._channelOptions.extendLines,
      extendRight: this._channelOptions.extendLines
    });
    const offset = this.calculateOffset(p1, p2, p3);
    const p1Parallel = { x: p1.x + offset.x, y: p1.y + offset.y };
    const p2Parallel = { x: p2.x + offset.x, y: p2.y + offset.y };
    geometries.push({
      type: "line",
      start: p1Parallel,
      end: p2Parallel,
      extendLeft: this._channelOptions.extendLines,
      extendRight: this._channelOptions.extendLines
    });
    if (this._channelOptions.showMiddleLine) {
      const p1Middle = { x: (p1.x + p1Parallel.x) / 2, y: (p1.y + p1Parallel.y) / 2 };
      const p2Middle = { x: (p2.x + p2Parallel.x) / 2, y: (p2.y + p2Parallel.y) / 2 };
      geometries.push({
        type: "line",
        start: p1Middle,
        end: p2Middle,
        extendLeft: this._channelOptions.extendLines,
        extendRight: this._channelOptions.extendLines
      });
    }
    return geometries;
  }
  calculateOffset(p1, p2, p3) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len === 0) return { x: 0, y: p3.y - p1.y };
    const nx = -dy / len;
    const ny = dx / len;
    const vx = p3.x - p1.x;
    const vy = p3.y - p1.y;
    const dist = vx * nx + vy * ny;
    return { x: nx * dist, y: ny * dist };
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return false;
    if (distanceToLineSegment(point, p1, p2) <= _ParallelChannel.HIT_THRESHOLD) return true;
    const offset = this.calculateOffset(p1, p2, p3);
    const p1Parallel = { x: p1.x + offset.x, y: p1.y + offset.y };
    const p2Parallel = { x: p2.x + offset.x, y: p2.y + offset.y };
    if (distanceToLineSegment(point, p1Parallel, p2Parallel) <= _ParallelChannel.HIT_THRESHOLD) return true;
    if (this._channelOptions.filled) {
      const minX = Math.min(p1.x, p2.x, p1Parallel.x, p2Parallel.x);
      const maxX = Math.max(p1.x, p2.x, p1Parallel.x, p2Parallel.x);
      const minY = Math.min(p1.y, p2.y, p1Parallel.y, p2Parallel.y);
      const maxY = Math.max(p1.y, p2.y, p1Parallel.y, p2Parallel.y);
      if (point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _ParallelChannel(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._channelOptions }
    );
  }
  static create(id, start, end, width, style, options) {
    return new _ParallelChannel(id, [start, end, width], style, options);
  }
};
__publicField(_ParallelChannel, "REQUIRED_ANCHORS", 3);
__publicField(_ParallelChannel, "HIT_THRESHOLD", 5);
let ParallelChannel = _ParallelChannel;
class RegressionTrendPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new RegressionTrendPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class RegressionTrendPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const options = this._drawing.channelOptions;
    const { slope, stdDev } = this._drawing.calculateRegression(p1, p2);
    const offset = stdDev * (options.standardDeviations ?? 2);
    const len = Math.sqrt(1 + slope * slope);
    const nx = -slope / len;
    const ny = 1 / len;
    const offsetX = nx * offset;
    const offsetY = ny * offset;
    const p1Upper = { x: p1.x + offsetX, y: p1.y + offsetY };
    const p2Upper = { x: p2.x + offsetX, y: p2.y + offsetY };
    const p1Lower = { x: p1.x - offsetX, y: p1.y - offsetY };
    const p2Lower = { x: p2.x - offsetX, y: p2.y - offsetY };
    applyStyle(ctx, this._drawing.style, pixelRatio);
    let drawP1 = p1, drawP2 = p2;
    let drawP1U = p1Upper, drawP2U = p2Upper;
    let drawP1L = p1Lower, drawP2L = p2Lower;
    if (options.extendLines) {
      const extendedMid = extendLineToViewport(p1, p2, viewport.width, viewport.height, true, true);
      const extendedUpper = extendLineToViewport(p1Upper, p2Upper, viewport.width, viewport.height, true, true);
      const extendedLower = extendLineToViewport(p1Lower, p2Lower, viewport.width, viewport.height, true, true);
      drawP1 = extendedMid.start;
      drawP2 = extendedMid.end;
      drawP1U = extendedUpper.start;
      drawP2U = extendedUpper.end;
      drawP1L = extendedLower.start;
      drawP2L = extendedLower.end;
    }
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.beginPath();
      ctx.moveTo(drawP1U.x * pixelRatio, drawP1U.y * pixelRatio);
      ctx.lineTo(drawP2U.x * pixelRatio, drawP2U.y * pixelRatio);
      ctx.lineTo(drawP2L.x * pixelRatio, drawP2L.y * pixelRatio);
      ctx.lineTo(drawP1L.x * pixelRatio, drawP1L.y * pixelRatio);
      ctx.closePath();
      ctx.fill();
    }
    drawLine(ctx, drawP1U, drawP2U, pixelRatio);
    drawLine(ctx, drawP1L, drawP2L, pixelRatio);
    if (options.showMiddleLine) {
      drawDashedLine(ctx, drawP1, drawP2, [5, 5], pixelRatio);
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _RegressionTrend = class _RegressionTrend extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { filled, showMiddleLine, extendLines, standardDeviations, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "regression-trend");
    __publicField(this, "_channelOptions");
    this._channelOptions = {
      ...this._options,
      filled: filled ?? true,
      showMiddleLine: showMiddleLine ?? true,
      extendLines: extendLines ?? false,
      standardDeviations: standardDeviations ?? 2
    };
  }
  get channelOptions() {
    return this._channelOptions;
  }
  setChannelOptions(options) {
    this._channelOptions = { ...this._channelOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _RegressionTrend.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new RegressionTrendPaneView(this)];
  }
  /**
   * Calculate linear regression parameters
   */
  calculateRegression(p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    if (Math.abs(dx) < 1e-3) {
      return { slope: 0, intercept: p1.y, stdDev: 20 };
    }
    const slope = dy / dx;
    const intercept = p1.y - slope * p1.x;
    const lineLength = Math.sqrt(dx * dx + dy * dy);
    const stdDev = Math.max(10, lineLength * 0.1);
    return { slope, intercept, stdDev };
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return [];
    const geometries = [];
    const { slope, stdDev } = this.calculateRegression(p1, p2);
    const offset = stdDev * (this._channelOptions.standardDeviations ?? 2);
    const len = Math.sqrt(1 + slope * slope);
    const nx = -slope / len;
    const ny = 1 / len;
    const offsetX = nx * offset;
    const offsetY = ny * offset;
    geometries.push({
      type: "line",
      start: p1,
      end: p2,
      extendLeft: this._channelOptions.extendLines,
      extendRight: this._channelOptions.extendLines
    });
    const p1Upper = { x: p1.x + offsetX, y: p1.y + offsetY };
    const p2Upper = { x: p2.x + offsetX, y: p2.y + offsetY };
    geometries.push({
      type: "line",
      start: p1Upper,
      end: p2Upper,
      extendLeft: this._channelOptions.extendLines,
      extendRight: this._channelOptions.extendLines
    });
    const p1Lower = { x: p1.x - offsetX, y: p1.y - offsetY };
    const p2Lower = { x: p2.x - offsetX, y: p2.y - offsetY };
    geometries.push({
      type: "line",
      start: p1Lower,
      end: p2Lower,
      extendLeft: this._channelOptions.extendLines,
      extendRight: this._channelOptions.extendLines
    });
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    if (distanceToLineSegment(point, p1, p2) <= _RegressionTrend.HIT_THRESHOLD) return true;
    const { slope, stdDev } = this.calculateRegression(p1, p2);
    const offset = stdDev * (this._channelOptions.standardDeviations ?? 2);
    const len = Math.sqrt(1 + slope * slope);
    const nx = -slope / len;
    const ny = 1 / len;
    const offsetX = nx * offset;
    const offsetY = ny * offset;
    const p1Upper = { x: p1.x + offsetX, y: p1.y + offsetY };
    const p2Upper = { x: p2.x + offsetX, y: p2.y + offsetY };
    if (distanceToLineSegment(point, p1Upper, p2Upper) <= _RegressionTrend.HIT_THRESHOLD) return true;
    const p1Lower = { x: p1.x - offsetX, y: p1.y - offsetY };
    const p2Lower = { x: p2.x - offsetX, y: p2.y - offsetY };
    if (distanceToLineSegment(point, p1Lower, p2Lower) <= _RegressionTrend.HIT_THRESHOLD) return true;
    if (this._channelOptions.filled) {
      const minX = Math.min(p1Upper.x, p2Upper.x, p1Lower.x, p2Lower.x);
      const maxX = Math.max(p1Upper.x, p2Upper.x, p1Lower.x, p2Lower.x);
      const minY = Math.min(p1Upper.y, p2Upper.y, p1Lower.y, p2Lower.y);
      const maxY = Math.max(p1Upper.y, p2Upper.y, p1Lower.y, p2Lower.y);
      if (point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _RegressionTrend(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._channelOptions }
    );
  }
  static create(id, start, end, style, options) {
    return new _RegressionTrend(id, [start, end], style, options);
  }
};
__publicField(_RegressionTrend, "REQUIRED_ANCHORS", 2);
__publicField(_RegressionTrend, "HIT_THRESHOLD", 5);
let RegressionTrend = _RegressionTrend;
class FlatTopBottomPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FlatTopBottomPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class FlatTopBottomPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    const p3 = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!p1 || !p2 || !p3) return;
    const options = this._drawing.channelOptions;
    const flatY = p3.y;
    const flatStart = { x: p1.x, y: flatY };
    const flatEnd = { x: p2.x, y: flatY };
    applyStyle(ctx, this._drawing.style, pixelRatio);
    let drawP1 = p1, drawP2 = p2;
    let drawFlatStart = flatStart, drawFlatEnd = flatEnd;
    if (options.extendLines) {
      const extendedTrend = extendLineToViewport(p1, p2, viewport.width, viewport.height, true, true);
      const extendedFlat = extendLineToViewport(flatStart, flatEnd, viewport.width, viewport.height, true, true);
      drawP1 = extendedTrend.start;
      drawP2 = extendedTrend.end;
      drawFlatStart = extendedFlat.start;
      drawFlatEnd = extendedFlat.end;
    }
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.beginPath();
      ctx.moveTo(drawP1.x * pixelRatio, drawP1.y * pixelRatio);
      ctx.lineTo(drawP2.x * pixelRatio, drawP2.y * pixelRatio);
      ctx.lineTo(drawFlatEnd.x * pixelRatio, drawFlatEnd.y * pixelRatio);
      ctx.lineTo(drawFlatStart.x * pixelRatio, drawFlatStart.y * pixelRatio);
      ctx.closePath();
      ctx.fill();
    }
    drawLine(ctx, drawP1, drawP2, pixelRatio);
    drawLine(ctx, drawFlatStart, drawFlatEnd, pixelRatio);
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _FlatTopBottom = class _FlatTopBottom extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { filled, extendLines, flatPosition, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "flat-top-bottom");
    __publicField(this, "_channelOptions");
    this._channelOptions = {
      ...this._options,
      filled: filled ?? true,
      extendLines: extendLines ?? false,
      flatPosition: flatPosition ?? "top"
    };
  }
  get channelOptions() {
    return this._channelOptions;
  }
  setChannelOptions(options) {
    this._channelOptions = { ...this._channelOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _FlatTopBottom.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FlatTopBottomPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return [];
    const geometries = [];
    geometries.push({
      type: "line",
      start: p1,
      end: p2,
      extendLeft: this._channelOptions.extendLines,
      extendRight: this._channelOptions.extendLines
    });
    const flatY = p3.y;
    const flatStart = { x: p1.x, y: flatY };
    const flatEnd = { x: p2.x, y: flatY };
    geometries.push({
      type: "line",
      start: flatStart,
      end: flatEnd,
      extendLeft: this._channelOptions.extendLines,
      extendRight: this._channelOptions.extendLines
    });
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return false;
    if (distanceToLineSegment(point, p1, p2) <= _FlatTopBottom.HIT_THRESHOLD) return true;
    const flatY = p3.y;
    const flatStart = { x: p1.x, y: flatY };
    const flatEnd = { x: p2.x, y: flatY };
    if (distanceToLineSegment(point, flatStart, flatEnd) <= _FlatTopBottom.HIT_THRESHOLD) return true;
    if (this._channelOptions.filled) {
      const minX = Math.min(p1.x, p2.x);
      const maxX = Math.max(p1.x, p2.x);
      const minY = Math.min(p1.y, p2.y, flatY);
      const maxY = Math.max(p1.y, p2.y, flatY);
      if (point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _FlatTopBottom(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._channelOptions }
    );
  }
  static create(id, start, end, flatLevel, style, options) {
    return new _FlatTopBottom(id, [start, end, flatLevel], style, options);
  }
};
__publicField(_FlatTopBottom, "REQUIRED_ANCHORS", 3);
__publicField(_FlatTopBottom, "HIT_THRESHOLD", 5);
let FlatTopBottom = _FlatTopBottom;
class DisjointChannelPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new DisjointChannelPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class DisjointChannelPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    const p3 = this._drawing.anchorToPixel(anchors[2], viewport);
    const p4 = this._drawing.anchorToPixel(anchors[3], viewport);
    if (!p1 || !p2 || !p3 || !p4) return;
    const options = this._drawing.channelOptions;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    let drawP1 = p1, drawP2 = p2;
    let drawP3 = p3, drawP4 = p4;
    if (options.extendLines) {
      const extended1 = extendLineToViewport(p1, p2, viewport.width, viewport.height, true, true);
      const extended2 = extendLineToViewport(p3, p4, viewport.width, viewport.height, true, true);
      drawP1 = extended1.start;
      drawP2 = extended1.end;
      drawP3 = extended2.start;
      drawP4 = extended2.end;
    }
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.beginPath();
      ctx.moveTo(drawP1.x * pixelRatio, drawP1.y * pixelRatio);
      ctx.lineTo(drawP2.x * pixelRatio, drawP2.y * pixelRatio);
      ctx.lineTo(drawP4.x * pixelRatio, drawP4.y * pixelRatio);
      ctx.lineTo(drawP3.x * pixelRatio, drawP3.y * pixelRatio);
      ctx.closePath();
      ctx.fill();
    }
    drawLine(ctx, drawP1, drawP2, pixelRatio);
    drawLine(ctx, drawP3, drawP4, pixelRatio);
    if (options.showMiddleLine) {
      const midStart = {
        x: (p1.x + p3.x) / 2,
        y: (p1.y + p3.y) / 2
      };
      const midEnd = {
        x: (p2.x + p4.x) / 2,
        y: (p2.y + p4.y) / 2
      };
      let drawMidStart = midStart, drawMidEnd = midEnd;
      if (options.extendLines) {
        const extendedMid = extendLineToViewport(midStart, midEnd, viewport.width, viewport.height, true, true);
        drawMidStart = extendedMid.start;
        drawMidEnd = extendedMid.end;
      }
      drawDashedLine(ctx, drawMidStart, drawMidEnd, [5, 5], pixelRatio);
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _DisjointChannel = class _DisjointChannel extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { filled, extendLines, showMiddleLine, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "disjoint-channel");
    __publicField(this, "_channelOptions");
    this._channelOptions = {
      ...this._options,
      filled: filled ?? true,
      extendLines: extendLines ?? false,
      showMiddleLine: showMiddleLine ?? false
    };
  }
  get channelOptions() {
    return this._channelOptions;
  }
  setChannelOptions(options) {
    this._channelOptions = { ...this._channelOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _DisjointChannel.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new DisjointChannelPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    const p4 = this.anchorToPixel(this._anchors[3], viewport);
    if (!p1 || !p2 || !p3 || !p4) return [];
    const geometries = [];
    geometries.push({
      type: "line",
      start: p1,
      end: p2,
      extendLeft: this._channelOptions.extendLines,
      extendRight: this._channelOptions.extendLines
    });
    geometries.push({
      type: "line",
      start: p3,
      end: p4,
      extendLeft: this._channelOptions.extendLines,
      extendRight: this._channelOptions.extendLines
    });
    if (this._channelOptions.showMiddleLine) {
      const midStart = {
        x: (p1.x + p3.x) / 2,
        y: (p1.y + p3.y) / 2
      };
      const midEnd = {
        x: (p2.x + p4.x) / 2,
        y: (p2.y + p4.y) / 2
      };
      geometries.push({
        type: "line",
        start: midStart,
        end: midEnd,
        extendLeft: this._channelOptions.extendLines,
        extendRight: this._channelOptions.extendLines
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    const p4 = this.anchorToPixel(this._anchors[3], viewport);
    if (!p1 || !p2 || !p3 || !p4) return false;
    if (distanceToLineSegment(point, p1, p2) <= _DisjointChannel.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, p3, p4) <= _DisjointChannel.HIT_THRESHOLD) return true;
    if (this._channelOptions.filled) {
      if (this.isPointInPolygon(point, [p1, p2, p4, p3])) {
        return true;
      }
    }
    return false;
  }
  isPointInPolygon(point, polygon) {
    let inside = false;
    for (let i = 0, j2 = polygon.length - 1; i < polygon.length; j2 = i++) {
      const xi2 = polygon[i].x, yi2 = polygon[i].y;
      const xj = polygon[j2].x, yj = polygon[j2].y;
      const intersect = yi2 > point.y !== yj > point.y && point.x < (xj - xi2) * (point.y - yi2) / (yj - yi2) + xi2;
      if (intersect) inside = !inside;
    }
    return inside;
  }
  clone(newId) {
    return new _DisjointChannel(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._channelOptions }
    );
  }
  static create(id, line1Start, line1End, line2Start, line2End, style, options) {
    return new _DisjointChannel(id, [line1Start, line1End, line2Start, line2End], style, options);
  }
};
__publicField(_DisjointChannel, "REQUIRED_ANCHORS", 4);
__publicField(_DisjointChannel, "HIT_THRESHOLD", 5);
let DisjointChannel = _DisjointChannel;
const FIB_COLORS$1 = {
  0: "#787B86",
  0.236: "#F7525F",
  0.382: "#FF9800",
  0.5: "#4CAF50",
  0.618: "#2196F3",
  0.786: "#9C27B0",
  1: "#787B86",
  1.618: "#00BCD4",
  2.618: "#E91E63"
};
class FibRetracementPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FibRetracementPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class FibRetracementPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const options = this._drawing.fibOptions;
    const levels = options.levels ?? FIBONACCI_LEVELS;
    const price1 = anchors[0].price;
    const price2 = anchors[1].price;
    const priceRange = price2 - price1;
    const minX = options.extendLines ? 0 : Math.min(p1.x, p2.x);
    const maxX = options.extendLines ? viewport.width : Math.max(p1.x, p2.x);
    if (this._drawing.style.fillColor) {
      const sortedLevels = [...levels].sort((a2, b2) => a2 - b2);
      for (let i = 0; i < sortedLevels.length - 1; i++) {
        const level1 = sortedLevels[i];
        const level2 = sortedLevels[i + 1];
        const levelPrice1 = options.reverseDirection ? price2 - priceRange * level1 : price1 + priceRange * level1;
        const levelPrice2 = options.reverseDirection ? price2 - priceRange * level2 : price1 + priceRange * level2;
        const y1 = viewport.priceScale.priceToCoordinate(levelPrice1);
        const y2 = viewport.priceScale.priceToCoordinate(levelPrice2);
        if (y1 === null || y2 === null) continue;
        ctx.fillStyle = this._drawing.style.fillColor;
        ctx.globalAlpha = 0.1;
        ctx.fillRect(
          minX * pixelRatio,
          Math.min(y1, y2) * pixelRatio,
          (maxX - minX) * pixelRatio,
          Math.abs(y2 - y1) * pixelRatio
        );
        ctx.globalAlpha = 1;
      }
    }
    for (const level of levels) {
      const price = options.reverseDirection ? price2 - priceRange * level : price1 + priceRange * level;
      const y2 = viewport.priceScale.priceToCoordinate(price);
      if (y2 === null) continue;
      const color = FIB_COLORS$1[level] ?? this._drawing.style.lineColor;
      ctx.strokeStyle = color;
      ctx.lineWidth = this._drawing.style.lineWidth * pixelRatio;
      drawLine(ctx, { x: minX, y: y2 }, { x: maxX, y: y2 }, pixelRatio);
      const labelParts = [];
      if (options.showPercentages) {
        labelParts.push(`${(level * 100).toFixed(1)}%`);
      }
      if (options.showPrices) {
        labelParts.push(formatPrice(price));
      }
      if (labelParts.length > 0) {
        drawLabel(
          ctx,
          labelParts.join(" - "),
          { x: maxX - 5, y: y2 },
          {
            font: "11px sans-serif",
            textColor: "#ffffff",
            backgroundColor: color + "CC",
            padding: 3,
            borderRadius: 2
          },
          pixelRatio
        );
      }
    }
    applyStyle(ctx, this._drawing.style, pixelRatio);
    ctx.setLineDash([5, 5]);
    drawLine(ctx, p1, p2, pixelRatio);
    ctx.setLineDash([]);
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const FIBONACCI_LEVELS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618, 2.618];
const _FibRetracement = class _FibRetracement extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { levels, showPrices, showPercentages, extendLines, reverseDirection, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "fib-retracement");
    __publicField(this, "_fibOptions");
    this._fibOptions = {
      ...this._options,
      levels: levels ?? FIBONACCI_LEVELS,
      showPrices: showPrices ?? true,
      showPercentages: showPercentages ?? true,
      extendLines: extendLines ?? false,
      reverseDirection: reverseDirection ?? false
    };
  }
  get fibOptions() {
    return this._fibOptions;
  }
  setFibOptions(options) {
    this._fibOptions = { ...this._fibOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _FibRetracement.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FibRetracementPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return [];
    const geometries = [];
    const levels = this._fibOptions.levels ?? FIBONACCI_LEVELS;
    const price1 = this._anchors[0].price;
    const price2 = this._anchors[1].price;
    const priceRange = price2 - price1;
    for (const level of levels) {
      const price = this._fibOptions.reverseDirection ? price2 - priceRange * level : price1 + priceRange * level;
      const y2 = viewport.priceScale.priceToCoordinate(price);
      if (y2 === null) continue;
      geometries.push({
        type: "line",
        start: { x: this._fibOptions.extendLines ? 0 : Math.min(p1.x, p2.x), y: y2 },
        end: { x: this._fibOptions.extendLines ? viewport.width : Math.max(p1.x, p2.x), y: y2 }
      });
    }
    return geometries;
  }
  /**
   * Calculate price at a specific Fibonacci level
   */
  getPriceAtLevel(level) {
    if (!this.isValid()) return 0;
    const price1 = this._anchors[0].price;
    const price2 = this._anchors[1].price;
    const priceRange = price2 - price1;
    return this._fibOptions.reverseDirection ? price2 - priceRange * level : price1 + priceRange * level;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    const levels = this._fibOptions.levels ?? FIBONACCI_LEVELS;
    const price1 = this._anchors[0].price;
    const price2 = this._anchors[1].price;
    const priceRange = price2 - price1;
    const minX = this._fibOptions.extendLines ? 0 : Math.min(p1.x, p2.x);
    const maxX = this._fibOptions.extendLines ? viewport.width : Math.max(p1.x, p2.x);
    for (const level of levels) {
      const price = this._fibOptions.reverseDirection ? price2 - priceRange * level : price1 + priceRange * level;
      const y2 = viewport.priceScale.priceToCoordinate(price);
      if (y2 === null) continue;
      if (point.x >= minX && point.x <= maxX && Math.abs(point.y - y2) <= _FibRetracement.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _FibRetracement(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._fibOptions }
    );
  }
  static create(id, start, end, style, options) {
    return new _FibRetracement(id, [start, end], style, options);
  }
};
__publicField(_FibRetracement, "REQUIRED_ANCHORS", 2);
__publicField(_FibRetracement, "HIT_THRESHOLD", 5);
let FibRetracement = _FibRetracement;
const FIB_COLORS = {
  0: "#787B86",
  0.236: "#F7525F",
  0.382: "#FF9800",
  0.5: "#4CAF50",
  0.618: "#2196F3",
  0.786: "#9C27B0",
  1: "#787B86",
  1.272: "#00BCD4",
  1.618: "#E91E63",
  2: "#795548",
  2.618: "#607D8B",
  3.618: "#9E9E9E",
  4.236: "#FF5722"
};
class FibExtensionPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FibExtensionPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class FibExtensionPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const pA = this._drawing.anchorToPixel(anchors[0], viewport);
    const pB = this._drawing.anchorToPixel(anchors[1], viewport);
    const pC = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!pA || !pB || !pC) return;
    const options = this._drawing.fibOptions;
    const levels = options.levels ?? FIB_EXTENSION_LEVELS;
    const priceA = anchors[0].price;
    const priceB = anchors[1].price;
    const priceC = anchors[2].price;
    const range = priceB - priceA;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    drawDashedLine(ctx, pA, pB, [5, 5], pixelRatio);
    drawDashedLine(ctx, pB, pC, [5, 5], pixelRatio);
    for (const level of levels) {
      const price = priceC + range * level;
      const y2 = viewport.priceScale.priceToCoordinate(price);
      if (y2 === null) continue;
      const color = FIB_COLORS[level] ?? this._drawing.style.lineColor;
      ctx.strokeStyle = color;
      ctx.lineWidth = this._drawing.style.lineWidth * pixelRatio;
      const startX = options.extendLines ? 0 : pC.x;
      drawLine(ctx, { x: startX, y: y2 }, { x: viewport.width, y: y2 }, pixelRatio);
      const labelParts = [];
      if (options.showPercentages) {
        labelParts.push(`${(level * 100).toFixed(1)}%`);
      }
      if (options.showPrices) {
        labelParts.push(formatPrice(price));
      }
      if (labelParts.length > 0) {
        drawLabel(
          ctx,
          labelParts.join(" - "),
          { x: viewport.width - 5, y: y2 },
          {
            font: "11px sans-serif",
            textColor: "#ffffff",
            backgroundColor: color + "CC",
            padding: 3,
            borderRadius: 2
          },
          pixelRatio
        );
      }
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const FIB_EXTENSION_LEVELS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.272, 1.618, 2, 2.618, 3.618, 4.236];
const _FibExtension = class _FibExtension extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { levels, showPrices, showPercentages, extendLines, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "fib-extension");
    __publicField(this, "_fibOptions");
    this._fibOptions = {
      ...this._options,
      levels: levels ?? FIB_EXTENSION_LEVELS,
      showPrices: showPrices ?? true,
      showPercentages: showPercentages ?? true,
      extendLines: extendLines ?? false
    };
  }
  get fibOptions() {
    return this._fibOptions;
  }
  setFibOptions(options) {
    this._fibOptions = { ...this._fibOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _FibExtension.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FibExtensionPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const pA = this.anchorToPixel(this._anchors[0], viewport);
    const pB = this.anchorToPixel(this._anchors[1], viewport);
    const pC = this.anchorToPixel(this._anchors[2], viewport);
    if (!pA || !pB || !pC) return [];
    const geometries = [];
    const levels = this._fibOptions.levels ?? FIB_EXTENSION_LEVELS;
    const priceA = this._anchors[0].price;
    const priceB = this._anchors[1].price;
    const priceC = this._anchors[2].price;
    const range = priceB - priceA;
    for (const level of levels) {
      const price = priceC + range * level;
      const y2 = viewport.priceScale.priceToCoordinate(price);
      if (y2 === null) continue;
      const startX = this._fibOptions.extendLines ? 0 : pC.x;
      const endX = this._fibOptions.extendLines ? viewport.width : viewport.width;
      geometries.push({
        type: "line",
        start: { x: startX, y: y2 },
        end: { x: endX, y: y2 }
      });
    }
    return geometries;
  }
  /**
   * Get price at a specific extension level
   */
  getPriceAtLevel(level) {
    if (!this.isValid()) return 0;
    const priceA = this._anchors[0].price;
    const priceB = this._anchors[1].price;
    const priceC = this._anchors[2].price;
    const range = priceB - priceA;
    return priceC + range * level;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const pC = this.anchorToPixel(this._anchors[2], viewport);
    if (!pC) return false;
    const levels = this._fibOptions.levels ?? FIB_EXTENSION_LEVELS;
    const priceA = this._anchors[0].price;
    const priceB = this._anchors[1].price;
    const priceC = this._anchors[2].price;
    const range = priceB - priceA;
    for (const level of levels) {
      const price = priceC + range * level;
      const y2 = viewport.priceScale.priceToCoordinate(price);
      if (y2 === null) continue;
      if (Math.abs(point.y - y2) <= _FibExtension.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _FibExtension(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._fibOptions }
    );
  }
  static create(id, pointA, pointB, pointC, style, options) {
    return new _FibExtension(id, [pointA, pointB, pointC], style, options);
  }
};
__publicField(_FibExtension, "REQUIRED_ANCHORS", 3);
__publicField(_FibExtension, "HIT_THRESHOLD", 5);
let FibExtension = _FibExtension;
class FibChannelPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FibChannelPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class FibChannelPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    const p3 = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!p1 || !p2 || !p3) return;
    const options = this._drawing.fibOptions;
    const levels = options.levels ?? FIB_CHANNEL_LEVELS;
    const offset = this._drawing.calculateOffset(p1, p2, p3);
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      for (let i = 0; i < levels.length - 1; i++) {
        const level1 = levels[i];
        const level2 = levels[i + 1];
        const start1 = { x: p1.x + offset.x * level1, y: p1.y + offset.y * level1 };
        const end1 = { x: p2.x + offset.x * level1, y: p2.y + offset.y * level1 };
        const start2 = { x: p1.x + offset.x * level2, y: p1.y + offset.y * level2 };
        const end2 = { x: p2.x + offset.x * level2, y: p2.y + offset.y * level2 };
        ctx.beginPath();
        ctx.moveTo(start1.x * pixelRatio, start1.y * pixelRatio);
        ctx.lineTo(end1.x * pixelRatio, end1.y * pixelRatio);
        ctx.lineTo(end2.x * pixelRatio, end2.y * pixelRatio);
        ctx.lineTo(start2.x * pixelRatio, start2.y * pixelRatio);
        ctx.closePath();
        ctx.fill();
      }
    }
    for (const level of levels) {
      const offsetX = offset.x * level;
      const offsetY = offset.y * level;
      let start = { x: p1.x + offsetX, y: p1.y + offsetY };
      let end = { x: p2.x + offsetX, y: p2.y + offsetY };
      if (options.extendLines) {
        const extended = extendLineToViewport(start, end, viewport.width, viewport.height, true, true);
        start = extended.start;
        end = extended.end;
      }
      const isMainLevel = level === 0 || level === 0.5 || level === 1 || level === 0.618;
      ctx.globalAlpha = isMainLevel ? 1 : 0.6;
      drawLine(ctx, start, end, pixelRatio);
      ctx.globalAlpha = 1;
      if (options.showPercentages) {
        const labelX = end.x + 5;
        const labelY = end.y;
        const text = `${(level * 100).toFixed(1)}%`;
        drawText(ctx, text, { x: labelX, y: labelY }, "10px sans-serif", this._drawing.style.lineColor || "#fff", "left", "middle", pixelRatio);
      }
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const FIB_CHANNEL_LEVELS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618, 2.618];
const _FibChannel = class _FibChannel extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { levels, showPrices, showPercentages, extendLines, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "fib-channel");
    __publicField(this, "_fibOptions");
    this._fibOptions = {
      ...this._options,
      levels: levels ?? FIB_CHANNEL_LEVELS,
      showPrices: showPrices ?? true,
      showPercentages: showPercentages ?? true,
      extendLines: extendLines ?? false,
      filled: filled ?? true
    };
  }
  get fibOptions() {
    return this._fibOptions;
  }
  setFibOptions(options) {
    this._fibOptions = { ...this._fibOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _FibChannel.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FibChannelPaneView(this)];
  }
  /**
   * Calculate the perpendicular offset from baseline to p3
   */
  calculateOffset(p1, p2, p3) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len === 0) return { x: 0, y: p3.y - p1.y };
    const nx = -dy / len;
    const ny = dx / len;
    const vx = p3.x - p1.x;
    const vy = p3.y - p1.y;
    const dist = vx * nx + vy * ny;
    return { x: nx * dist, y: ny * dist };
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return [];
    const geometries = [];
    const levels = this._fibOptions.levels ?? FIB_CHANNEL_LEVELS;
    const offset = this.calculateOffset(p1, p2, p3);
    for (const level of levels) {
      const offsetX = offset.x * level;
      const offsetY = offset.y * level;
      const start = { x: p1.x + offsetX, y: p1.y + offsetY };
      const end = { x: p2.x + offsetX, y: p2.y + offsetY };
      geometries.push({
        type: "line",
        start,
        end,
        extendLeft: this._fibOptions.extendLines,
        extendRight: this._fibOptions.extendLines
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return false;
    const levels = this._fibOptions.levels ?? FIB_CHANNEL_LEVELS;
    const offset = this.calculateOffset(p1, p2, p3);
    for (const level of levels) {
      const offsetX = offset.x * level;
      const offsetY = offset.y * level;
      const start = { x: p1.x + offsetX, y: p1.y + offsetY };
      const end = { x: p2.x + offsetX, y: p2.y + offsetY };
      if (distanceToLineSegment(point, start, end) <= _FibChannel.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _FibChannel(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._fibOptions }
    );
  }
  static create(id, start, end, width, style, options) {
    return new _FibChannel(id, [start, end, width], style, options);
  }
};
__publicField(_FibChannel, "REQUIRED_ANCHORS", 3);
__publicField(_FibChannel, "HIT_THRESHOLD", 5);
let FibChannel = _FibChannel;
class FibTimeZonePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FibTimeZonePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class FibTimeZonePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const options = this._drawing.fibOptions;
    const intervals = options.intervals ?? FIB_TIME_INTERVALS;
    const unitWidth = p2.x - p1.x;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      for (let i = 0; i < intervals.length - 1; i++) {
        const x1 = p1.x + unitWidth * intervals[i];
        const x2 = p1.x + unitWidth * intervals[i + 1];
        if (i % 2 === 0) {
          ctx.fillRect(
            x1 * pixelRatio,
            0,
            (x2 - x1) * pixelRatio,
            viewport.height * pixelRatio
          );
        }
      }
    }
    for (let i = 0; i < intervals.length; i++) {
      const interval = intervals[i];
      const x2 = p1.x + unitWidth * interval;
      if (x2 < 0 || x2 > viewport.width) continue;
      const start = { x: x2, y: 0 };
      const end = { x: x2, y: viewport.height };
      const isFibNumber = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89].includes(interval);
      ctx.globalAlpha = isFibNumber ? 1 : 0.5;
      drawLine(ctx, start, end, pixelRatio);
      ctx.globalAlpha = 1;
      if (options.showLabels) {
        const text = String(interval);
        drawText(ctx, text, { x: x2 + 3, y: 15 }, "10px sans-serif", this._drawing.style.lineColor || "#fff", "left", "middle", pixelRatio);
      }
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const FIB_TIME_INTERVALS = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
const _FibTimeZone = class _FibTimeZone extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { intervals, showLabels, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "fib-time-zone");
    __publicField(this, "_fibOptions");
    this._fibOptions = {
      ...this._options,
      intervals: intervals ?? FIB_TIME_INTERVALS,
      showLabels: showLabels ?? true,
      filled: filled ?? true
    };
  }
  get fibOptions() {
    return this._fibOptions;
  }
  setFibOptions(options) {
    this._fibOptions = { ...this._fibOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _FibTimeZone.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FibTimeZonePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return [];
    const geometries = [];
    const intervals = this._fibOptions.intervals ?? FIB_TIME_INTERVALS;
    const unitWidth = p2.x - p1.x;
    for (const interval of intervals) {
      const x2 = p1.x + unitWidth * interval;
      geometries.push({
        type: "line",
        start: { x: x2, y: 0 },
        end: { x: x2, y: viewport.height }
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    const intervals = this._fibOptions.intervals ?? FIB_TIME_INTERVALS;
    const unitWidth = p2.x - p1.x;
    for (const interval of intervals) {
      const x2 = p1.x + unitWidth * interval;
      if (Math.abs(point.x - x2) <= _FibTimeZone.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _FibTimeZone(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._fibOptions }
    );
  }
  static create(id, start, end, style, options) {
    return new _FibTimeZone(id, [start, end], style, options);
  }
};
__publicField(_FibTimeZone, "REQUIRED_ANCHORS", 2);
__publicField(_FibTimeZone, "HIT_THRESHOLD", 5);
let FibTimeZone = _FibTimeZone;
class FibSpeedFanPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FibSpeedFanPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class FibSpeedFanPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const options = this._drawing.fibOptions;
    const ratios = options.ratios ?? FIB_SPEED_RATIOS;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      const sortedRatios = [...ratios].sort((a2, b2) => a2 - b2);
      for (let i = 0; i < sortedRatios.length - 1; i++) {
        const end1 = this._drawing.getFanLineEnd(p1, p2, sortedRatios[i], viewport.width);
        const end2 = this._drawing.getFanLineEnd(p1, p2, sortedRatios[i + 1], viewport.width);
        ctx.beginPath();
        ctx.moveTo(p1.x * pixelRatio, p1.y * pixelRatio);
        ctx.lineTo(end1.x * pixelRatio, end1.y * pixelRatio);
        ctx.lineTo(end2.x * pixelRatio, end2.y * pixelRatio);
        ctx.closePath();
        ctx.fill();
      }
    }
    for (const ratio of ratios) {
      let end = this._drawing.getFanLineEnd(p1, p2, ratio, viewport.width);
      if (options.extendLines) {
        const extended = extendLineToViewport(p1, end, viewport.width, viewport.height, false, true);
        end = extended.end;
      }
      const isMainRatio = ratio === 0.382 || ratio === 0.5 || ratio === 0.618 || ratio === 1;
      ctx.globalAlpha = isMainRatio ? 1 : 0.6;
      drawLine(ctx, p1, end, pixelRatio);
      ctx.globalAlpha = 1;
      if (options.showLabels) {
        const labelPos = {
          x: (p1.x + end.x) / 2,
          y: (p1.y + end.y) / 2
        };
        const text = ratio === 1 ? "1:1" : `${ratio}`;
        drawText(ctx, text, labelPos, "10px sans-serif", this._drawing.style.lineColor || "#fff", "left", "middle", pixelRatio);
      }
    }
    drawLine(ctx, p1, p2, pixelRatio);
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const FIB_SPEED_RATIOS = [0.25, 0.382, 0.5, 0.618, 0.75, 1, 1.618, 2, 4];
const _FibSpeedFan = class _FibSpeedFan extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { ratios, showLabels, extendLines, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "fib-speed-fan");
    __publicField(this, "_fibOptions");
    this._fibOptions = {
      ...this._options,
      ratios: ratios ?? FIB_SPEED_RATIOS,
      showLabels: showLabels ?? true,
      extendLines: extendLines ?? true,
      filled: filled ?? true
    };
  }
  get fibOptions() {
    return this._fibOptions;
  }
  setFibOptions(options) {
    this._fibOptions = { ...this._fibOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _FibSpeedFan.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FibSpeedFanPaneView(this)];
  }
  /**
   * Calculate fan line endpoint for a given ratio
   */
  getFanLineEnd(p1, p2, ratio, viewportWidth) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const adjustedDy = dy * ratio;
    const extendFactor = (viewportWidth - p1.x) / Math.max(1, dx);
    return {
      x: p1.x + dx * extendFactor,
      y: p1.y + adjustedDy * extendFactor
    };
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return [];
    const geometries = [];
    const ratios = this._fibOptions.ratios ?? FIB_SPEED_RATIOS;
    for (const ratio of ratios) {
      const end = this.getFanLineEnd(p1, p2, ratio, viewport.width);
      geometries.push({
        type: "line",
        start: p1,
        end,
        extendRight: this._fibOptions.extendLines
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    const ratios = this._fibOptions.ratios ?? FIB_SPEED_RATIOS;
    for (const ratio of ratios) {
      const end = this.getFanLineEnd(p1, p2, ratio, viewport.width);
      if (distanceToLineSegment(point, p1, end) <= _FibSpeedFan.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _FibSpeedFan(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._fibOptions }
    );
  }
  static create(id, start, end, style, options) {
    return new _FibSpeedFan(id, [start, end], style, options);
  }
};
__publicField(_FibSpeedFan, "REQUIRED_ANCHORS", 2);
__publicField(_FibSpeedFan, "HIT_THRESHOLD", 5);
let FibSpeedFan = _FibSpeedFan;
class FibTimeExtensionPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FibTimeExtensionPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class FibTimeExtensionPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    const p3 = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!p1 || !p2 || !p3) return;
    const options = this._drawing.fibOptions;
    const levels = options.levels ?? FIB_TIME_EXTENSION_LEVELS;
    const baseTimeWidth = p2.x - p1.x;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      for (let i = 0; i < levels.length - 1; i++) {
        const x1 = p3.x + baseTimeWidth * levels[i];
        const x2 = p3.x + baseTimeWidth * levels[i + 1];
        if (i % 2 === 0) {
          ctx.fillRect(
            x1 * pixelRatio,
            0,
            (x2 - x1) * pixelRatio,
            viewport.height * pixelRatio
          );
        }
      }
    }
    for (const level of levels) {
      const x2 = p3.x + baseTimeWidth * level;
      if (x2 < 0 || x2 > viewport.width) continue;
      const start = { x: x2, y: 0 };
      const end = { x: x2, y: viewport.height };
      const isMainLevel = level === 0 || level === 0.5 || level === 1 || level === 1.618;
      ctx.globalAlpha = isMainLevel ? 1 : 0.6;
      drawLine(ctx, start, end, pixelRatio);
      ctx.globalAlpha = 1;
      if (options.showLabels) {
        const text = `${(level * 100).toFixed(1)}%`;
        drawText(ctx, text, { x: x2 + 3, y: 15 }, "10px sans-serif", this._drawing.style.lineColor || "#fff", "left", "middle", pixelRatio);
      }
    }
    ctx.globalAlpha = 0.5;
    drawLine(ctx, p1, p2, pixelRatio);
    drawLine(ctx, p2, p3, pixelRatio);
    ctx.globalAlpha = 1;
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const FIB_TIME_EXTENSION_LEVELS = [0, 0.382, 0.5, 0.618, 1, 1.618, 2, 2.618, 4.236];
const _FibTimeExtension = class _FibTimeExtension extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { levels, showLabels, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "fib-time-extension");
    __publicField(this, "_fibOptions");
    this._fibOptions = {
      ...this._options,
      levels: levels ?? FIB_TIME_EXTENSION_LEVELS,
      showLabels: showLabels ?? true,
      filled: filled ?? true
    };
  }
  get fibOptions() {
    return this._fibOptions;
  }
  setFibOptions(options) {
    this._fibOptions = { ...this._fibOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _FibTimeExtension.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FibTimeExtensionPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return [];
    const geometries = [];
    const levels = this._fibOptions.levels ?? FIB_TIME_EXTENSION_LEVELS;
    const baseTimeWidth = p2.x - p1.x;
    for (const level of levels) {
      const x2 = p3.x + baseTimeWidth * level;
      geometries.push({
        type: "line",
        start: { x: x2, y: 0 },
        end: { x: x2, y: viewport.height }
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return false;
    const levels = this._fibOptions.levels ?? FIB_TIME_EXTENSION_LEVELS;
    const baseTimeWidth = p2.x - p1.x;
    for (const level of levels) {
      const x2 = p3.x + baseTimeWidth * level;
      if (Math.abs(point.x - x2) <= _FibTimeExtension.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _FibTimeExtension(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._fibOptions }
    );
  }
  static create(id, start, end, extension, style, options) {
    return new _FibTimeExtension(id, [start, end, extension], style, options);
  }
};
__publicField(_FibTimeExtension, "REQUIRED_ANCHORS", 3);
__publicField(_FibTimeExtension, "HIT_THRESHOLD", 5);
let FibTimeExtension = _FibTimeExtension;
class FibCirclesPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FibCirclesPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class FibCirclesPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const options = this._drawing.fibOptions;
    const levels = options.levels ?? FIB_CIRCLE_LEVELS;
    const baseRadius = distanceBetweenPoints(p1, p2);
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const sortedLevels = [...levels].sort((a2, b2) => b2 - a2);
    for (const level of sortedLevels) {
      const radius = baseRadius * level;
      if (options.filled && this._drawing.style.fillColor) {
        ctx.fillStyle = this._drawing.style.fillColor;
        ctx.beginPath();
        ctx.arc(p1.x * pixelRatio, p1.y * pixelRatio, radius * pixelRatio, 0, Math.PI * 2);
        ctx.fill();
      }
      const isMainLevel = level === 0.382 || level === 0.5 || level === 0.618 || level === 1;
      ctx.globalAlpha = isMainLevel ? 1 : 0.6;
      ctx.beginPath();
      ctx.arc(p1.x * pixelRatio, p1.y * pixelRatio, radius * pixelRatio, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (options.showLabels) {
        const text = `${(level * 100).toFixed(1)}%`;
        const labelPos = { x: p1.x + radius, y: p1.y };
        drawText(ctx, text, labelPos, "10px sans-serif", this._drawing.style.lineColor || "#fff", "left", "middle", pixelRatio);
      }
    }
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(p1.x * pixelRatio, p1.y * pixelRatio);
    ctx.lineTo(p2.x * pixelRatio, p2.y * pixelRatio);
    ctx.stroke();
    ctx.globalAlpha = 1;
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const FIB_CIRCLE_LEVELS = [0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618, 2.618];
const _FibCircles = class _FibCircles extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { levels, showLabels, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "fib-circles");
    __publicField(this, "_fibOptions");
    this._fibOptions = {
      ...this._options,
      levels: levels ?? FIB_CIRCLE_LEVELS,
      showLabels: showLabels ?? true,
      filled: filled ?? false
    };
  }
  get fibOptions() {
    return this._fibOptions;
  }
  setFibOptions(options) {
    this._fibOptions = { ...this._fibOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _FibCircles.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FibCirclesPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return [];
    const geometries = [];
    const levels = this._fibOptions.levels ?? FIB_CIRCLE_LEVELS;
    const baseRadius = distanceBetweenPoints(p1, p2);
    for (const level of levels) {
      const radius = baseRadius * level;
      geometries.push({
        type: "arc",
        center: p1,
        radius,
        startAngle: 0,
        endAngle: Math.PI * 2
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    const levels = this._fibOptions.levels ?? FIB_CIRCLE_LEVELS;
    const baseRadius = distanceBetweenPoints(p1, p2);
    const distFromCenter = distanceBetweenPoints(point, p1);
    for (const level of levels) {
      const radius = baseRadius * level;
      if (Math.abs(distFromCenter - radius) <= _FibCircles.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _FibCircles(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._fibOptions }
    );
  }
  static create(id, center, radiusPoint, style, options) {
    return new _FibCircles(id, [center, radiusPoint], style, options);
  }
};
__publicField(_FibCircles, "REQUIRED_ANCHORS", 2);
__publicField(_FibCircles, "HIT_THRESHOLD", 5);
let FibCircles = _FibCircles;
class FibSpiralPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FibSpiralPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class FibSpiralPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const options = this._drawing.fibOptions;
    const startRadius = distanceBetweenPoints(p1, p2) / GOLDEN_RATIO;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const spiralPoints = this._drawing.getSpiralPoints(
      p1,
      startRadius,
      options.rotations ?? 4,
      options.clockwise ?? true
    );
    if (options.showSquares) {
      this.drawFibSquares(ctx, p1, startRadius, options.clockwise ?? true, pixelRatio);
    }
    if (spiralPoints.length > 1) {
      ctx.beginPath();
      ctx.moveTo(spiralPoints[0].x * pixelRatio, spiralPoints[0].y * pixelRatio);
      for (let i = 1; i < spiralPoints.length; i++) {
        ctx.lineTo(spiralPoints[i].x * pixelRatio, spiralPoints[i].y * pixelRatio);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(p1.x * pixelRatio, p1.y * pixelRatio);
    ctx.lineTo(p2.x * pixelRatio, p2.y * pixelRatio);
    ctx.stroke();
    ctx.globalAlpha = 1;
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
  drawFibSquares(ctx, center, startSize, _clockwise, pixelRatio) {
    ctx.globalAlpha = 0.3;
    const fibSizes = [1, 1, 2, 3, 5, 8];
    let x2 = center.x;
    let y2 = center.y;
    const scale = startSize / 8;
    for (let i = 0; i < fibSizes.length; i++) {
      const size2 = fibSizes[i] * scale;
      ctx.strokeRect(
        x2 * pixelRatio,
        y2 * pixelRatio,
        size2 * pixelRatio,
        size2 * pixelRatio
      );
      if (i % 4 === 0) x2 += size2;
      else if (i % 4 === 1) y2 += size2;
      else if (i % 4 === 2) x2 -= size2;
      else y2 -= size2;
    }
    ctx.globalAlpha = 1;
  }
}
const GOLDEN_RATIO = 1.618033988749895;
const _FibSpiral = class _FibSpiral extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { rotations, clockwise, showSquares, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "fib-spiral");
    __publicField(this, "_fibOptions");
    this._fibOptions = {
      ...this._options,
      rotations: rotations ?? 4,
      clockwise: clockwise ?? true,
      showSquares: showSquares ?? false
    };
  }
  get fibOptions() {
    return this._fibOptions;
  }
  setFibOptions(options) {
    this._fibOptions = { ...this._fibOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _FibSpiral.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FibSpiralPaneView(this)];
  }
  /**
   * Generate points along the golden spiral
   */
  getSpiralPoints(center, startRadius, rotations, clockwise) {
    const points = [];
    const segments = rotations * 90;
    const b2 = Math.log(GOLDEN_RATIO) / (Math.PI / 2);
    for (let i = 0; i <= segments; i++) {
      const theta = i / segments * rotations * Math.PI * 2;
      const r2 = startRadius * Math.exp(b2 * theta);
      const angle = clockwise ? -theta : theta;
      points.push({
        x: center.x + r2 * Math.cos(angle),
        y: center.y + r2 * Math.sin(angle)
      });
    }
    return points;
  }
  computeGeometry(_viewport) {
    return [];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    const startRadius = distanceBetweenPoints(p1, p2) / GOLDEN_RATIO;
    const spiralPoints = this.getSpiralPoints(
      p1,
      startRadius,
      this._fibOptions.rotations ?? 4,
      this._fibOptions.clockwise ?? true
    );
    for (let i = 0; i < spiralPoints.length - 1; i++) {
      const segStart = spiralPoints[i];
      const segEnd = spiralPoints[i + 1];
      const dx = segEnd.x - segStart.x;
      const dy = segEnd.y - segStart.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len === 0) continue;
      const t = Math.max(0, Math.min(
        1,
        ((point.x - segStart.x) * dx + (point.y - segStart.y) * dy) / (len * len)
      ));
      const projX = segStart.x + t * dx;
      const projY = segStart.y + t * dy;
      const dist = Math.sqrt((point.x - projX) ** 2 + (point.y - projY) ** 2);
      if (dist <= _FibSpiral.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _FibSpiral(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._fibOptions }
    );
  }
  static create(id, center, sizeRef, style, options) {
    return new _FibSpiral(id, [center, sizeRef], style, options);
  }
};
__publicField(_FibSpiral, "REQUIRED_ANCHORS", 2);
__publicField(_FibSpiral, "HIT_THRESHOLD", 8);
let FibSpiral = _FibSpiral;
class FibArcsPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FibArcsPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class FibArcsPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const options = this._drawing.fibOptions;
    const levels = options.levels ?? FIB_ARC_LEVELS;
    const baseRadius = distanceBetweenPoints(p1, p2);
    const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const startAngle = options.fullCircle ? 0 : angle - Math.PI / 2;
    const endAngle = options.fullCircle ? Math.PI * 2 : angle + Math.PI / 2;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    for (const level of levels) {
      const radius = baseRadius * level;
      const isMainLevel = level === 0.382 || level === 0.5 || level === 0.618 || level === 1;
      ctx.globalAlpha = isMainLevel ? 1 : 0.6;
      ctx.beginPath();
      ctx.arc(
        p1.x * pixelRatio,
        p1.y * pixelRatio,
        radius * pixelRatio,
        startAngle,
        endAngle
      );
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (options.showLabels) {
        const labelAngle = (startAngle + endAngle) / 2;
        const labelPos = {
          x: p1.x + radius * Math.cos(labelAngle),
          y: p1.y + radius * Math.sin(labelAngle)
        };
        const text = `${(level * 100).toFixed(1)}%`;
        drawText(ctx, text, labelPos, "10px sans-serif", this._drawing.style.lineColor || "#fff", "left", "middle", pixelRatio);
      }
    }
    ctx.globalAlpha = 0.5;
    drawLine(ctx, p1, p2, pixelRatio);
    ctx.globalAlpha = 1;
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const FIB_ARC_LEVELS = [0.236, 0.382, 0.5, 0.618, 0.786, 1];
const _FibArcs = class _FibArcs extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { levels, showLabels, fullCircle, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "fib-arcs");
    __publicField(this, "_fibOptions");
    this._fibOptions = {
      ...this._options,
      levels: levels ?? FIB_ARC_LEVELS,
      showLabels: showLabels ?? true,
      fullCircle: fullCircle ?? false
    };
  }
  get fibOptions() {
    return this._fibOptions;
  }
  setFibOptions(options) {
    this._fibOptions = { ...this._fibOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _FibArcs.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FibArcsPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return [];
    const geometries = [];
    const levels = this._fibOptions.levels ?? FIB_ARC_LEVELS;
    const baseRadius = distanceBetweenPoints(p1, p2);
    const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const startAngle = this._fibOptions.fullCircle ? 0 : angle - Math.PI / 2;
    const endAngle = this._fibOptions.fullCircle ? Math.PI * 2 : angle + Math.PI / 2;
    for (const level of levels) {
      const radius = baseRadius * level;
      geometries.push({
        type: "arc",
        center: p1,
        radius,
        startAngle,
        endAngle
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    const levels = this._fibOptions.levels ?? FIB_ARC_LEVELS;
    const baseRadius = distanceBetweenPoints(p1, p2);
    const distFromCenter = distanceBetweenPoints(point, p1);
    for (const level of levels) {
      const radius = baseRadius * level;
      if (Math.abs(distFromCenter - radius) <= _FibArcs.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _FibArcs(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._fibOptions }
    );
  }
  static create(id, pivot, extent, style, options) {
    return new _FibArcs(id, [pivot, extent], style, options);
  }
};
__publicField(_FibArcs, "REQUIRED_ANCHORS", 2);
__publicField(_FibArcs, "HIT_THRESHOLD", 5);
let FibArcs = _FibArcs;
class FibWedgePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FibWedgePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class FibWedgePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const apex = this._drawing.anchorToPixel(anchors[0], viewport);
    const p1 = this._drawing.anchorToPixel(anchors[1], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!apex || !p1 || !p2) return;
    const options = this._drawing.fibOptions;
    const levels = options.levels ?? FIB_WEDGE_LEVELS;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.beginPath();
      ctx.moveTo(apex.x * pixelRatio, apex.y * pixelRatio);
      ctx.lineTo(p1.x * pixelRatio, p1.y * pixelRatio);
      ctx.lineTo(p2.x * pixelRatio, p2.y * pixelRatio);
      ctx.closePath();
      ctx.fill();
    }
    drawLine(ctx, apex, p1, pixelRatio);
    drawLine(ctx, apex, p2, pixelRatio);
    for (const level of levels) {
      if (level === 0 || level === 1) continue;
      const end = this._drawing.getWedgeLineEnd(apex, p1, p2, level);
      const isMainLevel = level === 0.382 || level === 0.5 || level === 0.618;
      ctx.globalAlpha = isMainLevel ? 0.8 : 0.5;
      drawLine(ctx, apex, end, pixelRatio);
      ctx.globalAlpha = 1;
      if (options.showLabels) {
        const labelPos = {
          x: (apex.x + end.x) / 2,
          y: (apex.y + end.y) / 2
        };
        const text = `${(level * 100).toFixed(1)}%`;
        drawText(ctx, text, labelPos, "10px sans-serif", this._drawing.style.lineColor || "#fff", "left", "middle", pixelRatio);
      }
    }
    ctx.globalAlpha = 0.5;
    drawLine(ctx, p1, p2, pixelRatio);
    ctx.globalAlpha = 1;
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const FIB_WEDGE_LEVELS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
const _FibWedge = class _FibWedge extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { levels, showLabels, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "fib-wedge");
    __publicField(this, "_fibOptions");
    this._fibOptions = {
      ...this._options,
      levels: levels ?? FIB_WEDGE_LEVELS,
      showLabels: showLabels ?? true,
      filled: filled ?? true
    };
  }
  get fibOptions() {
    return this._fibOptions;
  }
  setFibOptions(options) {
    this._fibOptions = { ...this._fibOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _FibWedge.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FibWedgePaneView(this)];
  }
  /**
   * Get the endpoint for a wedge line at a given level
   */
  getWedgeLineEnd(_apex, p1, p2, level) {
    return {
      x: p1.x + (p2.x - p1.x) * level,
      y: p1.y + (p2.y - p1.y) * level
    };
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const apex = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!apex || !p1 || !p2) return [];
    const geometries = [];
    const levels = this._fibOptions.levels ?? FIB_WEDGE_LEVELS;
    geometries.push({
      type: "line",
      start: apex,
      end: p1
    });
    geometries.push({
      type: "line",
      start: apex,
      end: p2
    });
    for (const level of levels) {
      if (level === 0 || level === 1) continue;
      const end = this.getWedgeLineEnd(apex, p1, p2, level);
      geometries.push({
        type: "line",
        start: apex,
        end
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const apex = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!apex || !p1 || !p2) return false;
    if (distanceToLineSegment(point, apex, p1) <= _FibWedge.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, apex, p2) <= _FibWedge.HIT_THRESHOLD) return true;
    const levels = this._fibOptions.levels ?? FIB_WEDGE_LEVELS;
    for (const level of levels) {
      if (level === 0 || level === 1) continue;
      const end = this.getWedgeLineEnd(apex, p1, p2, level);
      if (distanceToLineSegment(point, apex, end) <= _FibWedge.HIT_THRESHOLD) return true;
    }
    return false;
  }
  clone(newId) {
    return new _FibWedge(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._fibOptions }
    );
  }
  static create(id, apex, boundary1, boundary2, style, options) {
    return new _FibWedge(id, [apex, boundary1, boundary2], style, options);
  }
};
__publicField(_FibWedge, "REQUIRED_ANCHORS", 3);
__publicField(_FibWedge, "HIT_THRESHOLD", 5);
let FibWedge = _FibWedge;
class PitchfanPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new PitchfanPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class PitchfanPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p0 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p1 = this._drawing.anchorToPixel(anchors[1], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!p0 || !p1 || !p2) return;
    const options = this._drawing.fibOptions;
    const levels = options.levels ?? PITCHFAN_LEVELS;
    const mid = midpoint(p1, p2);
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      const sortedLevels = [...levels].sort((a2, b2) => a2 - b2);
      for (let i = 0; i < sortedLevels.length - 1; i++) {
        const end1 = this._drawing.getFanLineEnd(p0, p1, p2, sortedLevels[i]);
        const end2 = this._drawing.getFanLineEnd(p0, p1, p2, sortedLevels[i + 1]);
        ctx.beginPath();
        ctx.moveTo(p0.x * pixelRatio, p0.y * pixelRatio);
        ctx.lineTo(end1.x * pixelRatio, end1.y * pixelRatio);
        ctx.lineTo(end2.x * pixelRatio, end2.y * pixelRatio);
        ctx.closePath();
        ctx.fill();
      }
    }
    const dx = mid.x - p0.x;
    const dy = mid.y - p0.y;
    let medianEnd = { x: p0.x + dx * 3, y: p0.y + dy * 3 };
    if (options.extendLines) {
      const extended = extendLineToViewport(p0, medianEnd, viewport.width, viewport.height, false, true);
      medianEnd = extended.end;
    }
    drawDashedLine(ctx, p0, medianEnd, [5, 5], pixelRatio);
    for (const level of levels) {
      let end = this._drawing.getFanLineEnd(p0, p1, p2, level);
      if (options.extendLines) {
        const extended = extendLineToViewport(p0, end, viewport.width, viewport.height, false, true);
        end = extended.end;
      }
      const isMainLevel = level === 0.382 || level === 0.5 || level === 0.618;
      ctx.globalAlpha = isMainLevel ? 1 : 0.6;
      drawLine(ctx, p0, end, pixelRatio);
      ctx.globalAlpha = 1;
      if (options.showLabels) {
        const labelPos = {
          x: (p0.x + end.x) / 2,
          y: (p0.y + end.y) / 2
        };
        const text = `${(level * 100).toFixed(1)}%`;
        drawText(ctx, text, labelPos, "10px sans-serif", this._drawing.style.lineColor || "#fff", "left", "middle", pixelRatio);
      }
    }
    ctx.globalAlpha = 0.5;
    drawLine(ctx, p0, p1, pixelRatio);
    drawLine(ctx, p0, p2, pixelRatio);
    drawLine(ctx, p1, p2, pixelRatio);
    ctx.globalAlpha = 1;
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const PITCHFAN_LEVELS = [0.236, 0.382, 0.5, 0.618, 0.786, 1];
const _Pitchfan = class _Pitchfan extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { levels, showLabels, extendLines, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "pitchfan");
    __publicField(this, "_fibOptions");
    this._fibOptions = {
      ...this._options,
      levels: levels ?? PITCHFAN_LEVELS,
      showLabels: showLabels ?? true,
      extendLines: extendLines ?? true,
      filled: filled ?? true
    };
  }
  get fibOptions() {
    return this._fibOptions;
  }
  setFibOptions(options) {
    this._fibOptions = { ...this._fibOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _Pitchfan.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new PitchfanPaneView(this)];
  }
  /**
   * Get the fan line endpoint for a given level
   */
  getFanLineEnd(pivot, p1, p2, level) {
    const targetPoint = {
      x: p1.x + (p2.x - p1.x) * level,
      y: p1.y + (p2.y - p1.y) * level
    };
    const dx = targetPoint.x - pivot.x;
    const dy = targetPoint.y - pivot.y;
    return {
      x: pivot.x + dx * 3,
      y: pivot.y + dy * 3
    };
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p0 || !p1 || !p2) return [];
    const geometries = [];
    const levels = this._fibOptions.levels ?? PITCHFAN_LEVELS;
    const mid = midpoint(p1, p2);
    const dx = mid.x - p0.x;
    const dy = mid.y - p0.y;
    const medianEnd = { x: p0.x + dx * 3, y: p0.y + dy * 3 };
    geometries.push({
      type: "line",
      start: p0,
      end: medianEnd,
      extendRight: this._fibOptions.extendLines
    });
    for (const level of levels) {
      const end = this.getFanLineEnd(p0, p1, p2, level);
      geometries.push({
        type: "line",
        start: p0,
        end,
        extendRight: this._fibOptions.extendLines
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p0 || !p1 || !p2) return false;
    const mid = midpoint(p1, p2);
    const dx = mid.x - p0.x;
    const dy = mid.y - p0.y;
    const medianEnd = { x: p0.x + dx * 3, y: p0.y + dy * 3 };
    if (distanceToLineSegment(point, p0, medianEnd) <= _Pitchfan.HIT_THRESHOLD) return true;
    const levels = this._fibOptions.levels ?? PITCHFAN_LEVELS;
    for (const level of levels) {
      const end = this.getFanLineEnd(p0, p1, p2, level);
      if (distanceToLineSegment(point, p0, end) <= _Pitchfan.HIT_THRESHOLD) return true;
    }
    return false;
  }
  clone(newId) {
    return new _Pitchfan(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._fibOptions }
    );
  }
  static create(id, pivot, swing1, swing2, style, options) {
    return new _Pitchfan(id, [pivot, swing1, swing2], style, options);
  }
};
__publicField(_Pitchfan, "REQUIRED_ANCHORS", 3);
__publicField(_Pitchfan, "HIT_THRESHOLD", 5);
let Pitchfan = _Pitchfan;
class AndrewsPitchforkPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new AndrewsPitchforkPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class AndrewsPitchforkPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p0 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p1 = this._drawing.anchorToPixel(anchors[1], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!p0 || !p1 || !p2) return;
    const options = this._drawing.pitchforkOptions;
    const mid = midpoint(p1, p2);
    const dx = mid.x - p0.x;
    const dy = mid.y - p0.y;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const medianEnd = { x: p0.x + dx * 3, y: p0.y + dy * 3 };
    const p1End = { x: p1.x + dx * 3, y: p1.y + dy * 3 };
    const p2End = { x: p2.x + dx * 3, y: p2.y + dy * 3 };
    let drawMedianEnd = medianEnd;
    let drawP1End = p1End;
    let drawP2End = p2End;
    if (options.extendLines) {
      const extMedian = extendLineToViewport(p0, medianEnd, viewport.width, viewport.height, false, true);
      const extP1 = extendLineToViewport(p1, p1End, viewport.width, viewport.height, false, true);
      const extP2 = extendLineToViewport(p2, p2End, viewport.width, viewport.height, false, true);
      drawMedianEnd = extMedian.end;
      drawP1End = extP1.end;
      drawP2End = extP2.end;
    }
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.beginPath();
      ctx.moveTo(p1.x * pixelRatio, p1.y * pixelRatio);
      ctx.lineTo(drawP1End.x * pixelRatio, drawP1End.y * pixelRatio);
      ctx.lineTo(drawP2End.x * pixelRatio, drawP2End.y * pixelRatio);
      ctx.lineTo(p2.x * pixelRatio, p2.y * pixelRatio);
      ctx.closePath();
      ctx.fill();
    }
    if (options.showMedianLine) {
      drawDashedLine(ctx, p0, drawMedianEnd, [5, 5], pixelRatio);
    }
    if (options.showOuterLines) {
      drawLine(ctx, p1, drawP1End, pixelRatio);
      drawLine(ctx, p2, drawP2End, pixelRatio);
    }
    ctx.globalAlpha = 0.5;
    drawLine(ctx, p0, p1, pixelRatio);
    drawLine(ctx, p0, p2, pixelRatio);
    drawLine(ctx, p1, p2, pixelRatio);
    ctx.globalAlpha = 1;
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _AndrewsPitchfork = class _AndrewsPitchfork extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showMedianLine, showOuterLines, extendLines, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "andrews-pitchfork");
    __publicField(this, "_pitchforkOptions");
    this._pitchforkOptions = {
      ...this._options,
      showMedianLine: showMedianLine ?? true,
      showOuterLines: showOuterLines ?? true,
      extendLines: extendLines ?? true,
      filled: filled ?? true
    };
  }
  get pitchforkOptions() {
    return this._pitchforkOptions;
  }
  setPitchforkOptions(options) {
    this._pitchforkOptions = { ...this._pitchforkOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _AndrewsPitchfork.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new AndrewsPitchforkPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p0 || !p1 || !p2) return [];
    const geometries = [];
    const mid = midpoint(p1, p2);
    if (this._pitchforkOptions.showMedianLine) {
      geometries.push({
        type: "line",
        start: p0,
        end: mid,
        extendRight: this._pitchforkOptions.extendLines
      });
    }
    const dx = mid.x - p0.x;
    const dy = mid.y - p0.y;
    if (this._pitchforkOptions.showOuterLines) {
      const p1End = { x: p1.x + dx * 2, y: p1.y + dy * 2 };
      geometries.push({
        type: "line",
        start: p1,
        end: p1End,
        extendRight: this._pitchforkOptions.extendLines
      });
      const p2End = { x: p2.x + dx * 2, y: p2.y + dy * 2 };
      geometries.push({
        type: "line",
        start: p2,
        end: p2End,
        extendRight: this._pitchforkOptions.extendLines
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p0 || !p1 || !p2) return false;
    const mid = midpoint(p1, p2);
    if (distanceToLineSegment(point, p0, mid) <= _AndrewsPitchfork.HIT_THRESHOLD) return true;
    const dx = mid.x - p0.x;
    const dy = mid.y - p0.y;
    const p1End = { x: p1.x + dx * 2, y: p1.y + dy * 2 };
    const p2End = { x: p2.x + dx * 2, y: p2.y + dy * 2 };
    if (distanceToLineSegment(point, p1, p1End) <= _AndrewsPitchfork.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, p2, p2End) <= _AndrewsPitchfork.HIT_THRESHOLD) return true;
    return false;
  }
  clone(newId) {
    return new _AndrewsPitchfork(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._pitchforkOptions }
    );
  }
  static create(id, pivot, swing1, swing2, style, options) {
    return new _AndrewsPitchfork(id, [pivot, swing1, swing2], style, options);
  }
};
__publicField(_AndrewsPitchfork, "REQUIRED_ANCHORS", 3);
__publicField(_AndrewsPitchfork, "HIT_THRESHOLD", 5);
let AndrewsPitchfork = _AndrewsPitchfork;
class SchiffPitchforkPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new SchiffPitchforkPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class SchiffPitchforkPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p0 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p1 = this._drawing.anchorToPixel(anchors[1], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!p0 || !p1 || !p2) return;
    const options = this._drawing.pitchforkOptions;
    const schiffPivot = this._drawing.getSchiffPivot(p0, p1);
    const mid = midpoint(p1, p2);
    const dx = mid.x - schiffPivot.x;
    const dy = mid.y - schiffPivot.y;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const medianEnd = { x: schiffPivot.x + dx * 3, y: schiffPivot.y + dy * 3 };
    const p1End = { x: p1.x + dx * 3, y: p1.y + dy * 3 };
    const p2End = { x: p2.x + dx * 3, y: p2.y + dy * 3 };
    let drawMedianEnd = medianEnd;
    let drawP1End = p1End;
    let drawP2End = p2End;
    if (options.extendLines) {
      const extMedian = extendLineToViewport(schiffPivot, medianEnd, viewport.width, viewport.height, false, true);
      const extP1 = extendLineToViewport(p1, p1End, viewport.width, viewport.height, false, true);
      const extP2 = extendLineToViewport(p2, p2End, viewport.width, viewport.height, false, true);
      drawMedianEnd = extMedian.end;
      drawP1End = extP1.end;
      drawP2End = extP2.end;
    }
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.beginPath();
      ctx.moveTo(p1.x * pixelRatio, p1.y * pixelRatio);
      ctx.lineTo(drawP1End.x * pixelRatio, drawP1End.y * pixelRatio);
      ctx.lineTo(drawP2End.x * pixelRatio, drawP2End.y * pixelRatio);
      ctx.lineTo(p2.x * pixelRatio, p2.y * pixelRatio);
      ctx.closePath();
      ctx.fill();
    }
    if (options.showMedianLine) {
      drawDashedLine(ctx, schiffPivot, drawMedianEnd, [5, 5], pixelRatio);
    }
    if (options.showOuterLines) {
      drawLine(ctx, p1, drawP1End, pixelRatio);
      drawLine(ctx, p2, drawP2End, pixelRatio);
    }
    ctx.globalAlpha = 0.5;
    drawLine(ctx, p0, p1, pixelRatio);
    drawLine(ctx, p0, p2, pixelRatio);
    drawLine(ctx, p1, p2, pixelRatio);
    ctx.globalAlpha = 1;
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _SchiffPitchfork = class _SchiffPitchfork extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showMedianLine, showOuterLines, extendLines, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "schiff-pitchfork");
    __publicField(this, "_pitchforkOptions");
    this._pitchforkOptions = {
      ...this._options,
      showMedianLine: showMedianLine ?? true,
      showOuterLines: showOuterLines ?? true,
      extendLines: extendLines ?? true,
      filled: filled ?? true
    };
  }
  get pitchforkOptions() {
    return this._pitchforkOptions;
  }
  setPitchforkOptions(options) {
    this._pitchforkOptions = { ...this._pitchforkOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _SchiffPitchfork.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new SchiffPitchforkPaneView(this)];
  }
  /**
   * Calculate the Schiff pivot point (midpoint between p0 and p1)
   */
  getSchiffPivot(p0, p1) {
    return midpoint(p0, p1);
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p0 || !p1 || !p2) return [];
    const geometries = [];
    const schiffPivot = this.getSchiffPivot(p0, p1);
    const mid = midpoint(p1, p2);
    if (this._pitchforkOptions.showMedianLine) {
      geometries.push({
        type: "line",
        start: schiffPivot,
        end: mid,
        extendRight: this._pitchforkOptions.extendLines
      });
    }
    const dx = mid.x - schiffPivot.x;
    const dy = mid.y - schiffPivot.y;
    if (this._pitchforkOptions.showOuterLines) {
      const p1End = { x: p1.x + dx * 2, y: p1.y + dy * 2 };
      geometries.push({
        type: "line",
        start: p1,
        end: p1End,
        extendRight: this._pitchforkOptions.extendLines
      });
      const p2End = { x: p2.x + dx * 2, y: p2.y + dy * 2 };
      geometries.push({
        type: "line",
        start: p2,
        end: p2End,
        extendRight: this._pitchforkOptions.extendLines
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p0 || !p1 || !p2) return false;
    const schiffPivot = this.getSchiffPivot(p0, p1);
    const mid = midpoint(p1, p2);
    if (distanceToLineSegment(point, schiffPivot, mid) <= _SchiffPitchfork.HIT_THRESHOLD) return true;
    const dx = mid.x - schiffPivot.x;
    const dy = mid.y - schiffPivot.y;
    const p1End = { x: p1.x + dx * 2, y: p1.y + dy * 2 };
    const p2End = { x: p2.x + dx * 2, y: p2.y + dy * 2 };
    if (distanceToLineSegment(point, p1, p1End) <= _SchiffPitchfork.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, p2, p2End) <= _SchiffPitchfork.HIT_THRESHOLD) return true;
    return false;
  }
  clone(newId) {
    return new _SchiffPitchfork(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._pitchforkOptions }
    );
  }
  static create(id, pivot, swing1, swing2, style, options) {
    return new _SchiffPitchfork(id, [pivot, swing1, swing2], style, options);
  }
};
__publicField(_SchiffPitchfork, "REQUIRED_ANCHORS", 3);
__publicField(_SchiffPitchfork, "HIT_THRESHOLD", 5);
let SchiffPitchfork = _SchiffPitchfork;
class ModifiedSchiffPitchforkPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new ModifiedSchiffPitchforkPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class ModifiedSchiffPitchforkPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p0 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p1 = this._drawing.anchorToPixel(anchors[1], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!p0 || !p1 || !p2) return;
    const options = this._drawing.pitchforkOptions;
    const modifiedPivot = this._drawing.getModifiedSchiffPivot(p0, p1);
    const mid = midpoint(p1, p2);
    const dx = mid.x - modifiedPivot.x;
    const dy = mid.y - modifiedPivot.y;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const medianEnd = { x: modifiedPivot.x + dx * 3, y: modifiedPivot.y + dy * 3 };
    const p1End = { x: p1.x + dx * 3, y: p1.y + dy * 3 };
    const p2End = { x: p2.x + dx * 3, y: p2.y + dy * 3 };
    let drawMedianEnd = medianEnd;
    let drawP1End = p1End;
    let drawP2End = p2End;
    if (options.extendLines) {
      const extMedian = extendLineToViewport(modifiedPivot, medianEnd, viewport.width, viewport.height, false, true);
      const extP1 = extendLineToViewport(p1, p1End, viewport.width, viewport.height, false, true);
      const extP2 = extendLineToViewport(p2, p2End, viewport.width, viewport.height, false, true);
      drawMedianEnd = extMedian.end;
      drawP1End = extP1.end;
      drawP2End = extP2.end;
    }
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.beginPath();
      ctx.moveTo(p1.x * pixelRatio, p1.y * pixelRatio);
      ctx.lineTo(drawP1End.x * pixelRatio, drawP1End.y * pixelRatio);
      ctx.lineTo(drawP2End.x * pixelRatio, drawP2End.y * pixelRatio);
      ctx.lineTo(p2.x * pixelRatio, p2.y * pixelRatio);
      ctx.closePath();
      ctx.fill();
    }
    if (options.showMedianLine) {
      drawDashedLine(ctx, modifiedPivot, drawMedianEnd, [5, 5], pixelRatio);
    }
    if (options.showOuterLines) {
      drawLine(ctx, p1, drawP1End, pixelRatio);
      drawLine(ctx, p2, drawP2End, pixelRatio);
    }
    ctx.globalAlpha = 0.5;
    drawLine(ctx, p0, p1, pixelRatio);
    drawLine(ctx, p0, p2, pixelRatio);
    drawLine(ctx, p1, p2, pixelRatio);
    ctx.globalAlpha = 1;
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _ModifiedSchiffPitchfork = class _ModifiedSchiffPitchfork extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showMedianLine, showOuterLines, extendLines, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "modified-schiff-pitchfork");
    __publicField(this, "_pitchforkOptions");
    this._pitchforkOptions = {
      ...this._options,
      showMedianLine: showMedianLine ?? true,
      showOuterLines: showOuterLines ?? true,
      extendLines: extendLines ?? true,
      filled: filled ?? true
    };
  }
  get pitchforkOptions() {
    return this._pitchforkOptions;
  }
  setPitchforkOptions(options) {
    this._pitchforkOptions = { ...this._pitchforkOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _ModifiedSchiffPitchfork.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new ModifiedSchiffPitchforkPaneView(this)];
  }
  /**
   * Calculate the Modified Schiff pivot point.
   * It's the midpoint between p0 and a point directly below/above p0 at p1's y-level.
   */
  getModifiedSchiffPivot(p0, p1) {
    const verticalPoint = { x: p0.x, y: p1.y };
    return midpoint(p0, verticalPoint);
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p0 || !p1 || !p2) return [];
    const geometries = [];
    const modifiedPivot = this.getModifiedSchiffPivot(p0, p1);
    const mid = midpoint(p1, p2);
    if (this._pitchforkOptions.showMedianLine) {
      geometries.push({
        type: "line",
        start: modifiedPivot,
        end: mid,
        extendRight: this._pitchforkOptions.extendLines
      });
    }
    const dx = mid.x - modifiedPivot.x;
    const dy = mid.y - modifiedPivot.y;
    if (this._pitchforkOptions.showOuterLines) {
      const p1End = { x: p1.x + dx * 2, y: p1.y + dy * 2 };
      geometries.push({
        type: "line",
        start: p1,
        end: p1End,
        extendRight: this._pitchforkOptions.extendLines
      });
      const p2End = { x: p2.x + dx * 2, y: p2.y + dy * 2 };
      geometries.push({
        type: "line",
        start: p2,
        end: p2End,
        extendRight: this._pitchforkOptions.extendLines
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p0 || !p1 || !p2) return false;
    const modifiedPivot = this.getModifiedSchiffPivot(p0, p1);
    const mid = midpoint(p1, p2);
    if (distanceToLineSegment(point, modifiedPivot, mid) <= _ModifiedSchiffPitchfork.HIT_THRESHOLD) return true;
    const dx = mid.x - modifiedPivot.x;
    const dy = mid.y - modifiedPivot.y;
    const p1End = { x: p1.x + dx * 2, y: p1.y + dy * 2 };
    const p2End = { x: p2.x + dx * 2, y: p2.y + dy * 2 };
    if (distanceToLineSegment(point, p1, p1End) <= _ModifiedSchiffPitchfork.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, p2, p2End) <= _ModifiedSchiffPitchfork.HIT_THRESHOLD) return true;
    return false;
  }
  clone(newId) {
    return new _ModifiedSchiffPitchfork(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._pitchforkOptions }
    );
  }
  static create(id, pivot, swing1, swing2, style, options) {
    return new _ModifiedSchiffPitchfork(id, [pivot, swing1, swing2], style, options);
  }
};
__publicField(_ModifiedSchiffPitchfork, "REQUIRED_ANCHORS", 3);
__publicField(_ModifiedSchiffPitchfork, "HIT_THRESHOLD", 5);
let ModifiedSchiffPitchfork = _ModifiedSchiffPitchfork;
class InsidePitchforkPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new InsidePitchforkPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class InsidePitchforkPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p0 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p1 = this._drawing.anchorToPixel(anchors[1], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!p0 || !p1 || !p2) return;
    const options = this._drawing.pitchforkOptions;
    const mid = midpoint(p1, p2);
    const dx = mid.x - p0.x;
    const dy = mid.y - p0.y;
    const convergencePoint = this._drawing.getConvergencePoint(p0, mid, 3);
    applyStyle(ctx, this._drawing.style, pixelRatio);
    const medianEnd = { x: p0.x + dx * 3, y: p0.y + dy * 3 };
    let drawMedianEnd = medianEnd;
    let drawConvergence = convergencePoint;
    if (options.extendLines) {
      const extMedian = extendLineToViewport(p0, medianEnd, viewport.width, viewport.height, false, true);
      drawMedianEnd = extMedian.end;
      const extP1 = extendLineToViewport(p1, convergencePoint, viewport.width, viewport.height, false, true);
      const extP2 = extendLineToViewport(p2, convergencePoint, viewport.width, viewport.height, false, true);
      drawConvergence = {
        x: Math.max(extP1.end.x, extP2.end.x, convergencePoint.x),
        y: (extP1.end.y + extP2.end.y) / 2
      };
    }
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.beginPath();
      ctx.moveTo(p1.x * pixelRatio, p1.y * pixelRatio);
      ctx.lineTo(drawConvergence.x * pixelRatio, drawConvergence.y * pixelRatio);
      ctx.lineTo(p2.x * pixelRatio, p2.y * pixelRatio);
      ctx.closePath();
      ctx.fill();
    }
    if (options.showMedianLine) {
      drawDashedLine(ctx, p0, drawMedianEnd, [5, 5], pixelRatio);
    }
    if (options.showOuterLines) {
      if (options.extendLines) {
        const ext1 = extendLineToViewport(p1, convergencePoint, viewport.width, viewport.height, false, true);
        const ext2 = extendLineToViewport(p2, convergencePoint, viewport.width, viewport.height, false, true);
        drawLine(ctx, p1, ext1.end, pixelRatio);
        drawLine(ctx, p2, ext2.end, pixelRatio);
      } else {
        drawLine(ctx, p1, convergencePoint, pixelRatio);
        drawLine(ctx, p2, convergencePoint, pixelRatio);
      }
    }
    ctx.globalAlpha = 0.5;
    drawLine(ctx, p0, p1, pixelRatio);
    drawLine(ctx, p0, p2, pixelRatio);
    drawLine(ctx, p1, p2, pixelRatio);
    ctx.globalAlpha = 1;
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _InsidePitchfork = class _InsidePitchfork extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showMedianLine, showOuterLines, extendLines, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "inside-pitchfork");
    __publicField(this, "_pitchforkOptions");
    this._pitchforkOptions = {
      ...this._options,
      showMedianLine: showMedianLine ?? true,
      showOuterLines: showOuterLines ?? true,
      extendLines: extendLines ?? true,
      filled: filled ?? true
    };
  }
  get pitchforkOptions() {
    return this._pitchforkOptions;
  }
  setPitchforkOptions(options) {
    this._pitchforkOptions = { ...this._pitchforkOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _InsidePitchfork.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new InsidePitchforkPaneView(this)];
  }
  /**
   * Calculate the convergence point on the median line where outer lines meet.
   * This is a point further along the median line.
   */
  getConvergencePoint(p0, mid, factor = 3) {
    const dx = mid.x - p0.x;
    const dy = mid.y - p0.y;
    return {
      x: p0.x + dx * factor,
      y: p0.y + dy * factor
    };
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p0 || !p1 || !p2) return [];
    const geometries = [];
    const mid = midpoint(p1, p2);
    if (this._pitchforkOptions.showMedianLine) {
      geometries.push({
        type: "line",
        start: p0,
        end: mid,
        extendRight: this._pitchforkOptions.extendLines
      });
    }
    const convergencePoint = this.getConvergencePoint(p0, mid, 3);
    if (this._pitchforkOptions.showOuterLines) {
      geometries.push({
        type: "line",
        start: p1,
        end: convergencePoint,
        extendRight: this._pitchforkOptions.extendLines
      });
      geometries.push({
        type: "line",
        start: p2,
        end: convergencePoint,
        extendRight: this._pitchforkOptions.extendLines
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p0 || !p1 || !p2) return false;
    const mid = midpoint(p1, p2);
    const convergencePoint = this.getConvergencePoint(p0, mid, 3);
    if (distanceToLineSegment(point, p0, mid) <= _InsidePitchfork.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, p1, convergencePoint) <= _InsidePitchfork.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, p2, convergencePoint) <= _InsidePitchfork.HIT_THRESHOLD) return true;
    return false;
  }
  clone(newId) {
    return new _InsidePitchfork(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._pitchforkOptions }
    );
  }
  static create(id, pivot, swing1, swing2, style, options) {
    return new _InsidePitchfork(id, [pivot, swing1, swing2], style, options);
  }
};
__publicField(_InsidePitchfork, "REQUIRED_ANCHORS", 3);
__publicField(_InsidePitchfork, "HIT_THRESHOLD", 5);
let InsidePitchfork = _InsidePitchfork;
class GannBoxPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new GannBoxPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class GannBoxPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const options = this._drawing.gannOptions;
    const priceLevels = options.priceLevels ?? GANN_LEVELS;
    const timeLevels = options.timeLevels ?? GANN_LEVELS;
    const left = Math.min(p1.x, p2.x);
    const right = Math.max(p1.x, p2.x);
    const top = Math.min(p1.y, p2.y);
    const bottom = Math.max(p1.y, p2.y);
    const width = right - left;
    const height = bottom - top;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.fillRect(left * pixelRatio, top * pixelRatio, width * pixelRatio, height * pixelRatio);
    }
    drawRect(ctx, { x: left, y: top }, width, height, false, pixelRatio);
    ctx.globalAlpha = 0.6;
    for (const level of priceLevels) {
      if (level === 0 || level === 1) continue;
      const y2 = top + height * level;
      drawDashedLine(ctx, { x: left, y: y2 }, { x: right, y: y2 }, [3, 3], pixelRatio);
      drawLabel(
        ctx,
        `${(level * 100).toFixed(0)}%`,
        { x: right + 5, y: y2 },
        {
          font: "10px sans-serif",
          textColor: this._drawing.style.lineColor,
          backgroundColor: "transparent",
          padding: 2
        },
        pixelRatio
      );
    }
    for (const level of timeLevels) {
      if (level === 0 || level === 1) continue;
      const x2 = left + width * level;
      drawDashedLine(ctx, { x: x2, y: top }, { x: x2, y: bottom }, [3, 3], pixelRatio);
    }
    ctx.globalAlpha = 1;
    if (options.showDiagonals) {
      ctx.globalAlpha = 0.5;
      drawLine(ctx, { x: left, y: top }, { x: right, y: bottom }, pixelRatio);
      drawLine(ctx, { x: left, y: bottom }, { x: right, y: top }, pixelRatio);
      ctx.globalAlpha = 1;
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const GANN_LEVELS = [0, 0.25, 0.333, 0.5, 0.667, 0.75, 1];
const _GannBox = class _GannBox extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { priceLevels, timeLevels, showDiagonals, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "gann-box");
    __publicField(this, "_gannOptions");
    this._gannOptions = {
      ...this._options,
      priceLevels: priceLevels ?? GANN_LEVELS,
      timeLevels: timeLevels ?? GANN_LEVELS,
      showDiagonals: showDiagonals ?? true,
      filled: filled ?? false
    };
  }
  get gannOptions() {
    return this._gannOptions;
  }
  setGannOptions(options) {
    this._gannOptions = { ...this._gannOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _GannBox.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new GannBoxPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return [];
    const geometries = [];
    const priceLevels = this._gannOptions.priceLevels ?? GANN_LEVELS;
    const timeLevels = this._gannOptions.timeLevels ?? GANN_LEVELS;
    const left = Math.min(p1.x, p2.x);
    const right = Math.max(p1.x, p2.x);
    const top = Math.min(p1.y, p2.y);
    const bottom = Math.max(p1.y, p2.y);
    const width = right - left;
    const height = bottom - top;
    geometries.push({
      type: "rectangle",
      topLeft: { x: left, y: top },
      width,
      height
    });
    for (const level of priceLevels) {
      if (level === 0 || level === 1) continue;
      const y2 = top + height * level;
      geometries.push({
        type: "line",
        start: { x: left, y: y2 },
        end: { x: right, y: y2 }
      });
    }
    for (const level of timeLevels) {
      if (level === 0 || level === 1) continue;
      const x2 = left + width * level;
      geometries.push({
        type: "line",
        start: { x: x2, y: top },
        end: { x: x2, y: bottom }
      });
    }
    if (this._gannOptions.showDiagonals) {
      geometries.push({
        type: "line",
        start: { x: left, y: top },
        end: { x: right, y: bottom }
      });
      geometries.push({
        type: "line",
        start: { x: left, y: bottom },
        end: { x: right, y: top }
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    const left = Math.min(p1.x, p2.x);
    const right = Math.max(p1.x, p2.x);
    const top = Math.min(p1.y, p2.y);
    const bottom = Math.max(p1.y, p2.y);
    return point.x >= left && point.x <= right && point.y >= top && point.y <= bottom;
  }
  clone(newId) {
    return new _GannBox(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._gannOptions }
    );
  }
  static create(id, corner1, corner2, style, options) {
    return new _GannBox(id, [corner1, corner2], style, options);
  }
};
__publicField(_GannBox, "REQUIRED_ANCHORS", 2);
__publicField(_GannBox, "HIT_THRESHOLD", 5);
let GannBox = _GannBox;
const GANN_COLORS = {
  "8x1": "#F44336",
  "4x1": "#E91E63",
  "3x1": "#9C27B0",
  "2x1": "#673AB7",
  "1x1": "#2196F3",
  "1x2": "#00BCD4",
  "1x3": "#4CAF50",
  "1x4": "#8BC34A",
  "1x8": "#CDDC39"
};
class GannFanPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new GannFanPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class GannFanPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const options = this._drawing.gannOptions;
    const angles = options.angles ?? GANN_FAN_ANGLES;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const baseLen = Math.sqrt(dx * dx + dy * dy);
    if (baseLen === 0) return;
    const unitX = dx / baseLen;
    const unitY = dy / baseLen;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    for (const angle of angles) {
      const fanDx = unitX * baseLen * 3;
      const fanDy = unitY * baseLen * 3 * angle.ratio;
      let end = {
        x: p1.x + fanDx,
        y: p1.y + fanDy
      };
      if (options.extendLines) {
        const extended = extendLineToViewport(p1, end, viewport.width, viewport.height, false, true);
        end = extended.end;
      }
      const color = GANN_COLORS[angle.label] ?? this._drawing.style.lineColor;
      ctx.strokeStyle = color;
      ctx.lineWidth = (angle.label === "1x1" ? 2 : 1) * this._drawing.style.lineWidth * pixelRatio;
      drawLine(ctx, p1, end, pixelRatio);
      if (options.showLabels) {
        const labelPos = {
          x: p1.x + fanDx * 0.3,
          y: p1.y + fanDy * 0.3
        };
        drawLabel(
          ctx,
          angle.label,
          labelPos,
          {
            font: "10px sans-serif",
            textColor: "#ffffff",
            backgroundColor: color + "CC",
            padding: 2,
            borderRadius: 2
          },
          pixelRatio
        );
      }
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const GANN_FAN_ANGLES = [
  { ratio: 8, label: "8x1" },
  { ratio: 4, label: "4x1" },
  { ratio: 3, label: "3x1" },
  { ratio: 2, label: "2x1" },
  { ratio: 1, label: "1x1" },
  { ratio: 0.5, label: "1x2" },
  { ratio: 0.333, label: "1x3" },
  { ratio: 0.25, label: "1x4" },
  { ratio: 0.125, label: "1x8" }
];
const _GannFan = class _GannFan extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { angles, showLabels, extendLines, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "gann-fan");
    __publicField(this, "_gannOptions");
    this._gannOptions = {
      ...this._options,
      angles: angles ?? GANN_FAN_ANGLES,
      showLabels: showLabels ?? true,
      extendLines: extendLines ?? true
    };
  }
  get gannOptions() {
    return this._gannOptions;
  }
  setGannOptions(options) {
    this._gannOptions = { ...this._gannOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _GannFan.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new GannFanPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return [];
    const geometries = [];
    const angles = this._gannOptions.angles ?? GANN_FAN_ANGLES;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const baseLen = Math.sqrt(dx * dx + dy * dy);
    if (baseLen === 0) return [];
    const unitX = dx / baseLen;
    const unitY = dy / baseLen;
    for (const angle of angles) {
      const fanDx = unitX * baseLen * 2;
      const fanDy = unitY * baseLen * 2 * angle.ratio;
      const end = {
        x: p1.x + fanDx,
        y: p1.y + fanDy
      };
      geometries.push({
        type: "line",
        start: p1,
        end,
        extendRight: this._gannOptions.extendLines
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    const angles = this._gannOptions.angles ?? GANN_FAN_ANGLES;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const baseLen = Math.sqrt(dx * dx + dy * dy);
    if (baseLen === 0) return false;
    const unitX = dx / baseLen;
    const unitY = dy / baseLen;
    for (const angle of angles) {
      const fanDx = unitX * baseLen * 2;
      const fanDy = unitY * baseLen * 2 * angle.ratio;
      const end = {
        x: p1.x + fanDx,
        y: p1.y + fanDy
      };
      if (distanceToLineSegment(point, p1, end) <= _GannFan.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _GannFan(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._gannOptions }
    );
  }
  static create(id, origin, direction, style, options) {
    return new _GannFan(id, [origin, direction], style, options);
  }
};
__publicField(_GannFan, "REQUIRED_ANCHORS", 2);
__publicField(_GannFan, "HIT_THRESHOLD", 5);
let GannFan = _GannFan;
class GannSquareFixedPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new GannSquareFixedPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class GannSquareFixedPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const center = this._drawing.anchorToPixel(anchors[0], viewport);
    if (!center) return;
    const options = this._drawing.gannOptions;
    const halfSize = this._drawing.getSquarePixelSize(viewport) / 2;
    const levels = options.levels ?? GANN_SQUARE_LEVELS;
    const left = center.x - halfSize;
    const right = center.x + halfSize;
    const top = center.y - halfSize;
    const bottom = center.y + halfSize;
    const size2 = halfSize * 2;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.fillRect(left * pixelRatio, top * pixelRatio, size2 * pixelRatio, size2 * pixelRatio);
    }
    drawRect(ctx, { x: left, y: top }, size2, size2, false, pixelRatio);
    ctx.globalAlpha = 0.5;
    for (const level of levels) {
      if (level === 0 || level === 1) continue;
      const y2 = top + size2 * level;
      const isCardinal = level === 0.5;
      if (isCardinal) {
        ctx.globalAlpha = 0.8;
        drawLine(ctx, { x: left, y: y2 }, { x: right, y: y2 }, pixelRatio);
        ctx.globalAlpha = 0.5;
      } else {
        drawDashedLine(ctx, { x: left, y: y2 }, { x: right, y: y2 }, [3, 3], pixelRatio);
      }
      if (options.showLabels) {
        drawLabel(
          ctx,
          `${(level * 100).toFixed(0)}%`,
          { x: right + 5, y: y2 },
          {
            font: "10px sans-serif",
            textColor: this._drawing.style.lineColor,
            backgroundColor: "transparent",
            padding: 2
          },
          pixelRatio
        );
      }
    }
    for (const level of levels) {
      if (level === 0 || level === 1) continue;
      const x2 = left + size2 * level;
      const isCardinal = level === 0.5;
      if (isCardinal) {
        ctx.globalAlpha = 0.8;
        drawLine(ctx, { x: x2, y: top }, { x: x2, y: bottom }, pixelRatio);
        ctx.globalAlpha = 0.5;
      } else {
        drawDashedLine(ctx, { x: x2, y: top }, { x: x2, y: bottom }, [3, 3], pixelRatio);
      }
    }
    ctx.globalAlpha = 1;
    if (options.showDiagonals) {
      ctx.globalAlpha = 0.7;
      drawLine(ctx, { x: left, y: top }, { x: right, y: bottom }, pixelRatio);
      drawLine(ctx, { x: left, y: bottom }, { x: right, y: top }, pixelRatio);
      ctx.globalAlpha = 1;
    }
    if (options.showArcs) {
      ctx.globalAlpha = 0.4;
      const arcRadius = size2 / 4;
      ctx.beginPath();
      ctx.arc(left * pixelRatio, top * pixelRatio, arcRadius * pixelRatio, 0, Math.PI / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(right * pixelRatio, top * pixelRatio, arcRadius * pixelRatio, Math.PI / 2, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(right * pixelRatio, bottom * pixelRatio, arcRadius * pixelRatio, Math.PI, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(left * pixelRatio, bottom * pixelRatio, arcRadius * pixelRatio, Math.PI * 1.5, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.beginPath();
    ctx.arc(center.x * pixelRatio, center.y * pixelRatio, 3 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const GANN_SQUARE_LEVELS = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
const _GannSquareFixed = class _GannSquareFixed extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { squareSize, levels, showDiagonals, showArcs, showLabels, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "gann-square-fixed");
    __publicField(this, "_gannOptions");
    this._gannOptions = {
      ...this._options,
      squareSize: squareSize ?? 50,
      // Default 50 price units
      levels: levels ?? GANN_SQUARE_LEVELS,
      showDiagonals: showDiagonals ?? true,
      showArcs: showArcs ?? false,
      showLabels: showLabels ?? true,
      filled: filled ?? false
    };
  }
  get gannOptions() {
    return this._gannOptions;
  }
  setGannOptions(options) {
    this._gannOptions = { ...this._gannOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _GannSquareFixed.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new GannSquareFixedPaneView(this)];
  }
  /**
   * Get the square size based on price scale
   */
  getSquarePixelSize(viewport) {
    if (!this.isValid()) return 0;
    const center = this._anchors[0];
    const halfSize = (this._gannOptions.squareSize ?? 50) / 2;
    const topY = viewport.priceScale.priceToCoordinate(center.price + halfSize);
    const bottomY = viewport.priceScale.priceToCoordinate(center.price - halfSize);
    if (topY === null || bottomY === null) return 0;
    return Math.abs(bottomY - topY);
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const center = this.anchorToPixel(this._anchors[0], viewport);
    if (!center) return [];
    const geometries = [];
    const halfSize = this.getSquarePixelSize(viewport) / 2;
    const levels = this._gannOptions.levels ?? GANN_SQUARE_LEVELS;
    const left = center.x - halfSize;
    const right = center.x + halfSize;
    const top = center.y - halfSize;
    const bottom = center.y + halfSize;
    const size2 = halfSize * 2;
    geometries.push({
      type: "rectangle",
      topLeft: { x: left, y: top },
      width: size2,
      height: size2
    });
    for (const level of levels) {
      if (level === 0 || level === 1) continue;
      const y2 = top + size2 * level;
      geometries.push({
        type: "line",
        start: { x: left, y: y2 },
        end: { x: right, y: y2 }
      });
    }
    for (const level of levels) {
      if (level === 0 || level === 1) continue;
      const x2 = left + size2 * level;
      geometries.push({
        type: "line",
        start: { x: x2, y: top },
        end: { x: x2, y: bottom }
      });
    }
    if (this._gannOptions.showDiagonals) {
      geometries.push({
        type: "line",
        start: { x: left, y: top },
        end: { x: right, y: bottom }
      });
      geometries.push({
        type: "line",
        start: { x: left, y: bottom },
        end: { x: right, y: top }
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const center = this.anchorToPixel(this._anchors[0], viewport);
    if (!center) return false;
    const halfSize = this.getSquarePixelSize(viewport) / 2;
    return point.x >= center.x - halfSize && point.x <= center.x + halfSize && point.y >= center.y - halfSize && point.y <= center.y + halfSize;
  }
  clone(newId) {
    return new _GannSquareFixed(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._gannOptions }
    );
  }
  static create(id, center, style, options) {
    return new _GannSquareFixed(id, [center], style, options);
  }
};
__publicField(_GannSquareFixed, "REQUIRED_ANCHORS", 1);
__publicField(_GannSquareFixed, "HIT_THRESHOLD", 5);
let GannSquareFixed = _GannSquareFixed;
class GannSquarePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new GannSquarePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class GannSquarePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const center = this._drawing.anchorToPixel(anchors[0], viewport);
    if (!center) return;
    const options = this._drawing.gannOptions;
    const radius = this._drawing.getSquareRadius(viewport);
    const divisions = options.divisions ?? GANN_SQUARE_DIVISIONS;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.fillRect(
        (center.x - radius) * pixelRatio,
        (center.y - radius) * pixelRatio,
        radius * 2 * pixelRatio,
        radius * 2 * pixelRatio
      );
    }
    drawRect(ctx, { x: center.x - radius, y: center.y - radius }, radius * 2, radius * 2, false, pixelRatio);
    ctx.globalAlpha = 0.4;
    for (let i = 1; i < divisions; i++) {
      const r2 = radius * i / divisions;
      drawRect(ctx, { x: center.x - r2, y: center.y - r2 }, r2 * 2, r2 * 2, false, pixelRatio);
    }
    ctx.globalAlpha = 1;
    if (options.showCardinalCross) {
      ctx.globalAlpha = 0.8;
      drawLine(ctx, { x: center.x - radius, y: center.y }, { x: center.x + radius, y: center.y }, pixelRatio);
      drawLine(ctx, { x: center.x, y: center.y - radius }, { x: center.x, y: center.y + radius }, pixelRatio);
      ctx.globalAlpha = 1;
    }
    if (options.showDiagonals) {
      ctx.globalAlpha = 0.6;
      drawLine(
        ctx,
        { x: center.x - radius, y: center.y - radius },
        { x: center.x + radius, y: center.y + radius },
        pixelRatio
      );
      drawLine(
        ctx,
        { x: center.x - radius, y: center.y + radius },
        { x: center.x + radius, y: center.y - radius },
        pixelRatio
      );
      ctx.globalAlpha = 1;
    }
    if (options.showSpiral) {
      this.drawSpiral(ctx, center, radius, divisions, pixelRatio);
    }
    if (options.showLabels) {
      this.drawNumberLabels(ctx, center, radius, divisions, pixelRatio);
    }
    ctx.beginPath();
    ctx.arc(center.x * pixelRatio, center.y * pixelRatio, 3 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
  drawSpiral(ctx, center, radius, _divisions, pixelRatio) {
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    const totalRotations = 3;
    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps * totalRotations * Math.PI * 2;
      const r2 = t / (totalRotations * Math.PI * 2) * radius;
      const x2 = center.x + r2 * Math.cos(t - Math.PI / 2);
      const y2 = center.y + r2 * Math.sin(t - Math.PI / 2);
      if (i === 0) {
        ctx.moveTo(x2 * pixelRatio, y2 * pixelRatio);
      } else {
        ctx.lineTo(x2 * pixelRatio, y2 * pixelRatio);
      }
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  drawNumberLabels(ctx, center, radius, divisions, pixelRatio) {
    const cellSize = radius / divisions;
    const fontSize = Math.max(8, Math.min(12, cellSize * 0.4));
    ctx.font = `${fontSize * pixelRatio}px sans-serif`;
    ctx.fillStyle = this._drawing.style.lineColor || "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("1", center.x * pixelRatio, center.y * pixelRatio);
    let num = 2;
    let layer = 1;
    const maxLayers = Math.min(divisions, 4);
    while (layer <= maxLayers && num <= 81) {
      const offset = cellSize * layer;
      for (let i = -layer + 1; i <= layer && num <= 81; i++) {
        const x2 = center.x + offset;
        const y2 = center.y - cellSize * i;
        if (Math.abs(x2 - center.x) <= radius && Math.abs(y2 - center.y) <= radius) {
          ctx.fillText(String(num), x2 * pixelRatio, y2 * pixelRatio);
        }
        num++;
      }
      for (let i = layer - 1; i >= -layer && num <= 81; i--) {
        const x2 = center.x + cellSize * i;
        const y2 = center.y - offset;
        if (Math.abs(x2 - center.x) <= radius && Math.abs(y2 - center.y) <= radius) {
          ctx.fillText(String(num), x2 * pixelRatio, y2 * pixelRatio);
        }
        num++;
      }
      for (let i = -layer + 1; i <= layer && num <= 81; i++) {
        const x2 = center.x - offset;
        const y2 = center.y + cellSize * i;
        if (Math.abs(x2 - center.x) <= radius && Math.abs(y2 - center.y) <= radius) {
          ctx.fillText(String(num), x2 * pixelRatio, y2 * pixelRatio);
        }
        num++;
      }
      for (let i = -layer + 1; i <= layer && num <= 81; i++) {
        const x2 = center.x + cellSize * i;
        const y2 = center.y + offset;
        if (Math.abs(x2 - center.x) <= radius && Math.abs(y2 - center.y) <= radius) {
          ctx.fillText(String(num), x2 * pixelRatio, y2 * pixelRatio);
        }
        num++;
      }
      layer++;
    }
  }
}
const GANN_SQUARE_DIVISIONS = 8;
const _GannSquare = class _GannSquare extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { divisions, showDiagonals, showCardinalCross, showSpiral, showLabels, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "gann-square");
    __publicField(this, "_gannOptions");
    this._gannOptions = {
      ...this._options,
      divisions: divisions ?? GANN_SQUARE_DIVISIONS,
      showDiagonals: showDiagonals ?? true,
      showCardinalCross: showCardinalCross ?? true,
      showSpiral: showSpiral ?? false,
      showLabels: showLabels ?? true,
      filled: filled ?? false
    };
  }
  get gannOptions() {
    return this._gannOptions;
  }
  setGannOptions(options) {
    this._gannOptions = { ...this._gannOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _GannSquare.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new GannSquarePaneView(this)];
  }
  /**
   * Get the square size from center to corner
   */
  getSquareRadius(viewport) {
    if (!this.isValid()) return 0;
    const center = this.anchorToPixel(this._anchors[0], viewport);
    const corner = this.anchorToPixel(this._anchors[1], viewport);
    if (!center || !corner) return 0;
    const dx = Math.abs(corner.x - center.x);
    const dy = Math.abs(corner.y - center.y);
    return Math.max(dx, dy);
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const center = this.anchorToPixel(this._anchors[0], viewport);
    if (!center) return [];
    const geometries = [];
    const radius = this.getSquareRadius(viewport);
    const divisions = this._gannOptions.divisions ?? GANN_SQUARE_DIVISIONS;
    geometries.push({
      type: "rectangle",
      topLeft: { x: center.x - radius, y: center.y - radius },
      width: radius * 2,
      height: radius * 2
    });
    for (let i = 1; i < divisions; i++) {
      const r2 = radius * i / divisions;
      geometries.push({
        type: "rectangle",
        topLeft: { x: center.x - r2, y: center.y - r2 },
        width: r2 * 2,
        height: r2 * 2
      });
    }
    if (this._gannOptions.showCardinalCross) {
      geometries.push({
        type: "line",
        start: { x: center.x - radius, y: center.y },
        end: { x: center.x + radius, y: center.y }
      });
      geometries.push({
        type: "line",
        start: { x: center.x, y: center.y - radius },
        end: { x: center.x, y: center.y + radius }
      });
    }
    if (this._gannOptions.showDiagonals) {
      geometries.push({
        type: "line",
        start: { x: center.x - radius, y: center.y - radius },
        end: { x: center.x + radius, y: center.y + radius }
      });
      geometries.push({
        type: "line",
        start: { x: center.x - radius, y: center.y + radius },
        end: { x: center.x + radius, y: center.y - radius }
      });
    }
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const center = this.anchorToPixel(this._anchors[0], viewport);
    if (!center) return false;
    const radius = this.getSquareRadius(viewport);
    return point.x >= center.x - radius && point.x <= center.x + radius && point.y >= center.y - radius && point.y <= center.y + radius;
  }
  clone(newId) {
    return new _GannSquare(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._gannOptions }
    );
  }
  static create(id, center, corner, style, options) {
    return new _GannSquare(id, [center, corner], style, options);
  }
};
__publicField(_GannSquare, "REQUIRED_ANCHORS", 2);
__publicField(_GannSquare, "HIT_THRESHOLD", 5);
let GannSquare = _GannSquare;
const DEFAULT_POSITION_BOX_WIDTH = 200;
const MIN_SPAN = 4;
function positionBoxWidth(entryX, stopX, targetX) {
  const span = Math.max(stopX, targetX) - entryX;
  return span >= MIN_SPAN ? span : DEFAULT_POSITION_BOX_WIDTH;
}
class LongPositionPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new LongPositionPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class LongPositionPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const entry = this._drawing.anchorToPixel(anchors[0], viewport);
    const stopLoss = this._drawing.anchorToPixel(anchors[1], viewport);
    const takeProfit = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!entry || !stopLoss || !takeProfit) return;
    const options = this._drawing.positionOptions;
    const info = this._drawing.getPositionInfo();
    const width = positionBoxWidth(entry.x, stopLoss.x, takeProfit.x);
    ctx.fillStyle = "rgba(239, 83, 80, 0.3)";
    const riskTop = Math.min(entry.y, stopLoss.y);
    const riskHeight = Math.abs(stopLoss.y - entry.y);
    ctx.fillRect(entry.x * pixelRatio, riskTop * pixelRatio, width * pixelRatio, riskHeight * pixelRatio);
    ctx.strokeStyle = "#ef5350";
    ctx.lineWidth = 1 * pixelRatio;
    ctx.strokeRect(entry.x * pixelRatio, riskTop * pixelRatio, width * pixelRatio, riskHeight * pixelRatio);
    ctx.fillStyle = "rgba(38, 166, 154, 0.3)";
    const rewardTop = Math.min(entry.y, takeProfit.y);
    const rewardHeight = Math.abs(takeProfit.y - entry.y);
    ctx.fillRect(entry.x * pixelRatio, rewardTop * pixelRatio, width * pixelRatio, rewardHeight * pixelRatio);
    ctx.strokeStyle = "#26a69a";
    ctx.lineWidth = 1 * pixelRatio;
    ctx.strokeRect(entry.x * pixelRatio, rewardTop * pixelRatio, width * pixelRatio, rewardHeight * pixelRatio);
    ctx.strokeStyle = "#2196F3";
    ctx.lineWidth = 2 * pixelRatio;
    drawLine(ctx, { x: entry.x, y: entry.y }, { x: entry.x + width, y: entry.y }, pixelRatio);
    ctx.strokeStyle = "#ef5350";
    ctx.lineWidth = 2 * pixelRatio;
    ctx.setLineDash([5 * pixelRatio, 3 * pixelRatio]);
    drawLine(ctx, { x: entry.x, y: stopLoss.y }, { x: entry.x + width, y: stopLoss.y }, pixelRatio);
    ctx.strokeStyle = "#26a69a";
    drawLine(ctx, { x: entry.x, y: takeProfit.y }, { x: entry.x + width, y: takeProfit.y }, pixelRatio);
    ctx.setLineDash([]);
    const fontSize = 11;
    ctx.font = `${fontSize * pixelRatio}px sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const labelX = entry.x + width + 5;
    ctx.fillStyle = "#2196F3";
    let entryText = "Entry";
    if (options.showPrices) {
      entryText += `: $${formatPrice(info.entry)}`;
    }
    ctx.fillText(entryText, labelX * pixelRatio, entry.y * pixelRatio);
    ctx.fillStyle = "#ef5350";
    let slText = "Stop";
    if (options.showPrices) {
      slText += `: $${formatPrice(info.stopLoss)}`;
    }
    if (options.showPercentage) {
      slText += ` (-${info.riskPercent.toFixed(2)}%)`;
    }
    ctx.fillText(slText, labelX * pixelRatio, stopLoss.y * pixelRatio);
    ctx.fillStyle = "#26a69a";
    let tpText = "Target";
    if (options.showPrices) {
      tpText += `: $${formatPrice(info.takeProfit)}`;
    }
    if (options.showPercentage) {
      tpText += ` (+${info.rewardPercent.toFixed(2)}%)`;
    }
    ctx.fillText(tpText, labelX * pixelRatio, takeProfit.y * pixelRatio);
    if (options.showRiskReward) {
      ctx.fillStyle = "#ffffff";
      const rrText = `R:R = 1:${info.riskRewardRatio.toFixed(2)}`;
      const rrY = (entry.y + takeProfit.y) / 2;
      ctx.fillText(rrText, (entry.x + 10) * pixelRatio, rrY * pixelRatio);
    }
    ctx.fillStyle = "#26a69a";
    ctx.font = `bold ${14 * pixelRatio}px sans-serif`;
    ctx.fillText("LONG", (entry.x + 10) * pixelRatio, (entry.y - 15) * pixelRatio);
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _LongPosition = class _LongPosition extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showPrices, showPercentage, showRiskReward, showPnL, quantity, accountSize, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "long-position");
    __publicField(this, "_positionOptions");
    this._positionOptions = {
      ...this._options,
      showPrices: showPrices ?? true,
      showPercentage: showPercentage ?? true,
      showRiskReward: showRiskReward ?? true,
      showPnL: showPnL ?? true,
      quantity: quantity ?? 1,
      accountSize: accountSize ?? 1e4
    };
  }
  get positionOptions() {
    return this._positionOptions;
  }
  setPositionOptions(options) {
    this._positionOptions = { ...this._positionOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _LongPosition.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new LongPositionPaneView(this)];
  }
  /**
   * Get position info
   * Anchors: [0] = entry, [1] = stop loss, [2] = take profit
   */
  getPositionInfo() {
    if (!this.isValid()) {
      return {
        entry: 0,
        stopLoss: 0,
        takeProfit: 0,
        risk: 0,
        reward: 0,
        riskRewardRatio: 0,
        riskPercent: 0,
        rewardPercent: 0
      };
    }
    const entry = this._anchors[0].price;
    const stopLoss = this._anchors[1].price;
    const takeProfit = this._anchors[2].price;
    const risk = Math.abs(entry - stopLoss);
    const reward = Math.abs(takeProfit - entry);
    const riskRewardRatio = risk !== 0 ? reward / risk : 0;
    const riskPercent = entry !== 0 ? risk / entry * 100 : 0;
    const rewardPercent = entry !== 0 ? reward / entry * 100 : 0;
    return {
      entry,
      stopLoss,
      takeProfit,
      risk,
      reward,
      riskRewardRatio,
      riskPercent,
      rewardPercent
    };
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return [];
    const geometries = [];
    const width = positionBoxWidth(p1.x, p2.x, p3.x);
    const riskTop = Math.min(p1.y, p2.y);
    const riskHeight = Math.abs(p2.y - p1.y);
    geometries.push({
      type: "rectangle",
      topLeft: { x: p1.x, y: riskTop },
      width,
      height: riskHeight
    });
    const rewardTop = Math.min(p1.y, p3.y);
    const rewardHeight = Math.abs(p3.y - p1.y);
    geometries.push({
      type: "rectangle",
      topLeft: { x: p1.x, y: rewardTop },
      width,
      height: rewardHeight
    });
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return false;
    const width = positionBoxWidth(p1.x, p2.x, p3.x);
    const left = p1.x;
    const right = p1.x + width;
    const top = Math.min(p2.y, p3.y);
    const bottom = Math.max(p2.y, p3.y);
    return point.x >= left && point.x <= right && point.y >= top && point.y <= bottom;
  }
  clone(newId) {
    return new _LongPosition(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._positionOptions }
    );
  }
  static create(id, entry, stopLoss, takeProfit, style, options) {
    return new _LongPosition(id, [entry, stopLoss, takeProfit], style, options);
  }
};
__publicField(_LongPosition, "REQUIRED_ANCHORS", 3);
__publicField(_LongPosition, "HIT_THRESHOLD", 5);
let LongPosition = _LongPosition;
class ShortPositionPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new ShortPositionPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class ShortPositionPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const entry = this._drawing.anchorToPixel(anchors[0], viewport);
    const stopLoss = this._drawing.anchorToPixel(anchors[1], viewport);
    const takeProfit = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!entry || !stopLoss || !takeProfit) return;
    const options = this._drawing.positionOptions;
    const info = this._drawing.getPositionInfo();
    const width = positionBoxWidth(entry.x, stopLoss.x, takeProfit.x);
    ctx.fillStyle = "rgba(239, 83, 80, 0.3)";
    const riskTop = Math.min(entry.y, stopLoss.y);
    const riskHeight = Math.abs(stopLoss.y - entry.y);
    ctx.fillRect(entry.x * pixelRatio, riskTop * pixelRatio, width * pixelRatio, riskHeight * pixelRatio);
    ctx.strokeStyle = "#ef5350";
    ctx.lineWidth = 1 * pixelRatio;
    ctx.strokeRect(entry.x * pixelRatio, riskTop * pixelRatio, width * pixelRatio, riskHeight * pixelRatio);
    ctx.fillStyle = "rgba(38, 166, 154, 0.3)";
    const rewardTop = Math.min(entry.y, takeProfit.y);
    const rewardHeight = Math.abs(takeProfit.y - entry.y);
    ctx.fillRect(entry.x * pixelRatio, rewardTop * pixelRatio, width * pixelRatio, rewardHeight * pixelRatio);
    ctx.strokeStyle = "#26a69a";
    ctx.lineWidth = 1 * pixelRatio;
    ctx.strokeRect(entry.x * pixelRatio, rewardTop * pixelRatio, width * pixelRatio, rewardHeight * pixelRatio);
    ctx.strokeStyle = "#2196F3";
    ctx.lineWidth = 2 * pixelRatio;
    drawLine(ctx, { x: entry.x, y: entry.y }, { x: entry.x + width, y: entry.y }, pixelRatio);
    ctx.strokeStyle = "#ef5350";
    ctx.lineWidth = 2 * pixelRatio;
    ctx.setLineDash([5 * pixelRatio, 3 * pixelRatio]);
    drawLine(ctx, { x: entry.x, y: stopLoss.y }, { x: entry.x + width, y: stopLoss.y }, pixelRatio);
    ctx.strokeStyle = "#26a69a";
    drawLine(ctx, { x: entry.x, y: takeProfit.y }, { x: entry.x + width, y: takeProfit.y }, pixelRatio);
    ctx.setLineDash([]);
    const fontSize = 11;
    ctx.font = `${fontSize * pixelRatio}px sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const labelX = entry.x + width + 5;
    ctx.fillStyle = "#2196F3";
    let entryText = "Entry";
    if (options.showPrices) {
      entryText += `: $${formatPrice(info.entry)}`;
    }
    ctx.fillText(entryText, labelX * pixelRatio, entry.y * pixelRatio);
    ctx.fillStyle = "#ef5350";
    let slText = "Stop";
    if (options.showPrices) {
      slText += `: $${formatPrice(info.stopLoss)}`;
    }
    if (options.showPercentage) {
      slText += ` (-${info.riskPercent.toFixed(2)}%)`;
    }
    ctx.fillText(slText, labelX * pixelRatio, stopLoss.y * pixelRatio);
    ctx.fillStyle = "#26a69a";
    let tpText = "Target";
    if (options.showPrices) {
      tpText += `: $${formatPrice(info.takeProfit)}`;
    }
    if (options.showPercentage) {
      tpText += ` (+${info.rewardPercent.toFixed(2)}%)`;
    }
    ctx.fillText(tpText, labelX * pixelRatio, takeProfit.y * pixelRatio);
    if (options.showRiskReward) {
      ctx.fillStyle = "#ffffff";
      const rrText = `R:R = 1:${info.riskRewardRatio.toFixed(2)}`;
      const rrY = (entry.y + takeProfit.y) / 2;
      ctx.fillText(rrText, (entry.x + 10) * pixelRatio, rrY * pixelRatio);
    }
    ctx.fillStyle = "#ef5350";
    ctx.font = `bold ${14 * pixelRatio}px sans-serif`;
    ctx.fillText("SHORT", (entry.x + 10) * pixelRatio, (entry.y + 15) * pixelRatio);
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _ShortPosition = class _ShortPosition extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showPrices, showPercentage, showRiskReward, showPnL, quantity, accountSize, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "short-position");
    __publicField(this, "_positionOptions");
    this._positionOptions = {
      ...this._options,
      showPrices: showPrices ?? true,
      showPercentage: showPercentage ?? true,
      showRiskReward: showRiskReward ?? true,
      showPnL: showPnL ?? true,
      quantity: quantity ?? 1,
      accountSize: accountSize ?? 1e4
    };
  }
  get positionOptions() {
    return this._positionOptions;
  }
  setPositionOptions(options) {
    this._positionOptions = { ...this._positionOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _ShortPosition.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new ShortPositionPaneView(this)];
  }
  /**
   * Get position info
   * Anchors: [0] = entry, [1] = stop loss (above entry), [2] = take profit (below entry)
   */
  getPositionInfo() {
    if (!this.isValid()) {
      return {
        entry: 0,
        stopLoss: 0,
        takeProfit: 0,
        risk: 0,
        reward: 0,
        riskRewardRatio: 0,
        riskPercent: 0,
        rewardPercent: 0
      };
    }
    const entry = this._anchors[0].price;
    const stopLoss = this._anchors[1].price;
    const takeProfit = this._anchors[2].price;
    const risk = Math.abs(stopLoss - entry);
    const reward = Math.abs(entry - takeProfit);
    const riskRewardRatio = risk !== 0 ? reward / risk : 0;
    const riskPercent = entry !== 0 ? risk / entry * 100 : 0;
    const rewardPercent = entry !== 0 ? reward / entry * 100 : 0;
    return {
      entry,
      stopLoss,
      takeProfit,
      risk,
      reward,
      riskRewardRatio,
      riskPercent,
      rewardPercent
    };
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return [];
    const geometries = [];
    const width = positionBoxWidth(p1.x, p2.x, p3.x);
    const riskTop = Math.min(p1.y, p2.y);
    const riskHeight = Math.abs(p2.y - p1.y);
    geometries.push({
      type: "rectangle",
      topLeft: { x: p1.x, y: riskTop },
      width,
      height: riskHeight
    });
    const rewardTop = Math.min(p1.y, p3.y);
    const rewardHeight = Math.abs(p3.y - p1.y);
    geometries.push({
      type: "rectangle",
      topLeft: { x: p1.x, y: rewardTop },
      width,
      height: rewardHeight
    });
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return false;
    const width = positionBoxWidth(p1.x, p2.x, p3.x);
    const left = p1.x;
    const right = p1.x + width;
    const top = Math.min(p2.y, p3.y);
    const bottom = Math.max(p2.y, p3.y);
    return point.x >= left && point.x <= right && point.y >= top && point.y <= bottom;
  }
  clone(newId) {
    return new _ShortPosition(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._positionOptions }
    );
  }
  static create(id, entry, stopLoss, takeProfit, style, options) {
    return new _ShortPosition(id, [entry, stopLoss, takeProfit], style, options);
  }
};
__publicField(_ShortPosition, "REQUIRED_ANCHORS", 3);
__publicField(_ShortPosition, "HIT_THRESHOLD", 5);
let ShortPosition = _ShortPosition;
class DateRangePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new DateRangePaneRenderer(drawing);
  }
  zOrder() {
    return "bottom";
  }
  renderer() {
    return this._renderer;
  }
}
class DateRangePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio, bitmapSize } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const options = this._drawing.dateRangeOptions;
    const info = this._drawing.getDateRangeInfo();
    const lineColor = this._drawing.style.lineColor || "#2196F3";
    const left = Math.min(p1.x, p2.x);
    const right = Math.max(p1.x, p2.x);
    const width = right - left;
    const height = bitmapSize.height / pixelRatio;
    if (options.filled) {
      ctx.fillStyle = lineColor + "20";
      ctx.fillRect(left * pixelRatio, 0, width * pixelRatio, height * pixelRatio);
    }
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.setLineDash([5 * pixelRatio, 3 * pixelRatio]);
    drawLine(ctx, { x: p1.x, y: 0 }, { x: p1.x, y: height }, pixelRatio);
    drawLine(ctx, { x: p2.x, y: 0 }, { x: p2.x, y: height }, pixelRatio);
    ctx.setLineDash([]);
    const midY = height / 2;
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2 * pixelRatio;
    drawLine(ctx, { x: left, y: midY }, { x: right, y: midY }, pixelRatio);
    const arrowSize = 8;
    ctx.fillStyle = lineColor;
    ctx.beginPath();
    ctx.moveTo(left * pixelRatio, midY * pixelRatio);
    ctx.lineTo((left + arrowSize) * pixelRatio, (midY - arrowSize / 2) * pixelRatio);
    ctx.lineTo((left + arrowSize) * pixelRatio, (midY + arrowSize / 2) * pixelRatio);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(right * pixelRatio, midY * pixelRatio);
    ctx.lineTo((right - arrowSize) * pixelRatio, (midY - arrowSize / 2) * pixelRatio);
    ctx.lineTo((right - arrowSize) * pixelRatio, (midY + arrowSize / 2) * pixelRatio);
    ctx.closePath();
    ctx.fill();
    const centerX = (left + right) / 2;
    const fontSize = 12;
    ctx.font = `${fontSize * pixelRatio}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    let labelText = "";
    if (options.showBars) {
      labelText += `${info.bars} bars`;
    }
    if (options.showDays) {
      if (labelText) labelText += " | ";
      labelText += `${info.days} days`;
    }
    if (labelText) {
      const textMetrics = ctx.measureText(labelText);
      const textWidth = textMetrics.width / pixelRatio;
      const padding = 6;
      const labelY = midY - 10;
      ctx.fillStyle = "#1e222d";
      ctx.fillRect(
        (centerX - textWidth / 2 - padding) * pixelRatio,
        (labelY - fontSize - padding) * pixelRatio,
        (textWidth + padding * 2) * pixelRatio,
        (fontSize + padding * 2) * pixelRatio
      );
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1 * pixelRatio;
      ctx.strokeRect(
        (centerX - textWidth / 2 - padding) * pixelRatio,
        (labelY - fontSize - padding) * pixelRatio,
        (textWidth + padding * 2) * pixelRatio,
        (fontSize + padding * 2) * pixelRatio
      );
      ctx.fillStyle = "#ffffff";
      ctx.fillText(labelText, centerX * pixelRatio, labelY * pixelRatio);
    }
    if (options.showDates) {
      ctx.font = `${10 * pixelRatio}px sans-serif`;
      ctx.fillStyle = lineColor;
      const startDate = this.formatTime(info.startTime);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(startDate, p1.x * pixelRatio, (height - 25) * pixelRatio);
      const endDate = this.formatTime(info.endTime);
      ctx.fillText(endDate, p2.x * pixelRatio, (height - 25) * pixelRatio);
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
  formatTime(time) {
    if (typeof time === "string") {
      return time;
    }
    if (typeof time === "number") {
      const date = new Date(time * 1e3);
      return date.toISOString().split("T")[0];
    }
    return String(time);
  }
}
const _DateRange = class _DateRange extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showBars, showDays, showDates, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "date-range");
    __publicField(this, "_dateRangeOptions");
    this._dateRangeOptions = {
      ...this._options,
      showBars: showBars ?? true,
      showDays: showDays ?? true,
      showDates: showDates ?? true,
      filled: filled ?? true
    };
  }
  get dateRangeOptions() {
    return this._dateRangeOptions;
  }
  setDateRangeOptions(options) {
    this._dateRangeOptions = { ...this._dateRangeOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _DateRange.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new DateRangePaneView(this)];
  }
  /**
   * Get date range info
   */
  getDateRangeInfo() {
    if (!this.isValid()) {
      return { startTime: null, endTime: null, days: 0, bars: 0 };
    }
    const startTime = this._anchors[0].time;
    const endTime = this._anchors[1].time;
    let days = 0;
    if (typeof startTime === "string" && typeof endTime === "string") {
      const start = new Date(startTime);
      const end = new Date(endTime);
      days = Math.abs(Math.floor((end.getTime() - start.getTime()) / (1e3 * 60 * 60 * 24)));
    } else if (typeof startTime === "number" && typeof endTime === "number") {
      days = Math.abs(Math.floor((endTime - startTime) / (60 * 60 * 24)));
    }
    const bars = days;
    return { startTime, endTime, days, bars };
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return [];
    const geometries = [];
    const left = Math.min(p1.x, p2.x);
    const width = Math.abs(p2.x - p1.x);
    geometries.push({
      type: "rectangle",
      topLeft: { x: left, y: 0 },
      width,
      height: viewport.height
    });
    geometries.push({
      type: "line",
      start: { x: p1.x, y: 0 },
      end: { x: p1.x, y: viewport.height }
    });
    geometries.push({
      type: "line",
      start: { x: p2.x, y: 0 },
      end: { x: p2.x, y: viewport.height }
    });
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    const left = Math.min(p1.x, p2.x);
    const right = Math.max(p1.x, p2.x);
    return point.x >= left && point.x <= right;
  }
  clone(newId) {
    return new _DateRange(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._dateRangeOptions }
    );
  }
  static create(id, start, end, style, options) {
    return new _DateRange(id, [start, end], style, options);
  }
};
__publicField(_DateRange, "REQUIRED_ANCHORS", 2);
__publicField(_DateRange, "HIT_THRESHOLD", 5);
let DateRange = _DateRange;
class DatePriceRangePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new DatePriceRangePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class DatePriceRangePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p1 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p2 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p1 || !p2) return;
    const options = this._drawing.measureOptions;
    const info = this._drawing.getMeasureInfo();
    const left = Math.min(p1.x, p2.x);
    const right = Math.max(p1.x, p2.x);
    const top = Math.min(p1.y, p2.y);
    const bottom = Math.max(p1.y, p2.y);
    const width = right - left;
    const height = bottom - top;
    const color = info.isUp ? "#26a69a" : "#ef5350";
    if (options.filled) {
      ctx.fillStyle = color + "20";
      ctx.fillRect(left * pixelRatio, top * pixelRatio, width * pixelRatio, height * pixelRatio);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.strokeRect(left * pixelRatio, top * pixelRatio, width * pixelRatio, height * pixelRatio);
    ctx.lineWidth = 2 * pixelRatio;
    drawLine(ctx, p1, p2, pixelRatio);
    ctx.setLineDash([3 * pixelRatio, 3 * pixelRatio]);
    ctx.lineWidth = 1 * pixelRatio;
    ctx.globalAlpha = 0.5;
    drawLine(ctx, p1, { x: p2.x, y: p1.y }, pixelRatio);
    drawLine(ctx, { x: p2.x, y: p1.y }, p2, pixelRatio);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    const centerX = (left + right) / 2;
    const centerY = (top + bottom) / 2;
    const fontSize = 11;
    const lineHeight = fontSize + 4;
    const padding = 8;
    const lines = [];
    if (options.showPrices) {
      const sign = info.priceChange >= 0 ? "+" : "";
      lines.push(`${sign}$${formatPrice(info.priceChange)}`);
    }
    if (options.showPercentage) {
      const sign = info.priceChangePercent >= 0 ? "+" : "";
      lines.push(`${sign}${info.priceChangePercent.toFixed(2)}%`);
    }
    if (options.showBars) {
      lines.push(`${info.bars} bars`);
    }
    if (options.showDays) {
      lines.push(`${info.days} days`);
    }
    if (lines.length > 0) {
      ctx.font = `${fontSize * pixelRatio}px sans-serif`;
      let maxWidth = 0;
      for (const line of lines) {
        const textWidth = ctx.measureText(line).width / pixelRatio;
        maxWidth = Math.max(maxWidth, textWidth);
      }
      const panelWidth = maxWidth + padding * 2;
      const panelHeight = lines.length * lineHeight + padding * 2;
      const panelX = centerX - panelWidth / 2;
      const panelY = centerY - panelHeight / 2;
      ctx.fillStyle = "#1e222d";
      ctx.fillRect(
        panelX * pixelRatio,
        panelY * pixelRatio,
        panelWidth * pixelRatio,
        panelHeight * pixelRatio
      );
      ctx.strokeStyle = color;
      ctx.lineWidth = 1 * pixelRatio;
      ctx.strokeRect(
        panelX * pixelRatio,
        panelY * pixelRatio,
        panelWidth * pixelRatio,
        panelHeight * pixelRatio
      );
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < lines.length; i++) {
        const textY = panelY + padding + (i + 0.5) * lineHeight;
        ctx.fillText(lines[i], centerX * pixelRatio, textY * pixelRatio);
      }
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p1.x * pixelRatio, p1.y * pixelRatio, 4 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p2.x * pixelRatio, p2.y * pixelRatio, 4 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _DatePriceRange = class _DatePriceRange extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showPrices, showPercentage, showBars, showDays, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "date-price-range");
    __publicField(this, "_measureOptions");
    this._measureOptions = {
      ...this._options,
      showPrices: showPrices ?? true,
      showPercentage: showPercentage ?? true,
      showBars: showBars ?? true,
      showDays: showDays ?? true,
      filled: filled ?? true
    };
  }
  get measureOptions() {
    return this._measureOptions;
  }
  setMeasureOptions(options) {
    this._measureOptions = { ...this._measureOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _DatePriceRange.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new DatePriceRangePaneView(this)];
  }
  /**
   * Get measurement info
   */
  getMeasureInfo() {
    if (!this.isValid()) {
      return {
        startPrice: 0,
        endPrice: 0,
        priceChange: 0,
        priceChangePercent: 0,
        startTime: null,
        endTime: null,
        days: 0,
        bars: 0,
        isUp: true
      };
    }
    const startPrice = this._anchors[0].price;
    const endPrice = this._anchors[1].price;
    const priceChange = endPrice - startPrice;
    const priceChangePercent = startPrice !== 0 ? priceChange / startPrice * 100 : 0;
    const isUp = priceChange >= 0;
    const startTime = this._anchors[0].time;
    const endTime = this._anchors[1].time;
    let days = 0;
    if (typeof startTime === "string" && typeof endTime === "string") {
      const start = new Date(startTime);
      const end = new Date(endTime);
      days = Math.abs(Math.floor((end.getTime() - start.getTime()) / (1e3 * 60 * 60 * 24)));
    } else if (typeof startTime === "number" && typeof endTime === "number") {
      days = Math.abs(Math.floor((endTime - startTime) / (60 * 60 * 24)));
    }
    const bars = days;
    return {
      startPrice,
      endPrice,
      priceChange,
      priceChangePercent,
      startTime,
      endTime,
      days,
      bars,
      isUp
    };
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return [];
    const geometries = [];
    const left = Math.min(p1.x, p2.x);
    const right = Math.max(p1.x, p2.x);
    const top = Math.min(p1.y, p2.y);
    const bottom = Math.max(p1.y, p2.y);
    const width = right - left;
    const height = bottom - top;
    geometries.push({
      type: "rectangle",
      topLeft: { x: left, y: top },
      width,
      height
    });
    geometries.push({
      type: "line",
      start: p1,
      end: p2
    });
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return false;
    const left = Math.min(p1.x, p2.x);
    const right = Math.max(p1.x, p2.x);
    const top = Math.min(p1.y, p2.y);
    const bottom = Math.max(p1.y, p2.y);
    return point.x >= left && point.x <= right && point.y >= top && point.y <= bottom;
  }
  clone(newId) {
    return new _DatePriceRange(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._measureOptions }
    );
  }
  static create(id, start, end, style, options) {
    return new _DatePriceRange(id, [start, end], style, options);
  }
};
__publicField(_DatePriceRange, "REQUIRED_ANCHORS", 2);
__publicField(_DatePriceRange, "HIT_THRESHOLD", 5);
let DatePriceRange = _DatePriceRange;
class ProjectionPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new ProjectionPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class ProjectionPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const pA = this._drawing.anchorToPixel(anchors[0], viewport);
    const pB = this._drawing.anchorToPixel(anchors[1], viewport);
    const pC = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!pA || !pB || !pC) return;
    const options = this._drawing.projectionOptions;
    const info = this._drawing.getProjectionInfo();
    const lineColor = this._drawing.style.lineColor || "#9C27B0";
    const dy = pB.y - pA.y;
    const dx = pB.x - pA.x;
    const pD = {
      x: pC.x + dx,
      y: pC.y + dy
    };
    const color = info.isUp ? "#26a69a" : "#ef5350";
    if (options.filled) {
      const left = Math.min(pC.x, pD.x);
      const top = Math.min(pC.y, pD.y);
      const width = Math.abs(pD.x - pC.x);
      const height = Math.abs(pD.y - pC.y);
      ctx.fillStyle = color + "20";
      ctx.fillRect(left * pixelRatio, top * pixelRatio, width * pixelRatio, height * pixelRatio);
    }
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2 * pixelRatio;
    drawLine(ctx, pA, pB, pixelRatio);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 * pixelRatio;
    drawLine(ctx, pC, pD, pixelRatio);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.globalAlpha = 0.5;
    drawDashedLine(ctx, pA, pC, [5, 3], pixelRatio);
    drawDashedLine(ctx, pB, pD, [5, 3], pixelRatio);
    ctx.globalAlpha = 1;
    const points = [
      { point: pA, label: "A" },
      { point: pB, label: "B" },
      { point: pC, label: "C" },
      { point: pD, label: "D" }
    ];
    const fontSize = 11;
    ctx.font = `bold ${fontSize * pixelRatio}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const { point, label } of points) {
      ctx.fillStyle = label === "D" ? color : lineColor;
      ctx.beginPath();
      ctx.arc(point.x * pixelRatio, point.y * pixelRatio, 6 * pixelRatio, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, point.x * pixelRatio, point.y * pixelRatio);
    }
    if (options.showLabels) {
      const panelX = pD.x + 15;
      const panelY = pD.y;
      const padding = 6;
      const lineHeight = fontSize + 3;
      const lines = [];
      if (options.showPrices) {
        lines.push(`Target: $${formatPrice(info.targetPrice)}`);
      }
      if (options.showPercentage) {
        const sign = info.movePercent >= 0 ? "+" : "";
        lines.push(`Move: ${sign}${info.movePercent.toFixed(2)}%`);
      }
      if (lines.length > 0) {
        ctx.font = `${fontSize * pixelRatio}px sans-serif`;
        let maxWidth = 0;
        for (const line of lines) {
          const textWidth = ctx.measureText(line).width / pixelRatio;
          maxWidth = Math.max(maxWidth, textWidth);
        }
        const boxWidth = maxWidth + padding * 2;
        const boxHeight = lines.length * lineHeight + padding * 2;
        ctx.fillStyle = "#1e222d";
        ctx.fillRect(
          panelX * pixelRatio,
          (panelY - boxHeight / 2) * pixelRatio,
          boxWidth * pixelRatio,
          boxHeight * pixelRatio
        );
        ctx.strokeStyle = color;
        ctx.lineWidth = 1 * pixelRatio;
        ctx.strokeRect(
          panelX * pixelRatio,
          (panelY - boxHeight / 2) * pixelRatio,
          boxWidth * pixelRatio,
          boxHeight * pixelRatio
        );
        ctx.fillStyle = color;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        for (let i = 0; i < lines.length; i++) {
          const textY = panelY - boxHeight / 2 + padding + i * lineHeight;
          ctx.fillText(lines[i], (panelX + padding) * pixelRatio, textY * pixelRatio);
        }
      }
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Projection = class _Projection extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showPrices, showPercentage, showLabels, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "projection");
    __publicField(this, "_projectionOptions");
    this._projectionOptions = {
      ...this._options,
      showPrices: showPrices ?? true,
      showPercentage: showPercentage ?? true,
      showLabels: showLabels ?? true,
      filled: filled ?? true
    };
  }
  get projectionOptions() {
    return this._projectionOptions;
  }
  setProjectionOptions(options) {
    this._projectionOptions = { ...this._projectionOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _Projection.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new ProjectionPaneView(this)];
  }
  /**
   * Get projection info
   * Anchors: [0] = A (start of reference move)
   *          [1] = B (end of reference move)
   *          [2] = C (projection start point)
   */
  getProjectionInfo() {
    if (!this.isValid()) {
      return {
        priceA: 0,
        priceB: 0,
        priceC: 0,
        targetPrice: 0,
        moveSize: 0,
        movePercent: 0,
        isUp: true
      };
    }
    const priceA = this._anchors[0].price;
    const priceB = this._anchors[1].price;
    const priceC = this._anchors[2].price;
    const moveSize = priceB - priceA;
    const movePercent = priceA !== 0 ? moveSize / priceA * 100 : 0;
    const targetPrice = priceC + moveSize;
    const isUp = moveSize >= 0;
    return {
      priceA,
      priceB,
      priceC,
      targetPrice,
      moveSize,
      movePercent,
      isUp
    };
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const pA = this.anchorToPixel(this._anchors[0], viewport);
    const pB = this.anchorToPixel(this._anchors[1], viewport);
    const pC = this.anchorToPixel(this._anchors[2], viewport);
    if (!pA || !pB || !pC) return [];
    const geometries = [];
    geometries.push({
      type: "line",
      start: pA,
      end: pB
    });
    const dy = pB.y - pA.y;
    const dx = pB.x - pA.x;
    const pD = {
      x: pC.x + dx,
      y: pC.y + dy
    };
    geometries.push({
      type: "line",
      start: pC,
      end: pD
    });
    geometries.push({
      type: "line",
      start: pA,
      end: pC
    });
    geometries.push({
      type: "line",
      start: pB,
      end: pD
    });
    const left = Math.min(pC.x, pD.x);
    const right = Math.max(pC.x, pD.x);
    const top = Math.min(pC.y, pD.y);
    const bottom = Math.max(pC.y, pD.y);
    geometries.push({
      type: "rectangle",
      topLeft: { x: left, y: top },
      width: right - left,
      height: bottom - top
    });
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const pA = this.anchorToPixel(this._anchors[0], viewport);
    const pB = this.anchorToPixel(this._anchors[1], viewport);
    const pC = this.anchorToPixel(this._anchors[2], viewport);
    if (!pA || !pB || !pC) return false;
    const dy = pB.y - pA.y;
    const dx = pB.x - pA.x;
    const pD = {
      x: pC.x + dx,
      y: pC.y + dy
    };
    if (distanceToLineSegment(point, pA, pB) <= _Projection.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, pC, pD) <= _Projection.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, pA, pC) <= _Projection.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, pB, pD) <= _Projection.HIT_THRESHOLD) return true;
    return false;
  }
  clone(newId) {
    return new _Projection(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._projectionOptions }
    );
  }
  static create(id, pointA, pointB, pointC, style, options) {
    return new _Projection(id, [pointA, pointB, pointC], style, options);
  }
};
__publicField(_Projection, "REQUIRED_ANCHORS", 3);
__publicField(_Projection, "HIT_THRESHOLD", 5);
let Projection = _Projection;
class TextAnnotationPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new TextAnnotationPaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class TextAnnotationPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const p2 = this._drawing.anchorToPixel(anchor, viewport);
    if (!p2) return;
    const options = this._drawing.textOptions;
    const text = options.text ?? "";
    const fontSize = (options.fontSize ?? 14) * pixelRatio;
    const fontFamily = options.fontFamily ?? "sans-serif";
    const fontWeight = options.fontWeight ?? "normal";
    const padding = (options.padding ?? 8) * pixelRatio;
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.textAlign = options.textAlign ?? "left";
    ctx.textBaseline = "middle";
    const metrics = ctx.measureText(text);
    const textWidth = metrics.width;
    const textHeight = fontSize;
    const x2 = p2.x * pixelRatio;
    const y2 = p2.y * pixelRatio;
    let boxX = x2;
    if (options.textAlign === "center") {
      boxX = x2 - textWidth / 2;
    } else if (options.textAlign === "right") {
      boxX = x2 - textWidth;
    }
    if (options.backgroundColor) {
      ctx.fillStyle = options.backgroundColor;
      ctx.beginPath();
      ctx.roundRect(
        boxX - padding,
        y2 - textHeight / 2 - padding,
        textWidth + padding * 2,
        textHeight + padding * 2,
        4 * pixelRatio
      );
      ctx.fill();
    }
    if (options.borderColor) {
      ctx.strokeStyle = options.borderColor;
      ctx.lineWidth = 1 * pixelRatio;
      ctx.beginPath();
      ctx.roundRect(
        boxX - padding,
        y2 - textHeight / 2 - padding,
        textWidth + padding * 2,
        textHeight + padding * 2,
        4 * pixelRatio
      );
      ctx.stroke();
    }
    ctx.fillStyle = this._drawing.style.labelColor ?? "#000000";
    ctx.fillText(text, x2, y2);
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _TextAnnotation = class _TextAnnotation extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { text, fontSize, fontFamily, fontWeight, textAlign, backgroundColor, borderColor, padding, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "text-annotation");
    __publicField(this, "_textOptions");
    this._textOptions = {
      ...this._options,
      text: text ?? "Text",
      fontSize: fontSize ?? 14,
      fontFamily: fontFamily ?? "sans-serif",
      fontWeight: fontWeight ?? "normal",
      textAlign: textAlign ?? "left",
      backgroundColor: backgroundColor ?? "rgba(255, 255, 255, 0.9)",
      borderColor: borderColor ?? this._style.lineColor,
      padding: padding ?? 8
    };
  }
  get textOptions() {
    return this._textOptions;
  }
  setTextOptions(options) {
    this._textOptions = { ...this._textOptions, ...options };
    this.requestUpdate();
  }
  setText(text) {
    this._textOptions.text = text;
    this.requestUpdate();
  }
  getText() {
    return this._textOptions.text ?? "";
  }
  isValid() {
    return this._anchors.length >= _TextAnnotation.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new TextAnnotationPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return [];
    const textGeometry = {
      type: "text",
      position: p2,
      text: this._textOptions.text ?? "",
      font: `${this._textOptions.fontWeight} ${this._textOptions.fontSize}px ${this._textOptions.fontFamily}`,
      color: this._style.labelColor,
      align: this._textOptions.textAlign,
      baseline: "middle"
    };
    return [textGeometry];
  }
  testHit(point, viewport) {
    var _a2;
    if (!this.isValid()) return false;
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return false;
    const estimatedWidth = (((_a2 = this._textOptions.text) == null ? void 0 : _a2.length) ?? 0) * (this._textOptions.fontSize ?? 14) * 0.6;
    const estimatedHeight = (this._textOptions.fontSize ?? 14) * 1.5;
    const padding = this._textOptions.padding ?? 8;
    return point.x >= p2.x - padding && point.x <= p2.x + estimatedWidth + padding && point.y >= p2.y - estimatedHeight / 2 - padding && point.y <= p2.y + estimatedHeight / 2 + padding;
  }
  clone(newId) {
    return new _TextAnnotation(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._textOptions }
    );
  }
  static create(id, position, text, style, options) {
    return new _TextAnnotation(id, [position], style, { ...options, text });
  }
};
__publicField(_TextAnnotation, "REQUIRED_ANCHORS", 1);
__publicField(_TextAnnotation, "HIT_THRESHOLD", 10);
let TextAnnotation = _TextAnnotation;
class CalloutPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new CalloutPaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class CalloutPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const target = this._drawing.anchorToPixel(anchors[0], viewport);
    const boxPos = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!target || !boxPos) return;
    const options = this._drawing.calloutOptions;
    const text = options.text ?? "";
    const fontSize = (options.fontSize ?? 12) * pixelRatio;
    const fontFamily = options.fontFamily ?? "sans-serif";
    const padding = (options.padding ?? 8) * pixelRatio;
    ctx.font = `${fontSize}px ${fontFamily}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const metrics = ctx.measureText(text);
    const textWidth = metrics.width;
    const textHeight = fontSize;
    const boxX = boxPos.x * pixelRatio;
    const boxY = boxPos.y * pixelRatio;
    const targetX = target.x * pixelRatio;
    const targetY = target.y * pixelRatio;
    const boxWidth = textWidth + padding * 2;
    const boxHeight = textHeight + padding * 2;
    ctx.strokeStyle = options.borderColor ?? "#FFC107";
    ctx.lineWidth = 2 * pixelRatio;
    drawLine(
      ctx,
      { x: target.x, y: target.y },
      { x: boxPos.x, y: boxPos.y },
      pixelRatio
    );
    ctx.fillStyle = options.borderColor ?? "#FFC107";
    ctx.beginPath();
    ctx.arc(targetX, targetY, 4 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = options.backgroundColor ?? "rgba(255, 255, 200, 0.95)";
    ctx.beginPath();
    ctx.roundRect(
      boxX - padding,
      boxY - boxHeight / 2,
      boxWidth,
      boxHeight,
      4 * pixelRatio
    );
    ctx.fill();
    ctx.strokeStyle = options.borderColor ?? "#FFC107";
    ctx.lineWidth = 1 * pixelRatio;
    ctx.stroke();
    ctx.fillStyle = this._drawing.style.labelColor ?? "#000000";
    ctx.fillText(text, boxX, boxY);
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Callout = class _Callout extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { text, fontSize, fontFamily, backgroundColor, borderColor, padding, pointerSize, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "callout");
    __publicField(this, "_calloutOptions");
    this._calloutOptions = {
      ...this._options,
      text: text ?? "Callout",
      fontSize: fontSize ?? 12,
      fontFamily: fontFamily ?? "sans-serif",
      backgroundColor: backgroundColor ?? "rgba(255, 255, 200, 0.95)",
      borderColor: borderColor ?? "#FFC107",
      padding: padding ?? 8,
      pointerSize: pointerSize ?? 10
    };
  }
  get calloutOptions() {
    return this._calloutOptions;
  }
  setCalloutOptions(options) {
    this._calloutOptions = { ...this._calloutOptions, ...options };
    this.requestUpdate();
  }
  setText(text) {
    this._calloutOptions.text = text;
    this.requestUpdate();
  }
  getText() {
    return this._calloutOptions.text ?? "";
  }
  isValid() {
    return this._anchors.length >= _Callout.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new CalloutPaneView(this)];
  }
  computeGeometry(_viewport) {
    return [];
  }
  testHit(point, viewport) {
    var _a2;
    if (!this.isValid()) return false;
    const target = this.anchorToPixel(this._anchors[0], viewport);
    const boxPos = this.anchorToPixel(this._anchors[1], viewport);
    if (!target || !boxPos) return false;
    const distToTarget = Math.sqrt(
      Math.pow(point.x - target.x, 2) + Math.pow(point.y - target.y, 2)
    );
    if (distToTarget <= _Callout.HIT_THRESHOLD) return true;
    const options = this._calloutOptions;
    const estimatedWidth = (((_a2 = options.text) == null ? void 0 : _a2.length) ?? 0) * (options.fontSize ?? 12) * 0.6 + (options.padding ?? 8) * 2;
    const estimatedHeight = (options.fontSize ?? 12) * 1.5 + (options.padding ?? 8) * 2;
    return point.x >= boxPos.x && point.x <= boxPos.x + estimatedWidth && point.y >= boxPos.y - estimatedHeight / 2 && point.y <= boxPos.y + estimatedHeight / 2;
  }
  clone(newId) {
    return new _Callout(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._calloutOptions }
    );
  }
  static create(id, target, boxPosition, text, style, options) {
    return new _Callout(id, [target, boxPosition], style, { ...options, text });
  }
};
__publicField(_Callout, "REQUIRED_ANCHORS", 2);
__publicField(_Callout, "HIT_THRESHOLD", 10);
let Callout = _Callout;
class BrushPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new BrushPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class BrushPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const points = [];
    for (const anchor of anchors) {
      const p2 = this._drawing.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    if (points.length < 2) return;
    const options = this._drawing.brushOptions;
    const brushSize = (options.brushSize ?? 3) * pixelRatio;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(points[0].x * pixelRatio, points[0].y * pixelRatio);
    for (let i = 1; i < points.length - 1; i++) {
      ctx.quadraticCurveTo(
        points[i].x * pixelRatio,
        points[i].y * pixelRatio,
        (points[i].x + points[i + 1].x) / 2 * pixelRatio,
        (points[i].y + points[i + 1].y) / 2 * pixelRatio
      );
    }
    if (points.length > 1) {
      ctx.lineTo(
        points[points.length - 1].x * pixelRatio,
        points[points.length - 1].y * pixelRatio
      );
    }
    ctx.stroke();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = [
        { index: 0, x: points[0].x, y: points[0].y, radius: 6 },
        { index: points.length - 1, x: points[points.length - 1].x, y: points[points.length - 1].y, radius: 6 }
      ];
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Brush = class _Brush extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { brushSize, smoothing, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "brush");
    __publicField(this, "_brushOptions");
    this._brushOptions = {
      ...this._options,
      brushSize: brushSize ?? 3,
      smoothing: smoothing ?? 0.5
    };
  }
  get brushOptions() {
    return this._brushOptions;
  }
  setBrushOptions(options) {
    this._brushOptions = { ...this._brushOptions, ...options };
    this.requestUpdate();
  }
  /**
   * Add a point to the brush path
   */
  addPoint(anchor) {
    this._anchors.push(anchor);
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _Brush.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new BrushPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const points = [];
    for (const anchor of this._anchors) {
      const p2 = this.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    if (points.length < 2) return [];
    const polygonGeometry = {
      type: "polygon",
      points,
      closed: false
    };
    return [polygonGeometry];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const points = [];
    for (const anchor of this._anchors) {
      const p2 = this.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    for (let i = 0; i < points.length - 1; i++) {
      const dist = distanceToLineSegment(point, points[i], points[i + 1]);
      if (dist <= _Brush.HIT_THRESHOLD + (this._brushOptions.brushSize ?? 3)) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _Brush(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._brushOptions }
    );
  }
  static create(id, points, style, options) {
    return new _Brush(id, points, style, options);
  }
};
__publicField(_Brush, "REQUIRED_ANCHORS", 2);
__publicField(_Brush, "HIT_THRESHOLD", 10);
let Brush = _Brush;
class HighlighterPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new HighlighterPaneRenderer(drawing);
  }
  zOrder() {
    return "bottom";
  }
  renderer() {
    return this._renderer;
  }
}
class HighlighterPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const options = this._drawing.highlighterOptions;
    const highlighterWidth = options.highlighterWidth ?? 20;
    const opacity = options.opacity ?? 0.4;
    const points = [];
    for (const anchor of this._drawing.anchors) {
      const p2 = this._drawing.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    if (points.length < 2) return;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = this._drawing.style.lineColor || "#FFEB3B";
    ctx.lineWidth = highlighterWidth * pixelRatio;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(points[0].x * pixelRatio, points[0].y * pixelRatio);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x * pixelRatio, points[i].y * pixelRatio);
    }
    ctx.stroke();
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Highlighter = class _Highlighter extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { highlighterWidth, opacity, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "highlighter");
    __publicField(this, "_highlighterOptions");
    this._highlighterOptions = {
      ...this._options,
      highlighterWidth: highlighterWidth ?? 20,
      opacity: opacity ?? 0.4
    };
  }
  get highlighterOptions() {
    return this._highlighterOptions;
  }
  setHighlighterOptions(options) {
    this._highlighterOptions = { ...this._highlighterOptions, ...options };
    this.requestUpdate();
  }
  /**
   * Add a point to the highlighter path
   */
  addPoint(anchor) {
    this._anchors.push(anchor);
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _Highlighter.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new HighlighterPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const points = [];
    for (const anchor of this._anchors) {
      const p2 = this.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    if (points.length < 2) return [];
    const polygonGeometry = {
      type: "polygon",
      points,
      closed: false
    };
    return [polygonGeometry];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const points = [];
    for (const anchor of this._anchors) {
      const p2 = this.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    for (let i = 0; i < points.length - 1; i++) {
      const dist = distanceToLineSegment(point, points[i], points[i + 1]);
      if (dist <= _Highlighter.HIT_THRESHOLD + (this._highlighterOptions.highlighterWidth ?? 20) / 2) {
        return true;
      }
    }
    return false;
  }
  clone(newId) {
    return new _Highlighter(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._highlighterOptions }
    );
  }
  static create(id, points, style, options) {
    return new _Highlighter(id, points, style, options);
  }
};
__publicField(_Highlighter, "REQUIRED_ANCHORS", 2);
__publicField(_Highlighter, "HIT_THRESHOLD", 15);
let Highlighter = _Highlighter;
class ArrowMarkerPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new ArrowMarkerPaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class ArrowMarkerPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const vertices = this._drawing.getArrowVertices(viewport);
    if (!vertices || vertices.length < 3) return;
    const options = this._drawing.arrowOptions;
    const style = this._drawing.style;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(vertices[0].x * pixelRatio, vertices[0].y * pixelRatio);
    for (let i = 1; i < vertices.length; i++) {
      ctx.lineTo(vertices[i].x * pixelRatio, vertices[i].y * pixelRatio);
    }
    ctx.closePath();
    if (options.filled) {
      ctx.fillStyle = style.lineColor;
      ctx.fill();
    }
    ctx.strokeStyle = style.lineColor;
    ctx.lineWidth = style.lineWidth * pixelRatio;
    ctx.stroke();
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _ArrowMarker = class _ArrowMarker extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { direction, size: size2, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "arrow-marker");
    __publicField(this, "_arrowOptions");
    this._arrowOptions = {
      ...this._options,
      direction: direction ?? "up",
      size: size2 ?? 20,
      filled: filled ?? true
    };
  }
  get arrowOptions() {
    return this._arrowOptions;
  }
  setArrowOptions(options) {
    this._arrowOptions = { ...this._arrowOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _ArrowMarker.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new ArrowMarkerPaneView(this)];
  }
  /**
   * Get arrow vertices based on position and direction
   */
  getArrowVertices(viewport) {
    if (!this.isValid()) return null;
    const anchor = this.anchorToPixel(this._anchors[0], viewport);
    if (!anchor) return null;
    const size2 = this._arrowOptions.size ?? 20;
    const direction = this._arrowOptions.direction ?? "up";
    const halfBase = size2 * 0.5;
    const height = size2;
    switch (direction) {
      case "up":
        return [
          { x: anchor.x, y: anchor.y - height / 2 },
          // tip
          { x: anchor.x - halfBase, y: anchor.y + height / 2 },
          // bottom left
          { x: anchor.x + halfBase, y: anchor.y + height / 2 }
          // bottom right
        ];
      case "down":
        return [
          { x: anchor.x, y: anchor.y + height / 2 },
          // tip
          { x: anchor.x - halfBase, y: anchor.y - height / 2 },
          // top left
          { x: anchor.x + halfBase, y: anchor.y - height / 2 }
          // top right
        ];
      case "left":
        return [
          { x: anchor.x - height / 2, y: anchor.y },
          // tip
          { x: anchor.x + height / 2, y: anchor.y - halfBase },
          // top right
          { x: anchor.x + height / 2, y: anchor.y + halfBase }
          // bottom right
        ];
      case "right":
        return [
          { x: anchor.x + height / 2, y: anchor.y },
          // tip
          { x: anchor.x - height / 2, y: anchor.y - halfBase },
          // top left
          { x: anchor.x - height / 2, y: anchor.y + halfBase }
          // bottom left
        ];
      default:
        return null;
    }
  }
  computeGeometry(viewport) {
    const vertices = this.getArrowVertices(viewport);
    if (!vertices) return [];
    return [{
      type: "polygon",
      points: vertices,
      closed: true
    }];
  }
  testHit(point, viewport) {
    const vertices = this.getArrowVertices(viewport);
    if (!vertices || vertices.length < 3) return false;
    return this.pointInTriangle(point, vertices[0], vertices[1], vertices[2]);
  }
  pointInTriangle(p2, v1, v2, v3) {
    const sign = (p1, p22, p3) => {
      return (p1.x - p3.x) * (p22.y - p3.y) - (p22.x - p3.x) * (p1.y - p3.y);
    };
    const d1 = sign(p2, v1, v2);
    const d2 = sign(p2, v2, v3);
    const d3 = sign(p2, v3, v1);
    const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
    const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(hasNeg && hasPos);
  }
  clone(newId) {
    return new _ArrowMarker(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._arrowOptions }
    );
  }
  static create(id, position, style, options) {
    return new _ArrowMarker(id, [position], style, options);
  }
};
__publicField(_ArrowMarker, "REQUIRED_ANCHORS", 1);
__publicField(_ArrowMarker, "HIT_THRESHOLD", 10);
let ArrowMarker = _ArrowMarker;
class ArrowMarkUpPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new ArrowMarkUpPaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class ArrowMarkUpPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const vertices = this._drawing.getArrowVertices(viewport);
    if (!vertices || vertices.length < 3) return;
    const style = this._drawing.style;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(vertices[0].x * pixelRatio, vertices[0].y * pixelRatio);
    for (let i = 1; i < vertices.length; i++) {
      ctx.lineTo(vertices[i].x * pixelRatio, vertices[i].y * pixelRatio);
    }
    ctx.closePath();
    ctx.fillStyle = style.lineColor;
    ctx.fill();
    ctx.strokeStyle = style.lineColor;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.stroke();
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _ArrowMarkUp = class _ArrowMarkUp extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { size: size2, ...baseOptions } = options;
    const defaultStyle = {
      lineColor: "#26a69a",
      ...style
    };
    super(id, anchors, defaultStyle, baseOptions);
    __publicField(this, "type", "arrow-mark-up");
    __publicField(this, "_arrowOptions");
    this._arrowOptions = {
      ...this._options,
      size: size2 ?? 16
    };
  }
  get arrowOptions() {
    return this._arrowOptions;
  }
  setArrowOptions(options) {
    this._arrowOptions = { ...this._arrowOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _ArrowMarkUp.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new ArrowMarkUpPaneView(this)];
  }
  /**
   * Get arrow vertices (always points up)
   */
  getArrowVertices(viewport) {
    if (!this.isValid()) return null;
    const anchor = this.anchorToPixel(this._anchors[0], viewport);
    if (!anchor) return null;
    const size2 = this._arrowOptions.size ?? 16;
    const halfBase = size2 * 0.6;
    const height = size2;
    return [
      { x: anchor.x, y: anchor.y - height },
      // tip (top)
      { x: anchor.x - halfBase, y: anchor.y },
      // bottom left
      { x: anchor.x + halfBase, y: anchor.y }
      // bottom right
    ];
  }
  computeGeometry(viewport) {
    const vertices = this.getArrowVertices(viewport);
    if (!vertices) return [];
    return [{
      type: "polygon",
      points: vertices,
      closed: true
    }];
  }
  testHit(point, viewport) {
    const vertices = this.getArrowVertices(viewport);
    if (!vertices || vertices.length < 3) return false;
    return this.pointInTriangle(point, vertices[0], vertices[1], vertices[2]);
  }
  pointInTriangle(p2, v1, v2, v3) {
    const sign = (p1, p22, p3) => {
      return (p1.x - p3.x) * (p22.y - p3.y) - (p22.x - p3.x) * (p1.y - p3.y);
    };
    const d1 = sign(p2, v1, v2);
    const d2 = sign(p2, v2, v3);
    const d3 = sign(p2, v3, v1);
    const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
    const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(hasNeg && hasPos);
  }
  clone(newId) {
    return new _ArrowMarkUp(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._arrowOptions }
    );
  }
  static create(id, position, style, options) {
    return new _ArrowMarkUp(id, [position], style, options);
  }
};
__publicField(_ArrowMarkUp, "REQUIRED_ANCHORS", 1);
__publicField(_ArrowMarkUp, "HIT_THRESHOLD", 10);
let ArrowMarkUp = _ArrowMarkUp;
class ArrowMarkDownPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new ArrowMarkDownPaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class ArrowMarkDownPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const vertices = this._drawing.getArrowVertices(viewport);
    if (!vertices || vertices.length < 3) return;
    const style = this._drawing.style;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(vertices[0].x * pixelRatio, vertices[0].y * pixelRatio);
    for (let i = 1; i < vertices.length; i++) {
      ctx.lineTo(vertices[i].x * pixelRatio, vertices[i].y * pixelRatio);
    }
    ctx.closePath();
    ctx.fillStyle = style.lineColor;
    ctx.fill();
    ctx.strokeStyle = style.lineColor;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.stroke();
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _ArrowMarkDown = class _ArrowMarkDown extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { size: size2, ...baseOptions } = options;
    const defaultStyle = {
      lineColor: "#ef5350",
      ...style
    };
    super(id, anchors, defaultStyle, baseOptions);
    __publicField(this, "type", "arrow-mark-down");
    __publicField(this, "_arrowOptions");
    this._arrowOptions = {
      ...this._options,
      size: size2 ?? 16
    };
  }
  get arrowOptions() {
    return this._arrowOptions;
  }
  setArrowOptions(options) {
    this._arrowOptions = { ...this._arrowOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _ArrowMarkDown.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new ArrowMarkDownPaneView(this)];
  }
  /**
   * Get arrow vertices (always points down)
   */
  getArrowVertices(viewport) {
    if (!this.isValid()) return null;
    const anchor = this.anchorToPixel(this._anchors[0], viewport);
    if (!anchor) return null;
    const size2 = this._arrowOptions.size ?? 16;
    const halfBase = size2 * 0.6;
    const height = size2;
    return [
      { x: anchor.x, y: anchor.y + height },
      // tip (bottom)
      { x: anchor.x - halfBase, y: anchor.y },
      // top left
      { x: anchor.x + halfBase, y: anchor.y }
      // top right
    ];
  }
  computeGeometry(viewport) {
    const vertices = this.getArrowVertices(viewport);
    if (!vertices) return [];
    return [{
      type: "polygon",
      points: vertices,
      closed: true
    }];
  }
  testHit(point, viewport) {
    const vertices = this.getArrowVertices(viewport);
    if (!vertices || vertices.length < 3) return false;
    return this.pointInTriangle(point, vertices[0], vertices[1], vertices[2]);
  }
  pointInTriangle(p2, v1, v2, v3) {
    const sign = (p1, p22, p3) => {
      return (p1.x - p3.x) * (p22.y - p3.y) - (p22.x - p3.x) * (p1.y - p3.y);
    };
    const d1 = sign(p2, v1, v2);
    const d2 = sign(p2, v2, v3);
    const d3 = sign(p2, v3, v1);
    const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
    const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(hasNeg && hasPos);
  }
  clone(newId) {
    return new _ArrowMarkDown(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._arrowOptions }
    );
  }
  static create(id, position, style, options) {
    return new _ArrowMarkDown(id, [position], style, options);
  }
};
__publicField(_ArrowMarkDown, "REQUIRED_ANCHORS", 1);
__publicField(_ArrowMarkDown, "HIT_THRESHOLD", 10);
let ArrowMarkDown = _ArrowMarkDown;
class AnchoredTextPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new AnchoredTextPaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class AnchoredTextPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const anchorPos = this._drawing.anchorToPixel(anchors[0], viewport);
    const textPos = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!anchorPos || !textPos) return;
    const options = this._drawing.textOptions;
    const style = this._drawing.style;
    const text = options.text ?? "";
    const fontSize = (options.fontSize ?? 12) * pixelRatio;
    const fontFamily = options.fontFamily ?? "sans-serif";
    const fontWeight = options.fontWeight ?? "normal";
    const padding = 6 * pixelRatio;
    ctx.save();
    if (options.showConnector) {
      ctx.strokeStyle = style.lineColor;
      ctx.lineWidth = 1 * pixelRatio;
      ctx.beginPath();
      ctx.moveTo(anchorPos.x * pixelRatio, anchorPos.y * pixelRatio);
      ctx.lineTo(textPos.x * pixelRatio, textPos.y * pixelRatio);
      ctx.stroke();
      ctx.fillStyle = style.lineColor;
      ctx.beginPath();
      ctx.arc(anchorPos.x * pixelRatio, anchorPos.y * pixelRatio, 4 * pixelRatio, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.textAlign = options.textAlign ?? "left";
    ctx.textBaseline = "middle";
    const metrics = ctx.measureText(text);
    const textWidth = metrics.width;
    const textHeight = fontSize;
    const x2 = textPos.x * pixelRatio;
    const y2 = textPos.y * pixelRatio;
    let boxX = x2;
    if (options.textAlign === "center") {
      boxX = x2 - textWidth / 2;
    } else if (options.textAlign === "right") {
      boxX = x2 - textWidth;
    }
    ctx.fillStyle = "rgba(30, 34, 45, 0.95)";
    ctx.beginPath();
    ctx.roundRect(
      boxX - padding,
      y2 - textHeight / 2 - padding,
      textWidth + padding * 2,
      textHeight + padding * 2,
      3 * pixelRatio
    );
    ctx.fill();
    ctx.strokeStyle = style.lineColor;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.stroke();
    ctx.fillStyle = style.labelColor ?? "#FFFFFF";
    ctx.fillText(text, x2, y2);
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _AnchoredText = class _AnchoredText extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { text, fontSize, fontFamily, fontWeight, textAlign, showConnector, connectorLength, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "anchored-text");
    __publicField(this, "_textOptions");
    this._textOptions = {
      ...this._options,
      text: text ?? "Anchored Text",
      fontSize: fontSize ?? 12,
      fontFamily: fontFamily ?? "sans-serif",
      fontWeight: fontWeight ?? "normal",
      textAlign: textAlign ?? "left",
      showConnector: showConnector ?? true,
      connectorLength: connectorLength ?? 30
    };
  }
  get textOptions() {
    return this._textOptions;
  }
  setTextOptions(options) {
    this._textOptions = { ...this._textOptions, ...options };
    this.requestUpdate();
  }
  setText(text) {
    this._textOptions.text = text;
    this.requestUpdate();
  }
  getText() {
    return this._textOptions.text ?? "";
  }
  isValid() {
    return this._anchors.length >= _AnchoredText.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new AnchoredTextPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const textPos = this.anchorToPixel(this._anchors[1], viewport);
    if (!textPos) return [];
    const textGeometry = {
      type: "text",
      position: textPos,
      text: this._textOptions.text ?? "",
      font: `${this._textOptions.fontWeight} ${this._textOptions.fontSize}px ${this._textOptions.fontFamily}`,
      color: this._style.labelColor,
      align: this._textOptions.textAlign,
      baseline: "middle"
    };
    return [textGeometry];
  }
  testHit(point, viewport) {
    var _a2;
    if (!this.isValid()) return false;
    const anchorPos = this.anchorToPixel(this._anchors[0], viewport);
    if (anchorPos) {
      const dx = point.x - anchorPos.x;
      const dy = point.y - anchorPos.y;
      if (Math.sqrt(dx * dx + dy * dy) <= _AnchoredText.HIT_THRESHOLD) {
        return true;
      }
    }
    const textPos = this.anchorToPixel(this._anchors[1], viewport);
    if (!textPos) return false;
    const estimatedWidth = (((_a2 = this._textOptions.text) == null ? void 0 : _a2.length) ?? 0) * (this._textOptions.fontSize ?? 12) * 0.6;
    const estimatedHeight = (this._textOptions.fontSize ?? 12) * 1.5;
    const padding = 6;
    return point.x >= textPos.x - padding && point.x <= textPos.x + estimatedWidth + padding && point.y >= textPos.y - estimatedHeight / 2 - padding && point.y <= textPos.y + estimatedHeight / 2 + padding;
  }
  clone(newId) {
    return new _AnchoredText(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._textOptions }
    );
  }
  static create(id, anchorPoint, textPoint, text, style, options) {
    return new _AnchoredText(id, [anchorPoint, textPoint], style, { ...options, text });
  }
};
__publicField(_AnchoredText, "REQUIRED_ANCHORS", 2);
__publicField(_AnchoredText, "HIT_THRESHOLD", 10);
let AnchoredText = _AnchoredText;
class NotePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new NotePaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class NotePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const p2 = this._drawing.anchorToPixel(anchor, viewport);
    if (!p2) return;
    const options = this._drawing.noteOptions;
    const text = options.text ?? "";
    const fontSize = (options.fontSize ?? 11) * pixelRatio;
    const backgroundColor = options.backgroundColor ?? "#FFEB3B";
    const iconColor = options.iconColor ?? "#000000";
    const width = (options.width ?? 120) * pixelRatio;
    const padding = 8 * pixelRatio;
    const iconSize = 16 * pixelRatio;
    const x2 = p2.x * pixelRatio;
    const y2 = p2.y * pixelRatio;
    ctx.save();
    ctx.font = `${fontSize}px sans-serif`;
    const lines = this.wrapText(ctx, text, width - padding * 2 - (options.showIcon ? iconSize + padding : 0));
    const lineHeight = fontSize * 1.3;
    const contentHeight = Math.max(lines.length * lineHeight, iconSize);
    const totalHeight = contentHeight + padding * 2;
    ctx.fillStyle = backgroundColor;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 + width - 10 * pixelRatio, y2);
    ctx.lineTo(x2 + width, y2 + 10 * pixelRatio);
    ctx.lineTo(x2 + width, y2 + totalHeight);
    ctx.lineTo(x2, y2 + totalHeight);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = this.darkenColor(backgroundColor, 0.2);
    ctx.beginPath();
    ctx.moveTo(x2 + width - 10 * pixelRatio, y2);
    ctx.lineTo(x2 + width - 10 * pixelRatio, y2 + 10 * pixelRatio);
    ctx.lineTo(x2 + width, y2 + 10 * pixelRatio);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = this.darkenColor(backgroundColor, 0.3);
    ctx.lineWidth = 1 * pixelRatio;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 + width - 10 * pixelRatio, y2);
    ctx.lineTo(x2 + width, y2 + 10 * pixelRatio);
    ctx.lineTo(x2 + width, y2 + totalHeight);
    ctx.lineTo(x2, y2 + totalHeight);
    ctx.closePath();
    ctx.stroke();
    let textX = x2 + padding;
    if (options.showIcon) {
      ctx.fillStyle = iconColor;
      ctx.font = `bold ${iconSize}px sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("📝", x2 + padding, y2 + padding);
      textX = x2 + padding + iconSize + padding / 2;
    }
    ctx.fillStyle = iconColor;
    ctx.font = `${fontSize}px sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], textX, y2 + padding + i * lineHeight);
    }
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
  wrapText(ctx, text, maxWidth) {
    const words = text.split(" ");
    const lines = [];
    let currentLine = "";
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
    return lines.length > 0 ? lines : [""];
  }
  darkenColor(hex, amount) {
    let r2 = parseInt(hex.slice(1, 3), 16);
    let g2 = parseInt(hex.slice(3, 5), 16);
    let b2 = parseInt(hex.slice(5, 7), 16);
    r2 = Math.floor(r2 * (1 - amount));
    g2 = Math.floor(g2 * (1 - amount));
    b2 = Math.floor(b2 * (1 - amount));
    return `#${r2.toString(16).padStart(2, "0")}${g2.toString(16).padStart(2, "0")}${b2.toString(16).padStart(2, "0")}`;
  }
}
const _Note = class _Note extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { text, fontSize, backgroundColor, iconColor, width, showIcon, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "note");
    __publicField(this, "_noteOptions");
    this._noteOptions = {
      ...this._options,
      text: text ?? "Note",
      fontSize: fontSize ?? 11,
      backgroundColor: backgroundColor ?? "#FFEB3B",
      iconColor: iconColor ?? "#000000",
      width: width ?? 120,
      showIcon: showIcon ?? true
    };
  }
  get noteOptions() {
    return this._noteOptions;
  }
  setNoteOptions(options) {
    this._noteOptions = { ...this._noteOptions, ...options };
    this.requestUpdate();
  }
  setText(text) {
    this._noteOptions.text = text;
    this.requestUpdate();
  }
  getText() {
    return this._noteOptions.text ?? "";
  }
  isValid() {
    return this._anchors.length >= _Note.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new NotePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return [];
    return [{
      type: "polygon",
      points: [p2],
      closed: false
    }];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return false;
    const width = this._noteOptions.width ?? 120;
    const height = 60;
    return point.x >= p2.x && point.x <= p2.x + width && point.y >= p2.y && point.y <= p2.y + height;
  }
  clone(newId) {
    return new _Note(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._noteOptions }
    );
  }
  static create(id, position, text, style, options) {
    return new _Note(id, [position], style, { ...options, text });
  }
};
__publicField(_Note, "REQUIRED_ANCHORS", 1);
__publicField(_Note, "HIT_THRESHOLD", 15);
let Note = _Note;
class PriceNotePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new PriceNotePaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class PriceNotePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const p2 = this._drawing.anchorToPixel(anchor, viewport);
    if (!p2) return;
    const options = this._drawing.noteOptions;
    const fontSize = (options.fontSize ?? 11) * pixelRatio;
    const backgroundColor = options.backgroundColor ?? "rgba(30, 34, 45, 0.95)";
    const priceColor = options.priceColor ?? "#26a69a";
    const noteColor = options.noteColor ?? "#d1d4dc";
    const padding = 6 * pixelRatio;
    const markerSize = 6 * pixelRatio;
    const x2 = p2.x * pixelRatio;
    const y2 = p2.y * pixelRatio;
    ctx.save();
    const lines = [];
    if (options.showPrice) {
      lines.push({ text: `$${formatPrice(anchor.price)}`, color: priceColor });
    }
    if (options.note) {
      lines.push({ text: options.note, color: noteColor });
    }
    if (lines.length === 0) {
      lines.push({ text: `$${formatPrice(anchor.price)}`, color: priceColor });
    }
    ctx.font = `${fontSize}px sans-serif`;
    let maxWidth = 0;
    for (const line of lines) {
      const metrics = ctx.measureText(line.text);
      maxWidth = Math.max(maxWidth, metrics.width);
    }
    const lineHeight = fontSize * 1.3;
    const boxWidth = maxWidth + padding * 2 + markerSize + padding;
    const boxHeight = lines.length * lineHeight + padding * 2;
    ctx.fillStyle = priceColor;
    ctx.beginPath();
    ctx.arc(x2, y2, markerSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = priceColor;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.beginPath();
    ctx.moveTo(x2 + markerSize / 2, y2);
    ctx.lineTo(x2 + markerSize + padding / 2, y2);
    ctx.stroke();
    const boxX = x2 + markerSize + padding;
    const boxY = y2 - boxHeight / 2;
    ctx.fillStyle = backgroundColor;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxWidth, boxHeight, 3 * pixelRatio);
    ctx.fill();
    ctx.strokeStyle = priceColor;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    for (let i = 0; i < lines.length; i++) {
      ctx.fillStyle = lines[i].color;
      ctx.font = i === 0 ? `bold ${fontSize}px sans-serif` : `${fontSize}px sans-serif`;
      ctx.fillText(
        lines[i].text,
        boxX + padding,
        boxY + padding + lineHeight * (i + 0.5)
      );
    }
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _PriceNote = class _PriceNote extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { note, showPrice, showTime, fontSize, backgroundColor, priceColor, noteColor, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "price-note");
    __publicField(this, "_noteOptions");
    this._noteOptions = {
      ...this._options,
      note: note ?? "",
      showPrice: showPrice ?? true,
      showTime: showTime ?? false,
      fontSize: fontSize ?? 11,
      backgroundColor: backgroundColor ?? "rgba(30, 34, 45, 0.95)",
      priceColor: priceColor ?? "#26a69a",
      noteColor: noteColor ?? "#d1d4dc"
    };
  }
  get noteOptions() {
    return this._noteOptions;
  }
  setNoteOptions(options) {
    this._noteOptions = { ...this._noteOptions, ...options };
    this.requestUpdate();
  }
  setNote(note) {
    this._noteOptions.note = note;
    this.requestUpdate();
  }
  getNote() {
    return this._noteOptions.note ?? "";
  }
  getPrice() {
    var _a2;
    return ((_a2 = this._anchors[0]) == null ? void 0 : _a2.price) ?? 0;
  }
  isValid() {
    return this._anchors.length >= _PriceNote.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new PriceNotePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return [];
    return [{
      type: "polygon",
      points: [p2],
      closed: false
    }];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return false;
    const width = 80;
    const height = 40;
    return point.x >= p2.x - 10 && point.x <= p2.x + width && point.y >= p2.y - height / 2 && point.y <= p2.y + height / 2;
  }
  clone(newId) {
    return new _PriceNote(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._noteOptions }
    );
  }
  static create(id, position, note, style, options) {
    return new _PriceNote(id, [position], style, { ...options, note });
  }
};
__publicField(_PriceNote, "REQUIRED_ANCHORS", 1);
__publicField(_PriceNote, "HIT_THRESHOLD", 10);
let PriceNote = _PriceNote;
class PriceLabelPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new PriceLabelPaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class PriceLabelPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio, bitmapSize } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const p2 = this._drawing.anchorToPixel(anchor, viewport);
    if (!p2) return;
    const options = this._drawing.labelOptions;
    const fontSize = (options.fontSize ?? 11) * pixelRatio;
    const backgroundColor = options.backgroundColor ?? "#2962FF";
    const textColor = options.textColor ?? "#FFFFFF";
    const decimals = options.decimals;
    const padding = 4 * pixelRatio;
    const arrowSize = 6 * pixelRatio;
    const x2 = p2.x * pixelRatio;
    const y2 = p2.y * pixelRatio;
    const chartWidth = bitmapSize.width;
    ctx.save();
    ctx.strokeStyle = backgroundColor;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.setLineDash([4 * pixelRatio, 2 * pixelRatio]);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(chartWidth, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    const priceText = `$${formatPrice(anchor.price, decimals)}`;
    ctx.font = `bold ${fontSize}px sans-serif`;
    const textMetrics = ctx.measureText(priceText);
    const textWidth = textMetrics.width;
    const labelWidth = textWidth + padding * 2;
    const labelHeight = fontSize + padding * 2;
    const labelX = chartWidth - labelWidth - 2 * pixelRatio;
    const labelY = y2 - labelHeight / 2;
    ctx.fillStyle = backgroundColor;
    ctx.beginPath();
    if (options.showArrow) {
      ctx.moveTo(labelX, labelY);
      ctx.lineTo(labelX + labelWidth, labelY);
      ctx.lineTo(labelX + labelWidth, labelY + labelHeight);
      ctx.lineTo(labelX, labelY + labelHeight);
      ctx.lineTo(labelX - arrowSize, y2);
      ctx.closePath();
    } else {
      ctx.roundRect(labelX, labelY, labelWidth, labelHeight, 2 * pixelRatio);
    }
    ctx.fill();
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(priceText, labelX + labelWidth / 2, y2);
    ctx.fillStyle = backgroundColor;
    ctx.beginPath();
    ctx.arc(x2, y2, 4 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _PriceLabel = class _PriceLabel extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { fontSize, backgroundColor, textColor, showArrow, arrowDirection, decimals, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "price-label");
    __publicField(this, "_labelOptions");
    this._labelOptions = {
      ...this._options,
      fontSize: fontSize ?? 11,
      backgroundColor: backgroundColor ?? "#2962FF",
      textColor: textColor ?? "#FFFFFF",
      showArrow: showArrow ?? true,
      arrowDirection: arrowDirection ?? "left",
      decimals: decimals ?? 2
    };
  }
  get labelOptions() {
    return this._labelOptions;
  }
  setLabelOptions(options) {
    this._labelOptions = { ...this._labelOptions, ...options };
    this.requestUpdate();
  }
  getPrice() {
    var _a2;
    return ((_a2 = this._anchors[0]) == null ? void 0 : _a2.price) ?? 0;
  }
  isValid() {
    return this._anchors.length >= _PriceLabel.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new PriceLabelPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return [];
    return [{
      type: "polygon",
      points: [p2],
      closed: false
    }];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return false;
    const lineThreshold = 5;
    if (Math.abs(point.y - p2.y) <= lineThreshold && point.x >= p2.x) {
      return true;
    }
    const labelWidth = 70;
    const labelHeight = 20;
    return point.x >= viewport.width - labelWidth - 10 && point.x <= viewport.width && point.y >= p2.y - labelHeight / 2 && point.y <= p2.y + labelHeight / 2;
  }
  clone(newId) {
    return new _PriceLabel(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._labelOptions }
    );
  }
  static create(id, position, style, options) {
    return new _PriceLabel(id, [position], style, options);
  }
};
__publicField(_PriceLabel, "REQUIRED_ANCHORS", 1);
__publicField(_PriceLabel, "HIT_THRESHOLD", 10);
let PriceLabel = _PriceLabel;
class FlagMarkPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new FlagMarkPaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class FlagMarkPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const p2 = this._drawing.anchorToPixel(anchor, viewport);
    if (!p2) return;
    const options = this._drawing.flagOptions;
    const color = this._drawing.getFlagColor();
    const size2 = (options.size ?? 20) * pixelRatio;
    const poleHeight = size2 * 1.5;
    const flagWidth = size2;
    const flagHeight = size2 * 0.6;
    const x2 = p2.x * pixelRatio;
    const y2 = p2.y * pixelRatio;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 * pixelRatio;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2, y2 - poleHeight);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x2, y2 - poleHeight);
    ctx.lineTo(x2 + flagWidth, y2 - poleHeight + flagHeight / 2);
    ctx.lineTo(x2, y2 - poleHeight + flagHeight);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x2, y2, 3 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    const label = options.label;
    if (label) {
      const fontSize = 10 * pixelRatio;
      ctx.font = `bold ${fontSize}px sans-serif`;
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const textMetrics = ctx.measureText(label);
      const labelPadding = 3 * pixelRatio;
      const labelWidth = textMetrics.width + labelPadding * 2;
      const labelHeight = fontSize + labelPadding * 2;
      const labelX = x2 + flagWidth / 2;
      const labelY = y2 - poleHeight - labelHeight / 2 - 2 * pixelRatio;
      ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
      ctx.beginPath();
      ctx.roundRect(
        labelX - labelWidth / 2,
        labelY - labelHeight / 2,
        labelWidth,
        labelHeight,
        2 * pixelRatio
      );
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(label, labelX, labelY);
    }
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _FlagMark = class _FlagMark extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { flagColor, customColor, label, size: size2, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "flag-mark");
    __publicField(this, "_flagOptions");
    this._flagOptions = {
      ...this._options,
      flagColor: flagColor ?? "red",
      customColor: customColor ?? "#FF0000",
      label: label ?? "",
      size: size2 ?? 20
    };
  }
  get flagOptions() {
    return this._flagOptions;
  }
  setFlagOptions(options) {
    this._flagOptions = { ...this._flagOptions, ...options };
    this.requestUpdate();
  }
  getFlagColor() {
    const colors = {
      red: "#ef5350",
      green: "#26a69a",
      blue: "#2196F3",
      yellow: "#FFEB3B",
      purple: "#9C27B0",
      custom: this._flagOptions.customColor ?? "#FF0000"
    };
    return colors[this._flagOptions.flagColor ?? "red"];
  }
  setLabel(label) {
    this._flagOptions.label = label;
    this.requestUpdate();
  }
  getLabel() {
    return this._flagOptions.label ?? "";
  }
  isValid() {
    return this._anchors.length >= _FlagMark.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new FlagMarkPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return [];
    return [{
      type: "polygon",
      points: [p2],
      closed: false
    }];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return false;
    const size2 = this._flagOptions.size ?? 20;
    return point.x >= p2.x - 5 && point.x <= p2.x + size2 + 5 && point.y >= p2.y - size2 * 1.5 && point.y <= p2.y + 5;
  }
  clone(newId) {
    return new _FlagMark(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._flagOptions }
    );
  }
  static create(id, position, flagColor, label, style, options) {
    return new _FlagMark(id, [position], style, { ...options, flagColor, label });
  }
};
__publicField(_FlagMark, "REQUIRED_ANCHORS", 1);
__publicField(_FlagMark, "HIT_THRESHOLD", 15);
let FlagMark = _FlagMark;
class PinPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new PinPaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class PinPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const p2 = this._drawing.anchorToPixel(anchor, viewport);
    if (!p2) return;
    const options = this._drawing.pinOptions;
    const color = options.color ?? "#E91E63";
    const size2 = (options.size ?? 24) * pixelRatio;
    const x2 = p2.x * pixelRatio;
    const y2 = p2.y * pixelRatio;
    ctx.save();
    const headRadius = size2 * 0.4;
    const headCenterY = y2 - size2;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.bezierCurveTo(
      x2 - headRadius * 1.2,
      y2 - size2 * 0.5,
      x2 - headRadius,
      headCenterY,
      x2,
      headCenterY - headRadius
    );
    ctx.bezierCurveTo(
      x2 + headRadius,
      headCenterY,
      x2 + headRadius * 1.2,
      y2 - size2 * 0.5,
      x2,
      y2
    );
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(x2, headCenterY, headRadius * 0.4, 0, Math.PI * 2);
    ctx.fill();
    const label = options.label;
    if (label) {
      const fontSize = 10 * pixelRatio;
      ctx.font = `bold ${fontSize}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      const textMetrics = ctx.measureText(label);
      const labelPadding = 3 * pixelRatio;
      const labelWidth = textMetrics.width + labelPadding * 2;
      const labelHeight = fontSize + labelPadding * 2;
      const labelX = x2;
      const labelY = headCenterY - headRadius - 4 * pixelRatio;
      ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
      ctx.beginPath();
      ctx.roundRect(
        labelX - labelWidth / 2,
        labelY - labelHeight,
        labelWidth,
        labelHeight,
        2 * pixelRatio
      );
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(label, labelX, labelY - labelPadding);
    }
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Pin = class _Pin extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { color, size: size2, label, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "pin");
    __publicField(this, "_pinOptions");
    this._pinOptions = {
      ...this._options,
      color: color ?? "#E91E63",
      size: size2 ?? 24,
      label: label ?? ""
    };
  }
  get pinOptions() {
    return this._pinOptions;
  }
  setPinOptions(options) {
    this._pinOptions = { ...this._pinOptions, ...options };
    this.requestUpdate();
  }
  setLabel(label) {
    this._pinOptions.label = label;
    this.requestUpdate();
  }
  getLabel() {
    return this._pinOptions.label ?? "";
  }
  isValid() {
    return this._anchors.length >= _Pin.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new PinPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return [];
    return [{
      type: "polygon",
      points: [p2],
      closed: false
    }];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return false;
    const size2 = this._pinOptions.size ?? 24;
    return point.x >= p2.x - size2 / 2 && point.x <= p2.x + size2 / 2 && point.y >= p2.y - size2 * 1.5 && point.y <= p2.y;
  }
  clone(newId) {
    return new _Pin(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._pinOptions }
    );
  }
  static create(id, position, style, options) {
    return new _Pin(id, [position], style, options);
  }
};
__publicField(_Pin, "REQUIRED_ANCHORS", 1);
__publicField(_Pin, "HIT_THRESHOLD", 15);
let Pin = _Pin;
class CommentPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new CommentPaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class CommentPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const p2 = this._drawing.anchorToPixel(anchor, viewport);
    if (!p2) return;
    const options = this._drawing.commentOptions;
    const text = options.text ?? "";
    const fontSize = (options.fontSize ?? 11) * pixelRatio;
    const bgColor = options.backgroundColor ?? "#2962FF";
    const textColor = options.textColor ?? "#FFFFFF";
    const padding = 8 * pixelRatio;
    const borderRadius = 6 * pixelRatio;
    const tailSize = 8 * pixelRatio;
    const x2 = p2.x * pixelRatio;
    const y2 = p2.y * pixelRatio;
    ctx.save();
    ctx.font = `${fontSize}px sans-serif`;
    const lines = this.wrapText(ctx, text, 120 * pixelRatio);
    const lineHeight = fontSize * 1.3;
    const contentHeight = lines.length * lineHeight;
    const maxLineWidth = Math.max(...lines.map((l2) => ctx.measureText(l2).width));
    const boxWidth = maxLineWidth + padding * 2;
    const boxHeight = contentHeight + padding * 2;
    const bubbleX = x2;
    const bubbleY = y2 - tailSize - boxHeight;
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(bubbleX, bubbleY, boxWidth, boxHeight, borderRadius);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bubbleX + 10 * pixelRatio, bubbleY + boxHeight);
    ctx.lineTo(x2, y2);
    ctx.lineTo(bubbleX + 20 * pixelRatio, bubbleY + boxHeight);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = textColor;
    ctx.font = `${fontSize}px sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], bubbleX + padding, bubbleY + padding + i * lineHeight);
    }
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
  wrapText(ctx, text, maxWidth) {
    const words = text.split(" ");
    const lines = [];
    let currentLine = "";
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
    return lines.length > 0 ? lines : [""];
  }
}
const _Comment = class _Comment extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { text, fontSize, backgroundColor, textColor, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "comment");
    __publicField(this, "_commentOptions");
    this._commentOptions = {
      ...this._options,
      text: text ?? "Comment",
      fontSize: fontSize ?? 11,
      backgroundColor: backgroundColor ?? "#2962FF",
      textColor: textColor ?? "#FFFFFF"
    };
  }
  get commentOptions() {
    return this._commentOptions;
  }
  setCommentOptions(options) {
    this._commentOptions = { ...this._commentOptions, ...options };
    this.requestUpdate();
  }
  setText(text) {
    this._commentOptions.text = text;
    this.requestUpdate();
  }
  getText() {
    return this._commentOptions.text ?? "";
  }
  isValid() {
    return this._anchors.length >= _Comment.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new CommentPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return [];
    return [{
      type: "polygon",
      points: [p2],
      closed: false
    }];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return false;
    const width = 130;
    const height = 50;
    return point.x >= p2.x && point.x <= p2.x + width && point.y >= p2.y - height - 10 && point.y <= p2.y;
  }
  clone(newId) {
    return new _Comment(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._commentOptions }
    );
  }
  static create(id, position, text, style, options) {
    return new _Comment(id, [position], style, { ...options, text });
  }
};
__publicField(_Comment, "REQUIRED_ANCHORS", 1);
__publicField(_Comment, "HIT_THRESHOLD", 15);
let Comment = _Comment;
class SignpostPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new SignpostPaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class SignpostPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const p2 = this._drawing.anchorToPixel(anchor, viewport);
    if (!p2) return;
    const options = this._drawing.signpostOptions;
    const text = options.text ?? "";
    const fontSize = (options.fontSize ?? 11) * pixelRatio;
    const bgColor = options.backgroundColor ?? "#FF9800";
    const textColor = options.textColor ?? "#000000";
    const isRight = options.direction !== "left";
    const arrowSize = 10 * pixelRatio;
    const padding = 8 * pixelRatio;
    const height = 24 * pixelRatio;
    const poleHeight = 30 * pixelRatio;
    const x2 = p2.x * pixelRatio;
    const y2 = p2.y * pixelRatio;
    ctx.save();
    ctx.font = `bold ${fontSize}px sans-serif`;
    const textWidth = ctx.measureText(text).width;
    const bodyWidth = textWidth + padding * 2;
    ctx.strokeStyle = bgColor;
    ctx.lineWidth = 2 * pixelRatio;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2, y2 - poleHeight - height);
    ctx.stroke();
    const signY = y2 - poleHeight - height;
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    if (isRight) {
      ctx.moveTo(x2, signY);
      ctx.lineTo(x2 + bodyWidth, signY);
      ctx.lineTo(x2 + bodyWidth + arrowSize, signY + height / 2);
      ctx.lineTo(x2 + bodyWidth, signY + height);
      ctx.lineTo(x2, signY + height);
    } else {
      ctx.moveTo(x2, signY);
      ctx.lineTo(x2 - bodyWidth, signY);
      ctx.lineTo(x2 - bodyWidth - arrowSize, signY + height / 2);
      ctx.lineTo(x2 - bodyWidth, signY + height);
      ctx.lineTo(x2, signY + height);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = textColor;
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.textBaseline = "middle";
    if (isRight) {
      ctx.textAlign = "left";
      ctx.fillText(text, x2 + padding, signY + height / 2);
    } else {
      ctx.textAlign = "right";
      ctx.fillText(text, x2 - padding, signY + height / 2);
    }
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(x2, y2, 3 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Signpost = class _Signpost extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { text, fontSize, backgroundColor, textColor, direction, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "signpost");
    __publicField(this, "_signpostOptions");
    this._signpostOptions = {
      ...this._options,
      text: text ?? "Signpost",
      fontSize: fontSize ?? 11,
      backgroundColor: backgroundColor ?? "#FF9800",
      textColor: textColor ?? "#000000",
      direction: direction ?? "right"
    };
  }
  get signpostOptions() {
    return this._signpostOptions;
  }
  setSignpostOptions(options) {
    this._signpostOptions = { ...this._signpostOptions, ...options };
    this.requestUpdate();
  }
  setText(text) {
    this._signpostOptions.text = text;
    this.requestUpdate();
  }
  getText() {
    return this._signpostOptions.text ?? "";
  }
  isValid() {
    return this._anchors.length >= _Signpost.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new SignpostPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return [];
    return [{
      type: "polygon",
      points: [p2],
      closed: false
    }];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return false;
    const size2 = 100;
    const height = 28;
    const isRight = this._signpostOptions.direction !== "left";
    if (isRight) {
      return point.x >= p2.x && point.x <= p2.x + size2 && point.y >= p2.y - height && point.y <= p2.y;
    } else {
      return point.x >= p2.x - size2 && point.x <= p2.x && point.y >= p2.y - height && point.y <= p2.y;
    }
  }
  clone(newId) {
    return new _Signpost(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._signpostOptions }
    );
  }
  static create(id, position, text, style, options) {
    return new _Signpost(id, [position], style, { ...options, text });
  }
};
__publicField(_Signpost, "REQUIRED_ANCHORS", 1);
__publicField(_Signpost, "HIT_THRESHOLD", 15);
let Signpost = _Signpost;
class TablePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new TablePaneRenderer(drawing);
  }
  zOrder() {
    return "top";
  }
  renderer() {
    return this._renderer;
  }
}
class TablePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchor = this._drawing.anchors[0];
    const p2 = this._drawing.anchorToPixel(anchor, viewport);
    if (!p2) return;
    const options = this._drawing.tableOptions;
    const rows = options.rows ?? [];
    if (rows.length === 0) return;
    const fontSize = (options.fontSize ?? 11) * pixelRatio;
    const bgColor = options.backgroundColor ?? "#1e222d";
    const headerColor = options.headerColor ?? "#2a2e39";
    const textColor = options.textColor ?? "#d1d4dc";
    const borderColor = options.borderColor ?? "#363a45";
    const cellPadding = (options.cellPadding ?? 6) * pixelRatio;
    const hasHeader = options.headerRow ?? true;
    const x2 = p2.x * pixelRatio;
    const y2 = p2.y * pixelRatio;
    ctx.save();
    ctx.font = `${fontSize}px sans-serif`;
    const cols = rows[0].length;
    const colWidths = new Array(cols).fill(0);
    for (const row of rows) {
      for (let c2 = 0; c2 < row.length && c2 < cols; c2++) {
        const w2 = ctx.measureText(row[c2]).width + cellPadding * 2;
        colWidths[c2] = Math.max(colWidths[c2], w2);
      }
    }
    for (let c2 = 0; c2 < cols; c2++) {
      colWidths[c2] = Math.max(colWidths[c2], 50 * pixelRatio);
    }
    const rowHeight = fontSize + cellPadding * 2;
    const tableWidth = colWidths.reduce((s, w2) => s + w2, 0);
    const tableHeight = rows.length * rowHeight;
    ctx.fillStyle = bgColor;
    ctx.fillRect(x2, y2, tableWidth, tableHeight);
    for (let r2 = 0; r2 < rows.length; r2++) {
      const rowY = y2 + r2 * rowHeight;
      if (r2 === 0 && hasHeader) {
        ctx.fillStyle = headerColor;
        ctx.fillRect(x2, rowY, tableWidth, rowHeight);
      }
      let cellX = x2;
      for (let c2 = 0; c2 < cols; c2++) {
        const cellText = r2 < rows.length && c2 < rows[r2].length ? rows[r2][c2] : "";
        ctx.fillStyle = textColor;
        ctx.font = r2 === 0 && hasHeader ? `bold ${fontSize}px sans-serif` : `${fontSize}px sans-serif`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(cellText, cellX + cellPadding, rowY + rowHeight / 2);
        if (c2 > 0) {
          ctx.strokeStyle = borderColor;
          ctx.lineWidth = 1 * pixelRatio;
          ctx.beginPath();
          ctx.moveTo(cellX, rowY);
          ctx.lineTo(cellX, rowY + rowHeight);
          ctx.stroke();
        }
        cellX += colWidths[c2];
      }
      if (r2 > 0) {
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1 * pixelRatio;
        ctx.beginPath();
        ctx.moveTo(x2, rowY);
        ctx.lineTo(x2 + tableWidth, rowY);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.strokeRect(x2, y2, tableWidth, tableHeight);
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const DEFAULT_TABLE_DATA = [
  ["Label", "Value"],
  ["Price", "0.00"],
  ["Change", "0.00%"]
];
const _Table = class _Table extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { rows, headerRow, fontSize, backgroundColor, headerColor, textColor, borderColor, cellPadding, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "table");
    __publicField(this, "_tableOptions");
    this._tableOptions = {
      ...this._options,
      rows: rows ?? DEFAULT_TABLE_DATA.map((r2) => [...r2]),
      headerRow: headerRow ?? true,
      fontSize: fontSize ?? 11,
      backgroundColor: backgroundColor ?? "#1e222d",
      headerColor: headerColor ?? "#2a2e39",
      textColor: textColor ?? "#d1d4dc",
      borderColor: borderColor ?? "#363a45",
      cellPadding: cellPadding ?? 6
    };
  }
  get tableOptions() {
    return this._tableOptions;
  }
  setTableOptions(options) {
    this._tableOptions = { ...this._tableOptions, ...options };
    this.requestUpdate();
  }
  setRows(rows) {
    this._tableOptions.rows = rows;
    this.requestUpdate();
  }
  getRows() {
    return this._tableOptions.rows ?? [];
  }
  isValid() {
    return this._anchors.length >= _Table.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new TablePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return [];
    return [{
      type: "polygon",
      points: [p2],
      closed: false
    }];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p2 = this.anchorToPixel(this._anchors[0], viewport);
    if (!p2) return false;
    const rows = this._tableOptions.rows ?? [];
    const cols = rows.length > 0 ? rows[0].length : 0;
    const cellPadding = this._tableOptions.cellPadding ?? 6;
    const fontSize = this._tableOptions.fontSize ?? 11;
    const rowHeight = fontSize + cellPadding * 2;
    const colWidth = 80;
    const tableWidth = cols * colWidth;
    const tableHeight = rows.length * rowHeight;
    return point.x >= p2.x && point.x <= p2.x + tableWidth && point.y >= p2.y && point.y <= p2.y + tableHeight;
  }
  clone(newId) {
    return new _Table(
      newId,
      [...this._anchors],
      { ...this._style },
      {
        ...this._tableOptions,
        rows: (this._tableOptions.rows ?? []).map((r2) => [...r2])
      }
    );
  }
  static create(id, position, rows, style, options) {
    return new _Table(id, [position], style, { ...options, rows });
  }
};
__publicField(_Table, "REQUIRED_ANCHORS", 1);
__publicField(_Table, "HIT_THRESHOLD", 5);
let Table = _Table;
class ForecastPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new ForecastPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class ForecastPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const p0 = this._drawing.anchorToPixel(anchors[0], viewport);
    const p1 = this._drawing.anchorToPixel(anchors[1], viewport);
    if (!p0 || !p1) return;
    const options = this._drawing.forecastOptions;
    const info = this._drawing.getForecastInfo();
    const color = info.isUp ? "#26a69a" : "#ef5350";
    const lineColor = this._drawing.style.lineColor || color;
    const pH = { x: p1.x, y: p0.y };
    if (options.filled) {
      const left = Math.min(p0.x, p1.x);
      const top = Math.min(p0.y, p1.y);
      const width = Math.abs(p1.x - p0.x);
      const height = Math.abs(p1.y - p0.y);
      ctx.fillStyle = color + "15";
      ctx.fillRect(left * pixelRatio, top * pixelRatio, width * pixelRatio, height * pixelRatio);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 * pixelRatio;
    drawLine(ctx, p0, p1, pixelRatio);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.globalAlpha = 0.5;
    drawDashedLine(ctx, p0, pH, [5, 3], pixelRatio);
    drawDashedLine(ctx, pH, p1, [5, 3], pixelRatio);
    ctx.globalAlpha = 1;
    const fontSize = 11;
    ctx.font = `bold ${fontSize * pixelRatio}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = lineColor;
    ctx.beginPath();
    ctx.arc(p0.x * pixelRatio, p0.y * pixelRatio, 5 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p1.x * pixelRatio, p1.y * pixelRatio, 5 * pixelRatio, 0, Math.PI * 2);
    ctx.fill();
    if (options.showLabels) {
      const lines = [];
      if (options.showPrices) {
        lines.push(`Target: $${formatPrice(info.targetPrice)}`);
      }
      if (options.showPercentage) {
        const sign = info.percentChange >= 0 ? "+" : "";
        lines.push(`${sign}${info.percentChange.toFixed(2)}%`);
      }
      if (lines.length > 0) {
        const panelX = p1.x + 10;
        const panelY = p1.y;
        const padding = 6;
        const lineHeight = fontSize + 3;
        ctx.font = `${fontSize * pixelRatio}px sans-serif`;
        let maxWidth = 0;
        for (const line of lines) {
          const textWidth = ctx.measureText(line).width / pixelRatio;
          maxWidth = Math.max(maxWidth, textWidth);
        }
        const boxWidth = maxWidth + padding * 2;
        const boxHeight = lines.length * lineHeight + padding * 2;
        ctx.fillStyle = "#1e222d";
        ctx.fillRect(
          panelX * pixelRatio,
          (panelY - boxHeight / 2) * pixelRatio,
          boxWidth * pixelRatio,
          boxHeight * pixelRatio
        );
        ctx.strokeStyle = color;
        ctx.lineWidth = 1 * pixelRatio;
        ctx.strokeRect(
          panelX * pixelRatio,
          (panelY - boxHeight / 2) * pixelRatio,
          boxWidth * pixelRatio,
          boxHeight * pixelRatio
        );
        ctx.fillStyle = color;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        for (let i = 0; i < lines.length; i++) {
          const textY = panelY - boxHeight / 2 + padding + i * lineHeight;
          ctx.fillText(lines[i], (panelX + padding) * pixelRatio, textY * pixelRatio);
        }
      }
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Forecast = class _Forecast extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showPrices, showPercentage, showLabels, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "forecast");
    __publicField(this, "_forecastOptions");
    this._forecastOptions = {
      ...this._options,
      showPrices: showPrices ?? true,
      showPercentage: showPercentage ?? true,
      showLabels: showLabels ?? true,
      filled: filled ?? true
    };
  }
  get forecastOptions() {
    return this._forecastOptions;
  }
  setForecastOptions(options) {
    this._forecastOptions = { ...this._forecastOptions, ...options };
    this.requestUpdate();
  }
  getForecastInfo() {
    if (!this.isValid()) {
      return { startPrice: 0, targetPrice: 0, priceChange: 0, percentChange: 0, isUp: true };
    }
    const startPrice = this._anchors[0].price;
    const targetPrice = this._anchors[1].price;
    const priceChange = targetPrice - startPrice;
    const percentChange = startPrice !== 0 ? priceChange / startPrice * 100 : 0;
    const isUp = priceChange >= 0;
    return { startPrice, targetPrice, priceChange, percentChange, isUp };
  }
  isValid() {
    return this._anchors.length >= _Forecast.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new ForecastPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p0 || !p1) return [];
    const geometries = [];
    geometries.push({
      type: "line",
      start: p0,
      end: p1
    });
    geometries.push({
      type: "line",
      start: p0,
      end: { x: p1.x, y: p0.y }
    });
    geometries.push({
      type: "line",
      start: { x: p1.x, y: p0.y },
      end: p1
    });
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p0 || !p1) return false;
    if (distanceToLineSegment(point, p0, p1) <= _Forecast.HIT_THRESHOLD) return true;
    const pH = { x: p1.x, y: p0.y };
    if (distanceToLineSegment(point, p0, pH) <= _Forecast.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, pH, p1) <= _Forecast.HIT_THRESHOLD) return true;
    if (this._forecastOptions.filled) {
      const left = Math.min(p0.x, p1.x);
      const right = Math.max(p0.x, p1.x);
      const top = Math.min(p0.y, p1.y);
      const bottom = Math.max(p0.y, p1.y);
      if (point.x >= left && point.x <= right && point.y >= top && point.y <= bottom) return true;
    }
    return false;
  }
  clone(newId) {
    return new _Forecast(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._forecastOptions }
    );
  }
  static create(id, startAnchor, targetAnchor, style, options) {
    return new _Forecast(id, [startAnchor, targetAnchor], style, options);
  }
};
__publicField(_Forecast, "REQUIRED_ANCHORS", 2);
__publicField(_Forecast, "HIT_THRESHOLD", 5);
let Forecast = _Forecast;
class BarsPatternPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new BarsPatternPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class BarsPatternPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const pA = this._drawing.anchorToPixel(anchors[0], viewport);
    const pB = this._drawing.anchorToPixel(anchors[1], viewport);
    const pC = this._drawing.anchorToPixel(anchors[2], viewport);
    if (!pA || !pB || !pC) return;
    const options = this._drawing.barsPatternOptions;
    const lineColor = this._drawing.style.lineColor || "#FF9800";
    const patternColor = options.patternColor ?? "#FF9800";
    const dx = pB.x - pA.x;
    const dy = pB.y - pA.y;
    const pD = { x: pC.x + dx, y: pC.y + dy };
    if (options.filled) {
      const srcLeft = Math.min(pA.x, pB.x);
      const srcTop = Math.min(pA.y, pB.y);
      const srcW = Math.abs(pB.x - pA.x);
      const srcH = Math.abs(pB.y - pA.y);
      ctx.fillStyle = lineColor + "15";
      ctx.fillRect(srcLeft * pixelRatio, srcTop * pixelRatio, srcW * pixelRatio, srcH * pixelRatio);
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1 * pixelRatio;
      ctx.strokeRect(srcLeft * pixelRatio, srcTop * pixelRatio, srcW * pixelRatio, srcH * pixelRatio);
    }
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2 * pixelRatio;
    drawLine(ctx, pA, pB, pixelRatio);
    if (options.filled) {
      const projLeft = Math.min(pC.x, pD.x);
      const projTop = Math.min(pC.y, pD.y);
      const projW = Math.abs(pD.x - pC.x);
      const projH = Math.abs(pD.y - pC.y);
      ctx.fillStyle = patternColor + "20";
      ctx.fillRect(projLeft * pixelRatio, projTop * pixelRatio, projW * pixelRatio, projH * pixelRatio);
      ctx.strokeStyle = patternColor;
      ctx.lineWidth = 1 * pixelRatio;
      ctx.setLineDash([4 * pixelRatio, 3 * pixelRatio]);
      ctx.strokeRect(projLeft * pixelRatio, projTop * pixelRatio, projW * pixelRatio, projH * pixelRatio);
      ctx.setLineDash([]);
    }
    ctx.strokeStyle = patternColor;
    ctx.lineWidth = 2 * pixelRatio;
    drawLine(ctx, pC, pD, pixelRatio);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1 * pixelRatio;
    ctx.globalAlpha = 0.5;
    drawDashedLine(ctx, pB, pC, [5, 3], pixelRatio);
    ctx.globalAlpha = 1;
    const fontSize = 11;
    ctx.font = `bold ${fontSize * pixelRatio}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const points = [
      { point: pA, label: "A", color: lineColor },
      { point: pB, label: "B", color: lineColor },
      { point: pC, label: "C", color: patternColor },
      { point: pD, label: "D", color: patternColor }
    ];
    for (const { point, label, color } of points) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(point.x * pixelRatio, point.y * pixelRatio, 6 * pixelRatio, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, point.x * pixelRatio, point.y * pixelRatio);
    }
    if (options.showLabels) {
      ctx.font = `${fontSize * pixelRatio}px sans-serif`;
      ctx.fillStyle = lineColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("Source", (pA.x + pB.x) / 2 * pixelRatio, (Math.min(pA.y, pB.y) - 8) * pixelRatio);
      ctx.fillStyle = patternColor;
      ctx.fillText("Pattern", (pC.x + pD.x) / 2 * pixelRatio, (Math.min(pC.y, pD.y) - 8) * pixelRatio);
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _BarsPattern = class _BarsPattern extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showLabels, filled, patternColor, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "bars-pattern");
    __publicField(this, "_barsPatternOptions");
    this._barsPatternOptions = {
      ...this._options,
      showLabels: showLabels ?? true,
      filled: filled ?? true,
      patternColor: patternColor ?? "#FF9800"
    };
  }
  get barsPatternOptions() {
    return this._barsPatternOptions;
  }
  setBarsPatternOptions(options) {
    this._barsPatternOptions = { ...this._barsPatternOptions, ...options };
    this.requestUpdate();
  }
  /**
   * Get pattern info.
   * A = pattern start, B = pattern end, C = projection start.
   * The pattern from A-B is projected starting at C.
   */
  getPatternInfo() {
    if (!this.isValid()) {
      return { priceRange: 0, timeSpan: 0, projectedEndPrice: 0 };
    }
    const priceA = this._anchors[0].price;
    const priceB = this._anchors[1].price;
    const priceC = this._anchors[2].price;
    const priceRange = Math.abs(priceB - priceA);
    const projectedEndPrice = priceC + (priceB - priceA);
    return { priceRange, timeSpan: 0, projectedEndPrice };
  }
  isValid() {
    return this._anchors.length >= _BarsPattern.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new BarsPatternPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const pA = this.anchorToPixel(this._anchors[0], viewport);
    const pB = this.anchorToPixel(this._anchors[1], viewport);
    const pC = this.anchorToPixel(this._anchors[2], viewport);
    if (!pA || !pB || !pC) return [];
    const geometries = [];
    const srcLeft = Math.min(pA.x, pB.x);
    const srcTop = Math.min(pA.y, pB.y);
    geometries.push({
      type: "rectangle",
      topLeft: { x: srcLeft, y: srcTop },
      width: Math.abs(pB.x - pA.x),
      height: Math.abs(pB.y - pA.y)
    });
    geometries.push({
      type: "line",
      start: pA,
      end: pB
    });
    const dx = pB.x - pA.x;
    const dy = pB.y - pA.y;
    const pD = { x: pC.x + dx, y: pC.y + dy };
    const projLeft = Math.min(pC.x, pD.x);
    const projTop = Math.min(pC.y, pD.y);
    geometries.push({
      type: "rectangle",
      topLeft: { x: projLeft, y: projTop },
      width: Math.abs(pD.x - pC.x),
      height: Math.abs(pD.y - pC.y)
    });
    geometries.push({
      type: "line",
      start: pC,
      end: pD
    });
    geometries.push({
      type: "line",
      start: pB,
      end: pC
    });
    return geometries;
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const pA = this.anchorToPixel(this._anchors[0], viewport);
    const pB = this.anchorToPixel(this._anchors[1], viewport);
    const pC = this.anchorToPixel(this._anchors[2], viewport);
    if (!pA || !pB || !pC) return false;
    const dx = pB.x - pA.x;
    const dy = pB.y - pA.y;
    const pD = { x: pC.x + dx, y: pC.y + dy };
    if (distanceToLineSegment(point, pA, pB) <= _BarsPattern.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, pC, pD) <= _BarsPattern.HIT_THRESHOLD) return true;
    if (distanceToLineSegment(point, pB, pC) <= _BarsPattern.HIT_THRESHOLD) return true;
    const srcLeft = Math.min(pA.x, pB.x);
    const srcRight = Math.max(pA.x, pB.x);
    const srcTop = Math.min(pA.y, pB.y);
    const srcBottom = Math.max(pA.y, pB.y);
    if (point.x >= srcLeft && point.x <= srcRight && point.y >= srcTop && point.y <= srcBottom) return true;
    const projLeft = Math.min(pC.x, pD.x);
    const projRight = Math.max(pC.x, pD.x);
    const projTop = Math.min(pC.y, pD.y);
    const projBottom = Math.max(pC.y, pD.y);
    if (point.x >= projLeft && point.x <= projRight && point.y >= projTop && point.y <= projBottom) return true;
    return false;
  }
  clone(newId) {
    return new _BarsPattern(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._barsPatternOptions }
    );
  }
  static create(id, pointA, pointB, pointC, style, options) {
    return new _BarsPattern(id, [pointA, pointB, pointC], style, options);
  }
};
__publicField(_BarsPattern, "REQUIRED_ANCHORS", 3);
__publicField(_BarsPattern, "HIT_THRESHOLD", 5);
let BarsPattern = _BarsPattern;
class EllipsePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new EllipsePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class EllipsePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const params = this._drawing.getEllipseParams(viewport);
    if (!params) return;
    const { center, radiusX, radiusY } = params;
    const options = this._drawing.ellipseOptions;
    const style = this._drawing.style;
    ctx.save();
    if (options.filled && style.fillColor) {
      ctx.fillStyle = style.fillColor;
      ctx.globalAlpha = style.fillOpacity ?? 0.1;
      ctx.beginPath();
      ctx.ellipse(
        center.x * pixelRatio,
        center.y * pixelRatio,
        radiusX * pixelRatio,
        radiusY * pixelRatio,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = style.lineColor;
    ctx.lineWidth = style.lineWidth * pixelRatio;
    if (style.lineDash && style.lineDash.length > 0) {
      ctx.setLineDash(style.lineDash.map((d2) => d2 * pixelRatio));
    }
    ctx.beginPath();
    ctx.ellipse(
      center.x * pixelRatio,
      center.y * pixelRatio,
      radiusX * pixelRatio,
      radiusY * pixelRatio,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Ellipse = class _Ellipse extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "ellipse");
    __publicField(this, "_ellipseOptions");
    this._ellipseOptions = {
      ...this._options,
      filled: filled ?? true
    };
  }
  get ellipseOptions() {
    return this._ellipseOptions;
  }
  setEllipseOptions(options) {
    this._ellipseOptions = { ...this._ellipseOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _Ellipse.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new EllipsePaneView(this)];
  }
  /**
   * Get ellipse parameters
   */
  getEllipseParams(viewport) {
    if (!this.isValid()) return null;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    if (!p1 || !p2) return null;
    const center = {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2
    };
    const radiusX = Math.abs(p2.x - p1.x) / 2;
    const radiusY = Math.abs(p2.y - p1.y) / 2;
    return { center, radiusX, radiusY };
  }
  computeGeometry(viewport) {
    const params = this.getEllipseParams(viewport);
    if (!params) return [];
    return [{
      type: "arc",
      center: params.center,
      radius: Math.max(params.radiusX, params.radiusY),
      startAngle: 0,
      endAngle: Math.PI * 2
    }];
  }
  testHit(point, viewport) {
    const params = this.getEllipseParams(viewport);
    if (!params) return false;
    const { center, radiusX, radiusY } = params;
    if (radiusX === 0 || radiusY === 0) return false;
    const dx = point.x - center.x;
    const dy = point.y - center.y;
    const normalizedDist = dx * dx / (radiusX * radiusX) + dy * dy / (radiusY * radiusY);
    if (this._ellipseOptions.filled) {
      return normalizedDist <= 1;
    }
    const innerThreshold = (radiusX - _Ellipse.HIT_THRESHOLD) / radiusX;
    const outerThreshold = (radiusX + _Ellipse.HIT_THRESHOLD) / radiusX;
    return normalizedDist >= innerThreshold * innerThreshold && normalizedDist <= outerThreshold * outerThreshold;
  }
  clone(newId) {
    return new _Ellipse(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._ellipseOptions }
    );
  }
  static create(id, corner1, corner2, style, options) {
    return new _Ellipse(id, [corner1, corner2], style, options);
  }
};
__publicField(_Ellipse, "REQUIRED_ANCHORS", 2);
__publicField(_Ellipse, "HIT_THRESHOLD", 5);
let Ellipse = _Ellipse;
class ArcPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new ArcPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class ArcPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const params = this._drawing.getArcParams(viewport);
    if (!params) return;
    const { center, radius, startAngle, endAngle } = params;
    const options = this._drawing.arcOptions;
    const style = this._drawing.style;
    ctx.save();
    if (options.filled && style.fillColor) {
      ctx.fillStyle = style.fillColor;
      ctx.globalAlpha = style.fillOpacity ?? 0.1;
      ctx.beginPath();
      ctx.moveTo(center.x * pixelRatio, center.y * pixelRatio);
      ctx.arc(
        center.x * pixelRatio,
        center.y * pixelRatio,
        radius * pixelRatio,
        startAngle,
        endAngle
      );
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = style.lineColor;
    ctx.lineWidth = style.lineWidth * pixelRatio;
    if (style.lineDash && style.lineDash.length > 0) {
      ctx.setLineDash(style.lineDash.map((d2) => d2 * pixelRatio));
    }
    ctx.beginPath();
    ctx.arc(
      center.x * pixelRatio,
      center.y * pixelRatio,
      radius * pixelRatio,
      startAngle,
      endAngle
    );
    ctx.stroke();
    if (options.filled) {
      ctx.beginPath();
      ctx.moveTo(center.x * pixelRatio, center.y * pixelRatio);
      ctx.lineTo(
        (center.x + radius * Math.cos(startAngle)) * pixelRatio,
        (center.y + radius * Math.sin(startAngle)) * pixelRatio
      );
      ctx.moveTo(center.x * pixelRatio, center.y * pixelRatio);
      ctx.lineTo(
        (center.x + radius * Math.cos(endAngle)) * pixelRatio,
        (center.y + radius * Math.sin(endAngle)) * pixelRatio
      );
      ctx.stroke();
    }
    ctx.restore();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Arc = class _Arc extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "arc");
    __publicField(this, "_arcOptions");
    this._arcOptions = {
      ...this._options,
      filled: filled ?? false
    };
  }
  get arcOptions() {
    return this._arcOptions;
  }
  setArcOptions(options) {
    this._arcOptions = { ...this._arcOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _Arc.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new ArcPaneView(this)];
  }
  /**
   * Get arc parameters from the three anchor points
   */
  getArcParams(viewport) {
    if (!this.isValid()) return null;
    const center = this.anchorToPixel(this._anchors[0], viewport);
    const startPoint = this.anchorToPixel(this._anchors[1], viewport);
    const endPoint = this.anchorToPixel(this._anchors[2], viewport);
    if (!center || !startPoint || !endPoint) return null;
    const dx = startPoint.x - center.x;
    const dy = startPoint.y - center.y;
    const radius = Math.sqrt(dx * dx + dy * dy);
    if (radius === 0) return null;
    const startAngle = Math.atan2(startPoint.y - center.y, startPoint.x - center.x);
    const endAngle = Math.atan2(endPoint.y - center.y, endPoint.x - center.x);
    return { center, radius, startAngle, endAngle };
  }
  computeGeometry(viewport) {
    const params = this.getArcParams(viewport);
    if (!params) return [];
    return [{
      type: "arc",
      center: params.center,
      radius: params.radius,
      startAngle: params.startAngle,
      endAngle: params.endAngle
    }];
  }
  testHit(point, viewport) {
    const params = this.getArcParams(viewport);
    if (!params) return false;
    const { center, radius, startAngle, endAngle } = params;
    const dx = point.x - center.x;
    const dy = point.y - center.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const innerRadius = radius - _Arc.HIT_THRESHOLD;
    const outerRadius = radius + _Arc.HIT_THRESHOLD;
    if (this._arcOptions.filled) {
      if (dist > radius + _Arc.HIT_THRESHOLD) return false;
    } else {
      if (dist < innerRadius || dist > outerRadius) return false;
    }
    let angle = Math.atan2(dy, dx);
    let normStart = startAngle;
    let normEnd = endAngle;
    let normAngle = angle;
    while (normStart < 0) normStart += Math.PI * 2;
    while (normEnd < 0) normEnd += Math.PI * 2;
    while (normAngle < 0) normAngle += Math.PI * 2;
    if (normStart <= normEnd) {
      return normAngle >= normStart && normAngle <= normEnd;
    } else {
      return normAngle >= normStart || normAngle <= normEnd;
    }
  }
  clone(newId) {
    return new _Arc(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._arcOptions }
    );
  }
  static create(id, center, startPoint, endPoint, style, options) {
    return new _Arc(id, [center, startPoint, endPoint], style, options);
  }
};
__publicField(_Arc, "REQUIRED_ANCHORS", 3);
__publicField(_Arc, "HIT_THRESHOLD", 5);
let Arc = _Arc;
class RotatedRectanglePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new RotatedRectanglePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class RotatedRectanglePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const corners = this._drawing.getCorners(viewport);
    if (!corners || corners.length < 4) return;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (this._drawing.rotatedRectangleOptions.filled && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.beginPath();
      ctx.moveTo(corners[0].x * pixelRatio, corners[0].y * pixelRatio);
      for (let i = 1; i < corners.length; i++) {
        ctx.lineTo(corners[i].x * pixelRatio, corners[i].y * pixelRatio);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(corners[0].x * pixelRatio, corners[0].y * pixelRatio);
    for (let i = 1; i < corners.length; i++) {
      ctx.lineTo(corners[i].x * pixelRatio, corners[i].y * pixelRatio);
    }
    ctx.closePath();
    ctx.stroke();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = this._drawing.getControlPoints(viewport);
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _RotatedRectangle = class _RotatedRectangle extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { filled, showDimensions, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "rotated-rectangle");
    __publicField(this, "_rotatedRectangleOptions");
    this._rotatedRectangleOptions = {
      ...this._options,
      filled: filled ?? true,
      showDimensions: showDimensions ?? false
    };
  }
  get rotatedRectangleOptions() {
    return this._rotatedRectangleOptions;
  }
  setRotatedRectangleOptions(options) {
    this._rotatedRectangleOptions = { ...this._rotatedRectangleOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _RotatedRectangle.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new RotatedRectanglePaneView(this)];
  }
  /**
   * Get the four corners of the rotated rectangle
   */
  getCorners(viewport) {
    if (!this.isValid()) return null;
    const p1 = this.anchorToPixel(this._anchors[0], viewport);
    const p2 = this.anchorToPixel(this._anchors[1], viewport);
    const p3 = this.anchorToPixel(this._anchors[2], viewport);
    if (!p1 || !p2 || !p3) return null;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const edgeLength = Math.sqrt(dx * dx + dy * dy);
    if (edgeLength === 0) return null;
    const perpX = -dy / edgeLength;
    const perpY = dx / edgeLength;
    const v3x = p3.x - p1.x;
    const v3y = p3.y - p1.y;
    const height = v3x * perpX + v3y * perpY;
    const corners = [
      p1,
      p2,
      { x: p2.x + perpX * height, y: p2.y + perpY * height },
      { x: p1.x + perpX * height, y: p1.y + perpY * height }
    ];
    return corners;
  }
  computeGeometry(viewport) {
    const corners = this.getCorners(viewport);
    if (!corners) return [];
    const polygonGeometry = {
      type: "polygon",
      points: corners,
      closed: true
    };
    return [polygonGeometry];
  }
  testHit(point, viewport) {
    const corners = this.getCorners(viewport);
    if (!corners) return false;
    if (this._rotatedRectangleOptions.filled) {
      return this.pointInPolygon(point, corners);
    }
    for (let i = 0; i < corners.length; i++) {
      const next = (i + 1) % corners.length;
      const dist = distanceToLineSegment(point, corners[i], corners[next]);
      if (dist <= _RotatedRectangle.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  pointInPolygon(point, polygon) {
    let inside = false;
    for (let i = 0, j2 = polygon.length - 1; i < polygon.length; j2 = i++) {
      const xi2 = polygon[i].x, yi2 = polygon[i].y;
      const xj = polygon[j2].x, yj = polygon[j2].y;
      if (yi2 > point.y !== yj > point.y && point.x < (xj - xi2) * (point.y - yi2) / (yj - yi2) + xi2) {
        inside = !inside;
      }
    }
    return inside;
  }
  clone(newId) {
    return new _RotatedRectangle(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._rotatedRectangleOptions }
    );
  }
  static create(id, p1, p2, p3, style, options) {
    return new _RotatedRectangle(id, [p1, p2, p3], style, options);
  }
};
__publicField(_RotatedRectangle, "REQUIRED_ANCHORS", 3);
__publicField(_RotatedRectangle, "HIT_THRESHOLD", 5);
let RotatedRectangle = _RotatedRectangle;
class PathPaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new PathPaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class PathPaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const points = [];
    for (const anchor of anchors) {
      const p2 = this._drawing.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    if (points.length < 2) return;
    const options = this._drawing.pathOptions;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.filled && options.closed && this._drawing.style.fillColor) {
      ctx.fillStyle = this._drawing.style.fillColor;
      ctx.beginPath();
      ctx.moveTo(points[0].x * pixelRatio, points[0].y * pixelRatio);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x * pixelRatio, points[i].y * pixelRatio);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(points[0].x * pixelRatio, points[0].y * pixelRatio);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x * pixelRatio, points[i].y * pixelRatio);
    }
    if (options.closed) {
      ctx.closePath();
    }
    ctx.stroke();
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = points.map((p2, i) => ({
        index: i,
        x: p2.x,
        y: p2.y,
        radius: 6
      }));
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Path = class _Path extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { closed, filled, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "path");
    __publicField(this, "_pathOptions");
    this._pathOptions = {
      ...this._options,
      closed: closed ?? false,
      filled: filled ?? false
    };
  }
  get pathOptions() {
    return this._pathOptions;
  }
  setPathOptions(options) {
    this._pathOptions = { ...this._pathOptions, ...options };
    this.requestUpdate();
  }
  /**
   * Add a point to the path
   */
  addPoint(anchor) {
    this._anchors.push(anchor);
    this.requestUpdate();
  }
  /**
   * Close or open the path
   */
  setClosed(closed) {
    this._pathOptions.closed = closed;
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _Path.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new PathPaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const points = [];
    for (const anchor of this._anchors) {
      const p2 = this.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    if (points.length < 2) return [];
    const polygonGeometry = {
      type: "polygon",
      points,
      closed: this._pathOptions.closed ?? false
    };
    return [polygonGeometry];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const points = [];
    for (const anchor of this._anchors) {
      const p2 = this.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    if (points.length < 2) return false;
    if (this._pathOptions.filled && this._pathOptions.closed) {
      if (this.pointInPolygon(point, points)) {
        return true;
      }
    }
    const segmentCount = this._pathOptions.closed ? points.length : points.length - 1;
    for (let i = 0; i < segmentCount; i++) {
      const next = (i + 1) % points.length;
      const dist = distanceToLineSegment(point, points[i], points[next]);
      if (dist <= _Path.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  pointInPolygon(point, polygon) {
    let inside = false;
    for (let i = 0, j2 = polygon.length - 1; i < polygon.length; j2 = i++) {
      const xi2 = polygon[i].x, yi2 = polygon[i].y;
      const xj = polygon[j2].x, yj = polygon[j2].y;
      if (yi2 > point.y !== yj > point.y && point.x < (xj - xi2) * (point.y - yi2) / (yj - yi2) + xi2) {
        inside = !inside;
      }
    }
    return inside;
  }
  clone(newId) {
    return new _Path(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._pathOptions }
    );
  }
  static create(id, points, style, options) {
    return new _Path(id, points, style, options);
  }
};
__publicField(_Path, "REQUIRED_ANCHORS", 2);
__publicField(_Path, "HIT_THRESHOLD", 5);
let Path = _Path;
class PolylinePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new PolylinePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class PolylinePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const anchors = this._drawing.anchors;
    const points = [];
    for (const anchor of anchors) {
      const p2 = this._drawing.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    if (points.length < 2) return;
    const options = this._drawing.polylineOptions;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    ctx.beginPath();
    ctx.moveTo(points[0].x * pixelRatio, points[0].y * pixelRatio);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x * pixelRatio, points[i].y * pixelRatio);
    }
    ctx.stroke();
    if (options.showVertices) {
      const vertexRadius = (options.vertexRadius ?? 4) * pixelRatio;
      ctx.fillStyle = this._drawing.style.lineColor || "#2962FF";
      for (const point of points) {
        ctx.beginPath();
        ctx.arc(
          point.x * pixelRatio,
          point.y * pixelRatio,
          vertexRadius,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.fillStyle = "#ffffff";
      const innerRadius = vertexRadius * 0.5;
      for (const point of points) {
        ctx.beginPath();
        ctx.arc(
          point.x * pixelRatio,
          point.y * pixelRatio,
          innerRadius,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = points.map((p2, i) => ({
        index: i,
        x: p2.x,
        y: p2.y,
        radius: 6
      }));
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Polyline = class _Polyline extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showVertices, vertexRadius, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "polyline");
    __publicField(this, "_polylineOptions");
    this._polylineOptions = {
      ...this._options,
      showVertices: showVertices ?? true,
      vertexRadius: vertexRadius ?? 4
    };
  }
  get polylineOptions() {
    return this._polylineOptions;
  }
  setPolylineOptions(options) {
    this._polylineOptions = { ...this._polylineOptions, ...options };
    this.requestUpdate();
  }
  /**
   * Add a point to the polyline
   */
  addPoint(anchor) {
    this._anchors.push(anchor);
    this.requestUpdate();
  }
  /**
   * Insert a point at a specific index
   */
  insertPoint(index, anchor) {
    this._anchors.splice(index, 0, anchor);
    this.requestUpdate();
  }
  /**
   * Remove a point at a specific index
   */
  removePoint(index) {
    if (this._anchors.length > 2) {
      this._anchors.splice(index, 1);
      this.requestUpdate();
    }
  }
  isValid() {
    return this._anchors.length >= _Polyline.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new PolylinePaneView(this)];
  }
  computeGeometry(viewport) {
    if (!this.isValid()) return [];
    const points = [];
    for (const anchor of this._anchors) {
      const p2 = this.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    if (points.length < 2) return [];
    const polygonGeometry = {
      type: "polygon",
      points,
      closed: false
    };
    return [polygonGeometry];
  }
  testHit(point, viewport) {
    if (!this.isValid()) return false;
    const points = [];
    for (const anchor of this._anchors) {
      const p2 = this.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    if (points.length < 2) return false;
    const vertexRadius = this._polylineOptions.vertexRadius ?? 4;
    for (const p2 of points) {
      if (distanceBetweenPoints(point, p2) <= vertexRadius + _Polyline.HIT_THRESHOLD) {
        return true;
      }
    }
    for (let i = 0; i < points.length - 1; i++) {
      const dist = distanceToLineSegment(point, points[i], points[i + 1]);
      if (dist <= _Polyline.HIT_THRESHOLD) {
        return true;
      }
    }
    return false;
  }
  /**
   * Get total length of the polyline
   */
  getTotalLength(viewport) {
    if (!this.isValid()) return 0;
    const points = [];
    for (const anchor of this._anchors) {
      const p2 = this.anchorToPixel(anchor, viewport);
      if (p2) points.push(p2);
    }
    let totalLength = 0;
    for (let i = 0; i < points.length - 1; i++) {
      totalLength += distanceBetweenPoints(points[i], points[i + 1]);
    }
    return totalLength;
  }
  clone(newId) {
    return new _Polyline(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._polylineOptions }
    );
  }
  static create(id, points, style, options) {
    return new _Polyline(id, points, style, options);
  }
};
__publicField(_Polyline, "REQUIRED_ANCHORS", 2);
__publicField(_Polyline, "HIT_THRESHOLD", 5);
let Polyline = _Polyline;
class CurvePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new CurvePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class CurvePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const controlPts = this._drawing.getControlPointsPixels(viewport);
    if (!controlPts) return;
    const { start, control1, control2, end } = controlPts;
    const options = this._drawing.curveOptions;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.showControlLines) {
      ctx.save();
      ctx.strokeStyle = this._drawing.style.lineColor || "#2962FF";
      ctx.globalAlpha = 0.3;
      ctx.setLineDash([4 * pixelRatio, 4 * pixelRatio]);
      ctx.lineWidth = 1 * pixelRatio;
      ctx.beginPath();
      ctx.moveTo(start.x * pixelRatio, start.y * pixelRatio);
      ctx.lineTo(control1.x * pixelRatio, control1.y * pixelRatio);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(control2.x * pixelRatio, control2.y * pixelRatio);
      ctx.lineTo(end.x * pixelRatio, end.y * pixelRatio);
      ctx.stroke();
      ctx.restore();
    }
    applyStyle(ctx, this._drawing.style, pixelRatio);
    ctx.beginPath();
    ctx.moveTo(start.x * pixelRatio, start.y * pixelRatio);
    ctx.bezierCurveTo(
      control1.x * pixelRatio,
      control1.y * pixelRatio,
      control2.x * pixelRatio,
      control2.y * pixelRatio,
      end.x * pixelRatio,
      end.y * pixelRatio
    );
    ctx.stroke();
    if (options.showControlLines) {
      const markerRadius = 4 * pixelRatio;
      ctx.fillStyle = this._drawing.style.lineColor || "#2962FF";
      ctx.beginPath();
      ctx.arc(control1.x * pixelRatio, control1.y * pixelRatio, markerRadius, 0, Math.PI * 2);
      ctx.strokeStyle = this._drawing.style.lineColor || "#2962FF";
      ctx.lineWidth = 2 * pixelRatio;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(control2.x * pixelRatio, control2.y * pixelRatio, markerRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = [
        { index: 0, x: start.x, y: start.y, radius: 6 },
        { index: 1, x: control1.x, y: control1.y, radius: 6 },
        { index: 2, x: control2.x, y: control2.y, radius: 6 },
        { index: 3, x: end.x, y: end.y, radius: 6 }
      ];
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _Curve = class _Curve extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showControlLines, resolution, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "curve");
    __publicField(this, "_curveOptions");
    this._curveOptions = {
      ...this._options,
      showControlLines: showControlLines ?? true,
      resolution: resolution ?? 50
    };
  }
  get curveOptions() {
    return this._curveOptions;
  }
  setCurveOptions(options) {
    this._curveOptions = { ...this._curveOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _Curve.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new CurvePaneView(this)];
  }
  /**
   * Get points along the bezier curve
   */
  getCurvePoints(viewport) {
    if (!this.isValid()) return null;
    const p0 = this.anchorToPixel(this._anchors[0], viewport);
    const p1 = this.anchorToPixel(this._anchors[1], viewport);
    const p2 = this.anchorToPixel(this._anchors[2], viewport);
    const p3 = this.anchorToPixel(this._anchors[3], viewport);
    if (!p0 || !p1 || !p2 || !p3) return null;
    const resolution = this._curveOptions.resolution ?? 50;
    const points = [];
    for (let i = 0; i <= resolution; i++) {
      const t = i / resolution;
      points.push(this.cubicBezier(p0, p1, p2, p3, t));
    }
    return points;
  }
  /**
   * Get the control points for visualization
   */
  getControlPointsPixels(viewport) {
    if (!this.isValid()) return null;
    const start = this.anchorToPixel(this._anchors[0], viewport);
    const control1 = this.anchorToPixel(this._anchors[1], viewport);
    const control2 = this.anchorToPixel(this._anchors[2], viewport);
    const end = this.anchorToPixel(this._anchors[3], viewport);
    if (!start || !control1 || !control2 || !end) return null;
    return { start, control1, control2, end };
  }
  cubicBezier(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    const mt2 = 1 - t;
    const mt22 = mt2 * mt2;
    const mt3 = mt22 * mt2;
    return {
      x: mt3 * p0.x + 3 * mt22 * t * p1.x + 3 * mt2 * t2 * p2.x + t3 * p3.x,
      y: mt3 * p0.y + 3 * mt22 * t * p1.y + 3 * mt2 * t2 * p2.y + t3 * p3.y
    };
  }
  computeGeometry(viewport) {
    const curvePoints = this.getCurvePoints(viewport);
    if (!curvePoints || curvePoints.length < 2) return [];
    const polygonGeometry = {
      type: "polygon",
      points: curvePoints,
      closed: false
    };
    return [polygonGeometry];
  }
  testHit(point, viewport) {
    const curvePoints = this.getCurvePoints(viewport);
    if (!curvePoints || curvePoints.length < 2) return false;
    for (let i = 0; i < curvePoints.length - 1; i++) {
      const p1 = curvePoints[i];
      const p2 = curvePoints[i + 1];
      const dist = this.distanceToSegment(point, p1, p2);
      if (dist <= _Curve.HIT_THRESHOLD) {
        return true;
      }
    }
    const controlPts = this.getControlPointsPixels(viewport);
    if (controlPts) {
      if (distanceBetweenPoints(point, controlPts.start) <= _Curve.HIT_THRESHOLD * 2) return true;
      if (distanceBetweenPoints(point, controlPts.control1) <= _Curve.HIT_THRESHOLD * 2) return true;
      if (distanceBetweenPoints(point, controlPts.control2) <= _Curve.HIT_THRESHOLD * 2) return true;
      if (distanceBetweenPoints(point, controlPts.end) <= _Curve.HIT_THRESHOLD * 2) return true;
    }
    return false;
  }
  distanceToSegment(point, p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const lengthSq = dx * dx + dy * dy;
    if (lengthSq === 0) {
      return distanceBetweenPoints(point, p1);
    }
    let t = ((point.x - p1.x) * dx + (point.y - p1.y) * dy) / lengthSq;
    t = Math.max(0, Math.min(1, t));
    const projection = {
      x: p1.x + t * dx,
      y: p1.y + t * dy
    };
    return distanceBetweenPoints(point, projection);
  }
  clone(newId) {
    return new _Curve(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._curveOptions }
    );
  }
  static create(id, start, control1, control2, end, style, options) {
    return new _Curve(id, [start, control1, control2, end], style, options);
  }
};
__publicField(_Curve, "REQUIRED_ANCHORS", 4);
__publicField(_Curve, "HIT_THRESHOLD", 5);
let Curve = _Curve;
class DoubleCurvePaneView {
  constructor(drawing) {
    __publicField(this, "_renderer");
    this._renderer = new DoubleCurvePaneRenderer(drawing);
  }
  zOrder() {
    return "normal";
  }
  renderer() {
    return this._renderer;
  }
}
class DoubleCurvePaneRenderer {
  constructor(drawing) {
    __publicField(this, "_drawing");
    this._drawing = drawing;
  }
  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      this.drawImpl(scope);
    });
  }
  drawImpl(scope) {
    const { context: ctx, horizontalPixelRatio } = scope;
    const pixelRatio = horizontalPixelRatio;
    const viewport = this._drawing.getViewport();
    if (!viewport) return;
    if (!this._drawing.options.visible) return;
    if (!this._drawing.isValid()) return;
    const mainPts = this._drawing.getMainPoints(viewport);
    const ctrlPts = this._drawing.getBezierControlPoints(viewport);
    if (!mainPts || !ctrlPts) return;
    const { start, middle, end } = mainPts;
    const { cp1, cp2, cp3, cp4 } = ctrlPts;
    const options = this._drawing.doubleCurveOptions;
    applyStyle(ctx, this._drawing.style, pixelRatio);
    if (options.showControlPoints) {
      ctx.save();
      ctx.strokeStyle = this._drawing.style.lineColor || "#2962FF";
      ctx.globalAlpha = 0.3;
      ctx.setLineDash([4 * pixelRatio, 4 * pixelRatio]);
      ctx.lineWidth = 1 * pixelRatio;
      ctx.beginPath();
      ctx.moveTo(start.x * pixelRatio, start.y * pixelRatio);
      ctx.lineTo(cp1.x * pixelRatio, cp1.y * pixelRatio);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cp2.x * pixelRatio, cp2.y * pixelRatio);
      ctx.lineTo(middle.x * pixelRatio, middle.y * pixelRatio);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(middle.x * pixelRatio, middle.y * pixelRatio);
      ctx.lineTo(cp3.x * pixelRatio, cp3.y * pixelRatio);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cp4.x * pixelRatio, cp4.y * pixelRatio);
      ctx.lineTo(end.x * pixelRatio, end.y * pixelRatio);
      ctx.stroke();
      ctx.restore();
    }
    applyStyle(ctx, this._drawing.style, pixelRatio);
    ctx.beginPath();
    ctx.moveTo(start.x * pixelRatio, start.y * pixelRatio);
    ctx.bezierCurveTo(
      cp1.x * pixelRatio,
      cp1.y * pixelRatio,
      cp2.x * pixelRatio,
      cp2.y * pixelRatio,
      middle.x * pixelRatio,
      middle.y * pixelRatio
    );
    ctx.bezierCurveTo(
      cp3.x * pixelRatio,
      cp3.y * pixelRatio,
      cp4.x * pixelRatio,
      cp4.y * pixelRatio,
      end.x * pixelRatio,
      end.y * pixelRatio
    );
    ctx.stroke();
    if (options.showControlPoints) {
      const markerRadius2 = 3 * pixelRatio;
      ctx.fillStyle = this._drawing.style.lineColor || "#2962FF";
      ctx.globalAlpha = 0.5;
      for (const pt2 of [cp1, cp2, cp3, cp4]) {
        ctx.beginPath();
        ctx.arc(pt2.x * pixelRatio, pt2.y * pixelRatio, markerRadius2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    const markerRadius = 4 * pixelRatio;
    ctx.fillStyle = this._drawing.style.lineColor || "#2962FF";
    for (const pt2 of [start, middle, end]) {
      ctx.beginPath();
      ctx.arc(pt2.x * pixelRatio, pt2.y * pixelRatio, markerRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    const state = this._drawing.state;
    if (state === "selected" || state === "editing") {
      const controlPoints = [
        { index: 0, x: start.x, y: start.y, radius: 6 },
        { index: 1, x: middle.x, y: middle.y, radius: 6 },
        { index: 2, x: end.x, y: end.y, radius: 6 }
      ];
      drawControlPoints(ctx, controlPoints, null, pixelRatio);
    }
  }
}
const _DoubleCurve = class _DoubleCurve extends Drawing {
  constructor(id, anchors = [], style = {}, options = {}) {
    const { showControlPoints, curvature, resolution, ...baseOptions } = options;
    super(id, anchors, style, baseOptions);
    __publicField(this, "type", "double-curve");
    __publicField(this, "_doubleCurveOptions");
    this._doubleCurveOptions = {
      ...this._options,
      showControlPoints: showControlPoints ?? false,
      curvature: curvature ?? 0.5,
      resolution: resolution ?? 50
    };
  }
  get doubleCurveOptions() {
    return this._doubleCurveOptions;
  }
  setDoubleCurveOptions(options) {
    this._doubleCurveOptions = { ...this._doubleCurveOptions, ...options };
    this.requestUpdate();
  }
  isValid() {
    return this._anchors.length >= _DoubleCurve.REQUIRED_ANCHORS;
  }
  paneViews() {
    return [new DoubleCurvePaneView(this)];
  }
  /**
   * Get the three main points
   */
  getMainPoints(viewport) {
    if (!this.isValid()) return null;
    const start = this.anchorToPixel(this._anchors[0], viewport);
    const middle = this.anchorToPixel(this._anchors[1], viewport);
    const end = this.anchorToPixel(this._anchors[2], viewport);
    if (!start || !middle || !end) return null;
    return { start, middle, end };
  }
  /**
   * Calculate bezier control points for the S-curve
   */
  getBezierControlPoints(viewport) {
    const mainPts = this.getMainPoints(viewport);
    if (!mainPts) return null;
    const { start, middle, end } = mainPts;
    const curvature = this._doubleCurveOptions.curvature ?? 0.5;
    const dx1 = middle.x - start.x;
    const dx2 = end.x - middle.x;
    const cp1 = {
      x: start.x + dx1 * curvature,
      y: start.y
    };
    const cp2 = {
      x: middle.x - dx1 * curvature,
      y: middle.y
    };
    const cp3 = {
      x: middle.x + dx2 * curvature,
      y: middle.y
    };
    const cp4 = {
      x: end.x - dx2 * curvature,
      y: end.y
    };
    return { cp1, cp2, cp3, cp4 };
  }
  /**
   * Get points along the S-curve
   */
  getCurvePoints(viewport) {
    const mainPts = this.getMainPoints(viewport);
    const ctrlPts = this.getBezierControlPoints(viewport);
    if (!mainPts || !ctrlPts) return null;
    const { start, middle, end } = mainPts;
    const { cp1, cp2, cp3, cp4 } = ctrlPts;
    const resolution = this._doubleCurveOptions.resolution ?? 50;
    const halfRes = Math.floor(resolution / 2);
    const points = [];
    for (let i = 0; i <= halfRes; i++) {
      const t = i / halfRes;
      points.push(this.cubicBezier(start, cp1, cp2, middle, t));
    }
    for (let i = 1; i <= halfRes; i++) {
      const t = i / halfRes;
      points.push(this.cubicBezier(middle, cp3, cp4, end, t));
    }
    return points;
  }
  cubicBezier(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    const mt2 = 1 - t;
    const mt22 = mt2 * mt2;
    const mt3 = mt22 * mt2;
    return {
      x: mt3 * p0.x + 3 * mt22 * t * p1.x + 3 * mt2 * t2 * p2.x + t3 * p3.x,
      y: mt3 * p0.y + 3 * mt22 * t * p1.y + 3 * mt2 * t2 * p2.y + t3 * p3.y
    };
  }
  computeGeometry(viewport) {
    const curvePoints = this.getCurvePoints(viewport);
    if (!curvePoints || curvePoints.length < 2) return [];
    const polygonGeometry = {
      type: "polygon",
      points: curvePoints,
      closed: false
    };
    return [polygonGeometry];
  }
  testHit(point, viewport) {
    const curvePoints = this.getCurvePoints(viewport);
    if (!curvePoints || curvePoints.length < 2) return false;
    for (let i = 0; i < curvePoints.length - 1; i++) {
      const p1 = curvePoints[i];
      const p2 = curvePoints[i + 1];
      const dist = this.distanceToSegment(point, p1, p2);
      if (dist <= _DoubleCurve.HIT_THRESHOLD) {
        return true;
      }
    }
    const mainPts = this.getMainPoints(viewport);
    if (mainPts) {
      if (distanceBetweenPoints(point, mainPts.start) <= _DoubleCurve.HIT_THRESHOLD * 2) return true;
      if (distanceBetweenPoints(point, mainPts.middle) <= _DoubleCurve.HIT_THRESHOLD * 2) return true;
      if (distanceBetweenPoints(point, mainPts.end) <= _DoubleCurve.HIT_THRESHOLD * 2) return true;
    }
    return false;
  }
  distanceToSegment(point, p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const lengthSq = dx * dx + dy * dy;
    if (lengthSq === 0) {
      return distanceBetweenPoints(point, p1);
    }
    let t = ((point.x - p1.x) * dx + (point.y - p1.y) * dy) / lengthSq;
    t = Math.max(0, Math.min(1, t));
    const projection = {
      x: p1.x + t * dx,
      y: p1.y + t * dy
    };
    return distanceBetweenPoints(point, projection);
  }
  clone(newId) {
    return new _DoubleCurve(
      newId,
      [...this._anchors],
      { ...this._style },
      { ...this._doubleCurveOptions }
    );
  }
  static create(id, start, middle, end, style, options) {
    return new _DoubleCurve(id, [start, middle, end], style, options);
  }
};
__publicField(_DoubleCurve, "REQUIRED_ANCHORS", 3);
__publicField(_DoubleCurve, "HIT_THRESHOLD", 5);
let DoubleCurve = _DoubleCurve;
const TOOL_DEFINITIONS = [
  // Line Tools
  {
    type: "trend-line",
    name: "Trend Line",
    category: "line",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new TrendLine(id, anchors, style, options)
  },
  {
    type: "horizontal-line",
    name: "Horizontal Line",
    category: "line",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new HorizontalLine(id, anchors, style, options)
  },
  {
    type: "vertical-line",
    name: "Vertical Line",
    category: "line",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new VerticalLine(id, anchors, style, options)
  },
  {
    type: "ray",
    name: "Ray",
    category: "line",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new Ray(id, anchors, style, options)
  },
  {
    type: "arrow",
    name: "Arrow",
    category: "line",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new Arrow(id, anchors, style, options)
  },
  {
    type: "extended-line",
    name: "Extended Line",
    category: "line",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new ExtendedLine(id, anchors, style, options)
  },
  {
    type: "cross-line",
    name: "Cross Line",
    category: "line",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new CrossLine(id, anchors, style, options)
  },
  {
    type: "info-line",
    name: "Info Line",
    category: "line",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new InfoLine(id, anchors, style, options)
  },
  {
    type: "trend-angle",
    name: "Trend Angle",
    category: "line",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new TrendAngle(id, anchors, style, options)
  },
  {
    type: "horizontal-ray",
    name: "Horizontal Ray",
    category: "line",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new HorizontalRay(id, anchors, style, options)
  },
  // Shape Tools
  {
    type: "rectangle",
    name: "Rectangle",
    category: "shape",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new Rectangle(id, anchors, style, options)
  },
  {
    type: "time-range",
    name: "Time Range",
    category: "shape",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new TimeRange(id, anchors, style, options)
  },
  {
    type: "circle",
    name: "Circle",
    category: "shape",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new Circle(id, anchors, style, options)
  },
  {
    type: "triangle",
    name: "Triangle",
    category: "shape",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new Triangle(id, anchors, style, options)
  },
  {
    type: "price-range",
    name: "Price Range",
    category: "shape",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new PriceRange(id, anchors, style, options)
  },
  // Channel Tools
  {
    type: "parallel-channel",
    name: "Parallel Channel",
    category: "channel",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new ParallelChannel(id, anchors, style, options)
  },
  {
    type: "regression-trend",
    name: "Regression Trend",
    category: "channel",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new RegressionTrend(id, anchors, style, options)
  },
  {
    type: "flat-top-bottom",
    name: "Flat Top/Bottom",
    category: "channel",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new FlatTopBottom(id, anchors, style, options)
  },
  {
    type: "disjoint-channel",
    name: "Disjoint Channel",
    category: "channel",
    requiredAnchors: 4,
    factory: (id, anchors, style, options) => new DisjointChannel(id, anchors, style, options)
  },
  {
    type: "fib-retracement",
    name: "Fibonacci Retracement",
    category: "fibonacci",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new FibRetracement(id, anchors, style, options)
  },
  // Fibonacci Tools
  {
    type: "fib-extension",
    name: "Fibonacci Extension",
    category: "fibonacci",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new FibExtension(id, anchors, style, options)
  },
  {
    type: "fib-channel",
    name: "Fibonacci Channel",
    category: "fibonacci",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new FibChannel(id, anchors, style, options)
  },
  {
    type: "fib-time-zone",
    name: "Fibonacci Time Zone",
    category: "fibonacci",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new FibTimeZone(id, anchors, style, options)
  },
  {
    type: "fib-speed-fan",
    name: "Fibonacci Speed Fan",
    category: "fibonacci",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new FibSpeedFan(id, anchors, style, options)
  },
  {
    type: "fib-time-extension",
    name: "Trend-Based Fib Time",
    category: "fibonacci",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new FibTimeExtension(id, anchors, style, options)
  },
  {
    type: "fib-circles",
    name: "Fibonacci Circles",
    category: "fibonacci",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new FibCircles(id, anchors, style, options)
  },
  {
    type: "fib-spiral",
    name: "Fibonacci Spiral",
    category: "fibonacci",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new FibSpiral(id, anchors, style, options)
  },
  {
    type: "fib-arcs",
    name: "Fibonacci Arcs",
    category: "fibonacci",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new FibArcs(id, anchors, style, options)
  },
  {
    type: "fib-wedge",
    name: "Fibonacci Wedge",
    category: "fibonacci",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new FibWedge(id, anchors, style, options)
  },
  {
    type: "pitchfan",
    name: "Pitchfan",
    category: "fibonacci",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new Pitchfan(id, anchors, style, options)
  },
  // Pitchfork Tools
  {
    type: "andrews-pitchfork",
    name: "Andrews' Pitchfork",
    category: "pitchfork",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new AndrewsPitchfork(id, anchors, style, options)
  },
  {
    type: "schiff-pitchfork",
    name: "Schiff Pitchfork",
    category: "pitchfork",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new SchiffPitchfork(id, anchors, style, options)
  },
  {
    type: "modified-schiff-pitchfork",
    name: "Modified Schiff Pitchfork",
    category: "pitchfork",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new ModifiedSchiffPitchfork(id, anchors, style, options)
  },
  {
    type: "inside-pitchfork",
    name: "Inside Pitchfork",
    category: "pitchfork",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new InsidePitchfork(id, anchors, style, options)
  },
  // Gann Tools
  {
    type: "gann-box",
    name: "Gann Box",
    category: "gann",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new GannBox(id, anchors, style, options)
  },
  {
    type: "gann-fan",
    name: "Gann Fan",
    category: "gann",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new GannFan(id, anchors, style, options)
  },
  {
    type: "gann-square-fixed",
    name: "Gann Square Fixed",
    category: "gann",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new GannSquareFixed(id, anchors, style, options)
  },
  {
    type: "gann-square",
    name: "Gann Square",
    category: "gann",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new GannSquare(id, anchors, style, options)
  },
  // Forecasting Tools
  {
    type: "long-position",
    name: "Long Position",
    category: "forecasting",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new LongPosition(id, anchors, style, options)
  },
  {
    type: "short-position",
    name: "Short Position",
    category: "forecasting",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new ShortPosition(id, anchors, style, options)
  },
  {
    type: "date-range",
    name: "Date Range",
    category: "measurement",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new DateRange(id, anchors, style, options)
  },
  {
    type: "date-price-range",
    name: "Date and Price Range",
    category: "measurement",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new DatePriceRange(id, anchors, style, options)
  },
  {
    type: "projection",
    name: "Projection",
    category: "forecasting",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new Projection(id, anchors, style, options)
  },
  // Annotation Tools
  {
    type: "text-annotation",
    name: "Text",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new TextAnnotation(id, anchors, style, options)
  },
  {
    type: "callout",
    name: "Callout",
    category: "annotation",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new Callout(id, anchors, style, options)
  },
  {
    type: "brush",
    name: "Brush",
    category: "annotation",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new Brush(id, anchors, style, options)
  },
  {
    type: "highlighter",
    name: "Highlighter",
    category: "annotation",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new Highlighter(id, anchors, style, options)
  },
  {
    type: "arrow-marker",
    name: "Arrow Marker",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new ArrowMarker(id, anchors, style, options)
  },
  {
    type: "arrow-mark-up",
    name: "Arrow Mark Up",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new ArrowMarkUp(id, anchors, style, options)
  },
  {
    type: "arrow-mark-down",
    name: "Arrow Mark Down",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new ArrowMarkDown(id, anchors, style, options)
  },
  // Additional Shape Tools
  {
    type: "ellipse",
    name: "Ellipse",
    category: "shape",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new Ellipse(id, anchors, style, options)
  },
  {
    type: "arc",
    name: "Arc",
    category: "shape",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new Arc(id, anchors, style, options)
  },
  {
    type: "rotated-rectangle",
    name: "Rotated Rectangle",
    category: "shape",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new RotatedRectangle(id, anchors, style, options)
  },
  {
    type: "path",
    name: "Path",
    category: "shape",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new Path(id, anchors, style, options)
  },
  {
    type: "polyline",
    name: "Polyline",
    category: "shape",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new Polyline(id, anchors, style, options)
  },
  {
    type: "curve",
    name: "Curve",
    category: "shape",
    requiredAnchors: 4,
    factory: (id, anchors, style, options) => new Curve(id, anchors, style, options)
  },
  {
    type: "double-curve",
    name: "Double Curve",
    category: "shape",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new DoubleCurve(id, anchors, style, options)
  },
  // Additional Annotation Tools
  {
    type: "anchored-text",
    name: "Anchored Text",
    category: "annotation",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new AnchoredText(id, anchors, style, options)
  },
  {
    type: "note",
    name: "Note",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new Note(id, anchors, style, options)
  },
  {
    type: "price-note",
    name: "Price Note",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new PriceNote(id, anchors, style, options)
  },
  {
    type: "price-label",
    name: "Price Label",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new PriceLabel(id, anchors, style, options)
  },
  {
    type: "flag-mark",
    name: "Flag Mark",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new FlagMark(id, anchors, style, options)
  },
  {
    type: "pin",
    name: "Pin",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new Pin(id, anchors, style, options)
  },
  {
    type: "comment",
    name: "Comment",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new Comment(id, anchors, style, options)
  },
  {
    type: "signpost",
    name: "Signpost",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new Signpost(id, anchors, style, options)
  },
  {
    type: "table",
    name: "Table",
    category: "annotation",
    requiredAnchors: 1,
    factory: (id, anchors, style, options) => new Table(id, anchors, style, options)
  },
  {
    type: "forecast",
    name: "Forecast",
    category: "forecasting",
    requiredAnchors: 2,
    factory: (id, anchors, style, options) => new Forecast(id, anchors, style, options)
  },
  {
    type: "bars-pattern",
    name: "Bars Pattern",
    category: "forecasting",
    requiredAnchors: 3,
    factory: (id, anchors, style, options) => new BarsPattern(id, anchors, style, options)
  }
];
const _ToolRegistry = class _ToolRegistry {
  constructor() {
    __publicField(this, "_tools", /* @__PURE__ */ new Map());
    for (const tool of TOOL_DEFINITIONS) {
      this._tools.set(tool.type, tool);
    }
  }
  static getInstance() {
    if (!_ToolRegistry._instance) {
      _ToolRegistry._instance = new _ToolRegistry();
    }
    return _ToolRegistry._instance;
  }
  /**
   * Register a custom tool
   */
  register(entry) {
    this._tools.set(entry.type, entry);
  }
  /**
   * Get tool definition by type
   */
  get(type) {
    return this._tools.get(type);
  }
  /**
   * Get all tool definitions
   */
  getAll() {
    return Array.from(this._tools.values());
  }
  /**
   * Get tools by category
   */
  getByCategory(category) {
    return Array.from(this._tools.values()).filter((t) => t.category === category);
  }
  /**
   * Get all categories
   */
  getCategories() {
    const categories = /* @__PURE__ */ new Set();
    for (const tool of this._tools.values()) {
      categories.add(tool.category);
    }
    return Array.from(categories);
  }
  /**
   * Create a drawing instance
   */
  createDrawing(type, id, anchors, style, options) {
    const entry = this._tools.get(type);
    if (!entry) return null;
    return entry.factory(id, anchors, style, options);
  }
  /**
   * Check if a tool type is registered
   */
  has(type) {
    return this._tools.has(type);
  }
};
__publicField(_ToolRegistry, "_instance");
let ToolRegistry = _ToolRegistry;
function getToolRegistry() {
  return ToolRegistry.getInstance();
}
const PREVIEW_ID = "__preview__";
const DEFAULT_STYLE = {
  lineColor: "#2962FF",
  lineWidth: 2,
  fillColor: "rgba(41, 98, 255, 0.15)",
  fillOpacity: 0.15
};
const managers = /* @__PURE__ */ new Map();
function forwardEvent(state, ev) {
  if (ev.drawing && ev.drawing.id === PREVIEW_ID) return;
  const serialized = ev.drawing && typeof ev.drawing.toJSON === "function" ? ev.drawing.toJSON() : null;
  if (serialized) {
    const text = getDrawingText(ev.drawing);
    if (text != null) serialized.text = text;
  }
  const drawingId = ev.drawingId ?? (ev.drawing ? ev.drawing.id : null);
  if (drawingId === PREVIEW_ID) return;
  try {
    state.dotnetRef.invokeMethodAsync("OnDrawingEvent", ev.type, {
      type: ev.type,
      drawingId,
      drawing: serialized
    });
  } catch (e2) {
    console.error("drawing event dispatch failed", e2);
  }
}
function getDrawingText(d2) {
  if (!d2) return null;
  if (typeof d2.getRows === "function") return d2.getRows().map((r2) => r2.join("	")).join("\n");
  if (typeof d2.getText === "function") return d2.getText();
  if (typeof d2.getLabel === "function") return d2.getLabel();
  if (typeof d2.getNote === "function") return d2.getNote();
  return null;
}
function setDrawingText(d2, text) {
  if (!d2 || text == null) return;
  if (typeof d2.setRows === "function") {
    d2.setRows(String(text).split("\n").map((l2) => l2.split("	")));
    return;
  }
  if (typeof d2.setText === "function") {
    d2.setText(text);
    return;
  }
  if (typeof d2.setLabel === "function") {
    d2.setLabel(text);
    return;
  }
  if (typeof d2.setNote === "function") {
    d2.setNote(text);
    return;
  }
}
function anchorFromEvent(state, event) {
  const rect = state.container.getBoundingClientRect();
  const x2 = event.clientX - rect.left;
  const y2 = event.clientY - rect.top;
  const time = state.chart.timeScale().coordinateToTime(x2);
  const price = state.series.coordinateToPrice(y2);
  if (time === null || price === null) return null;
  return { time, price };
}
function nudge(state) {
  try {
    state.chart.applyOptions({});
  } catch (_2) {
  }
}
function removePreview(state) {
  if (state.previewDrawing) {
    try {
      state.manager.removeDrawing(PREVIEW_ID);
    } catch (_2) {
    }
    state.previewDrawing = null;
  }
}
function updatePreview(state, mouseAnchor) {
  const previewAnchors = [...state.pendingAnchors];
  while (previewAnchors.length < state.requiredAnchors) previewAnchors.push({ ...mouseAnchor });
  removePreview(state);
  const registry = getToolRegistry();
  state.previewDrawing = registry.createDrawing(state.activeTool, PREVIEW_ID, previewAnchors, state.style);
  if (state.previewDrawing) state.manager.addDrawing(state.previewDrawing);
}
function onClick(state, event) {
  if (!state.activeTool) return;
  const anchor = anchorFromEvent(state, event);
  if (!anchor) return;
  state.pendingAnchors.push(anchor);
  if (state.pendingAnchors.length >= state.requiredAnchors) {
    removePreview(state);
    const id = `d-${++state.idCounter}`;
    const registry = getToolRegistry();
    const drawing = registry.createDrawing(state.activeTool, id, [...state.pendingAnchors], state.style);
    state.pendingAnchors = [];
    if (drawing) {
      state.manager.addDrawing(drawing);
      state.manager.selectDrawing(id);
      nudge(state);
    }
  } else {
    updatePreview(state, anchor);
  }
}
function onMouseMove(state, event) {
  if (!state.activeTool || state.pendingAnchors.length === 0) return;
  const anchor = anchorFromEvent(state, event);
  if (!anchor) return;
  const updateIndex = state.pendingAnchors.length;
  if (state.previewDrawing && updateIndex < state.requiredAnchors) {
    state.previewDrawing.updateAnchor(updateIndex, anchor);
  } else {
    updatePreview(state, anchor);
  }
}
function onKeyDown(state, event) {
  if (event.key === "Escape") {
    removePreview(state);
    state.pendingAnchors = [];
  }
}
function enableDrawing(guid, anchorSeriesId, dotnetRef) {
  const handle = _getChartHandle(guid);
  const anchor = _getSeries(guid, anchorSeriesId);
  if (!handle || !anchor) return;
  if (managers.has(guid)) disableDrawing(guid);
  const manager = new DrawingManager();
  manager.attach(handle.api, anchor, handle.container);
  const state = {
    manager,
    chart: handle.api,
    series: anchor,
    container: handle.container,
    dotnetRef,
    anchorSeriesId,
    activeTool: null,
    requiredAnchors: 2,
    pendingAnchors: [],
    style: DEFAULT_STYLE,
    idCounter: 0,
    previewDrawing: null,
    unsubs: []
  };
  state.clickHandler = (e2) => onClick(state, e2);
  state.moveHandler = (e2) => onMouseMove(state, e2);
  state.keyHandler = (e2) => onKeyDown(state, e2);
  handle.container.addEventListener("click", state.clickHandler);
  handle.container.addEventListener("mousemove", state.moveHandler);
  document.addEventListener("keydown", state.keyHandler);
  for (const type of ["drawing:added", "drawing:removed", "drawing:updated", "drawing:selected", "drawing:deselected", "drawing:cleared"]) {
    state.unsubs.push(manager.on(type, (ev) => forwardEvent(state, ev)));
  }
  managers.set(guid, state);
}
function disableDrawing(guid) {
  const state = managers.get(guid);
  if (!state) return;
  removePreview(state);
  state.container.removeEventListener("click", state.clickHandler);
  state.container.removeEventListener("mousemove", state.moveHandler);
  document.removeEventListener("keydown", state.keyHandler);
  for (const unsub of state.unsubs) {
    try {
      unsub();
    } catch (_2) {
    }
  }
  try {
    state.manager.detach();
  } catch (_2) {
  }
  managers.delete(guid);
}
function setActiveTool(guid, toolType, style) {
  const state = managers.get(guid);
  if (!state) return;
  const def = getToolRegistry().get(toolType);
  removePreview(state);
  state.activeTool = toolType;
  state.requiredAnchors = def ? def.requiredAnchors : 2;
  state.style = style ? { ...DEFAULT_STYLE, ...pruneNull(style) } : DEFAULT_STYLE;
  state.pendingAnchors = [];
  state.manager.setActiveTool(toolType);
}
function clearActiveTool(guid) {
  const state = managers.get(guid);
  if (!state) return;
  removePreview(state);
  state.activeTool = null;
  state.pendingAnchors = [];
  state.manager.setActiveTool(null);
}
function deleteSelectedDrawing(guid) {
  const state = managers.get(guid);
  if (!state) return;
  const selected = state.manager.getSelectedDrawing();
  if (selected) {
    state.manager.removeDrawing(selected.id);
    nudge(state);
  }
}
function clearDrawings(guid) {
  const state = managers.get(guid);
  if (!state) return;
  removePreview(state);
  state.manager.clearAll();
  nudge(state);
}
function getDrawings(guid) {
  const state = managers.get(guid);
  if (!state) return [];
  return state.manager.getAllDrawings().filter((d2) => d2.id !== PREVIEW_ID).map((d2) => {
    const json = d2.toJSON();
    const text = getDrawingText(d2);
    if (text != null) json.text = text;
    return json;
  });
}
function createFromWire(state, data) {
  const id = data && data.id ? data.id : `d-${++state.idCounter}`;
  const style = pruneNull(data.style) ?? void 0;
  const options = pruneNull(data.options) ?? void 0;
  const drawing = getToolRegistry().createDrawing(data.type, id, data.anchors, style, options);
  if (drawing && data.text != null) setDrawingText(drawing, data.text);
  return drawing;
}
function loadDrawings(guid, serialized) {
  const state = managers.get(guid);
  if (!state) return;
  removePreview(state);
  state.manager.clearAll();
  state.manager.importDrawings(serialized || [], (_type, data) => {
    try {
      return createFromWire(state, data);
    } catch (e2) {
      console.error("createDrawing failed for", data && data.type, e2);
      return null;
    }
  });
  nudge(state);
}
function addDrawing(guid, serialized) {
  const state = managers.get(guid);
  if (!state) return null;
  try {
    const drawing = createFromWire(state, serialized);
    if (!drawing) return null;
    state.manager.addDrawing(drawing);
    nudge(state);
    return drawing.id;
  } catch (e2) {
    console.error("addDrawing failed for", serialized && serialized.type, e2);
    return null;
  }
}
function updateDrawing(guid, id, serialized) {
  const state = managers.get(guid);
  if (!state || !id) return;
  if (state.manager.getDrawing(id)) state.manager.removeDrawing(id);
  try {
    const drawing = createFromWire(state, { ...serialized, id });
    if (drawing) state.manager.addDrawing(drawing);
    nudge(state);
  } catch (e2) {
    console.error("updateDrawing failed for", serialized && serialized.type, e2);
  }
}
function removeDrawing(guid, id) {
  const state = managers.get(guid);
  if (!state) return;
  state.manager.removeDrawing(id);
  nudge(state);
}
_onDispose(disableDrawing);
const sessions = /* @__PURE__ */ new Map();
function xRange(ts2, vr2, width, from, to) {
  const t1 = Math.min(from, to);
  const t2 = Math.max(from, to);
  let x1 = ts2.timeToCoordinate(t1);
  let x2 = ts2.timeToCoordinate(t2);
  if (x1 === null) {
    if (!vr2) return null;
    x1 = t1 >= vr2.to ? width : 0;
  }
  if (x2 === null) {
    if (!vr2) return null;
    x2 = t2 <= vr2.from ? 0 : width;
  }
  const a2 = Math.min(x1, x2);
  const b2 = Math.max(x1, x2);
  if (b2 - a2 < 0.5) return null;
  return { x1: a2, x2: b2 };
}
class SessionHighlightPaneView {
  constructor() {
    __publicField(this, "_chart");
    __publicField(this, "_spans", []);
  }
  update(state) {
    this._chart = state.chart;
    this._spans = state.spans || [];
  }
  renderer() {
    const chart = this._chart;
    const spans = this._spans;
    return {
      draw(target) {
        target.useBitmapCoordinateSpace((scope) => {
          const ctx = scope.context;
          const hr2 = scope.horizontalPixelRatio;
          const vr2 = scope.verticalPixelRatio;
          const height = scope.bitmapSize.height;
          const ts2 = chart.timeScale();
          const width = ts2.width();
          const visible = ts2.getVisibleRange();
          for (const s of spans) {
            const x2 = xRange(ts2, visible, width, s.from, s.to);
            if (!x2) continue;
            ctx.fillStyle = s.color || "rgba(41, 98, 255, 0.12)";
            ctx.fillRect(x2.x1 * hr2, 0, (x2.x2 - x2.x1) * hr2, height);
            if (s.label) {
              ctx.fillStyle = s.labelColor || "#9aa0aa";
              ctx.font = `${Math.round(11 * vr2)}px sans-serif`;
              ctx.textBaseline = "top";
              ctx.textAlign = "left";
              ctx.fillText(s.label, x2.x1 * hr2 + 4 * hr2, 4 * vr2);
            }
          }
        });
      }
    };
  }
  zOrder() {
    return "bottom";
  }
}
class SessionHighlightPrimitive {
  constructor(initial) {
    __publicField(this, "_state");
    __publicField(this, "_view");
    this._state = initial;
    this._view = new SessionHighlightPaneView();
    this._view.update(initial);
  }
  attached(param) {
    this._state.series = param.series;
    this._state.chart = param.chart;
    this._view.update(this._state);
  }
  detached() {
  }
  setData(spans) {
    this._state.spans = spans || [];
    this._view.update(this._state);
    if (this._state.chart && typeof this._state.chart.applyOptions === "function") {
      this._state.chart.applyOptions({});
    }
  }
  updateAllViews() {
    this._view.update(this._state);
  }
  paneViews() {
    return [this._view];
  }
}
function setSessionHighlights(guid, anchorSeriesId, key, spans) {
  const handle = _getChartHandle(guid);
  const anchor = _getSeries(guid, anchorSeriesId);
  if (!handle || !anchor) return;
  const mapKey = `${guid}|${key}`;
  const entry = sessions.get(mapKey);
  if (entry) {
    entry.primitive.setData(spans);
    return;
  }
  const state = { series: anchor, chart: handle.api, spans: spans || [] };
  const primitive = new SessionHighlightPrimitive(state);
  anchor.attachPrimitive(primitive);
  sessions.set(mapKey, { primitive, anchorSeriesId });
  handle.api.applyOptions({});
}
function disposeSessions(guid) {
  for (const key of [...sessions.keys()]) {
    if (key.startsWith(`${guid}|`)) sessions.delete(key);
  }
}
_onDispose(disposeSessions);
export {
  _getChartHandle,
  _getSeries,
  _liveChartCount,
  _liveSubscriptionCount,
  _onDispose,
  addDrawing,
  addPriceLine,
  addSeries,
  applyChartOptions,
  applyPriceScaleOptions,
  applyTimeScaleOptions,
  barsInLogicalRange,
  clearActiveTool,
  clearDrawings,
  createChart,
  deleteSelectedDrawing,
  disableDrawing,
  disposeChart,
  enableDrawing,
  fitContent,
  getDrawings,
  loadDrawings,
  pinPriceScale,
  pruneNull,
  removeDrawing,
  removePriceLine,
  removeSeries,
  setActiveTool,
  setIconMarkersPrimitive,
  setLineOverBarPrimitive,
  setMarkers,
  setSeriesData,
  setSessionHighlights,
  setVisibleLogicalRange,
  setVisibleRange,
  subscribe,
  takeScreenshot,
  unsubscribe,
  updateDrawing,
  updateSeries
};
