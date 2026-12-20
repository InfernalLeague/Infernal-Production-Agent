var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// ../Infernal-League/node_modules/react/cjs/react.production.js
var require_react_production = __commonJS({
  "../Infernal-League/node_modules/react/cjs/react.production.js"(exports) {
    "use strict";
    var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element");
    var REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal");
    var REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
    var REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode");
    var REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler");
    var REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer");
    var REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context");
    var REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref");
    var REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense");
    var REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo");
    var REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy");
    var REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity");
    var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
    function getIteratorFn(maybeIterable) {
      if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
      maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
      return "function" === typeof maybeIterable ? maybeIterable : null;
    }
    var ReactNoopUpdateQueue = {
      isMounted: function() {
        return false;
      },
      enqueueForceUpdate: function() {
      },
      enqueueReplaceState: function() {
      },
      enqueueSetState: function() {
      }
    };
    var assign = Object.assign;
    var emptyObject = {};
    function Component(props, context, updater) {
      this.props = props;
      this.context = context;
      this.refs = emptyObject;
      this.updater = updater || ReactNoopUpdateQueue;
    }
    Component.prototype.isReactComponent = {};
    Component.prototype.setState = function(partialState, callback) {
      if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
        throw Error(
          "takes an object of state variables to update or a function which returns an object of state variables."
        );
      this.updater.enqueueSetState(this, partialState, callback, "setState");
    };
    Component.prototype.forceUpdate = function(callback) {
      this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
    };
    function ComponentDummy() {
    }
    ComponentDummy.prototype = Component.prototype;
    function PureComponent(props, context, updater) {
      this.props = props;
      this.context = context;
      this.refs = emptyObject;
      this.updater = updater || ReactNoopUpdateQueue;
    }
    var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
    pureComponentPrototype.constructor = PureComponent;
    assign(pureComponentPrototype, Component.prototype);
    pureComponentPrototype.isPureReactComponent = true;
    var isArrayImpl = Array.isArray;
    function noop() {
    }
    var ReactSharedInternals = { H: null, A: null, T: null, S: null };
    var hasOwnProperty = Object.prototype.hasOwnProperty;
    function ReactElement(type, key, props) {
      var refProp = props.ref;
      return {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: void 0 !== refProp ? refProp : null,
        props
      };
    }
    function cloneAndReplaceKey(oldElement, newKey) {
      return ReactElement(oldElement.type, newKey, oldElement.props);
    }
    function isValidElement(object) {
      return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
    }
    function escape(key) {
      var escaperLookup = { "=": "=0", ":": "=2" };
      return "$" + key.replace(/[=:]/g, function(match) {
        return escaperLookup[match];
      });
    }
    var userProvidedKeyEscapeRegex = /\/+/g;
    function getElementKey(element, index) {
      return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
    }
    function resolveThenable(thenable) {
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw thenable.reason;
        default:
          switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(
            function(fulfilledValue) {
              "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
            },
            function(error) {
              "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
            }
          )), thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenable.reason;
          }
      }
      throw thenable;
    }
    function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
      var type = typeof children;
      if ("undefined" === type || "boolean" === type) children = null;
      var invokeCallback = false;
      if (null === children) invokeCallback = true;
      else
        switch (type) {
          case "bigint":
          case "string":
          case "number":
            invokeCallback = true;
            break;
          case "object":
            switch (children.$$typeof) {
              case REACT_ELEMENT_TYPE:
              case REACT_PORTAL_TYPE:
                invokeCallback = true;
                break;
              case REACT_LAZY_TYPE:
                return invokeCallback = children._init, mapIntoArray(
                  invokeCallback(children._payload),
                  array,
                  escapedPrefix,
                  nameSoFar,
                  callback
                );
            }
        }
      if (invokeCallback)
        return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
          return c;
        })) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(
          callback,
          escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(
            userProvidedKeyEscapeRegex,
            "$&/"
          ) + "/") + invokeCallback
        )), array.push(callback)), 1;
      invokeCallback = 0;
      var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
      if (isArrayImpl(children))
        for (var i = 0; i < children.length; i++)
          nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if (i = getIteratorFn(children), "function" === typeof i)
        for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
          nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if ("object" === type) {
        if ("function" === typeof children.then)
          return mapIntoArray(
            resolveThenable(children),
            array,
            escapedPrefix,
            nameSoFar,
            callback
          );
        array = String(children);
        throw Error(
          "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
        );
      }
      return invokeCallback;
    }
    function mapChildren(children, func, context) {
      if (null == children) return children;
      var result = [], count = 0;
      mapIntoArray(children, result, "", "", function(child) {
        return func.call(context, child, count++);
      });
      return result;
    }
    function lazyInitializer(payload) {
      if (-1 === payload._status) {
        var ctor = payload._result;
        ctor = ctor();
        ctor.then(
          function(moduleObject) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 1, payload._result = moduleObject;
          },
          function(error) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 2, payload._result = error;
          }
        );
        -1 === payload._status && (payload._status = 0, payload._result = ctor);
      }
      if (1 === payload._status) return payload._result.default;
      throw payload._result;
    }
    var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
      if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
        var event = new window.ErrorEvent("error", {
          bubbles: true,
          cancelable: true,
          message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
          error
        });
        if (!window.dispatchEvent(event)) return;
      } else if ("object" === typeof process && "function" === typeof process.emit) {
        process.emit("uncaughtException", error);
        return;
      }
      console.error(error);
    };
    var Children = {
      map: mapChildren,
      forEach: function(children, forEachFunc, forEachContext) {
        mapChildren(
          children,
          function() {
            forEachFunc.apply(this, arguments);
          },
          forEachContext
        );
      },
      count: function(children) {
        var n = 0;
        mapChildren(children, function() {
          n++;
        });
        return n;
      },
      toArray: function(children) {
        return mapChildren(children, function(child) {
          return child;
        }) || [];
      },
      only: function(children) {
        if (!isValidElement(children))
          throw Error(
            "React.Children.only expected to receive a single React element child."
          );
        return children;
      }
    };
    exports.Activity = REACT_ACTIVITY_TYPE;
    exports.Children = Children;
    exports.Component = Component;
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.Profiler = REACT_PROFILER_TYPE;
    exports.PureComponent = PureComponent;
    exports.StrictMode = REACT_STRICT_MODE_TYPE;
    exports.Suspense = REACT_SUSPENSE_TYPE;
    exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
    exports.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function(size) {
        return ReactSharedInternals.H.useMemoCache(size);
      }
    };
    exports.cache = function(fn) {
      return function() {
        return fn.apply(null, arguments);
      };
    };
    exports.cacheSignal = function() {
      return null;
    };
    exports.cloneElement = function(element, config, children) {
      if (null === element || void 0 === element)
        throw Error(
          "The argument must be a React element, but you passed " + element + "."
        );
      var props = assign({}, element.props), key = element.key;
      if (null != config)
        for (propName in void 0 !== config.key && (key = "" + config.key), config)
          !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
      var propName = arguments.length - 2;
      if (1 === propName) props.children = children;
      else if (1 < propName) {
        for (var childArray = Array(propName), i = 0; i < propName; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      return ReactElement(element.type, key, props);
    };
    exports.createContext = function(defaultValue) {
      defaultValue = {
        $$typeof: REACT_CONTEXT_TYPE,
        _currentValue: defaultValue,
        _currentValue2: defaultValue,
        _threadCount: 0,
        Provider: null,
        Consumer: null
      };
      defaultValue.Provider = defaultValue;
      defaultValue.Consumer = {
        $$typeof: REACT_CONSUMER_TYPE,
        _context: defaultValue
      };
      return defaultValue;
    };
    exports.createElement = function(type, config, children) {
      var propName, props = {}, key = null;
      if (null != config)
        for (propName in void 0 !== config.key && (key = "" + config.key), config)
          hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
      var childrenLength = arguments.length - 2;
      if (1 === childrenLength) props.children = children;
      else if (1 < childrenLength) {
        for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      if (type && type.defaultProps)
        for (propName in childrenLength = type.defaultProps, childrenLength)
          void 0 === props[propName] && (props[propName] = childrenLength[propName]);
      return ReactElement(type, key, props);
    };
    exports.createRef = function() {
      return { current: null };
    };
    exports.forwardRef = function(render) {
      return { $$typeof: REACT_FORWARD_REF_TYPE, render };
    };
    exports.isValidElement = isValidElement;
    exports.lazy = function(ctor) {
      return {
        $$typeof: REACT_LAZY_TYPE,
        _payload: { _status: -1, _result: ctor },
        _init: lazyInitializer
      };
    };
    exports.memo = function(type, compare) {
      return {
        $$typeof: REACT_MEMO_TYPE,
        type,
        compare: void 0 === compare ? null : compare
      };
    };
    exports.startTransition = function(scope) {
      var prevTransition = ReactSharedInternals.T, currentTransition = {};
      ReactSharedInternals.T = currentTransition;
      try {
        var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
        null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
        "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
      } catch (error) {
        reportGlobalError(error);
      } finally {
        null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
      }
    };
    exports.unstable_useCacheRefresh = function() {
      return ReactSharedInternals.H.useCacheRefresh();
    };
    exports.use = function(usable) {
      return ReactSharedInternals.H.use(usable);
    };
    exports.useActionState = function(action, initialState, permalink) {
      return ReactSharedInternals.H.useActionState(action, initialState, permalink);
    };
    exports.useCallback = function(callback, deps) {
      return ReactSharedInternals.H.useCallback(callback, deps);
    };
    exports.useContext = function(Context) {
      return ReactSharedInternals.H.useContext(Context);
    };
    exports.useDebugValue = function() {
    };
    exports.useDeferredValue = function(value, initialValue) {
      return ReactSharedInternals.H.useDeferredValue(value, initialValue);
    };
    exports.useEffect = function(create, deps) {
      return ReactSharedInternals.H.useEffect(create, deps);
    };
    exports.useEffectEvent = function(callback) {
      return ReactSharedInternals.H.useEffectEvent(callback);
    };
    exports.useId = function() {
      return ReactSharedInternals.H.useId();
    };
    exports.useImperativeHandle = function(ref, create, deps) {
      return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
    };
    exports.useInsertionEffect = function(create, deps) {
      return ReactSharedInternals.H.useInsertionEffect(create, deps);
    };
    exports.useLayoutEffect = function(create, deps) {
      return ReactSharedInternals.H.useLayoutEffect(create, deps);
    };
    exports.useMemo = function(create, deps) {
      return ReactSharedInternals.H.useMemo(create, deps);
    };
    exports.useOptimistic = function(passthrough, reducer) {
      return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
    };
    exports.useReducer = function(reducer, initialArg, init) {
      return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
    };
    exports.useRef = function(initialValue) {
      return ReactSharedInternals.H.useRef(initialValue);
    };
    exports.useState = function(initialState) {
      return ReactSharedInternals.H.useState(initialState);
    };
    exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
      return ReactSharedInternals.H.useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
      );
    };
    exports.useTransition = function() {
      return ReactSharedInternals.H.useTransition();
    };
    exports.version = "19.2.8";
  }
});

