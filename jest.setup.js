const { jest: j } = require('@jest/globals');

j.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map();
  return {
    __esModule: true,
    default: {
      getItem: j.fn(async key => (store.has(key) ? store.get(key) : null)),
      setItem: j.fn(async (key, val) => {
        store.set(key, String(val));
      }),
      removeItem: j.fn(async key => {
        store.delete(key);
      }),
      clear: j.fn(async () => {
        store.clear();
      }),
      getAllKeys: j.fn(async () => Array.from(store.keys())),
      multiGet: j.fn(async keys =>
        keys.map(key => [key, store.has(key) ? store.get(key) : null]),
      ),
      multiSet: j.fn(async pairs => {
        pairs.forEach(([key, val]) => {
          store.set(key, String(val));
        });
      }),
      multiRemove: j.fn(async keys => {
        keys.forEach(key => {
          store.delete(key);
        });
      }),
    },
  };
});

j.mock('react-native-keychain', () => {
  const store = new Map();
  return {
    __esModule: true,
    setGenericPassword: j.fn(async (username, password, opts) => {
      const svc = (opts && opts.service) || 'default';
      store.set(svc, { username, password, service: svc });
      return { service: svc, storage: 'mock' };
    }),
    getGenericPassword: j.fn(async opts => {
      const svc = (opts && opts.service) || 'default';
      return store.get(svc) || false;
    }),
    resetGenericPassword: j.fn(async opts => {
      const svc = (opts && opts.service) || 'default';
      store.delete(svc);
      return true;
    }),
  };
});

j.mock('@react-native-clipboard/clipboard', () => {
  let clip = '';
  return {
    __esModule: true,
    default: {
      setString: j.fn(val => {
        clip = String(val);
      }),
      getString: j.fn(async () => clip),
    },
  };
});

j.mock('react-native-screens', () => {
  const React = require('react');
  const { View } = require('react-native');
  const MockBox = ({ children, ...rest }) =>
    React.createElement(View, rest, children);
  return {
    __esModule: true,
    enableScreens: j.fn(),
    enableFreeze: j.fn(),
    screensEnabled: j.fn(() => false),
    shouldUseActivityState: false,
    Screen: MockBox,
    ScreenContainer: MockBox,
    ScreenStack: MockBox,
    ScreenStackItem: MockBox,
    ScreenStackHeaderConfig: MockBox,
    ScreenStackHeaderBackButtonImage: MockBox,
    ScreenStackHeaderRightView: MockBox,
    ScreenStackHeaderLeftView: MockBox,
    ScreenStackHeaderCenterView: MockBox,
    ScreenStackHeaderSearchBarView: MockBox,
    NativeScreen: MockBox,
    NativeScreenContainer: MockBox,
    NativeScreenNavigationContainer: MockBox,
    SearchBar: MockBox,
    FullWindowOverlay: MockBox,
    ScreenFooter: MockBox,
    ScreenContentWrapper: MockBox,
    compatibilityFlags: {
      isNewBackTitleImplementation: true,
    },
  };
});

j.mock('@react-native-community/netinfo', () => {
  const onlineState = {
    isConnected: true,
    isInternetReachable: true,
    type: 'wifi',
  };
  return {
    __esModule: true,
    default: {
      addEventListener: j.fn(cb => {
        cb(onlineState);
        return j.fn();
      }),
      fetch: j.fn(async () => onlineState),
    },
  };
});

j.mock('@react-native-google-signin/google-signin', () => ({
  __esModule: true,
  statusCodes: {
    SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
    IN_PROGRESS: 'IN_PROGRESS',
    PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
    SIGN_IN_REQUIRED: 'SIGN_IN_REQUIRED',
    NULL_PRESENTER: 'NULL_PRESENTER',
  },
  isSuccessResponse: res => Boolean(res && res.type === 'success'),
  isCancelledResponse: res => Boolean(res && res.type === 'cancelled'),
  isErrorWithCode: err =>
    Boolean(err && typeof err === 'object' && 'code' in err),
  GoogleSignin: {
    configure: j.fn(),
    hasPlayServices: j.fn(async () => true),
    signIn: j.fn(async () => ({
      type: 'cancelled',
      data: null,
    })),
    getTokens: j.fn(async () => ({
      idToken: 'mock-google-id-token',
      accessToken: 'mock-google-access-token',
    })),
    hasPreviousSignIn: j.fn(() => false),
    signOut: j.fn(async () => null),
  },
}));