// ../Infernal-League/node_modules/react/cjs/react.development.js
var require_react_development = __commonJS({
  "../Infernal-League/node_modules/react/cjs/react.development.js"(exports, module) {
    "use strict";
    "production" !== process.env.NODE_ENV && (function() {
      function defineDeprecationWarning(methodName, info) {
        Object.defineProperty(Component.prototype, methodName, {
          get: function() {
            console.warn(
              "%s(...) is deprecated in plain JavaScript React classes. %s",
              info[0],
              info[1]
            );
          }
        });
      }
      function getIteratorFn(maybeIterable) {
        if (null === maybeIterable || "object" !== typeof maybeIterable)
          return null;
        maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
        return "function" === typeof maybeIterable ? maybeIterable : null;
      }
      function warnNoop(publicInstance, callerName) {
        publicInstance = (publicInstance = publicInstance.constructor) && (publicInstance.displayName || publicInstance.name) || "ReactClass";
        var warningKey = publicInstance + "." + callerName;
        didWarnStateUpdateForUnmountedComponent[warningKey] || (console.error(
          "Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.",
          callerName,
          publicInstance
        ), didWarnStateUpdateForUnmountedComponent[warningKey] = true);
      }
      function Component(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      function ComponentDummy() {
      }
      function PureComponent(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      function noop() {
      }
      function testStringCoercion(value) {
        return "" + value;
      }
      function checkKeyStringCoercion(value) {
        try {
          testStringCoercion(value);
          var JSCompiler_inline_result = false;
        } catch (e) {
          JSCompiler_inline_result = true;
        }
        if (JSCompiler_inline_result) {
          JSCompiler_inline_result = console;
          var JSCompiler_temp_const = JSCompiler_inline_result.error;
          var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
          JSCompiler_temp_const.call(
            JSCompiler_inline_result,
            "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",
            JSCompiler_inline_result$jscomp$0
          );
          return testStringCoercion(value);
        }
      }
      function getComponentNameFromType(type) {
        if (null == type) return null;
        if ("function" === typeof type)
          return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
        if ("string" === typeof type) return type;
        switch (type) {
          case REACT_FRAGMENT_TYPE:
            return "Fragment";
          case REACT_PROFILER_TYPE:
            return "Profiler";
          case REACT_STRICT_MODE_TYPE:
            return "StrictMode";
          case REACT_SUSPENSE_TYPE:
            return "Suspense";
          case REACT_SUSPENSE_LIST_TYPE:
            return "SuspenseList";
          case REACT_ACTIVITY_TYPE:
            return "Activity";
        }
        if ("object" === typeof type)
          switch ("number" === typeof type.tag && console.error(
            "Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."
          ), type.$$typeof) {
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_CONTEXT_TYPE:
              return type.displayName || "Context";
            case REACT_CONSUMER_TYPE:
              return (type._context.displayName || "Context") + ".Consumer";
            case REACT_FORWARD_REF_TYPE:
              var innerType = type.render;
              type = type.displayName;
              type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
              return type;
            case REACT_MEMO_TYPE:
              return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
            case REACT_LAZY_TYPE:
              innerType = type._payload;
              type = type._init;
              try {
                return getComponentNameFromType(type(innerType));
              } catch (x) {
              }
          }
        return null;
      }
      function getTaskName(type) {
        if (type === REACT_FRAGMENT_TYPE) return "<>";
        if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE)
          return "<...>";
        try {
          var name2 = getComponentNameFromType(type);
          return name2 ? "<" + name2 + ">" : "<...>";
        } catch (x) {
          return "<...>";
        }
      }
      function getOwner() {
        var dispatcher = ReactSharedInternals.A;
        return null === dispatcher ? null : dispatcher.getOwner();
      }
      function UnknownOwner() {
        return Error("react-stack-top-frame");
      }
      function hasValidKey(config) {
        if (hasOwnProperty.call(config, "key")) {
          var getter = Object.getOwnPropertyDescriptor(config, "key").get;
          if (getter && getter.isReactWarning) return false;
        }
        return void 0 !== config.key;
      }
      function defineKeyPropWarningGetter(props, displayName) {
        function warnAboutAccessingKey() {
          specialPropKeyWarningShown || (specialPropKeyWarningShown = true, console.error(
            "%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",
            displayName
          ));
        }
        warnAboutAccessingKey.isReactWarning = true;
        Object.defineProperty(props, "key", {
          get: warnAboutAccessingKey,
          configurable: true
        });
      }
      function elementRefGetterWithDeprecationWarning() {
        var componentName = getComponentNameFromType(this.type);
        didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = true, console.error(
          "Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."
        ));
        componentName = this.props.ref;
        return void 0 !== componentName ? componentName : null;
      }
      function ReactElement(type, key, props, owner, debugStack, debugTask) {
        var refProp = props.ref;
        type = {
          $$typeof: REACT_ELEMENT_TYPE,
          type,
          key,
          props,
          _owner: owner
        };
        null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
          enumerable: false,
          get: elementRefGetterWithDeprecationWarning
        }) : Object.defineProperty(type, "ref", { enumerable: false, value: null });
        type._store = {};
        Object.defineProperty(type._store, "validated", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: 0
        });
        Object.defineProperty(type, "_debugInfo", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: null
        });
        Object.defineProperty(type, "_debugStack", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugStack
        });
        Object.defineProperty(type, "_debugTask", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugTask
        });
        Object.freeze && (Object.freeze(type.props), Object.freeze(type));
        return type;
      }
      function cloneAndReplaceKey(oldElement, newKey) {
        newKey = ReactElement(
          oldElement.type,
          newKey,
          oldElement.props,
          oldElement._owner,
          oldElement._debugStack,
          oldElement._debugTask
        );
        oldElement._store && (newKey._store.validated = oldElement._store.validated);
        return newKey;
      }
      function validateChildKeys(node) {
        isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
      }
      function isValidElement(object) {
        return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
      }
      function escape(key) {
        var escaperLookup = { "=": "=0", ":": "=2" };
        return "$" + key.replace(/[=:]/g, function(match) {
          return escaperLookup[match];
        });
      }
      function getElementKey(element, index) {
        return "object" === typeof element && null !== element && null != element.key ? (checkKeyStringCoercion(element.key), escape("" + element.key)) : index.toString(36);
      }
      function resolveThenable(thenable) {
        switch (thenable.status) {
          case "fulfilled":
            return thenable.value;
          case "rejected":
            throw thenable.reason;
          default:
            switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(
              function(fulfilledValue) {
                "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
              },
              function(error) {
                "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
              }
            )), thenable.status) {
              case "fulfilled":
                return thenable.value;
              case "rejected":
                throw thenable.reason;
            }
        }
        throw thenable;
      }
      function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
        var type = typeof children;
        if ("undefined" === type || "boolean" === type) children = null;
        var invokeCallback = false;
        if (null === children) invokeCallback = true;
        else
          switch (type) {
            case "bigint":
            case "string":
            case "number":
              invokeCallback = true;
              break;
            case "object":
              switch (children.$$typeof) {
                case REACT_ELEMENT_TYPE:
                case REACT_PORTAL_TYPE:
                  invokeCallback = true;
                  break;
                case REACT_LAZY_TYPE:
                  return invokeCallback = children._init, mapIntoArray(
                    invokeCallback(children._payload),
                    array,
                    escapedPrefix,
                    nameSoFar,
                    callback
                  );
              }
          }
        if (invokeCallback) {
          invokeCallback = children;
          callback = callback(invokeCallback);
          var childKey = "" === nameSoFar ? "." + getElementKey(invokeCallback, 0) : nameSoFar;
          isArrayImpl(callback) ? (escapedPrefix = "", null != childKey && (escapedPrefix = childKey.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
            return c;
          })) : null != callback && (isValidElement(callback) && (null != callback.key && (invokeCallback && invokeCallback.key === callback.key || checkKeyStringCoercion(callback.key)), escapedPrefix = cloneAndReplaceKey(
            callback,
            escapedPrefix + (null == callback.key || invokeCallback && invokeCallback.key === callback.key ? "" : ("" + callback.key).replace(
              userProvidedKeyEscapeRegex,
              "$&/"
            ) + "/") + childKey
          ), "" !== nameSoFar && null != invokeCallback && isValidElement(invokeCallback) && null == invokeCallback.key && invokeCallback._store && !invokeCallback._store.validated && (escapedPrefix._store.validated = 2), callback = escapedPrefix), array.push(callback));
          return 1;
        }
        invokeCallback = 0;
        childKey = "" === nameSoFar ? "." : nameSoFar + ":";
        if (isArrayImpl(children))
          for (var i = 0; i < children.length; i++)
            nameSoFar = children[i], type = childKey + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if (i = getIteratorFn(children), "function" === typeof i)
          for (i === children.entries && (didWarnAboutMaps || console.warn(
            "Using Maps as children is not supported. Use an array of keyed ReactElements instead."
          ), didWarnAboutMaps = true), children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
            nameSoFar = nameSoFar.value, type = childKey + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if ("object" === type) {
          if ("function" === typeof children.then)
            return mapIntoArray(
              resolveThenable(children),
              array,
              escapedPrefix,
              nameSoFar,
              callback
            );
          array = String(children);
          throw Error(
            "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
          );
        }
        return invokeCallback;
      }
      function mapChildren(children, func, context) {
        if (null == children) return children;
        var result = [], count = 0;
        mapIntoArray(children, result, "", "", function(child) {
          return func.call(context, child, count++);
        });
        return result;
      }
      function lazyInitializer(payload) {
        if (-1 === payload._status) {
          var ioInfo = payload._ioInfo;
          null != ioInfo && (ioInfo.start = ioInfo.end = performance.now());
          ioInfo = payload._result;
          var thenable = ioInfo();
          thenable.then(
            function(moduleObject) {
              if (0 === payload._status || -1 === payload._status) {
                payload._status = 1;
                payload._result = moduleObject;
                var _ioInfo = payload._ioInfo;
                null != _ioInfo && (_ioInfo.end = performance.now());
                void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
              }
            },
            function(error) {
              if (0 === payload._status || -1 === payload._status) {
                payload._status = 2;
                payload._result = error;
                var _ioInfo2 = payload._ioInfo;
                null != _ioInfo2 && (_ioInfo2.end = performance.now());
                void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
              }
            }
          );
          ioInfo = payload._ioInfo;
          if (null != ioInfo) {
            ioInfo.value = thenable;
            var displayName = thenable.displayName;
            "string" === typeof displayName && (ioInfo.name = displayName);
          }
          -1 === payload._status && (payload._status = 0, payload._result = thenable);
        }
        if (1 === payload._status)
          return ioInfo = payload._result, void 0 === ioInfo && console.error(
            "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?",
            ioInfo
          ), "default" in ioInfo || console.error(
            "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))",
            ioInfo
          ), ioInfo.default;
        throw payload._result;
      }
      function resolveDispatcher() {
        var dispatcher = ReactSharedInternals.H;
        null === dispatcher && console.error(
          "Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem."
        );
        return dispatcher;
      }
      function releaseAsyncTransition() {
        ReactSharedInternals.asyncTransitions--;
      }
      function enqueueTask(task) {
        if (null === enqueueTaskImpl)
          try {
            var requireString = ("require" + Math.random()).slice(0, 7);
            enqueueTaskImpl = (module && module[requireString]).call(
              module,
              "timers"
            ).setImmediate;
          } catch (_err) {
            enqueueTaskImpl = function(callback) {
              false === didWarnAboutMessageChannel && (didWarnAboutMessageChannel = true, "undefined" === typeof MessageChannel && console.error(
                "This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."
              ));
              var channel = new MessageChannel();
              channel.port1.onmessage = callback;
              channel.port2.postMessage(void 0);
            };
          }
        return enqueueTaskImpl(task);
      }
      function aggregateErrors(errors) {
        return 1 < errors.length && "function" === typeof AggregateError ? new AggregateError(errors) : errors[0];
      }
      function popActScope(prevActQueue, prevActScopeDepth) {
        prevActScopeDepth !== actScopeDepth - 1 && console.error(
          "You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. "
        );
        actScopeDepth = prevActScopeDepth;
      }
      function recursivelyFlushAsyncActWork(returnValue, resolve, reject) {
        var queue = ReactSharedInternals.actQueue;
        if (null !== queue)
          if (0 !== queue.length)
            try {
              flushActQueue(queue);
              enqueueTask(function() {
                return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
              });
              return;
            } catch (error) {
              ReactSharedInternals.thrownErrors.push(error);
            }
          else ReactSharedInternals.actQueue = null;
        0 < ReactSharedInternals.thrownErrors.length ? (queue = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(queue)) : resolve(returnValue);
      }
      function flushActQueue(queue) {
        if (!isFlushing) {
          isFlushing = true;
          var i = 0;
          try {
            for (; i < queue.length; i++) {
              var callback = queue[i];
              do {
                ReactSharedInternals.didUsePromise = false;
                var continuation = callback(false);
                if (null !== continuation) {
                  if (ReactSharedInternals.didUsePromise) {
                    queue[i] = callback;
                    queue.splice(0, i);
                    return;
                  }
                  callback = continuation;
                } else break;
              } while (1);
            }
            queue.length = 0;
          } catch (error) {
            queue.splice(0, i + 1), ReactSharedInternals.thrownErrors.push(error);
          } finally {
            isFlushing = false;
          }
        }
      }
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
      var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = /* @__PURE__ */ Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo"), REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator, didWarnStateUpdateForUnmountedComponent = {}, ReactNoopUpdateQueue = {
        isMounted: function() {
          return false;
        },
        enqueueForceUpdate: function(publicInstance) {
          warnNoop(publicInstance, "forceUpdate");
        },
        enqueueReplaceState: function(publicInstance) {
          warnNoop(publicInstance, "replaceState");
        },
        enqueueSetState: function(publicInstance) {
          warnNoop(publicInstance, "setState");
        }
      }, assign = Object.assign, emptyObject = {};
      Object.freeze(emptyObject);
      Component.prototype.isReactComponent = {};
      Component.prototype.setState = function(partialState, callback) {
        if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
          throw Error(
            "takes an object of state variables to update or a function which returns an object of state variables."
          );
        this.updater.enqueueSetState(this, partialState, callback, "setState");
      };
      Component.prototype.forceUpdate = function(callback) {
        this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
      };
      var deprecatedAPIs = {
        isMounted: [
          "isMounted",
          "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."
        ],
        replaceState: [
          "replaceState",
          "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."
        ]
      };
      for (fnName in deprecatedAPIs)
        deprecatedAPIs.hasOwnProperty(fnName) && defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
      ComponentDummy.prototype = Component.prototype;
      deprecatedAPIs = PureComponent.prototype = new ComponentDummy();
      deprecatedAPIs.constructor = PureComponent;
      assign(deprecatedAPIs, Component.prototype);
      deprecatedAPIs.isPureReactComponent = true;
      var isArrayImpl = Array.isArray, REACT_CLIENT_REFERENCE = /* @__PURE__ */ Symbol.for("react.client.reference"), ReactSharedInternals = {
        H: null,
        A: null,
        T: null,
        S: null,
        actQueue: null,
        asyncTransitions: 0,
        isBatchingLegacy: false,
        didScheduleLegacyUpdate: false,
        didUsePromise: false,
        thrownErrors: [],
        getCurrentStack: null,
        recentlyCreatedOwnerStacks: 0
      }, hasOwnProperty = Object.prototype.hasOwnProperty, createTask = console.createTask ? console.createTask : function() {
        return null;
      };
      deprecatedAPIs = {
        react_stack_bottom_frame: function(callStackForError) {
          return callStackForError();
        }
      };
      var specialPropKeyWarningShown, didWarnAboutOldJSXRuntime;
      var didWarnAboutElementRef = {};
      var unknownOwnerDebugStack = deprecatedAPIs.react_stack_bottom_frame.bind(
        deprecatedAPIs,
        UnknownOwner
      )();
      var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
      var didWarnAboutMaps = false, userProvidedKeyEscapeRegex = /\/+/g, reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
        if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
          var event = new window.ErrorEvent("error", {
            bubbles: true,
            cancelable: true,
            message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
            error
          });
          if (!window.dispatchEvent(event)) return;
        } else if ("object" === typeof process && "function" === typeof process.emit) {
          process.emit("uncaughtException", error);
          return;
        }
        console.error(error);
      }, didWarnAboutMessageChannel = false, enqueueTaskImpl = null, actScopeDepth = 0, didWarnNoAwaitAct = false, isFlushing = false, queueSeveralMicrotasks = "function" === typeof queueMicrotask ? function(callback) {
        queueMicrotask(function() {
          return queueMicrotask(callback);
        });
      } : enqueueTask;
      deprecatedAPIs = Object.freeze({
        __proto__: null,
        c: function(size) {
          return resolveDispatcher().useMemoCache(size);
        }
      });
      var fnName = {
        map: mapChildren,
        forEach: function(children, forEachFunc, forEachContext) {
          mapChildren(
            children,
            function() {
              forEachFunc.apply(this, arguments);
            },
            forEachContext
          );
        },
        count: function(children) {
          var n = 0;
          mapChildren(children, function() {
            n++;
          });
          return n;
        },
        toArray: function(children) {
          return mapChildren(children, function(child) {
            return child;
          }) || [];
        },
        only: function(children) {
          if (!isValidElement(children))
            throw Error(
              "React.Children.only expected to receive a single React element child."
            );
          return children;
        }
      };
      exports.Activity = REACT_ACTIVITY_TYPE;
      exports.Children = fnName;
      exports.Component = Component;
      exports.Fragment = REACT_FRAGMENT_TYPE;
      exports.Profiler = REACT_PROFILER_TYPE;
      exports.PureComponent = PureComponent;
      exports.StrictMode = REACT_STRICT_MODE_TYPE;
      exports.Suspense = REACT_SUSPENSE_TYPE;
      exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
      exports.__COMPILER_RUNTIME = deprecatedAPIs;
      exports.act = function(callback) {
        var prevActQueue = ReactSharedInternals.actQueue, prevActScopeDepth = actScopeDepth;
        actScopeDepth++;
        var queue = ReactSharedInternals.actQueue = null !== prevActQueue ? prevActQueue : [], didAwaitActCall = false;
        try {
          var result = callback();
        } catch (error) {
          ReactSharedInternals.thrownErrors.push(error);
        }
        if (0 < ReactSharedInternals.thrownErrors.length)
          throw popActScope(prevActQueue, prevActScopeDepth), callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
        if (null !== result && "object" === typeof result && "function" === typeof result.then) {
          var thenable = result;
          queueSeveralMicrotasks(function() {
            didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
              "You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"
            ));
          });
          return {
            then: function(resolve, reject) {
              didAwaitActCall = true;
              thenable.then(
                function(returnValue) {
                  popActScope(prevActQueue, prevActScopeDepth);
                  if (0 === prevActScopeDepth) {
                    try {
                      flushActQueue(queue), enqueueTask(function() {
                        return recursivelyFlushAsyncActWork(
                          returnValue,
                          resolve,
                          reject
                        );
                      });
                    } catch (error$0) {
                      ReactSharedInternals.thrownErrors.push(error$0);
                    }
                    if (0 < ReactSharedInternals.thrownErrors.length) {
                      var _thrownError = aggregateErrors(
                        ReactSharedInternals.thrownErrors
                      );
                      ReactSharedInternals.thrownErrors.length = 0;
                      reject(_thrownError);
                    }
                  } else resolve(returnValue);
                },
                function(error) {
                  popActScope(prevActQueue, prevActScopeDepth);
                  0 < ReactSharedInternals.thrownErrors.length ? (error = aggregateErrors(
                    ReactSharedInternals.thrownErrors
                  ), ReactSharedInternals.thrownErrors.length = 0, reject(error)) : reject(error);
                }
              );
            }
          };
        }
        var returnValue$jscomp$0 = result;
        popActScope(prevActQueue, prevActScopeDepth);
        0 === prevActScopeDepth && (flushActQueue(queue), 0 !== queue.length && queueSeveralMicrotasks(function() {
          didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
            "A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"
          ));
        }), ReactSharedInternals.actQueue = null);
        if (0 < ReactSharedInternals.thrownErrors.length)
          throw callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
        return {
          then: function(resolve, reject) {
            didAwaitActCall = true;
            0 === prevActScopeDepth ? (ReactSharedInternals.actQueue = queue, enqueueTask(function() {
              return recursivelyFlushAsyncActWork(
                returnValue$jscomp$0,
                resolve,
                reject
              );
            })) : resolve(returnValue$jscomp$0);
          }
        };
      };
      exports.cache = function(fn) {
        return function() {
          return fn.apply(null, arguments);
        };
      };
      exports.cacheSignal = function() {
        return null;
      };
      exports.captureOwnerStack = function() {
        var getCurrentStack = ReactSharedInternals.getCurrentStack;
        return null === getCurrentStack ? null : getCurrentStack();
      };
      exports.cloneElement = function(element, config, children) {
        if (null === element || void 0 === element)
          throw Error(
            "The argument must be a React element, but you passed " + element + "."
          );
        var props = assign({}, element.props), key = element.key, owner = element._owner;
        if (null != config) {
          var JSCompiler_inline_result;
          a: {
            if (hasOwnProperty.call(config, "ref") && (JSCompiler_inline_result = Object.getOwnPropertyDescriptor(
              config,
              "ref"
            ).get) && JSCompiler_inline_result.isReactWarning) {
              JSCompiler_inline_result = false;
              break a;
            }
            JSCompiler_inline_result = void 0 !== config.ref;
          }
          JSCompiler_inline_result && (owner = getOwner());
          hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key);
          for (propName in config)
            !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
        }
        var propName = arguments.length - 2;
        if (1 === propName) props.children = children;
        else if (1 < propName) {
          JSCompiler_inline_result = Array(propName);
          for (var i = 0; i < propName; i++)
            JSCompiler_inline_result[i] = arguments[i + 2];
          props.children = JSCompiler_inline_result;
        }
        props = ReactElement(
          element.type,
          key,
          props,
          owner,
          element._debugStack,
          element._debugTask
        );
        for (key = 2; key < arguments.length; key++)
          validateChildKeys(arguments[key]);
        return props;
      };
      exports.createContext = function(defaultValue) {
        defaultValue = {
          $$typeof: REACT_CONTEXT_TYPE,
          _currentValue: defaultValue,
          _currentValue2: defaultValue,
          _threadCount: 0,
          Provider: null,
          Consumer: null
        };
        defaultValue.Provider = defaultValue;
        defaultValue.Consumer = {
          $$typeof: REACT_CONSUMER_TYPE,
          _context: defaultValue
        };
        defaultValue._currentRenderer = null;
        defaultValue._currentRenderer2 = null;
        return defaultValue;
      };
      exports.createElement = function(type, config, children) {
        for (var i = 2; i < arguments.length; i++)
          validateChildKeys(arguments[i]);
        i = {};
        var key = null;
        if (null != config)
          for (propName in didWarnAboutOldJSXRuntime || !("__self" in config) || "key" in config || (didWarnAboutOldJSXRuntime = true, console.warn(
            "Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform"
          )), hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key), config)
            hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (i[propName] = config[propName]);
        var childrenLength = arguments.length - 2;
        if (1 === childrenLength) i.children = children;
        else if (1 < childrenLength) {
          for (var childArray = Array(childrenLength), _i = 0; _i < childrenLength; _i++)
            childArray[_i] = arguments[_i + 2];
          Object.freeze && Object.freeze(childArray);
          i.children = childArray;
        }
        if (type && type.defaultProps)
          for (propName in childrenLength = type.defaultProps, childrenLength)
            void 0 === i[propName] && (i[propName] = childrenLength[propName]);
        key && defineKeyPropWarningGetter(
          i,
          "function" === typeof type ? type.displayName || type.name || "Unknown" : type
        );
        var propName = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
        return ReactElement(
          type,
          key,
          i,
          getOwner(),
          propName ? Error("react-stack-top-frame") : unknownOwnerDebugStack,
          propName ? createTask(getTaskName(type)) : unknownOwnerDebugTask
        );
      };
      exports.createRef = function() {
        var refObject = { current: null };
        Object.seal(refObject);
        return refObject;
      };
      exports.forwardRef = function(render) {
        null != render && render.$$typeof === REACT_MEMO_TYPE ? console.error(
          "forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...))."
        ) : "function" !== typeof render ? console.error(
          "forwardRef requires a render function but was given %s.",
          null === render ? "null" : typeof render
        ) : 0 !== render.length && 2 !== render.length && console.error(
          "forwardRef render functions accept exactly two parameters: props and ref. %s",
          1 === render.length ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined."
        );
        null != render && null != render.defaultProps && console.error(
          "forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?"
        );
        var elementType = { $$typeof: REACT_FORWARD_REF_TYPE, render }, ownName;
        Object.defineProperty(elementType, "displayName", {
          enumerable: false,
          configurable: true,
          get: function() {
            return ownName;
          },
          set: function(name2) {
            ownName = name2;
            render.name || render.displayName || (Object.defineProperty(render, "name", { value: name2 }), render.displayName = name2);
          }
        });
        return elementType;
      };
      exports.isValidElement = isValidElement;
      exports.lazy = function(ctor) {
        ctor = { _status: -1, _result: ctor };
        var lazyType = {
          $$typeof: REACT_LAZY_TYPE,
          _payload: ctor,
          _init: lazyInitializer
        }, ioInfo = {
          name: "lazy",
          start: -1,
          end: -1,
          value: null,
          owner: null,
          debugStack: Error("react-stack-top-frame"),
          debugTask: console.createTask ? console.createTask("lazy()") : null
        };
        ctor._ioInfo = ioInfo;
        lazyType._debugInfo = [{ awaited: ioInfo }];
        return lazyType;
      };
      exports.memo = function(type, compare) {
        null == type && console.error(
          "memo: The first argument must be a component. Instead received: %s",
          null === type ? "null" : typeof type
        );
        compare = {
          $$typeof: REACT_MEMO_TYPE,
          type,
          compare: void 0 === compare ? null : compare
        };
        var ownName;
        Object.defineProperty(compare, "displayName", {
          enumerable: false,
          configurable: true,
          get: function() {
            return ownName;
          },
          set: function(name2) {
            ownName = name2;
            type.name || type.displayName || (Object.defineProperty(type, "name", { value: name2 }), type.displayName = name2);
          }
        });
        return compare;
      };
      exports.startTransition = function(scope) {
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        currentTransition._updatedFibers = /* @__PURE__ */ new Set();
        ReactSharedInternals.T = currentTransition;
        try {
          var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
          null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
          "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && (ReactSharedInternals.asyncTransitions++, returnValue.then(releaseAsyncTransition, releaseAsyncTransition), returnValue.then(noop, reportGlobalError));
        } catch (error) {
          reportGlobalError(error);
        } finally {
          null === prevTransition && currentTransition._updatedFibers && (scope = currentTransition._updatedFibers.size, currentTransition._updatedFibers.clear(), 10 < scope && console.warn(
            "Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table."
          )), null !== prevTransition && null !== currentTransition.types && (null !== prevTransition.types && prevTransition.types !== currentTransition.types && console.error(
            "We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."
          ), prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
        }
      };
      exports.unstable_useCacheRefresh = function() {
        return resolveDispatcher().useCacheRefresh();
      };
      exports.use = function(usable) {
        return resolveDispatcher().use(usable);
      };
      exports.useActionState = function(action, initialState, permalink) {
        return resolveDispatcher().useActionState(
          action,
          initialState,
          permalink
        );
      };
      exports.useCallback = function(callback, deps) {
        return resolveDispatcher().useCallback(callback, deps);
      };
      exports.useContext = function(Context) {
        var dispatcher = resolveDispatcher();
        Context.$$typeof === REACT_CONSUMER_TYPE && console.error(
          "Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?"
        );
        return dispatcher.useContext(Context);
      };
      exports.useDebugValue = function(value, formatterFn) {
        return resolveDispatcher().useDebugValue(value, formatterFn);
      };
      exports.useDeferredValue = function(value, initialValue) {
        return resolveDispatcher().useDeferredValue(value, initialValue);
      };
      exports.useEffect = function(create, deps) {
        null == create && console.warn(
          "React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useEffect(create, deps);
      };
      exports.useEffectEvent = function(callback) {
        return resolveDispatcher().useEffectEvent(callback);
      };
      exports.useId = function() {
        return resolveDispatcher().useId();
      };
      exports.useImperativeHandle = function(ref, create, deps) {
        return resolveDispatcher().useImperativeHandle(ref, create, deps);
      };
      exports.useInsertionEffect = function(create, deps) {
        null == create && console.warn(
          "React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useInsertionEffect(create, deps);
      };
      exports.useLayoutEffect = function(create, deps) {
        null == create && console.warn(
          "React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useLayoutEffect(create, deps);
      };
      exports.useMemo = function(create, deps) {
        return resolveDispatcher().useMemo(create, deps);
      };
      exports.useOptimistic = function(passthrough, reducer) {
        return resolveDispatcher().useOptimistic(passthrough, reducer);
      };
      exports.useReducer = function(reducer, initialArg, init) {
        return resolveDispatcher().useReducer(reducer, initialArg, init);
      };
      exports.useRef = function(initialValue) {
        return resolveDispatcher().useRef(initialValue);
      };
      exports.useState = function(initialState) {
        return resolveDispatcher().useState(initialState);
      };
      exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
        return resolveDispatcher().useSyncExternalStore(
          subscribe,
          getSnapshot,
          getServerSnapshot
        );
      };
      exports.useTransition = function() {
        return resolveDispatcher().useTransition();
      };
      exports.version = "19.2.8";
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
    })();
  }
});

// ../Infernal-League/node_modules/react/index.js
var require_react = __commonJS({
  "../Infernal-League/node_modules/react/index.js"(exports, module) {
    "use strict";
    if (process.env.NODE_ENV === "production") {
      module.exports = require_react_production();
    } else {
      module.exports = require_react_development();
    }
  }
});

// ../Infernal-League/src/lib/broadcast/obs-scenes.ts
var OBS_SCENE_SLUGS = {
  waiting: "waiting",
  casters: "casters",
  match_intro: "match-intro",
  champion_draft: "champion-draft",
  ingame: "ingame",
  post_game: "post-game",
  interview: "interview",
  standings: "standings",
  lobbies: "lobbies",
  ending: "ending"
};
var OBS_SCENES = Object.keys(OBS_SCENE_SLUGS);
function obsSceneFromSlug(slug) {
  const entry = Object.entries(OBS_SCENE_SLUGS).find(([, value]) => value === slug);
  return entry ? entry[0] : null;
}

// scenes-src/shims/next-cache.ts
var DEFAULT_TTL_S = 60;
function unstable_cache(fn, keyParts = [], options = {}) {
  const ttlMs = (typeof options.revalidate === "number" ? options.revalidate : DEFAULT_TTL_S) * 1e3;
  const entries = /* @__PURE__ */ new Map();
  return (...args) => {
    const key = JSON.stringify([keyParts, args]);
    const now = Date.now();
    const entry = entries.get(key);
    if (entry?.pending) return entry.pending;
    if (entry && "value" in entry && now - entry.at < ttlMs) return Promise.resolve(entry.value);
    const pending = fn(...args).then(
      (value) => {
        entries.set(key, { at: Date.now(), value });
        return value;
      },
      (error) => {
        entries.delete(key);
        throw error;
      }
    );
    entries.set(key, { at: now, pending });
    return pending;
  };
}
function revalidatePath(_path) {
}

// ../Infernal-League/src/lib/assets.ts
var ALLOWED_IMAGE_WIDTHS = [
  16,
  32,
  48,
  64,
  96,
  128,
  256,
  384,
  640,
  750,
  828,
  1080,
  1200,
  1920,
  2048,
  3840
];
var IMAGE_WIDTH = {
  /** Znaky a odznaky (staff, supporter, achievementy) — všude ≤ 64 px, 2× pro retinu. */
  badge: 256,
  /** Týmová a eventová loga — i na overlayi 1920×1080 jsou hluboko pod 640 px. */
  logo: 640,
  /** Hero obrázky přes celou šířku. */
  hero: 1920
};
var OPTIMIZABLE_EXTENSION = /\.(png|jpe?g|webp)$/i;
function optimizedImageUrl(url, width) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || !base.startsWith("https://")) return url;
  if (!url.startsWith(`${base}/storage/v1/object/public/`)) return url;
  const pathOnly = url.split("?")[0];
  if (!OPTIMIZABLE_EXTENSION.test(pathOnly)) return url;
  const w = ALLOWED_IMAGE_WIDTHS.find((allowed) => allowed >= width) ?? 3840;
  return `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=80`;
}
function assetUrl(asset, options) {
  if (!asset?.path) return null;
  if (asset.bucket === "local") {
    return `/${asset.path.replace(/^\/+/, "")}`;
  }
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  const url = `${base}/storage/v1/object/public/${asset.bucket}/${asset.path}`;
  return options?.width ? optimizedImageUrl(url, options.width) : url;
}
var TEAM_LOGO_PLACEHOLDER = "/img/team-placeholder.svg";
function teamLogoUrl(asset, options) {
  return assetUrl(asset, options) ?? TEAM_LOGO_PLACEHOLDER;
}

// ../Infernal-League/src/lib/riot/resolve.ts
function resolveChampion(catalog, key) {
  if (!key) return null;
  return catalog.get(key) ?? { key, name: key, iconUrl: "" };
}

// ../Infernal-League/src/lib/riot/champions.ts
var DDRAGON = "https://ddragon.leagueoflegends.com";
var DAY_SECONDS = 86400;
async function latestVersion() {
  try {
    const response = await fetch(`${DDRAGON}/api/versions.json`, {
      next: { revalidate: DAY_SECONDS }
    });
    if (!response.ok) return null;
    const versions = await response.json();
    return versions[0] ?? null;
  } catch {
    return null;
  }
}
async function getChampionCatalog() {
  const version = await latestVersion();
  if (!version) return /* @__PURE__ */ new Map();
  try {
    const response = await fetch(`${DDRAGON}/cdn/${version}/data/en_US/champion.json`, {
      next: { revalidate: DAY_SECONDS }
    });
    if (!response.ok) return /* @__PURE__ */ new Map();
    const payload = await response.json();
    return new Map(
      Object.values(payload.data).map((champion) => [
        champion.id,
        {
          key: champion.id,
          name: champion.name,
          iconUrl: `${DDRAGON}/cdn/${version}/img/champion/${champion.image.full}`,
          riotId: champion.key,
          tags: champion.tags ?? [],
          info: champion.info ? { attack: champion.info.attack, defense: champion.info.defense, magic: champion.info.magic } : void 0
        }
      ])
    );
  } catch {
    return /* @__PURE__ */ new Map();
  }
}

// ../Infernal-League/src/lib/riot/champion-roles.ts
var SOURCE = "https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-champion-statistics/global/default/rcp-fe-lol-champion-statistics.js";
var DAY_SECONDS2 = 86400;
var DRAFT_ROLES = ["top", "jungle", "mid", "adc", "support"];
var CLIENT_POSITIONS = {
  TOP: "top",
  JUNGLE: "jungle",
  MIDDLE: "mid",
  BOTTOM: "adc",
  UTILITY: "support",
  SUPPORT: "support"
};
var EXTRA_ROLES = {
  Pantheon: ["jungle"]
};
async function getChampionRoles(catalog) {
  const byRiotId = await fetchClientPositions();
  const roles = /* @__PURE__ */ new Map();
  for (const champion of catalog.values()) {
    const found = new Set(
      champion.riotId ? byRiotId.get(champion.riotId) ?? [] : []
    );
    for (const role of EXTRA_ROLES[champion.key] ?? []) found.add(role);
    if (found.size) roles.set(champion.key, DRAFT_ROLES.filter((role) => found.has(role)));
  }
  return roles;
}
async function fetchClientPositions() {
  try {
    const response = await fetch(SOURCE, { next: { revalidate: DAY_SECONDS2 } });
    if (!response.ok) return /* @__PURE__ */ new Map();
    const source = await response.text();
    const match = source.match(
      /(?<=JSON\.parse\(')\{[A-Z,:"]*?.(\{.*\}[A-Z,:"]*?){5}\}(?='\))/
    );
    if (!match) return /* @__PURE__ */ new Map();
    const positions = JSON.parse(match[0]);
    const byRiotId = /* @__PURE__ */ new Map();
    for (const [position, champions] of Object.entries(positions)) {
      const role = CLIENT_POSITIONS[position];
      if (!role) continue;
      for (const riotId of Object.keys(champions)) {
        byRiotId.set(riotId, [...byRiotId.get(riotId) ?? [], role]);
      }
    }
    return byRiotId;
  } catch {
    return /* @__PURE__ */ new Map();
  }
}

// ../Infernal-League/src/lib/champion-draft/lanes.ts
var LANE_ORDER = ["top", "jungle", "mid", "adc", "support", "fill"];
function sortByLane(rows) {
  return [...rows].sort((a, b) => LANE_ORDER.indexOf(a.role) - LANE_ORDER.indexOf(b.role));
}

// scenes-src/shims/supabase-server.ts
var publicClient = null;
var producerClient = () => null;
function setSceneClients(clients) {
  publicClient = clients.publicClient;
  producerClient = clients.producerClient;
}
function requirePublic() {
  if (!publicClient) throw new Error("Klienti sc\xE9n nejsou nastaven\xED (setSceneClients).");
  return publicClient;
}
function createPublicClient() {
  return requirePublic();
}
async function createSessionClient() {
  return producerClient() ?? requirePublic();
}
function createServiceClient() {
  return producerClient() ?? requirePublic();
}

// ../Infernal-League/src/lib/champion-draft/series.ts
function fearlessModeOf(formatSlug) {
  return formatSlug === "fearless" || formatSlug === "hard-fearless" ? "fearless" : "none";
}
async function loadSeriesScore(supabase, current) {
  if (current.gameNumber <= 1) return { blue: 0, red: 0 };
  const { data } = await supabase.from("games").select("winner_team_id").eq("match_id", current.matchId).eq("status", "confirmed").lt("game_number", current.gameNumber);
  const wins = (teamId) => (data ?? []).filter((row) => row.winner_team_id === teamId).length;
  return { blue: wins(current.blueTeamId), red: wins(current.redTeamId) };
}
async function loadSeriesPlayed(supabase, catalog, current) {
  if (current.gameNumber <= 1) return [];
  const { data: sessions } = await supabase.from("champion_draft_sessions").select("id, blue_team_id, red_team_id, game:games!champion_draft_sessions_game_id_fkey ( game_number )").eq("match_id", current.matchId).neq("id", current.sessionId);
  const earlier = (sessions ?? []).map((row) => ({
    id: row.id,
    blueTeamId: row.blue_team_id,
    redTeamId: row.red_team_id,
    gameNumber: row.game?.game_number ?? 0
  })).filter((row) => row.gameNumber > 0 && row.gameNumber < current.gameNumber).sort((a, b) => a.gameNumber - b.gameNumber);
  if (earlier.length === 0) return [];
  const { data: actions } = await supabase.from("champion_draft_actions").select("session_id, side, champion_key, sequence").in(
    "session_id",
    earlier.map((row) => row.id)
  ).eq("state", "confirmed").eq("action_type", "pick").order("sequence", { ascending: true });
  return earlier.map((game) => {
    const teamOf = (side) => side === "blue" ? game.blueTeamId : game.redTeamId;
    const picksOf = (teamId) => (actions ?? []).filter((row) => row.session_id === game.id && teamOf(row.side) === teamId).map((row) => resolveChampion(catalog, row.champion_key));
    return {
      gameNumber: game.gameNumber,
      blue: picksOf(current.blueTeamId),
      red: picksOf(current.redTeamId)
    };
  });
}

// ../Infernal-League/src/lib/champion-draft/stats.ts
var PICK_STATS_CACHE_TAG = "champion-pick-stats";
async function loadChampionDraftStats(splitId) {
  const supabase = createServiceClient();
  const { data: matches, error: matchesError } = await supabase.from("matches").select("id").eq("split_id", splitId);
  if (matchesError) throw new Error(matchesError.message);
  const matchIds = (matches ?? []).map((row) => row.id);
  if (matchIds.length === 0) return [];
  const { data: games, error: gamesError } = await supabase.from("games").select("id, status, winner_team_id").in("match_id", matchIds).neq("status", "annulled");
  if (gamesError) throw new Error(gamesError.message);
  const gameIds = (games ?? []).map((row) => row.id);
  if (gameIds.length === 0) return [];
  const draft = await fetchAllRowsOrThrow(
    (from, to) => supabase.from("game_draft").select("game_id, team_id, action, champion_key").in("game_id", gameIds).order("id").range(from, to)
  );
  const gameById = new Map((games ?? []).map((row) => [row.id, row]));
  const stats = /* @__PURE__ */ new Map();
  const entry = (key) => {
    const existing = stats.get(key);
    if (existing) return existing;
    const fresh = { championKey: key, picks: 0, bans: 0, wins: 0, losses: 0 };
    stats.set(key, fresh);
    return fresh;
  };
  for (const row of draft) {
    if (!row.champion_key) continue;
    const stat = entry(row.champion_key);
    if (row.action === "ban") {
      stat.bans += 1;
      continue;
    }
    stat.picks += 1;
    const game = gameById.get(row.game_id);
    if (game?.status !== "confirmed" || !game.winner_team_id) continue;
    if (game.winner_team_id === row.team_id) stat.wins += 1;
    else stat.losses += 1;
  }
  return [...stats.values()];
}
var cachedChampionDraftStats = unstable_cache(loadChampionDraftStats, ["caster-champion-draft-stats"], {
  revalidate: 60,
  tags: [PICK_STATS_CACHE_TAG]
});
var ROWS_PER_PAGE = 1e3;
async function fetchAllRowsOrThrow(page) {
  const rows = [];
  for (let from = 0; ; from += ROWS_PER_PAGE) {
    const { data, error } = await page(from, from + ROWS_PER_PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...data ?? []);
    if (!data || data.length < ROWS_PER_PAGE) return rows;
  }
}
async function loadSplitPickCounts(splitId) {
  const supabase = createPublicClient();
  const empty = { draftedGames: 0, counts: {} };
  const { data: matches, error: matchesError } = await supabase.from("matches").select("id").eq("split_id", splitId).eq("is_published", true);
  if (matchesError) throw new Error(matchesError.message);
  const matchIds = (matches ?? []).map((row) => row.id);
  if (matchIds.length === 0) return empty;
  const { data: games, error: gamesError } = await supabase.from("games").select("id, winner_team_id").in("match_id", matchIds).eq("status", "confirmed");
  if (gamesError) throw new Error(gamesError.message);
  const gameIds = (games ?? []).map((row) => row.id);
  if (gameIds.length === 0) return empty;
  const draft = await fetchAllRowsOrThrow(
    (from, to) => supabase.from("game_draft").select("game_id, team_id, action, champion_key").in("game_id", gameIds).order("id").range(from, to)
  );
  const draftedGames = new Set(draft.map((row) => row.game_id)).size;
  const winnerByGame = new Map((games ?? []).map((row) => [row.id, row.winner_team_id]));
  const counts = {};
  for (const row of draft) {
    if (!row.champion_key) continue;
    const entry = counts[row.champion_key] ??= { picks: 0, bans: 0, wins: 0, losses: 0 };
    if (row.action === "ban") {
      entry.bans += 1;
      continue;
    }
    entry.picks += 1;
    const winner = winnerByGame.get(row.game_id);
    if (!winner) continue;
    if (winner === row.team_id) entry.wins += 1;
    else entry.losses += 1;
  }
  return { draftedGames, counts };
}
var cachedSplitPickCounts = unstable_cache(loadSplitPickCounts, ["champion-pick-stats"], {
  revalidate: 300,
  tags: [PICK_STATS_CACHE_TAG]
});
async function getPickStats(splitId, championKeys) {
  if (!splitId || championKeys.length === 0) return {};
  const { draftedGames, counts } = await cachedSplitPickCounts(splitId).catch(
    () => ({ draftedGames: 0, counts: {} })
  );
  return Object.fromEntries(
    championKeys.map((key) => {
      const entry = counts[key] ?? { picks: 0, bans: 0, wins: 0, losses: 0 };
      const decided = entry.wins + entry.losses;
      return [
        key,
        {
          picks: entry.picks,
          presence: draftedGames > 0 ? (entry.picks + entry.bans) / draftedGames : null,
          winrate: decided > 0 ? entry.wins / decided : null
        }
      ];
    })
  );
}

// ../Infernal-League/src/lib/champion-draft/public.ts
async function buildPublicPool(catalog, actions, seriesBlocked = []) {
  const roles = await getChampionRoles(catalog);
  const reasonByKey = new Map(
    seriesBlocked.map((champion) => [champion.key, "Fearless: v t\xE9hle s\xE9rii u\u017E byl hran\xFD."])
  );
  for (const row of actions) {
    reasonByKey.set(
      row.champion.key,
      row.action === "ban" ? "U\u017E je v tomhle draftu zabanovan\xFD." : "U\u017E je v tomhle draftu picknut\xFD."
    );
  }
  return [...catalog.values()].sort((a, b) => a.name.localeCompare(b.name, "cs")).map((champion) => ({
    champion,
    blockedReason: reasonByKey.get(champion.key) ?? null,
    roles: roles.get(champion.key) ?? []
  }));
}
async function getPublicDraftByGame(gameId, options = {}) {
  const supabase = options.client ?? createPublicClient();
  const { data: session } = await supabase.from("champion_draft_public").select("*").eq("game_id", gameId).maybeSingle();
  return session ? hydrate(session, options.withHovers ?? false, supabase) : null;
}
async function getPublicDraftForProduction(production, options = {}) {
  const supabase = options.client ?? createPublicClient();
  const { data: flow } = await supabase.from("production_flow_states").select("game_id").eq("production", production).maybeSingle();
  if (!flow?.game_id) return null;
  return getPublicDraftByGame(flow.game_id, options);
}
async function hydrate(session, withHovers, supabase) {
  if (!session.id) return null;
  const sessionId = session.id;
  const [{ data: actions }, { data: hovers }, { data: lineups }, { data: rosters }, catalog] = await Promise.all([
    supabase.from("champion_draft_public_actions").select("sequence, side, action_type, champion_key").eq("session_id", sessionId).order("sequence", { ascending: true }),
    // Anonymní klient na hover view nemá grant — kdyby ho měl, mohl by si
    // hover soupeře publishable klíčem přečíst kdokoliv. Pro vysílání ho
    // proto dočte server za sebe a jen pro jednu konkrétní session.
    withHovers ? createServiceClient().from("champion_draft_public_hovers").select("side, champion_key").eq("session_id", sessionId) : Promise.resolve({ data: [] }),
    supabase.from("champion_draft_public_lineups").select("team_id, player_id, player_nick, role, champion_key").eq("session_id", sessionId),
    supabase.from("champion_draft_public_rosters").select("team_id, player_id, player_nick, role").eq("session_id", sessionId),
    getChampionCatalog()
  ]);
  const valid = (actions ?? []).filter(
    (row) => row.sequence !== null && row.side !== null && row.action_type !== null
  );
  const forfeitedBySide = (side) => valid.filter((row) => row.side === side && row.champion_key === null).length;
  const confirmed = valid.filter((row) => row.champion_key !== null).map((row) => ({
    sequence: row.sequence,
    side: row.side,
    action: row.action_type,
    champion: resolveChampion(catalog, row.champion_key)
  }));
  const hoverBySide = new Map((hovers ?? []).map((row) => [row.side, row.champion_key]));
  const teamFor = (side, teamId, name2, tag, bucket, path) => ({
    side,
    teamId: teamId ?? "",
    name: name2 ?? "TBD",
    tag,
    logoUrl: bucket && path ? assetUrl({ bucket, path, alt: null }, { width: IMAGE_WIDTH.logo }) : null,
    bans: confirmed.filter((row) => row.side === side && row.action === "ban"),
    forfeitedBans: forfeitedBySide(side),
    picks: confirmed.filter((row) => row.side === side && row.action === "pick"),
    hover: resolveChampion(catalog, hoverBySide.get(side) ?? null),
    lineup: (lineups ?? []).filter((row) => row.team_id === teamId).map((row) => ({
      playerId: row.player_id ?? "",
      playerNick: row.player_nick ?? "\u2014",
      role: row.role,
      champion: resolveChampion(catalog, row.champion_key)
    })),
    roster: sortByLane(
      (rosters ?? []).filter((row) => row.team_id === teamId && row.player_id && row.role).map((row) => ({
        playerId: row.player_id,
        nick: row.player_nick ?? "\u2014",
        role: row.role
      }))
    )
  });
  const read = (key) => session[key];
  const fearlessMode = fearlessModeOf(read("format_slug"));
  const seriesPlayed = fearlessMode === "none" ? [] : await loadSeriesPlayed(supabase, catalog, {
    sessionId,
    matchId: read("match_id"),
    gameNumber: read("game_number") ?? 1,
    blueTeamId: read("blue_team_id"),
    redTeamId: read("red_team_id")
  });
  const seriesFormat = read("series_format") ?? "BO1";
  const seriesScore = seriesFormat.toUpperCase() === "BO1" ? null : await loadSeriesScore(supabase, {
    matchId: read("match_id"),
    gameNumber: read("game_number") ?? 1,
    blueTeamId: read("blue_team_id"),
    redTeamId: read("red_team_id")
  });
  const { data: matchRow } = await supabase.from("matches").select("split_id").eq("id", read("match_id")).maybeSingle();
  const pickStats = await getPickStats(
    matchRow?.split_id ?? null,
    confirmed.filter((row) => row.action === "pick").map((row) => row.champion.key)
  );
  const pool = await buildPublicPool(
    catalog,
    confirmed,
    seriesPlayed.flatMap((game) => [...game.blue, ...game.red])
  );
  return {
    sessionId,
    gameId: read("game_id"),
    gameNumber: read("game_number") ?? 1,
    seriesFormat,
    patch: read("patch"),
    formatName: read("format_name") ?? "Fearless Draft",
    state: read("state"),
    currentStep: read("current_step") ?? 1,
    currentSide: read("current_side"),
    currentAction: read("current_action"),
    currentPhase: read("current_phase"),
    turnExpiresAt: read("turn_expires_at"),
    blue: teamFor(
      "blue",
      read("blue_team_id"),
      read("blue_team_name"),
      read("blue_team_tag"),
      read("blue_logo_bucket"),
      read("blue_logo_path")
    ),
    red: teamFor(
      "red",
      read("red_team_id"),
      read("red_team_name"),
      read("red_team_tag"),
      read("red_logo_bucket"),
      read("red_logo_path")
    ),
    fearlessMode,
    seriesPlayed,
    seriesScore,
    pickStats,
    pool
  };
}

// ../Infernal-League/src/lib/champion-draft/preview.ts
var PREVIEW_GAME_ID = "preview";
var PREVIEW_SESSION_ID = "00000000-0000-0000-0000-000000000000";
var STEPS = [
  ["ban_1", "blue", "ban"],
  ["ban_1", "red", "ban"],
  ["ban_1", "blue", "ban"],
  ["ban_1", "red", "ban"],
  ["ban_1", "blue", "ban"],
  ["ban_1", "red", "ban"],
  ["pick_1", "blue", "pick"],
  ["pick_1", "red", "pick"],
  ["pick_1", "red", "pick"],
  ["pick_1", "blue", "pick"],
  ["pick_1", "blue", "pick"],
  ["pick_1", "red", "pick"],
  ["ban_2", "red", "ban"],
  ["ban_2", "blue", "ban"],
  ["ban_2", "red", "ban"],
  ["ban_2", "blue", "ban"],
  ["pick_2", "red", "pick"],
  ["pick_2", "blue", "pick"],
  ["pick_2", "blue", "pick"],
  ["pick_2", "red", "pick"]
].map(([phase, side, action], index) => ({
  sequence: index + 1,
  phase,
  side,
  action,
  timerSeconds: 30
}));
var CHAMPIONS = [
  "Aatrox",
  "Ahri",
  "LeeSin",
  "Yone",
  "Kaisa",
  "Nautilus",
  "Rumble",
  "Sejuani",
  "Azir",
  "Vi",
  "Taliyah",
  "Varus",
  "Thresh",
  "Viego",
  "Orianna",
  "Jinx",
  "Rakan",
  "Ezreal",
  "Braum",
  "KSante"
];
var HOVERS = ["Zed", "Syndra", "Maokai", "Sylas", "Renekton", "Leona", "Jayce", "Xayah"];
var DISABLED = { key: "Smolder", reason: "Do\u010Dasn\u011B zak\xE1zan\xFD: zn\xE1m\xFD bug" };
var SERIES_GAMES = [
  {
    blue: ["Gnar", "Nidalee", "Corki", "Kalista", "Renata"],
    red: ["Gwen", "MonkeyKing", "Hwei", "Aphelios", "Alistar"]
  },
  {
    blue: ["Jax", "Graves", "Akali", "Lucian", "Nami"],
    red: ["Fiora", "Kindred", "Leblanc", "Draven", "Blitzcrank"]
  },
  {
    blue: ["Camille", "XinZhao", "Ryze", "Zeri", "Lulu"],
    red: ["Ornn", "Khazix", "Vex", "Senna", "TahmKench"]
  },
  {
    blue: ["Kennen", "Lillia", "Akshan", "Samira", "Rell"],
    red: ["Sion", "Poppy", "Galio", "Ashe", "Karma"]
  }
];
var TEAMS = {
  blue: { name: "Demacia", tag: "DEM", logoUrl: "/img/teams/Demacia.png" },
  red: { name: "Bilgewater", tag: "BLG", logoUrl: "/img/teams/Bilgewater.png" }
};
var ROSTERS = {
  blue: [
    { playerId: "blue-top", nick: "Garen\u016Fv Me\u010D", role: "top", slotType: "main" },
    { playerId: "blue-jungle", nick: "Xin", role: "jungle", slotType: "main" },
    { playerId: "blue-mid", nick: "Luxie", role: "mid", slotType: "main" },
    { playerId: "blue-adc", nick: "Lucian", role: "adc", slotType: "main" },
    { playerId: "blue-support", nick: "Galio", role: "support", slotType: "main" }
  ],
  red: [
    { playerId: "red-top", nick: "Gangplank", role: "top", slotType: "main" },
    { playerId: "red-jungle", nick: "Nautil", role: "jungle", slotType: "main" },
    { playerId: "red-mid", nick: "Twisted", role: "mid", slotType: "main" },
    { playerId: "red-adc", nick: "Miss F", role: "adc", slotType: "main" },
    { playerId: "red-support", nick: "Pyke", role: "support", slotType: "main" }
  ]
};
var ASSIGN_ORDER = {
  blue: ["blue-top", "blue-jungle", "blue-mid", "blue-adc", "blue-support"],
  red: ["red-jungle", "red-mid", "red-adc", "red-support", "red-top"]
};
var STAGES = {
  zamceno: {
    state: "scheduled",
    currentStep: 1,
    ready: { blue: false, red: false },
    locked: true
  },
  strana: {
    state: "scheduled",
    currentStep: 1,
    ready: { blue: false, red: false },
    sideChoice: true
  },
  ready: { state: "scheduled", currentStep: 1, ready: { blue: true, red: false } },
  ban: { state: "live", currentStep: 4 },
  pick: { state: "live", currentStep: 9 },
  ban2: { state: "live", currentStep: 14 },
  pick2: { state: "live", currentStep: 19 },
  pauza: { state: "paused", currentStep: 10 },
  prirazeni: { state: "assignment", currentStep: 21, assigned: "partial" },
  hotovo: { state: "completed", currentStep: 21, assigned: "locked" }
};
async function getPreviewDraft(stage, viewerSide, options = {}) {
  const catalog = await getChampionCatalog();
  const roles = await getChampionRoles(catalog);
  const forfeitedSteps = new Set(
    STEPS.filter((step) => step.side === "red" && step.action === "ban").slice(0, Math.min(Math.max(options.penalty ?? 0, 0), 5)).map((step) => step.sequence)
  );
  const baseShape = options.step && STAGES[stage].state === "live" ? { state: "live", currentStep: Math.min(Math.max(options.step, 1), STEPS.length) } : STAGES[stage];
  let currentStep = baseShape.currentStep;
  while (baseShape.state === "live" && forfeitedSteps.has(currentStep)) currentStep += 1;
  const shape = { ...baseShape, currentStep };
  const teams = options.teams ?? TEAMS;
  const live = shape.state === "live";
  const champion = (key) => resolveChampion(catalog, key);
  const gameNumber = Number(options.game ?? "2");
  const seriesPlayed = SERIES_GAMES.slice(0, gameNumber - 1).map((game, index) => ({
    gameNumber: index + 1,
    blue: game.blue.map(champion),
    red: game.red.map(champion)
  }));
  const done = STEPS.filter(
    (step) => step.sequence < shape.currentStep && !forfeitedSteps.has(step.sequence)
  ).map(
    (step) => ({
      sequence: step.sequence,
      side: step.side,
      action: step.action,
      champion: champion(CHAMPIONS[step.sequence - 1]),
      source: "captain"
    })
  );
  const pickStats = Object.fromEntries(
    done.filter((row) => row.action === "pick").map((row) => [row.champion.key, fakeStats(row.champion.key)])
  );
  const currentStepInfo = STEPS.find((step) => step.sequence === shape.currentStep) ?? null;
  const hover = champion(HOVERS[shape.currentStep % HOVERS.length]);
  const lockedSide = (side) => shape.assigned === "locked" || shape.assigned === "partial" && side !== viewerSide;
  const assignmentsFor = (side) => {
    if (!shape.assigned) return [];
    const picks = done.filter((row) => row.side === side && row.action === "pick");
    const count = lockedSide(side) ? picks.length : 3;
    return picks.slice(0, count).map((pick, index) => ({
      playerId: ASSIGN_ORDER[side][index],
      championKey: pick.champion.key
    }));
  };
  const assignments = { blue: assignmentsFor("blue"), red: assignmentsFor("red") };
  const buildSide = (side) => ({
    side,
    teamId: `preview-${side}`,
    name: teams[side].name,
    tag: teams[side].tag,
    logoUrl: teams[side].logoUrl,
    isReady: shape.ready?.[side] ?? true,
    hover: live && currentStepInfo?.side === side ? hover : null,
    bans: done.filter((row) => row.side === side && row.action === "ban"),
    forfeitedBans: [...forfeitedSteps].filter(
      (sequence) => STEPS[sequence - 1].side === side && (shape.state !== "scheduled" && sequence < shape.currentStep)
    ),
    picks: done.filter((row) => row.side === side && row.action === "pick"),
    lineupLocked: lockedSide(side)
  });
  const reasonByKey = new Map(
    done.map((row) => [
      row.champion.key,
      row.action === "ban" ? "U\u017E je v tomhle draftu zabanovan\xFD." : "U\u017E je v tomhle draftu picknut\xFD."
    ])
  );
  reasonByKey.set(DISABLED.key, DISABLED.reason);
  for (const game of seriesPlayed) {
    for (const played of [...game.blue, ...game.red]) {
      reasonByKey.set(played.key, "Fearless: v t\xE9hle s\xE9rii u\u017E byl hran\xFD.");
    }
  }
  const board = {
    sessionId: PREVIEW_SESSION_ID,
    gameId: PREVIEW_GAME_ID,
    matchId: "preview",
    gameNumber,
    seriesFormat: options.seriesFormat ?? (gameNumber > 3 ? "BO5" : "BO3"),
    patch: null,
    formatName: "Fearless Draft",
    fearlessMode: "fearless",
    seriesPlayed,
    pickStats,
    state: shape.state,
    currentStep: shape.currentStep,
    totalSteps: STEPS.length,
    // Odpočet se v náhledu rozbíhá od načtení stránky; po doběhnutí stačí
    // přepnout fázi nebo stránku obnovit.
    turnExpiresAt: live ? new Date(Date.now() + 25e3).toISOString() : null,
    unlockedAt: shape.locked ? null : (/* @__PURE__ */ new Date()).toISOString(),
    unlockAt: null,
    // Zamčený náhled otevře draft „za 45 minut“, ať je vidět odpočet do zápasu.
    matchScheduledAt: shape.locked ? new Date(Date.now() + 45 * 6e4).toISOString() : null,
    sideChoiceTeamId: shape.sideChoice ? `preview-${viewerSide}` : null,
    sidePending: shape.sideChoice ?? false,
    nextGame: null,
    restartCount: 0,
    steps: STEPS,
    currentStepInfo: shape.state === "live" || shape.state === "paused" ? currentStepInfo : null,
    blue: buildSide("blue"),
    red: buildSide("red"),
    viewerSide,
    viewerIsAdmin: false,
    pool: [...catalog.values()].sort((a, b) => a.name.localeCompare(b.name, "cs")).map((entry) => ({
      champion: entry,
      blockedReason: reasonByKey.get(entry.key) ?? null,
      roles: roles.get(entry.key) ?? []
    })),
    rosters: ROSTERS,
    assignments
  };
  const publicPool = await buildPublicPool(
    catalog,
    done,
    seriesPlayed.flatMap((game) => [...game.blue, ...game.red])
  );
  const publicDraft = (withHovers) => {
    const publicTeam = (side) => {
      const team = side === "blue" ? board.blue : board.red;
      const nickById = new Map(ROSTERS[side].map((row) => [row.playerId, row]));
      return {
        side,
        teamId: team.teamId,
        name: team.name,
        tag: team.tag,
        logoUrl: team.logoUrl,
        bans: team.bans,
        forfeitedBans: team.forfeitedBans.length,
        picks: team.picks,
        hover: withHovers ? team.hover : null,
        // Veřejné views pouští sestavu ven až po zamčení.
        lineup: team.lineupLocked ? assignments[side].map((entry) => {
          const player = nickById.get(entry.playerId);
          return {
            playerId: entry.playerId,
            playerNick: player.nick,
            role: player.role,
            champion: champion(entry.championKey)
          };
        }) : [],
        roster: sortByLane(
          ROSTERS[side].map((row) => ({ playerId: row.playerId, nick: row.nick, role: row.role }))
        )
      };
    };
    return {
      sessionId: board.sessionId,
      gameId: board.gameId,
      gameNumber: board.gameNumber,
      seriesFormat: board.seriesFormat,
      patch: board.patch,
      formatName: board.formatName,
      state: board.state,
      currentStep: board.currentStep,
      currentSide: board.currentStepInfo?.side ?? null,
      currentAction: board.currentStepInfo?.action ?? null,
      currentPhase: board.currentStepInfo?.phase ?? null,
      turnExpiresAt: board.turnExpiresAt,
      blue: publicTeam("blue"),
      red: publicTeam("red"),
      fearlessMode: "fearless",
      seriesPlayed,
      // Ukázkové skóre: série je vyrovnaná, blue vede o hru u sudých her.
      seriesScore: board.seriesFormat.toUpperCase() === "BO1" ? null : {
        blue: Math.ceil((board.gameNumber - 1) / 2),
        red: Math.floor((board.gameNumber - 1) / 2)
      },
      pickStats,
      pool: publicPool
    };
  };
  return { board, publicDraft };
}
function fakeStats(key) {
  const seed = [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const picks = seed % 5 === 0 ? 0 : seed % 9 + 1;
  return {
    picks,
    presence: 0.12 + seed * 7 % 60 / 100,
    winrate: picks === 0 ? null : 0.3 + seed * 13 % 45 / 100
  };
}

// ../Infernal-League/src/lib/events/jungle.ts
function readJungleRows(data) {
  return (data ?? []).map((row) => ({
    position: row.position,
    rank: row.rank,
    runOrder: row.run_order,
    registrationId: row.registration_id,
    userId: row.user_id,
    name: row.player_name,
    championKey: row.champion_key,
    champion: null,
    splits: [row.split1_cs, row.split2_cs, row.split3_cs],
    totalCs: row.total_cs,
    state: row.state,
    startedAt: row.started_at
  }));
}

// ../Infernal-League/src/lib/events/jungle-data.ts
async function withChampions(rows) {
  if (!rows.some((row) => row.championKey)) {
    return rows.map((row) => ({ ...row, champion: null }));
  }
  const catalog = await getChampionCatalog();
  return rows.map((row) => ({ ...row, champion: resolveChampion(catalog, row.championKey) }));
}

// ../Infernal-League/src/lib/name-style.ts
var KNOWN = ["staff", "tier_1", "tier_2"];
function toNameStyle(value) {
  return value != null && KNOWN.includes(value) ? value : null;
}

// ../Infernal-League/src/lib/broadcast/match-suggest.ts
var LAST_MATCH_SCENES = /* @__PURE__ */ new Set(["post_game", "interview"]);
function matchPickFor(scene) {
  return LAST_MATCH_SCENES.has(scene) ? "last" : "next";
}
var DONE = ["finished", "forfeit", "cancelled"];
function resolveMatch(matches, production, day, pick, pinnedId) {
  if (pinnedId) {
    const dayOf = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Prague",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });
    const pinned = matches.find(
      (match) => match.id === pinnedId && match.production === production && match.scheduledAt && dayOf.format(new Date(match.scheduledAt)) === day
    );
    const suggestions = suggestMatches(matches, production, day);
    const laterInPlay = pick === "last" && suggestions.last !== pinnedId && matches.some((match) => match.id === suggestions.last && match.inPlay);
    if (pinned && !(pick === "next" && DONE.includes(pinned.status ?? "")) && !laterInPlay) {
      return pinned.id;
    }
    return suggestions[pick];
  }
  return suggestMatches(matches, production, day)[pick];
}
function suggestMatches(matches, production, day) {
  const dayOf = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Prague",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  const today = matches.filter(
    (match) => match.production === production && match.scheduledAt && dayOf.format(new Date(match.scheduledAt)) === day
  ).sort((a, b) => (a.scheduledAt ?? "").localeCompare(b.scheduledAt ?? ""));
  if (today.length === 0) return { next: null, last: null };
  const unfinished = today.filter((match) => !DONE.includes(match.status ?? ""));
  const next = unfinished[0]?.id ?? today.at(-1).id;
  const playing = unfinished.find((match) => match.inPlay);
  const played = today.filter(
    (match) => match.status === "finished" || match.status === "forfeit"
  );
  const last = playing?.id ?? played.at(-1)?.id ?? next;
  return { next, last };
}

// ../Infernal-League/src/lib/format.ts
var LEAGUE_TIMEZONE = "Europe/Prague";
var LOCALE = "cs-CZ";
function fmt(options) {
  return new Intl.DateTimeFormat(LOCALE, { timeZone: LEAGUE_TIMEZONE, ...options });
}
var dayMonth = fmt({ day: "numeric", month: "numeric" });
var dayMonthYear = fmt({ day: "numeric", month: "numeric", year: "numeric" });
var weekdayShort = fmt({ weekday: "short" });
var timeOnly = fmt({ hour: "2-digit", minute: "2-digit" });
var dateTimeExact = fmt({
  day: "numeric",
  month: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit"
});
function formatDate(iso) {
  return dayMonth.format(new Date(iso));
}
function formatTime(iso) {
  return timeOnly.format(new Date(iso));
}
function formatWeekday(iso) {
  const value = weekdayShort.format(new Date(iso)).replace(/\.$/, "");
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// ../Infernal-League/src/lib/admin/ranks.ts
var TIERS = [
  "unranked",
  "iron",
  "bronze",
  "silver",
  "gold",
  "platinum",
  "emerald",
  "diamond",
  "master",
  "grandmaster",
  "challenger"
];
var APEX_TIER_INDEX = TIERS.indexOf("master");
var ROLE_LABELS = {
  top: "Top",
  jungle: "Jungle",
  mid: "Mid",
  adc: "ADC",
  support: "Support",
  fill: "Fill"
};
var ROLES = ["top", "jungle", "mid", "adc", "support", "fill"];

// ../Infernal-League/src/lib/hub/split.ts
var import_react2 = __toESM(require_react());

// ../Infernal-League/src/lib/data/entities.ts
var TEAM_SELECT = "id, name, tag, slug, logo:media_assets ( bucket, path, alt )";
var MATCH_SELECT = `
  id, scheduled_at, format, phase, week, production, status,
  score_a, score_b, winner_team_id, result_type, vod_url, series_vod_url,
  blue_team_id:match_blue_team,
  team_a:teams!matches_team_a_id_fkey ( ${TEAM_SELECT} ),
  team_b:teams!matches_team_b_id_fkey ( ${TEAM_SELECT} )
`;
function toTeamSummary(team) {
  if (!team) return null;
  return {
    id: team.id,
    name: team.name,
    tag: team.tag,
    slug: team.slug,
    logoUrl: teamLogoUrl(team.logo, { width: IMAGE_WIDTH.logo })
  };
}

// ../Infernal-League/src/lib/admin/playoffs-engine.ts
var ROUND_ORDER = ["play_in", "r16", "qf", "sf", "final"];
function qualifyingTeams(format) {
  switch (format) {
    case "top_12":
      return 12;
    case "top_20":
      return 20;
    case "top_24":
      return 24;
  }
}
function formatForTeamCount(teamCount) {
  if (teamCount >= 16 && teamCount <= 20) return "top_12";
  if (teamCount >= 24 && teamCount <= 28) return "top_20";
  if (teamCount === 32) return "top_24";
  return null;
}

// ../Infernal-League/src/lib/hub/name-styles.ts
var import_react = __toESM(require_react());
var getNameStyles = (0, import_react.cache)(async () => {
  const supabase = await createSessionClient();
  const { data } = await supabase.from("hub_name_styles").select("player_id, style");
  const styles = /* @__PURE__ */ new Map();
  for (const row of data ?? []) {
    const style = toNameStyle(row.style);
    if (row.player_id && style) styles.set(row.player_id, style);
  }
  return styles;
});

// ../Infernal-League/src/lib/hub/split.ts
var ROUND_LABELS_CS = {
  play_in: "Play-in",
  r16: "Osmifin\xE1le",
  qf: "\u010Ctvrtfin\xE1le",
  sf: "Semifin\xE1le",
  final: "Fin\xE1le"
};
var getSplitContext = (0, import_react2.cache)(async () => {
  const supabase = await createSessionClient();
  const { data } = await supabase.from("splits").select(
    "id, display_name, phase, team_count, current_week, regular_season_weeks, playoff_format, registration_opens_at, registration_closes_at, draft_at"
  ).eq("is_active", true).eq("environment", "production").eq("is_archived", false).maybeSingle();
  if (!data) return null;
  return {
    id: data.id,
    displayName: data.display_name,
    phase: data.phase,
    teamCount: data.team_count,
    currentWeek: data.current_week,
    regularSeasonWeeks: data.regular_season_weeks ?? 4,
    playoffFormat: data.playoff_format,
    registrationOpensAt: data.registration_opens_at,
    registrationClosesAt: data.registration_closes_at,
    draftAt: data.draft_at
  };
});
var getSplitWeeks = (0, import_react2.cache)(async (splitId) => {
  const supabase = await createSessionClient();
  const { data } = await supabase.rpc("split_weeks", { p_split_id: splitId });
  return (data ?? []).map((row) => ({
    week: row.week,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    isPlayoff: row.is_playoff
  }));
});
var getPublicPairings = (0, import_react2.cache)(async (splitId) => {
  const supabase = await createSessionClient();
  const { data: rows } = await supabase.rpc("hub_regular_pairings", { p_split_id: splitId });
  if (!rows || rows.length === 0) return [];
  const teamIds = [
    ...new Set(rows.flatMap((row) => [row.team_a_id, row.team_b_id]).filter((id) => id != null))
  ];
  const { data: teams } = await supabase.from("teams").select(TEAM_SELECT).in("id", teamIds);
  const teamById = new Map(
    (teams ?? []).map((team) => [team.id, toTeamSummary(team)])
  );
  return rows.map((row) => ({
    id: row.id,
    scheduledAt: null,
    format: row.format,
    phase: "regular",
    week: row.week,
    production: null,
    status: row.status,
    teamA: row.team_a_id ? teamById.get(row.team_a_id) ?? null : null,
    teamB: row.team_b_id ? teamById.get(row.team_b_id) ?? null : null,
    scoreA: 0,
    scoreB: 0,
    winnerTeamId: null,
    resultType: null,
    vodUrl: null,
    blueTeamId: row.blue_team_id,
    pairingOnly: true
  }));
});
function roundsByAdvancement(byRound) {
  const order = /* @__PURE__ */ new Map();
  for (const round of [...ROUND_ORDER].reverse()) {
    for (const series of byRound.get(round) ?? []) {
      if (!order.has(series.slotCode)) order.set(series.slotCode, series.position);
      const base = order.get(series.slotCode) * 2;
      for (const [label, offset] of [
        [series.sideA.sourceLabel, 0],
        [series.sideB.sourceLabel, 1]
      ]) {
        if (label?.startsWith("V\xEDt\u011Bz ")) order.set(label.slice(6), base + offset);
      }
    }
  }
  return ROUND_ORDER.flatMap((round) => {
    const series = byRound.get(round);
    return series ? [
      {
        round,
        label: ROUND_LABELS_CS[round],
        series: series.sort(
          (a, b) => (order.get(a.slotCode) ?? a.position) - (order.get(b.slotCode) ?? b.position)
        )
      }
    ] : [];
  });
}
function sourceLabel(slot, seed) {
  if (slot) return `V\xEDt\u011Bz ${slot}`;
  if (seed) return `Seed ${seed}`;
  return null;
}
function groupRounds(rows, logos) {
  const byRound = /* @__PURE__ */ new Map();
  for (const raw of rows) {
    const round = raw.round;
    const series = {
      id: raw.id,
      round,
      slotCode: raw.slot_code,
      position: raw.position,
      format: raw.format,
      matchId: raw.match_id,
      scheduledAt: raw.scheduled_at,
      status: raw.match_status,
      resultType: raw.result_type,
      sideA: {
        teamId: raw.team_a_id,
        name: raw.team_a_name,
        tag: raw.team_a_tag,
        seed: raw.team_a_seed,
        logoUrl: raw.team_a_id && logos.get(raw.team_a_id) || null,
        sourceLabel: sourceLabel(raw.source_a_slot, raw.source_a_seed),
        score: raw.score_a ?? 0,
        isWinner: Boolean(raw.winner_team_id && raw.winner_team_id === raw.team_a_id)
      },
      sideB: {
        teamId: raw.team_b_id,
        name: raw.team_b_name,
        tag: raw.team_b_tag,
        seed: raw.team_b_seed,
        logoUrl: raw.team_b_id && logos.get(raw.team_b_id) || null,
        sourceLabel: sourceLabel(raw.source_b_slot, raw.source_b_seed),
        score: raw.score_b ?? 0,
        isWinner: Boolean(raw.winner_team_id && raw.winner_team_id === raw.team_b_id)
      }
    };
    const bucket = byRound.get(round);
    if (bucket) bucket.push(series);
    else byRound.set(round, [series]);
  }
  return roundsByAdvancement(byRound);
}

// ../Infernal-League/src/lib/hub/animated-splash.ts
var BUCKET = "splash-animated";
function animatedSplashPosterUrl(posterPath, width) {
  const url = animatedSplashUrl(posterPath);
  return url ? optimizedImageUrl(url, width) : null;
}
function animatedSplashUrl(storagePath) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/${BUCKET}/${storagePath}`;
}

// ../Infernal-League/src/lib/riot/splash-url.ts
var DDRAGON2 = "https://ddragon.leagueoflegends.com";
function splashUrl(champion, skin = 0) {
  return `${DDRAGON2}/cdn/img/champion/splash/${champion}_${skin}.jpg`;
}

// ../Infernal-League/src/lib/draft/looks.ts
async function loadPlayerLooks(client, playerIds) {
  const ids = [...new Set(playerIds.filter(Boolean))];
  const looks = /* @__PURE__ */ new Map();
  if (ids.length === 0) return looks;
  for (let start = 0; start < ids.length; start += 150) {
    const batch = ids.slice(start, start + 150);
    const [{ data }, { data: players }] = await Promise.all([
      client.from("hub_player_directory").select("player_id, avatar_url, rank_tier").in("player_id", batch),
      client.from("players").select("id, profile_id").in("id", batch)
    ]);
    const profileIds = (players ?? []).flatMap((row) => row.profile_id ? [row.profile_id] : []);
    const { data: profiles } = profileIds.length ? await client.from("profiles").select("id, background_champion, background_skin, background_video").in("id", profileIds) : { data: [] };
    const slugs = (profiles ?? []).flatMap(
      (row) => row.background_video ? [row.background_video] : []
    );
    const { data: animated } = slugs.length ? await client.from("hub_animated_splashes").select("slug, storage_path, poster_path").in("slug", slugs) : { data: [] };
    const animatedBy = new Map((animated ?? []).map((row) => [row.slug, row]));
    const profileBy = new Map((profiles ?? []).map((row) => [row.id, row]));
    const profileOf = new Map(
      (players ?? []).map((row) => [row.id, row.profile_id ? profileBy.get(row.profile_id) : void 0])
    );
    for (const row of data ?? []) {
      if (!row.player_id) continue;
      const profile = profileOf.get(row.player_id);
      const video = profile?.background_video ? animatedBy.get(profile.background_video) : void 0;
      looks.set(row.player_id, {
        avatarUrl: row.avatar_url,
        rankTier: row.rank_tier ? row.rank_tier.toLowerCase() : null,
        backgroundVideo: video?.storage_path ? animatedSplashUrl(video.storage_path) : null,
        backgroundUrl: video?.poster_path ? animatedSplashPosterUrl(video.poster_path, 640) : profile?.background_champion ? splashUrl(profile.background_champion, profile.background_skin ?? 0) : null
      });
    }
  }
  return looks;
}
var RANK_ICONS = /* @__PURE__ */ new Set([
  "iron",
  "bronze",
  "silver",
  "gold",
  "platinum",
  "emerald",
  "diamond",
  "master",
  "grandmaster",
  "challenger"
]);
function rankIcon(tier) {
  return tier && RANK_ICONS.has(tier) ? `/img/ranks/${tier}.png` : null;
}

// ../Infernal-League/src/lib/broadcast/slideshow-catalog.ts
var SLIDE_METRICS = {
  player_stats: [
    { key: "kda", label: "Nejlep\u0161\xED KDA", column: "kda", format: "decimal2", minGames: 3 },
    { key: "kills", label: "Nejv\xEDc zabit\xED", column: "kills", format: "int", unit: "K" },
    {
      key: "cs_per_min",
      label: "Nejv\xEDc CS za minutu",
      column: "cs_per_min",
      format: "decimal1",
      minGames: 3
    },
    { key: "vision_score", label: "Nejlep\u0161\xED vision score", column: "vision_score", format: "int" },
    { key: "mvps", label: "Nejv\xEDc MVP", column: "mvps", format: "int" },
    { key: "pentakills", label: "Nejv\xEDc pentakill\u016F", column: "pentakills", format: "int" },
    { key: "first_bloods", label: "Nejv\xEDc first blood\u016F", column: "first_bloods", format: "int" }
  ],
  team_stats: [
    { key: "wins", label: "Nejv\xEDc v\xFDher", column: "wins", format: "int", unit: "V" },
    {
      key: "avg_win_duration_seconds",
      label: "Nejrychlej\u0161\xED v\xFDhry",
      column: "avg_win_duration_seconds",
      format: "duration",
      ascending: true
    },
    { key: "avg_kills", label: "Nejv\xEDc zabit\xED na hru", column: "avg_kills", format: "decimal1" },
    {
      key: "avg_game_duration_seconds",
      label: "Nejdel\u0161\xED z\xE1pasy",
      column: "avg_game_duration_seconds",
      format: "duration"
    }
  ],
  champion_stats: [
    { key: "presence", label: "Nejvy\u0161\u0161\xED presence", column: "presence", format: "percent" },
    { key: "picks", label: "Nej\u010Dast\u011Bji pickovan\xED", column: "picks", format: "int", unit: "\xD7" },
    { key: "bans", label: "Nej\u010Dast\u011Bji banovan\xED", column: "bans", format: "int", unit: "\xD7" },
    { key: "wins", label: "Nejv\xEDc v\xFDher", column: "wins", format: "int", unit: "V" }
  ]
};
var SLIDE_KIND_LABELS = {
  standings: "Tabulka",
  player_stats: "Hr\xE1\u010Di",
  team_stats: "T\xFDmy",
  champion_stats: "Championi",
  image: "Obr\xE1zek"
};
function findMetric(kind, key) {
  if (kind === "standings" || kind === "image" || !key) return null;
  return SLIDE_METRICS[kind].find((metric) => metric.key === key) ?? null;
}
function formatMetricValue(value, metric) {
  if (value === null || Number.isNaN(value)) return "\u2014";
  switch (metric.format) {
    case "decimal1":
      return value.toFixed(1);
    case "decimal2":
      return value.toFixed(2);
    case "percent":
      return `${Math.round(value)} %`;
    case "duration": {
      const total = Math.round(value);
      return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
    }
    default:
      return String(Math.round(value));
  }
}

// ../Infernal-League/src/lib/broadcast/slideshow.ts
var TEAMS_PER_SLIDE = 8;
var STAT_ROWS = 5;
function directSlots(format) {
  switch (format) {
    case "top_12":
      return 4;
    case "top_20":
      return 12;
    case "top_24":
      return 8;
  }
}
function playoffZones(format, teamCount) {
  const resolved = format ?? (teamCount ? formatForTeamCount(teamCount) : null);
  if (!resolved) return null;
  return { direct: directSlots(resolved), qualifying: qualifyingTeams(resolved) };
}
var DEFAULT_INTERVAL = 12;
async function loadSlideshow(supabase, splitId, standings, zones) {
  const [{ data: rows }, { data: setting }] = await Promise.all([
    supabase.from("broadcast_slideshow_slides").select("id, kind, metric, bucket, path, label, sort_order").eq("is_enabled", true).order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
    supabase.from("site_settings").select("value").eq("key", "broadcast.slideshow_interval_seconds").maybeSingle()
  ]);
  const parsed = Number(setting?.value);
  const intervalSeconds = Number.isFinite(parsed) && parsed >= 3 ? Math.round(parsed) : DEFAULT_INTERVAL;
  const slides = [];
  const bracket = splitId ? await bracketRounds(supabase, splitId, standings) : null;
  for (const row of rows ?? []) {
    if (row.kind === "standings") {
      if (bracket) {
        slides.push({
          id: `${row.id}-bracket`,
          kind: "bracket",
          title: "Playoff",
          rounds: bracket.rounds
        });
        if (bracket.final && splitId) {
          const roster = await championRoster(bracket.final.winner.teamId);
          slides.push(championSlide(`${row.id}-champion`, bracket.final, roster));
        }
      } else {
        slides.push(...standingsSlides(row.id, row.label, standings, zones));
      }
      continue;
    }
    if (row.kind === "image") {
      if (!row.bucket || !row.path) continue;
      const url = assetUrl({ bucket: row.bucket, path: row.path, alt: null }, { width: IMAGE_WIDTH.hero });
      if (!url) continue;
      slides.push({ id: row.id, kind: "image", title: row.label, url });
      continue;
    }
    const stats = await statsSlide(supabase, row, splitId);
    if (stats) slides.push(stats);
  }
  return { slides, intervalSeconds };
}
async function bracketRounds(supabase, splitId, standings) {
  const { data } = await supabase.from("playoff_series_overview").select("*").eq("split_id", splitId).order("position", { ascending: true });
  if (!data || data.length === 0) return null;
  const logos = new Map(
    standings.flatMap((row) => row.team.logoUrl ? [[row.team.id, row.team.logoUrl]] : [])
  );
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: LEAGUE_TIMEZONE }).format(/* @__PURE__ */ new Date());
  const dayOf = (iso) => new Intl.DateTimeFormat("en-CA", { timeZone: LEAGUE_TIMEZONE }).format(new Date(iso));
  const grouped = groupRounds(data, logos);
  const rounds = grouped.map((round) => ({
    round: round.round,
    label: round.label,
    series: round.series.map((series) => {
      const decided = series.sideA.isWinner || series.sideB.isWinner;
      const live = series.status === "live";
      const side = (s) => ({
        name: s.name ?? s.sourceLabel ?? "TBD",
        tbd: !s.teamId,
        seed: s.seed,
        logoUrl: s.logoUrl,
        score: s.score,
        winner: s.isWinner
      });
      return {
        id: series.id,
        slot: series.slotCode,
        format: series.format,
        when: series.scheduledAt ? `${formatWeekday(series.scheduledAt)} ${formatDate(series.scheduledAt)} \xB7 ${formatTime(series.scheduledAt)}` : null,
        today: !decided && Boolean(series.scheduledAt && dayOf(series.scheduledAt) === today),
        live,
        started: live || decided || series.sideA.score + series.sideB.score > 0,
        sides: [side(series.sideA), side(series.sideB)]
      };
    })
  }));
  return { rounds, final: decidedFinal(grouped.find((round) => round.round === "final")?.series) };
}
function decidedFinal(series) {
  if (!series || series.length !== 1) return null;
  const [final] = series;
  if (!isBroadcastDay(final.scheduledAt)) return null;
  const winner = final.sideA.isWinner ? final.sideA : final.sideB.isWinner ? final.sideB : null;
  if (!winner || !winner.teamId || !winner.name) return null;
  return { winner: { ...winner, teamId: winner.teamId, name: winner.name } };
}
var BROADCAST_DAY_ENDS_HOUR = 6;
function isBroadcastDay(iso) {
  if (!iso) return false;
  const day = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: LEAGUE_TIMEZONE }).format(date);
  const shifted = new Date(Date.now() - BROADCAST_DAY_ENDS_HOUR * 60 * 60 * 1e3);
  return day(new Date(iso)) === day(shifted);
}
async function championRoster(teamId) {
  const service = createServiceClient();
  const { data: members } = await service.from("team_members").select("player_id, role, is_captain, price").eq("team_id", teamId).is("left_at", null);
  if (!members || members.length === 0) return [];
  const ids = members.map((member) => member.player_id);
  const [{ data: directory }, { data: styleRows }, looks] = await Promise.all([
    service.from("hub_player_directory").select("player_id, nick").in("player_id", ids),
    service.from("hub_name_styles").select("player_id, style").in("player_id", ids),
    loadPlayerLooks(service, ids)
  ]);
  const nicks = new Map((directory ?? []).map((row) => [row.player_id, row.nick]));
  const styles = new Map((styleRows ?? []).map((row) => [row.player_id, toNameStyle(row.style)]));
  return [...members].sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role)).map((member) => {
    const look = looks.get(member.player_id);
    return {
      playerId: member.player_id,
      nick: nicks.get(member.player_id) ?? "\u2014",
      nameStyle: styles.get(member.player_id) ?? null,
      avatarUrl: look?.avatarUrl ?? null,
      role: member.role,
      roleLabel: ROLE_LABELS[member.role] ?? member.role,
      rankTier: look?.rankTier ?? null,
      rankIcon: rankIcon(look?.rankTier ?? null),
      price: member.price,
      isCaptain: member.is_captain
    };
  });
}
async function loadChampion(supabase, splitId) {
  const { data } = await supabase.from("playoff_series_overview").select("*").eq("split_id", splitId).eq("round", "final");
  const final = decidedFinal(groupRounds(data ?? [], /* @__PURE__ */ new Map())[0]?.series);
  if (!final) return null;
  const [{ data: team }, roster] = await Promise.all([
    supabase.from("teams").select("logo:media_assets ( bucket, path, alt )").eq("id", final.winner.teamId).maybeSingle(),
    championRoster(final.winner.teamId)
  ]);
  const logo = team?.logo;
  return {
    team: { id: final.winner.teamId, name: final.winner.name, logoUrl: logo ? assetUrl(logo, { width: IMAGE_WIDTH.logo }) : null },
    roster
  };
}
function championSlide(id, final, roster) {
  return {
    id,
    kind: "champion",
    title: "V\xEDt\u011Bz splitu",
    team: { id: final.winner.teamId, name: final.winner.name, logoUrl: final.winner.logoUrl },
    roster
  };
}
function standingsSlides(id, label, standings, zones) {
  if (standings.length === 0) return [];
  const pages = Math.ceil(standings.length / TEAMS_PER_SLIDE);
  return Array.from({ length: pages }, (_, page) => {
    const rows = standings.slice(page * TEAMS_PER_SLIDE, (page + 1) * TEAMS_PER_SLIDE);
    const base = label ?? SLIDE_KIND_LABELS.standings;
    return {
      // Stránky jednoho řádku musí mít různý klíč, jinak by je React při
      // přetáčení považoval za tentýž obraz a nepřehrál přechod.
      id: `${id}-${page}`,
      kind: "standings",
      // Pořadí stránky se do nadpisu píše jen tehdy, když je stránek víc.
      title: pages > 1 ? `${base} \xB7 ${rows[0].rank}\u2013${rows[rows.length - 1].rank}` : base,
      rows,
      zones
    };
  });
}
async function statsSlide(supabase, row, splitId) {
  if (!splitId) return null;
  const metric = findMetric(row.kind, row.metric);
  if (!metric) return null;
  const base = row.kind === "player_stats" ? supabase.from("broadcast_player_stats").select("*") : row.kind === "team_stats" ? supabase.from("broadcast_team_stats").select("*") : supabase.from("broadcast_champion_stats").select("*");
  let query = base.eq("split_id", splitId).not(metric.column, "is", null).order(metric.column, { ascending: metric.ascending ?? false }).limit(STAT_ROWS);
  if (metric.minGames) query = query.gte("games", metric.minGames);
  const { data } = await query;
  const list = data ?? [];
  if (list.length === 0) return null;
  const catalog = row.kind === "champion_stats" ? await getChampionCatalog() : null;
  return {
    id: row.id,
    kind: "stats",
    title: row.label ?? metric.label,
    rows: list.map((item, index) => ({
      rank: index + 1,
      name: statName(row.kind, item, catalog),
      isNick: row.kind === "player_stats",
      detail: statDetail(row.kind, item),
      value: formatMetricValue(numeric(item[metric.column]), metric)
    }))
  };
}
function statName(kind, item, catalog) {
  if (kind === "player_stats") return String(item.nick ?? "\u2014");
  if (kind === "team_stats") return String(item.team_name ?? "\u2014");
  const key = item.champion_key == null ? null : String(item.champion_key);
  if (!key) return "\u2014";
  return catalog && resolveChampion(catalog, key)?.name || key;
}
function statDetail(kind, item) {
  if (kind === "player_stats") {
    const team = item.team_tag ?? item.team_name;
    return team ? String(team) : null;
  }
  if (kind === "team_stats") return item.team_tag ? String(item.team_tag) : null;
  return item.games_pool ? `${item.games_pool} her` : null;
}
function numeric(value) {
  if (value === null || value === void 0) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

// ../Infernal-League/src/lib/broadcast/scene-data.ts
var ACTIVE_SPLIT_CACHE_TAG = "scene-active-split";
var cachedActiveSplit = unstable_cache(
  async () => {
    const { data, error } = await createPublicClient().from("splits").select("id, display_name, playoff_format").eq("is_active", true).eq("is_archived", false).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  },
  ["scene-active-split"],
  { revalidate: 60, tags: [ACTIVE_SPLIT_CACHE_TAG] }
);
var TEAM_FIELDS = "id, name, tag, logo:media_assets ( bucket, path, alt )";
function toTeam(row) {
  if (!row) return { id: "", name: "TBD", tag: null, logoUrl: null };
  return {
    id: row.id,
    name: row.name,
    tag: row.tag,
    logoUrl: row.logo ? assetUrl(row.logo, { width: IMAGE_WIDTH.logo }) : null
  };
}
async function loadSceneData(scene, context, production, options = {}) {
  const demo = options.demo ?? false;
  const supabase = demo ? await createSessionClient() : createPublicClient();
  const ctx = readContext(context);
  const warnings = [];
  const needsMatch = ["match_intro", "post_game"];
  const DRAFT_SCENES = ["champion_draft"];
  const CASTER_SCENES = ["casters", "interview", "champion_draft"];
  const splitPromise = demo ? supabase.from("splits").select("id, display_name, playoff_format").eq("environment", "test").eq("is_archived", false).order("created_at", { ascending: false }).limit(1).maybeSingle() : cachedActiveSplit().then(
    (data2) => ({ data: data2 }),
    () => ({ data: null })
  );
  const matchIdPromise = needsMatch.includes(scene) ? autoMatchId(supabase, ctx.day, production, matchPickFor(scene), ctx.matchId) : Promise.resolve(null);
  const matchPromise = matchIdPromise.then(
    (id) => id ? loadMatch(supabase, id, production) : null
  );
  const draftOptions = { withHovers: true, client: supabase };
  const draftPromise = DRAFT_SCENES.includes(scene) ? ctx.gameId ? getPublicDraftByGame(ctx.gameId, draftOptions) : autoDraftGameId(supabase, ctx.day, production).then(
    (gameId) => gameId ? getPublicDraftByGame(gameId, draftOptions) : getPublicDraftForProduction(production, draftOptions)
  ) : scene === "match_intro" && !demo ? matchIdPromise.then(async (matchId) => {
    const gameId = ctx.gameId ?? (matchId ? await introDraftGameId(supabase, matchId) : null);
    return gameId ? getPublicDraftByGame(gameId, { client: supabase }) : null;
  }) : null;
  const isEvent = Boolean(options.eventId);
  const standingsPromise = !isEvent && (scene === "standings" || scene === "waiting") ? splitPromise.then(
    ({ data: split2 }) => split2 ? loadStandings(supabase, split2.id) : null
  ) : null;
  const schedulePromise = !isEvent && scene === "waiting" ? loadSchedule(supabase, ctx.day, production) : null;
  const supportersPromise = scene === "ending" ? loadSupporters(supabase) : null;
  const castersPromise = !isEvent && CASTER_SCENES.includes(scene) ? loadCasters(supabase, production) : null;
  const interviewIds = [ctx.player1, ctx.player2].filter((id) => Boolean(id));
  const interviewPromise = !isEvent && scene === "interview" && interviewIds.length > 0 ? loadInterviewPlayers(supabase, interviewIds) : null;
  const gamePromise = scene === "post_game" ? matchIdPromise.then((id) => id ? loadGameStats(supabase, id, ctx.gameId) : null) : null;
  const [{ data: split }, match, draft, standings, schedule, supporters, game, casters, interviewPlayers] = await Promise.all([
    splitPromise,
    matchPromise,
    draftPromise,
    standingsPromise,
    schedulePromise,
    supportersPromise,
    gamePromise,
    castersPromise,
    interviewPromise
  ]);
  const data = {
    warnings,
    splitName: split?.display_name ?? null,
    match: match ?? null,
    standings: standings ?? [],
    schedule: schedule ?? [],
    supporters: supporters ?? [],
    event: null,
    eventStandings: [],
    eventLobbies: [],
    jungleRows: [],
    jungleLive: null,
    eventRound: null,
    countdownTo: null,
    slides: [],
    slideshowInterval: 12,
    zones: playoffZones(
      split?.playoff_format ?? null,
      standings?.length ?? null
    ),
    headline: ctx.headline,
    subline: ctx.subline,
    draft: draft ?? null,
    focusTeamId: ctx.teamId,
    game: game ?? null,
    casters: casters ?? [],
    interviewPlayers: withInterviewRoles(interviewPlayers ?? [], ctx),
    eventPlayers: [],
    prediction: null,
    champion: null
  };
  if (options.eventId) {
    data.event = await loadEvent(supabase, options.eventId);
    data.countdownTo = options.countdownOverride ?? data.event?.startsAt ?? null;
    if (scene === "lobbies") {
      const round = await loadEventLobbies(supabase, options.eventId);
      data.eventRound = round.round;
      data.eventLobbies = round.lobbies;
      if (round.lobbies.length === 0) {
        warnings.push("Event nem\xE1 potvrzen\xE9 rozlosov\xE1n\xED \u2014 lobby se nemaj\xED z \u010Deho vz\xEDt.");
      }
    }
    if (scene === "standings" && data.event && data.event.template !== "jungle_clear") {
      data.eventStandings = await loadEventStandings(
        supabase,
        options.eventId,
        data.event.totalRounds
      );
      if (data.eventStandings.length === 0) {
        warnings.push("Tabulka eventu je zat\xEDm pr\xE1zdn\xE1.");
      }
    }
    if (data.event?.template === "jungle_clear") {
      if (scene === "standings") {
        const { data: rows } = await supabase.rpc("event_jungle_standings", {
          p_event_id: options.eventId
        });
        data.jungleRows = await withChampions(readJungleRows(rows));
        if (data.jungleRows.length === 0) {
          warnings.push("Tabulka vznikne losem ve Spr\xE1v\u011B eventu.");
        }
      }
      if (scene === "ingame") {
        const { data: live } = await supabase.rpc("broadcast_jungle_live", {
          p_event_id: options.eventId
        });
        data.jungleLive = live ?? null;
        const people = [data.jungleLive?.current, data.jungleLive?.leader].filter(
          (person) => Boolean(person)
        );
        const resolved = await withChampions(
          people.map((person) => ({ championKey: person.champion_key }))
        );
        people.forEach((person, index) => {
          person.champion = resolved[index].champion;
        });
        if (!data.jungleLive || data.jungleLive.total === 0) {
          warnings.push("Panel se rozb\u011Bhne po losu ve Spr\xE1v\u011B eventu.");
        }
      }
      if (!["standings", "ingame", "casters", "interview", "ending"].includes(scene)) {
        const { data: players } = await supabase.rpc("broadcast_event_registered_players", {
          p_event_id: options.eventId
        });
        data.eventPlayers = (players ?? []).map((row) => ({
          id: row.registration_id,
          nick: row.nick,
          avatarUrl: row.avatar_url
        }));
      }
      if (scene === "casters" || scene === "interview") {
        data.casters = await loadCasters(supabase, production);
        if (data.casters.length === 0) {
          warnings.push("Produkce nem\xE1 na dne\u0161ek p\u0159i\u0159azen\xE9 castery.");
        }
      }
      if (scene === "interview") {
        data.interviewPlayers = interviewIds.length > 0 ? withInterviewRoles(
          await loadEventInterviewPlayers(supabase, options.eventId, interviewIds),
          ctx
        ) : [];
        if (data.interviewPlayers.length === 0) {
          warnings.push("Vyber hr\xE1\u010De na rozhovor v panelu Rozhovor.");
        }
      }
    }
    return data;
  }
  if (scene === "ending" && !isEvent && split) {
    data.champion = await loadChampion(supabase, split.id);
  }
  if (scene === "waiting") {
    data.countdownTo = await resolveCountdown(
      supabase,
      data.schedule,
      options.countdownOverride ?? null
    );
    const slideshow = await loadSlideshow(
      supabase,
      split?.id ?? null,
      data.standings,
      data.zones
    );
    data.slides = slideshow.slides;
    data.slideshowInterval = slideshow.intervalSeconds;
  }
  if (CASTER_SCENES.includes(scene) && data.casters.length === 0) {
    warnings.push("Produkce nem\xE1 na dne\u0161ek p\u0159i\u0159azen\xE9 castery.");
  }
  if (scene === "interview" && data.interviewPlayers.length === 0) {
    warnings.push(
      interviewIds.length === 0 ? "Vyber hr\xE1\u010De na rozhovor." : "Vybran\xED hr\xE1\u010Di nejsou v soupisce \u017E\xE1dn\xE9ho t\xFDmu."
    );
  }
  if (needsMatch.includes(scene) && !data.match) {
    warnings.push(
      ctx.matchId ? "Vybran\xFD z\xE1pas se nepoda\u0159ilo na\u010D\xEDst." : "Na dne\u0161ek nem\xE1 produkce \u017E\xE1dn\xFD zve\u0159ejn\u011Bn\xFD z\xE1pas \u2014 vyber ho ve studiu."
    );
  }
  if (demo && DRAFT_SCENES.includes(scene) && !data.draft) {
    data.draft = await loadDemoDraft(supabase, split?.id ?? null, ctx.matchId, production);
    warnings.push("Zku\u0161ebn\xED draft \u2014 picky a bany jsou vymy\u0161len\xE9.");
  } else if (DRAFT_SCENES.includes(scene) && !data.draft) {
    warnings.push("Pro tuhle sc\xE9nu nen\xED otev\u0159en\xFD Champion Draft.");
  }
  if (scene === "match_intro" && data.match) {
    if (demo) {
      data.draft = await loadDemoDraft(supabase, split?.id ?? null, data.match.id, production, "hotovo");
      warnings.push("Zku\u0161ebn\xED sestavy \u2014 championi jsou vymy\u0161len\xED.");
    } else if (data.draft && [data.draft.blue, data.draft.red].some((team) => team.picks.length > 0 && team.lineup.length === 0)) {
      warnings.push("Kapit\xE1ni je\u0161t\u011B nepotvrdili p\u0159i\u0159azen\xED champion\u016F \u2014 karty jsou bez champion\u016F.");
    }
  }
  if (DRAFT_SCENES.includes(scene) && production === TWITCH_PRODUCTION && data.draft && !demo) {
    data.prediction = await loadPrediction(supabase, data.draft);
  }
  if (scene === "standings" && standings !== null && standings.length === 0) {
    warnings.push("Tabulka je zat\xEDm pr\xE1zdn\xE1.");
  }
  return data;
}
async function loadDemoDraft(supabase, splitId, matchId, production, stage = "pick") {
  let id = matchId;
  if (!id && splitId) {
    const { data } = await supabase.from("matches").select("id").eq("split_id", splitId).eq("production", production).eq("is_published", true).order("scheduled_at", { ascending: false }).limit(1).maybeSingle();
    id = data?.id ?? null;
  }
  const match = id ? await loadMatch(supabase, id, production) : null;
  if (!match) {
    const { publicDraft: publicDraft2 } = await getPreviewDraft(stage, "blue");
    return publicDraft2(true);
  }
  const [blue, red] = match.blueTeamId === match.teamB.id ? [match.teamB, match.teamA] : [match.teamA, match.teamB];
  const { publicDraft } = await getPreviewDraft(stage, "blue", {
    teams: { blue, red },
    seriesFormat: match.format
  });
  return publicDraft(true);
}
var ROLE_ORDER = ["top", "jungle", "mid", "adc", "support", "fill"];
async function loadGameStats(supabase, matchId, gameId) {
  if (!matchId && !gameId) return null;
  let gamesQuery = supabase.from("games").select("id, game_number, duration_seconds, blue_team_id, red_team_id, winner_team_id").eq("status", "confirmed").order("game_number", { ascending: false });
  if (matchId) gamesQuery = gamesQuery.eq("match_id", matchId);
  if (gameId) gamesQuery = gamesQuery.eq("id", gameId);
  const { data: games } = await gamesQuery;
  if (!games?.length) return null;
  const { data: rows } = await supabase.from("game_players").select(
    `game_id, player_id, team_id, role, champion_key, kills, deaths, assists,
       gold, cs, vision_score`
  ).in(
    "game_id",
    games.map((row) => row.id)
  );
  const game = games.find((row) => (rows ?? []).some((player) => player.game_id === row.id));
  if (!game || !game.blue_team_id || !game.red_team_id) return null;
  const [{ data: draftRows }, { data: goldRows }, { data: teamRows }, catalog, nickById] = await Promise.all([
    supabase.from("game_draft").select("team_id, action, order_index, champion_key").eq("game_id", game.id).order("order_index", { ascending: true }),
    supabase.from("game_gold_timeline").select("game_time, blue_gold, red_gold").eq("game_id", game.id).order("game_time", { ascending: true }),
    supabase.from("teams").select(TEAM_FIELDS).in("id", [game.blue_team_id, game.red_team_id]),
    getChampionCatalog(),
    loadPlayerNicks(
      supabase,
      (rows ?? []).filter((row) => row.game_id === game.id).map((row) => row.player_id)
    )
  ]);
  const teamById = new Map(
    (teamRows ?? []).map((row) => [row.id, toTeam(row)])
  );
  const side = (teamId, sideName) => {
    const players = (rows ?? []).filter((row) => row.game_id === game.id && row.team_id === teamId).sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role)).map((row) => ({
      playerId: row.player_id,
      nick: nickById.get(row.player_id) ?? "Nezn\xE1m\xFD hr\xE1\u010D",
      role: row.role,
      champion: resolveChampion(catalog, row.champion_key),
      kills: row.kills,
      deaths: row.deaths,
      assists: row.assists,
      gold: row.gold,
      cs: row.cs,
      vision: row.vision_score
    }));
    const draftOf = (action) => (draftRows ?? []).filter((row) => row.team_id === teamId && row.action === action && row.champion_key).map((row) => resolveChampion(catalog, row.champion_key));
    return {
      team: teamById.get(teamId) ?? { id: teamId, name: "TBD", tag: null, logoUrl: null },
      side: sideName,
      won: game.winner_team_id === teamId,
      players,
      bans: draftOf("ban"),
      picks: draftOf("pick")
    };
  };
  return {
    gameNumber: game.game_number,
    durationSeconds: game.duration_seconds,
    blue: side(game.blue_team_id, "blue"),
    red: side(game.red_team_id, "red"),
    goldDiff: (goldRows ?? []).map((row) => ({
      t: row.game_time,
      diff: row.blue_gold - row.red_gold
    }))
  };
}
async function loadMatch(supabase, matchId, production) {
  const { data } = await supabase.from("matches").select(
    `id, scheduled_at, format, production, score_a, score_b, status, mvp_player_id,
       team_a:teams!matches_team_a_id_fkey ( ${TEAM_FIELDS} ),
       team_b:teams!matches_team_b_id_fkey ( ${TEAM_FIELDS} )`
  ).eq("id", matchId).eq("is_published", true).maybeSingle();
  if (!data) return null;
  const row = data;
  const [side, casters, mvp] = await Promise.all([
    supabase.from("match_side_selection").select("actual_blue_team_id").eq("match_id", matchId).maybeSingle(),
    loadCasterNames(supabase, production),
    row.mvp_player_id ? loadPlayerNicks(supabase, [row.mvp_player_id]) : Promise.resolve(/* @__PURE__ */ new Map())
  ]);
  return {
    id: row.id,
    scheduledAt: row.scheduled_at,
    format: row.format,
    production: row.production,
    scoreA: row.score_a,
    scoreB: row.score_b,
    status: row.status,
    teamA: toTeam(row.team_a),
    teamB: toTeam(row.team_b),
    caster1: casters[0],
    caster2: casters[1],
    blueTeamId: side.data?.actual_blue_team_id ?? null,
    mvpNick: row.mvp_player_id && mvp.get(row.mvp_player_id) || null
  };
}
async function loadPlayerNicks(supabase, playerIds) {
  if (playerIds.length === 0) return /* @__PURE__ */ new Map();
  const { data } = await supabase.rpc("broadcast_player_nicks", {
    p_player_ids: [...new Set(playerIds)]
  });
  return new Map((data ?? []).map((row) => [row.player_id, row.nick]));
}
async function loadCasterNames(supabase, production) {
  const { data } = await supabase.rpc("broadcast_caster_names", {
    p_production: production
  });
  const bySlot = new Map((data ?? []).map((row) => [row.slot, row.name]));
  return [bySlot.get(1) ?? null, bySlot.get(2) ?? null];
}
async function loadStandings(supabase, splitId) {
  const { data } = await supabase.from("team_standings").select("team_id, team_name, team_tag, team_logo_asset_id, wins, losses, points, form, position").eq("split_id", splitId).order("position", { ascending: true });
  const { data: splitTeams } = await supabase.from("teams").select("id, name, tag, logo_asset_id, status, seed").eq("split_id", splitId).neq("status", "withdrawn").order("seed", { ascending: true, nullsFirst: false }).order("name", { ascending: true });
  const ranked = new Set((data ?? []).map((row) => row.team_id));
  const rows = [
    ...data ?? [],
    ...(splitTeams ?? []).filter((team) => !ranked.has(team.id)).map((team) => ({
      team_id: team.id,
      team_name: team.name,
      team_tag: team.tag,
      team_logo_asset_id: team.logo_asset_id,
      wins: 0,
      losses: 0,
      points: 0,
      form: [],
      position: null
    }))
  ];
  const assetIds = rows.map((row) => row.team_logo_asset_id).filter((id) => Boolean(id));
  const { data: assets } = assetIds.length ? await supabase.from("media_assets").select("id, bucket, path, alt").in("id", assetIds) : { data: [] };
  const logoById = new Map(
    (assets ?? []).map((asset) => [asset.id, assetUrl(asset, { width: IMAGE_WIDTH.logo })])
  );
  return rows.map((row, index) => ({
    rank: row.position ?? index + 1,
    team: {
      id: row.team_id ?? "",
      name: row.team_name ?? "TBD",
      tag: row.team_tag,
      logoUrl: row.team_logo_asset_id ? logoById.get(row.team_logo_asset_id) ?? null : null
    },
    wins: row.wins ?? 0,
    losses: row.losses ?? 0,
    points: row.points ?? 0,
    // Pohled je `text[]`, takže cokoliv jiného než W/L se sem nemá jak
    // dostat — ale síto je levnější než překvapení na živé scéně.
    form: (row.form ?? []).filter(
      (value) => value === "W" || value === "L"
    )
  }));
}
async function autoMatchId(supabase, day, production, pick, pinnedId = null) {
  const target = day ?? leagueToday();
  const matches = await loadDayMatches(supabase, target, production);
  return resolveMatch(matches, production, target, pick, pinnedId);
}
async function loadDayMatches(supabase, day, production) {
  const { data } = await supabase.from("matches").select("id, scheduled_at, production, status").eq("is_published", true).eq("production", production).gte("scheduled_at", pragueDayStart(day)).lt("scheduled_at", pragueDayStart(shiftDay(day, 1))).order("scheduled_at", { ascending: true });
  const rows = data ?? [];
  const { data: drafts } = rows.length ? await supabase.from("champion_draft_public").select("match_id, state").in(
    "match_id",
    rows.map((row) => row.id)
  ).in("state", ["live", "paused", "assignment", "completed"]) : { data: [] };
  const drafting = new Set((drafts ?? []).map((row) => row.match_id));
  return rows.map((row) => ({
    id: row.id,
    scheduledAt: row.scheduled_at,
    production: row.production,
    status: row.status,
    inPlay: row.status === "live" || drafting.has(row.id)
  }));
}
var RUNNING_DRAFT = ["ready", "live", "paused", "assignment"];
var CLOSED_MATCH = ["finished", "forfeit"];
var STARTED_DRAFT = ["live", "paused", "assignment", "completed"];
async function introDraftGameId(supabase, matchId) {
  const { data } = await supabase.from("champion_draft_public").select("game_id, game_number, state").eq("match_id", matchId);
  const started = (data ?? []).filter((row) => row.game_id && STARTED_DRAFT.includes(row.state ?? "")).sort((a, b) => (b.game_number ?? 0) - (a.game_number ?? 0));
  return started[0]?.game_id ?? null;
}
async function autoDraftGameId(supabase, day, production) {
  const target = day ?? leagueToday();
  const matches = await loadDayMatches(supabase, target, production);
  if (matches.length === 0) return null;
  const { data } = await supabase.from("champion_draft_public").select("game_id, match_id, game_number, state").in(
    "match_id",
    matches.map((match) => match.id)
  );
  const order = new Map(matches.map((match, index) => [match.id, index]));
  const drafts = (data ?? []).filter((row) => row.game_id && row.match_id && row.state !== "cancelled").sort(
    (a, b) => (order.get(a.match_id) ?? 0) - (order.get(b.match_id) ?? 0) || (a.game_number ?? 0) - (b.game_number ?? 0)
  );
  const closed = new Set(
    matches.filter((match) => CLOSED_MATCH.includes(match.status ?? "")).map((match) => match.id)
  );
  const running = drafts.find(
    (row) => RUNNING_DRAFT.includes(row.state ?? "") && !closed.has(row.match_id)
  );
  if (running) return running.game_id;
  const current = suggestMatches(matches, production, target).next;
  const series = drafts.filter((row) => row.match_id === current);
  return (series.find((row) => row.state !== "completed") ?? series.at(-1))?.game_id ?? null;
}
async function loadSchedule(supabase, day, production) {
  const target = day ?? leagueToday();
  const from = pragueDayStart(target);
  const to = pragueDayStart(shiftDay(target, 1));
  const { data } = await supabase.from("matches").select(
    `id, scheduled_at, format, phase, production, score_a, score_b, status,
       blue_team_id:match_blue_team,
       team_a:teams!matches_team_a_id_fkey ( ${TEAM_FIELDS} ),
       team_b:teams!matches_team_b_id_fkey ( ${TEAM_FIELDS} )`
  ).eq("is_published", true).eq("production", production).gte("scheduled_at", from).lt("scheduled_at", to).order("scheduled_at", { ascending: true });
  const rows = data ?? [];
  return rows.map((row) => ({
    id: row.id,
    scheduledAt: row.scheduled_at,
    format: row.format,
    production: row.production,
    scoreA: row.score_a,
    scoreB: row.score_b,
    status: row.status,
    teamA: toTeam(row.team_a),
    teamB: toTeam(row.team_b),
    caster1: null,
    caster2: null,
    // Stejné pravidlo jako `matchSides` na webu: stranu má jen BO1 základní
    // části (losuje se s rozpisem), playoff jde v pořadí A, B z pavouka.
    blueTeamId: row.phase === "regular" ? row.blue_team_id : null,
    mvpNick: null
  }));
}
var TWITCH_PRODUCTION = 1;
async function loadPrediction(supabase, draft) {
  const { data } = await supabase.rpc("broadcast_prediction", { p_game_id: draft.gameId });
  const rows = data ?? [];
  if (rows.length === 0 || rows[0].status === "canceled") return null;
  const side = (team) => {
    const row = rows.find((item) => item.team_id === team.teamId);
    return {
      teamId: team.teamId,
      name: team.name,
      users: row?.users ?? 0,
      points: row?.points ?? 0
    };
  };
  return {
    blue: side(draft.blue),
    red: side(draft.red),
    locksAt: rows[0].locks_at,
    locked: rows[0].locked
  };
}
async function loadCasters(supabase, production) {
  const { data } = await supabase.rpc("broadcast_casters", { p_production: production });
  return (data ?? []).map((row) => ({
    slot: row.slot,
    name: row.name,
    avatarUrl: row.avatar_url,
    nameStyle: toNameStyle(row.name_style),
    webcamUrl: row.webcam_url
  }));
}
async function loadInterviewPlayers(supabase, ids) {
  const { data } = await supabase.rpc("broadcast_interview_players", { p_player_ids: ids });
  const rows = data ?? [];
  const teamIds = [
    ...new Set(rows.map((row) => row.team_id).filter((id) => Boolean(id)))
  ];
  const { data: teams } = teamIds.length ? await supabase.from("teams").select(TEAM_FIELDS).in("id", teamIds) : { data: [] };
  const teamById = new Map(
    (teams ?? []).map((team) => [team.id, toTeam(team)])
  );
  return ids.map((id) => rows.find((row) => row.player_id === id)).filter((row) => Boolean(row)).map((row) => ({
    id: row.player_id,
    nick: row.nick,
    avatarUrl: row.avatar_url,
    nameStyle: toNameStyle(row.name_style),
    team: row.team_id ? teamById.get(row.team_id) ?? null : null,
    role: null
  }));
}
function withInterviewRoles(players, ctx) {
  return players.map((player) => ({
    ...player,
    role: player.id === ctx.player1 ? ctx.player1Role : player.id === ctx.player2 ? ctx.player2Role : null
  }));
}
async function loadEventInterviewPlayers(supabase, eventId, registrationIds) {
  const { data } = await supabase.rpc("broadcast_event_interview_players", {
    p_event_id: eventId,
    p_registration_ids: registrationIds
  });
  const rows = data ?? [];
  return registrationIds.map((id) => rows.find((row) => row.registration_id === id)).filter((row) => Boolean(row)).map((row) => ({
    id: row.registration_id,
    nick: row.nick,
    avatarUrl: row.avatar_url,
    nameStyle: toNameStyle(row.name_style),
    team: null,
    role: null
  }));
}
async function loadSupporters(supabase) {
  const { data, error } = await supabase.rpc("supporter_ending_screen_names");
  if (error || !data) return [];
  return data.map((row) => ({
    name: row.display_name,
    tier: row.tier
  }));
}
async function loadEvent(supabase, eventId) {
  const { data } = await supabase.from("events").select("id, name, template, starts_at, registered_count, capacity, logo_asset_id, total_rounds").eq("id", eventId).maybeSingle();
  if (!data) return null;
  let logoUrl = null;
  if (data.logo_asset_id) {
    const { data: asset } = await supabase.from("media_assets").select("bucket, path, alt").eq("id", data.logo_asset_id).maybeSingle();
    logoUrl = asset ? assetUrl(asset, { width: IMAGE_WIDTH.logo }) : null;
  }
  return {
    id: data.id,
    name: data.name,
    template: data.template,
    startsAt: data.starts_at,
    registeredCount: data.registered_count,
    capacity: data.capacity,
    logoUrl,
    totalRounds: data.total_rounds
  };
}
async function loadEventLobbies(supabase, eventId) {
  const { data } = await supabase.from("broadcast_event_lobbies").select(
    "round_number, round_name, match_id, match_number, state, slot, player_name, withdrawn, placement, points"
  ).eq("event_id", eventId);
  const rows = data ?? [];
  if (rows.length === 0) return { round: null, lobbies: [] };
  const current = Math.max(...rows.map((row) => row.round_number ?? 0));
  const seats = rows.filter((row) => row.round_number === current);
  if (seats.length === 0) return { round: null, lobbies: [] };
  const byMatch = /* @__PURE__ */ new Map();
  for (const seat of seats) {
    if (!seat.match_id) continue;
    const lobby = byMatch.get(seat.match_id) ?? {
      matchId: seat.match_id,
      number: seat.match_number ?? 0,
      confirmed: seat.state === "confirmed",
      seats: []
    };
    lobby.seats.push({
      slot: seat.slot ?? 0,
      name: seat.player_name ?? "Nezn\xE1m\xFD hr\xE1\u010D",
      withdrawn: seat.withdrawn ?? false,
      placement: seat.placement,
      points: seat.points
    });
    byMatch.set(seat.match_id, lobby);
  }
  const lobbies = [...byMatch.values()].sort((a, b) => a.number - b.number);
  for (const lobby of lobbies) lobby.seats.sort((a, b) => a.slot - b.slot);
  return {
    round: { number: current, name: seats[0].round_name ?? `${current}. kolo` },
    lobbies
  };
}
async function loadEventStandings(supabase, eventId, totalRounds) {
  const { data } = await supabase.rpc("broadcast_event_standings", { p_event_id: eventId });
  return (data ?? []).map((row) => ({
    rank: row.rank,
    name: row.player_name,
    points: row.points,
    isActive: row.is_active,
    // Pole z databáze má délku podle formátu, ale scéna kreslí pevný počet
    // sloupců — doplnit se musí i tehdy, když hráč nehrál vůbec a funkce
    // vrátila `null` místo pole.
    roundPoints: Array.from(
      { length: totalRounds },
      (_, index) => row.round_points?.[index] ?? null
    )
  }));
}
var PAUZA_MEZI_HRAMI_MINUT = 7;
async function resolveCountdown(supabase, schedule, override) {
  if (override) return override;
  const DOHRANO = ["finished", "forfeit", "cancelled"];
  const next = schedule.find((match) => !DOHRANO.includes(match.status));
  if (!next) return null;
  const { data } = await supabase.from("games").select("confirmed_at").eq("match_id", next.id).eq("status", "confirmed").not("confirmed_at", "is", null).order("confirmed_at", { ascending: false }).limit(1);
  const posledni = data?.[0]?.confirmed_at;
  if (posledni) {
    return new Date(
      new Date(posledni).getTime() + PAUZA_MEZI_HRAMI_MINUT * 6e4
    ).toISOString();
  }
  return next.scheduledAt;
}
async function autoCountdown(day, production) {
  const supabase = createPublicClient();
  const schedule = await loadSchedule(supabase, day, production);
  return resolveCountdown(supabase, schedule, null);
}
function readContext(context) {
  const raw = typeof context === "object" && context !== null && !Array.isArray(context) ? context : {};
  const str = (key) => {
    const value = raw[key];
    return typeof value === "string" && value.length > 0 ? value : null;
  };
  return {
    matchId: str("match_id"),
    gameId: str("game_id"),
    playerId: str("player_id"),
    player1: str("player_1"),
    player2: str("player_2"),
    player1Role: str("player_1_role")?.trim().slice(0, 32) || null,
    player2Role: str("player_2_role")?.trim().slice(0, 32) || null,
    teamId: str("team_id"),
    day: str("day"),
    headline: str("headline"),
    subline: str("subline")
  };
}
function leagueToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Prague",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(/* @__PURE__ */ new Date());
}
function shiftDay(day, delta) {
  const date = /* @__PURE__ */ new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}
function pragueDayStart(day) {
  const local = /* @__PURE__ */ new Date(`${day}T00:00:00`);
  const offset = new Date(local.toLocaleString("en-US", { timeZone: "UTC" })).getTime() - new Date(local.toLocaleString("en-US", { timeZone: "Europe/Prague" })).getTime();
  return new Date(local.getTime() + offset).toISOString();
}

// scenes-src/shims/auth.ts
var TTL_MS = 5 * 6e4;
var cached = null;
async function getCurrentUser() {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getSession();
  const authUser = data?.session?.user;
  if (!authUser) {
    cached = null;
    return null;
  }
  if (cached && cached.user.id === authUser.id && Date.now() - cached.at < TTL_MS) return cached.user;
  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    supabase.from("profiles").select("hub_nick, discord_username, discord_id, avatar_url").eq("id", authUser.id).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", authUser.id)
  ]);
  const user = {
    id: authUser.id,
    email: authUser.email ?? null,
    nick: profile?.hub_nick ?? profile?.discord_username ?? authUser.email?.split("@")[0] ?? "Nezn\xE1m\xFD u\u017Eivatel",
    avatarUrl: profile?.avatar_url ?? null,
    discordId: profile?.discord_id ?? null,
    roles: (roleRows ?? []).map((row) => row.role)
  };
  cached = { at: Date.now(), user };
  return user;
}
function forgetCurrentUser() {
  cached = null;
}
async function requireProducer() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Nejsi v Agentovi p\u0159ihl\xE1\u0161en\xFD \u2014 p\u0159ihlas se p\u0159es Discord.");
  if (!user.roles.includes("admin") && !user.roles.includes("producer")) {
    throw new Error("Nem\xE1\u0161 roli produkce \u2014 po\u017E\xE1dej admina o p\u0159id\u011Blen\xED.");
  }
  return user;
}

// ../Infernal-League/src/lib/admin/broadcast-actions.ts
var broadcast_actions_exports = {};
__export(broadcast_actions_exports, {
  clearToSafe: () => clearToSafe,
  forceRefreshOverlay: () => forceRefreshOverlay,
  setCasterWebcam: () => setCasterWebcam,
  setCasterWebcamOn: () => setCasterWebcamOn,
  setCountdown: () => setCountdown,
  setLiveContext: () => setLiveContext,
  setPreview: () => setPreview,
  takeToDemo: () => takeToDemo,
  takeToProgram: () => takeToProgram
});

// ../Infernal-League/src/lib/supabase/database.types.ts
function nullableArgs(args) {
  return args;
}

// ../Infernal-League/src/lib/admin/broadcast-actions.ts
async function producerContext() {
  const user = await requireProducer();
  const supabase = await createSessionClient();
  return { user, supabase };
}
function refresh() {
  revalidatePath("/admin/overlays");
  revalidatePath("/overlay/1");
  revalidatePath("/overlay/2");
}
function readableError(message) {
  return message.replace(/^.*?(?:ERROR|error):\s*/i, "").trim() || "N\u011Bco se nepovedlo.";
}
async function setPreview(production, scene, context, eventId = null) {
  const { supabase } = await producerContext();
  const clean = Object.fromEntries(
    Object.entries(context).filter(([, value]) => value.trim() !== "")
  );
  const { error } = await supabase.rpc("broadcast_set_preview", {
    p_production: production,
    p_scene: scene,
    p_context: clean,
    p_event_id: eventId
  });
  if (error) return { ok: false, error: readableError(error.message) };
  refresh();
  return { ok: true };
}
async function setLiveContext(production, context, eventId) {
  const { supabase } = await producerContext();
  const clean = Object.fromEntries(
    Object.entries(context).filter(([, value]) => value.trim() !== "")
  );
  const { error } = await supabase.rpc("broadcast_set_live", {
    p_production: production,
    p_context: clean,
    // Funkce bere null jako „liga"; generované typy to nevyjádří.
    p_event_id: eventId
  });
  if (error) return { ok: false, error: readableError(error.message) };
  refresh();
  return { ok: true };
}
async function setCountdown(production, day, time) {
  const { supabase } = await producerContext();
  const { error } = await supabase.rpc("broadcast_set_countdown", nullableArgs({
    p_production: production,
    p_day: day,
    p_time: time
  }));
  if (error) return { ok: false, error: readableError(error.message) };
  refresh();
  return { ok: true };
}
async function setCasterWebcam(production, slot, url) {
  const { supabase } = await producerContext();
  const { error } = await supabase.rpc("broadcast_set_caster_webcam", {
    p_production: production,
    p_slot: slot,
    p_url: url
  });
  if (error) return { ok: false, error: readableError(error.message) };
  refresh();
  return { ok: true };
}
async function setCasterWebcamOn(production, slot, on) {
  const { supabase } = await producerContext();
  const { error } = await supabase.rpc("broadcast_set_caster_webcam_on", {
    p_production: production,
    p_slot: slot,
    p_on: on
  });
  if (error) return { ok: false, error: readableError(error.message) };
  refresh();
  return { ok: true };
}
async function takeToProgram(production) {
  const { supabase } = await producerContext();
  const { error } = await supabase.rpc("broadcast_take", { p_production: production });
  if (error) return { ok: false, error: readableError(error.message) };
  await supabase.rpc("write_audit", {
    p_module: "Overlays",
    p_action: "broadcast.take",
    p_summary: `Take na Production ${production}.`,
    p_object_type: "broadcast",
    p_object_id: String(production)
  });
  refresh();
  return { ok: true };
}
async function takeToDemo(production) {
  const { supabase } = await producerContext();
  const { error } = await supabase.rpc("broadcast_take_demo", { p_production: production });
  if (error) return { ok: false, error: readableError(error.message) };
  refresh();
  return { ok: true };
}
async function clearToSafe(production) {
  const { supabase } = await producerContext();
  const { error } = await supabase.rpc("broadcast_safe", { p_production: production });
  if (error) return { ok: false, error: readableError(error.message) };
  await supabase.rpc("write_audit", {
    p_module: "Overlays",
    p_action: "broadcast.safe",
    p_summary: `Safe screen na Production ${production}.`,
    p_object_type: "broadcast",
    p_object_id: String(production),
    p_severity: "override"
  });
  refresh();
  return { ok: true };
}
async function forceRefreshOverlay(production) {
  const { supabase } = await producerContext();
  const { error } = await supabase.rpc("broadcast_force_refresh", {
    p_production: production
  });
  if (error) return { ok: false, error: readableError(error.message) };
  await supabase.rpc("write_audit", {
    p_module: "Overlays",
    p_action: "broadcast.force_refresh",
    p_summary: `Force refresh overlaye na Production ${production}.`,
    p_object_type: "broadcast",
    p_object_id: String(production)
  });
  refresh();
  return { ok: true };
}

// ../Infernal-League/src/lib/admin/broadcast.ts
async function getScenes(template) {
  const supabase = await createSessionClient();
  if (template) {
    const { data: data2 } = await supabase.from("broadcast_event_scenes").select("scene, label, description, is_available").eq("template", template).order("display_order", { ascending: true });
    return (data2 ?? []).map((row) => ({
      scene: row.scene,
      label: row.label,
      description: row.description,
      // Eventové scény si vystačí s tím, který event je vybraný. Výjimkou je
      // Interview: hráče na rozhovor vybírá produkce z účastníků eventu.
      contextFields: row.scene === "interview" ? ["player_1", "player_2"] : [],
      isLiveData: true,
      isAvailable: row.is_available
    }));
  }
  const { data } = await supabase.from("broadcast_scenes").select("scene, label, description, context_fields, is_live_data, is_available").order("display_order", { ascending: true });
  return (data ?? []).map((row) => ({
    scene: row.scene,
    label: row.label,
    description: row.description,
    contextFields: row.context_fields,
    isLiveData: row.is_live_data,
    isAvailable: row.is_available
  }));
}
async function getBroadcastEvents(includeTest = false) {
  const supabase = await createSessionClient();
  const { data } = await supabase.from("events").select("id, name, template, starts_at, status, environment, is_published").in("environment", includeTest ? ["production", "test"] : ["production"]).in("status", ["upcoming", "registration_open", "registration_closed", "running"]).order("starts_at", { ascending: true, nullsFirst: false });
  return (data ?? []).filter((row) => row.environment === "test" || row.is_published).map((row) => ({
    id: row.id,
    name: row.name,
    template: row.template,
    startsAt: row.starts_at,
    status: row.status,
    isTest: row.environment === "test"
  }));
}
async function getEventInterviewOptions(eventId) {
  const supabase = await createSessionClient();
  const { data } = await supabase.from("event_registrations").select("id, profile:profiles!event_registrations_user_id_fkey ( hub_nick, discord_global_name )").eq("event_id", eventId).eq("state", "registered");
  const rows = data ?? [];
  return rows.map((row) => ({
    id: row.id,
    nick: row.profile?.hub_nick ?? row.profile?.discord_global_name ?? "Hr\xE1\u010D"
  })).sort((a, b) => a.nick.localeCompare(b.nick, "cs"));
}
async function getBroadcastStates() {
  const supabase = await createSessionClient();
  const { data } = await supabase.from("broadcast_states").select(
    `production, preview_scene, preview_context, preview_updated_at, preview_event_id,
       program_scene, program_context, program_taken_at, program_taken_by,
       program_event_id, countdown_override, caster1_webcam_url, caster2_webcam_url, caster1_webcam_on, caster2_webcam_on, refresh_token`
  ).order("production", { ascending: true });
  return (data ?? []).map((row) => ({
    production: row.production,
    previewScene: row.preview_scene,
    previewContext: row.preview_context,
    previewUpdatedAt: row.preview_updated_at,
    previewEventId: row.preview_event_id,
    programScene: row.program_scene,
    programContext: row.program_context,
    programTakenAt: row.program_taken_at,
    programTakenBy: row.program_taken_by,
    programEventId: row.program_event_id,
    countdownOverride: row.countdown_override,
    caster1WebcamUrl: row.caster1_webcam_url,
    caster2WebcamUrl: row.caster2_webcam_url,
    caster1WebcamOn: row.caster1_webcam_on,
    caster2WebcamOn: row.caster2_webcam_on,
    refreshToken: row.refresh_token
  }));
}
async function getContextMatches(production) {
  const supabase = await createSessionClient();
  const { data } = await supabase.from("production_dashboard").select(
    "match_id, scheduled_at, production, team_a_id, team_a_name, team_b_id, team_b_name, format, status"
  ).order("scheduled_at", { ascending: true }).limit(120);
  const ids = (data ?? []).map((row) => row.match_id).filter((id) => Boolean(id));
  const { data: drafts } = ids.length ? await supabase.from("champion_draft_sessions").select("state, game:games!champion_draft_sessions_game_id_fkey!inner ( match_id )").in("game.match_id", ids).in("state", ["live", "paused", "assignment", "completed"]) : { data: [] };
  const drafting = new Set(
    (drafts ?? []).map((row) => row.game?.match_id).filter(Boolean)
  );
  return (data ?? []).map((row) => ({
    id: row.match_id ?? "",
    label: `${row.team_a_name} vs ${row.team_b_name}`,
    teams: [
      { id: row.team_a_id, name: row.team_a_name },
      { id: row.team_b_id, name: row.team_b_name }
    ].filter((team) => Boolean(team.id)),
    scheduledAt: row.scheduled_at,
    production: row.production,
    format: row.format,
    status: row.status,
    inPlay: row.status === "live" || drafting.has(row.match_id ?? ""),
    // Zápasy vlastní produkce nahoru — ostatní zůstávají dostupné.
    ownProduction: row.production === production
  })).sort((a, b) => Number(b.ownProduction) - Number(a.ownProduction));
}
async function getContextPlayers(teamIds) {
  if (teamIds.length === 0) return [];
  const supabase = await createSessionClient();
  const { data } = await supabase.from("team_members").select("team_id, player:players ( id, display_nick )").in("team_id", [...new Set(teamIds)]).is("left_at", null);
  return (data ?? []).map((row) => {
    const player = row.player;
    return player ? { id: player.id, nick: player.display_nick, teamId: row.team_id } : null;
  }).filter((row) => Boolean(row)).sort((a, b) => a.nick.localeCompare(b.nick, "cs"));
}
async function getInterviewGuestOptions() {
  const supabase = await createSessionClient();
  const { data } = await supabase.from("players").select("id, display_nick").not("profile_id", "is", null);
  return (data ?? []).map((row) => ({ id: row.id, nick: row.display_nick })).sort((a, b) => a.nick.localeCompare(b.nick, "cs"));
}
function readContextValues(context) {
  if (typeof context !== "object" || context === null || Array.isArray(context)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(context).map(([key, value]) => [
      key,
      typeof value === "string" ? value : String(value ?? "")
    ])
  );
}

// ../Infernal-League/src/lib/admin/caster-control.ts
async function getAssignments(date) {
  const supabase = await createSessionClient();
  const { data } = await supabase.from("caster_assignments").select(
    "id, production, broadcast_date, broadcast_role, user_id, window_start, window_end, profiles:profiles!caster_assignments_user_id_fkey(hub_nick, discord_username)"
  ).eq("broadcast_date", date).order("production", { ascending: true }).order("broadcast_role", { ascending: true });
  return (data ?? []).map((row) => ({
    id: row.id,
    production: row.production,
    broadcastDate: row.broadcast_date,
    role: row.broadcast_role,
    userId: row.user_id,
    name: name(row.profiles) ?? "Caster",
    windowStart: row.window_start,
    windowEnd: row.window_end
  }));
}
function name(profile) {
  const row = Array.isArray(profile) ? profile[0] : profile;
  return row?.hub_nick ?? row?.discord_username ?? null;
}

// ../Infernal-League/src/lib/admin/caster-control-actions.ts
var caster_control_actions_exports = {};
__export(caster_control_actions_exports, {
  assignCaster: () => assignCaster,
  searchCasterCandidates: () => searchCasterCandidates,
  setMatchCaster: () => setMatchCaster,
  unassignCaster: () => unassignCaster
});
async function producerClient2() {
  const user = await requireProducer();
  const supabase = await createSessionClient();
  return { user, supabase };
}
function readable(message) {
  return message.replace(/^.*?(?:ERROR|error):\s*/i, "").trim() || "N\u011Bco se nepovedlo.";
}
function refresh2() {
  revalidatePath("/admin/casters");
  revalidatePath("/admin/production", "layout");
  revalidatePath("/caster/production-1");
  revalidatePath("/caster/production-2");
}
async function assignCaster(input) {
  const { supabase } = await producerClient2();
  const { error } = await supabase.rpc("caster_assign", {
    p_production: input.production,
    p_date: input.date,
    p_user_id: input.userId,
    p_role: input.role,
    p_window_start: input.windowStart ?? void 0,
    p_window_end: input.windowEnd ?? void 0
  });
  if (error) return { ok: false, error: readable(error.message) };
  refresh2();
  return { ok: true };
}
async function unassignCaster(id) {
  const { supabase } = await producerClient2();
  const { error } = await supabase.rpc("caster_unassign", { p_id: id });
  if (error) return { ok: false, error: readable(error.message) };
  refresh2();
  return { ok: true };
}
async function searchCasterCandidates(query) {
  const { supabase } = await producerClient2();
  if (query.trim() === "") return [];
  const { data } = await supabase.rpc("search_caster_candidates", { p_query: query });
  return (data ?? []).map((row) => ({
    id: row.user_id,
    name: row.name,
    discordUsername: row.discord_username
  }));
}
async function setMatchCaster(matchId, slot, userId) {
  const { supabase } = await producerClient2();
  const { error } = await supabase.rpc("match_casters_set", {
    p_match_id: matchId,
    p_slot: slot,
    // Prázdné místo: RPC bere null, typ z generátoru ho nezná.
    p_user_id: userId
  });
  if (error) return { ok: false, error: readable(error.message) };
  refresh2();
  return { ok: true };
}

// ../Infernal-League/src/lib/admin/production.ts
function leagueToday2() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Prague",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(/* @__PURE__ */ new Date());
}

// ../Infernal-League/src/lib/broadcast/trial-access.ts
var TRIAL_FOR_PRODUCERS = true;
function canUseTrialData(roles) {
  if (roles.includes("admin")) return true;
  return TRIAL_FOR_PRODUCERS && roles.includes("producer");
}

// ../Infernal-League/src/lib/production.ts
var PRODUCTIONS = {
  1: { label: "Twitch", slug: "twitch" },
  2: { label: "Kick", slug: "kick" }
};
function productionInfo(production) {
  if (production !== 1 && production !== 2) return null;
  return PRODUCTIONS[production];
}
var PRODUCTION_NUMBERS = [1, 2];
function productionLabel(production, fallback = "\u2014") {
  return productionInfo(production)?.label ?? fallback;
}

// ../Infernal-League/src/lib/production-claim-actions.ts
var production_claim_actions_exports = {};
__export(production_claim_actions_exports, {
  claimProduction: () => claimProduction,
  heartbeatProduction: () => heartbeatProduction,
  releaseProduction: () => releaseProduction
});
function readableError2(message) {
  return message.replace(/^.*?(?:ERROR|error):\s*/i, "").trim() || "N\u011Bco se nepovedlo.";
}
async function claimProduction(production) {
  await requireProducer();
  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("production_claim", { p_production: production });
  if (error) return { ok: false, error: readableError2(error.message) };
  return { ok: true };
}
async function heartbeatProduction(production) {
  const supabase = await createSessionClient();
  await supabase.rpc("production_heartbeat", { p_production: production });
}
async function releaseProduction(production) {
  await requireProducer();
  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("production_release", { p_production: production });
  if (error) return { ok: false, error: readableError2(error.message) };
  await supabase.rpc("write_audit", {
    p_module: "Production",
    p_action: "production.release",
    p_summary: `Produkce ${productionLabel(production)} uvoln\u011Bna.`,
    p_object_type: "production"
  });
  return { ok: true };
}

// ../Infernal-League/src/lib/production-claims.ts
async function getProductionClaims(userId) {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.from("production_claim_overview").select("production, user_id, holder_nick, claimed_at, heartbeat_at, is_stale").order("production", { ascending: true });
  if (error) console.error("production_claim_overview:", error.message);
  const byProduction = new Map(
    (data ?? []).map((row) => [row.production, row])
  );
  return PRODUCTION_NUMBERS.map((production) => {
    const info = productionInfo(production);
    const row = byProduction.get(production);
    const holderId = row?.user_id ?? null;
    const isStale = row?.is_stale ?? true;
    return {
      production,
      label: info?.label ?? `Produkce ${production}`,
      slug: info?.slug ?? "twitch",
      holderId,
      holderNick: row?.holder_nick ?? null,
      claimedAt: row?.claimed_at ?? null,
      heartbeatAt: row?.heartbeat_at ?? null,
      isStale,
      isMine: holderId === userId,
      isFree: holderId === null || isStale || holderId === userId
    };
  });
}
async function getProductionClaim(production, userId) {
  const claims = await getProductionClaims(userId);
  return claims.find((claim) => claim.production === production) ?? null;
}

// scenes-src/studio.ts
var STUDIO_ACTIONS = {
  "lib/admin/broadcast-actions": broadcast_actions_exports,
  "lib/admin/caster-control-actions": caster_control_actions_exports,
  "lib/production-claim-actions": production_claim_actions_exports
};
function localScenePath(slug, scene) {
  return `/scenes/${slug}/${OBS_SCENE_SLUGS[scene]}`;
}
function pragueTime(value) {
  if (!value) return null;
  return new Intl.DateTimeFormat("cs-CZ", {
    timeZone: "Europe/Prague",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(new Date(value));
}
async function loadStudio(production, options = {}) {
  const user = await getCurrentUser();
  if (!user) return { signedIn: false };
  const isAdmin = user.roles.includes("admin");
  const isProducer = isAdmin || user.roles.includes("producer");
  const claim = await getProductionClaim(production, user.id);
  const canTrial = canUseTrialData(user.roles);
  const demo = canTrial && Boolean(options.demo);
  const slug = productionInfo(production)?.slug ?? "twitch";
  const base = {
    signedIn: true,
    production,
    slug,
    label: productionLabel(production),
    user: { nick: user.nick, isAdmin, isProducer },
    claim,
    canTrial,
    demo
  };
  if (!isProducer || !isAdmin && !claim?.isMine) return { ...base, studio: null };
  const date = leagueToday2();
  const [states, events, matches, assignments, countdownAuto] = await Promise.all([
    getBroadcastStates(),
    getBroadcastEvents(demo),
    getContextMatches(production),
    getAssignments(date),
    autoCountdown(date, production)
  ]);
  const state = states.find((item) => item.production === production);
  if (!state) throw new Error("Produkce nem\xE1 stav vys\xEDl\xE1n\xED.");
  const activeEvent = events.find((item) => item.id === state.programEventId) ?? null;
  const context = readContextValues(state.programContext);
  const [players, scenes, eventInterview, interviewGuests] = await Promise.all([
    getContextPlayers(matches.flatMap((match) => match.teams.map((team) => team.id))),
    getScenes(activeEvent?.template ?? null),
    activeEvent?.template === "jungle_clear" ? getEventInterviewOptions(activeEvent.id) : null,
    getInterviewGuestOptions()
  ]);
  const suggestions = suggestMatches(matches, production, date);
  const cards = scenes.filter((scene) => scene.isAvailable && scene.scene in OBS_SCENE_SLUGS).map((scene) => ({
    key: scene.scene,
    label: scene.label,
    description: scene.description,
    path: localScenePath(slug, scene.scene)
  }));
  cards.push({
    key: "panel",
    label: "Panely caster\u016F",
    description: "Pr\u016Fhledn\xE1 vrstva s panely z Caster HUBu. Dej ji v OBS nahoru do sc\xE9n, kde je maj\xED div\xE1ci vid\u011Bt.",
    path: `/scenes/${slug}/panel`
  });
  const seatFor = (role) => {
    const found = assignments.find((item) => item.production === production && item.role === role);
    return {
      role,
      label: role === "caster_1" ? "Koment\xE1tor 1" : "Koment\xE1tor 2",
      assignmentId: found?.id ?? null,
      userId: found?.userId ?? null,
      name: found?.name ?? null,
      webcamUrl: (role === "caster_1" ? state.caster1WebcamUrl : state.caster2WebcamUrl) ?? "",
      webcamOn: role === "caster_1" ? state.caster1WebcamOn : state.caster2WebcamOn
    };
  };
  return {
    ...base,
    studio: {
      date,
      activeEventName: activeEvent?.name ?? null,
      liveContext: {
        production,
        today: date,
        matches,
        players,
        events,
        eventInterview,
        interviewGuests,
        current: {
          eventId: state.programEventId,
          matchId: context.match_id ?? "",
          player1: context.player_1 ?? "",
          player2: context.player_2 ?? "",
          player1Role: context.player_1_role ?? "",
          player2Role: context.player_2_role ?? ""
        },
        suggestedMatchId: suggestions.next,
        suggestedLastMatchId: suggestions.last,
        countdownOverride: pragueTime(state.countdownOverride),
        countdownAuto: pragueTime(countdownAuto)
      },
      seats: [seatFor("caster_1"), seatFor("caster_2")],
      cards
    }
  };
}

// scenes-src/server.ts
var PANEL_SCENE = "panel";
var SCENE_SLUGS = [...Object.values(OBS_SCENE_SLUGS), PANEL_SCENE];
function sceneFromSlug(slug) {
  return slug === PANEL_SCENE ? PANEL_SCENE : obsSceneFromSlug(slug);
}
async function loadPanel(production) {
  const { data, error } = await createPublicClient().from("broadcast_panel_program").select("panel_type, payload, hide_at").eq("production", production).maybeSingle();
  if (error) throw new Error(error.message);
  return {
    panelType: data?.panel_type ?? null,
    payload: data?.payload ?? {},
    hideAt: data?.hide_at ?? null
  };
}
function configure(options) {
  process.env.NEXT_PUBLIC_SUPABASE_URL = options.supabaseUrl;
}
async function loadProgram(production) {
  const { data, error } = await createPublicClient().from("broadcast_program").select("context, event_id, countdown_override, refresh_token").eq("production", production).maybeSingle();
  if (error) throw new Error(error.message);
  return {
    context: data?.context ?? {},
    eventId: data?.event_id ?? null,
    countdownOverride: data?.countdown_override ?? null,
    refreshToken: data?.refresh_token ?? 0
  };
}
function loadScene(scene, production, program, options = {}) {
  return loadSceneData(scene, program.context, production, {
    demo: options.demo ?? false,
    eventId: program.eventId,
    countdownOverride: program.countdownOverride
  });
}
export {
  PANEL_SCENE,
  SCENE_SLUGS,
  STUDIO_ACTIONS,
  configure,
  forgetCurrentUser,
  loadPanel,
  loadProgram,
  loadScene,
  loadStudio,
  sceneFromSlug,
  setSceneClients
};
