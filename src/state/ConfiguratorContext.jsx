import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { DEFAULT_CONFIG } from '../config.js';
import { calculatePrice } from '../commerce/pricing.js';
import { buildStoreUrl } from '../commerce/storeUrl.js';
import { configFromParams } from './hydration.js';
import { copySpecText } from './specText.js';

const ConfiguratorContext = createContext(null);

async function writeClipboard(text) {
  // Prefer the async Clipboard API when it is available and permitted.
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // Fall through to the legacy path below.
  }

  // Legacy fallback for non-secure contexts and older browsers.
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.width = '2em';
  textarea.style.height = '2em';
  textarea.style.padding = '0';
  textarea.style.border = 'none';
  textarea.style.outline = 'none';
  textarea.style.boxShadow = 'none';
  textarea.style.background = 'transparent';
  document.body.appendChild(textarea);
  try {
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const ok = document.execCommand('copy');
    if (!ok) throw new Error('execCommand copy returned false');
  } finally {
    document.body.removeChild(textarea);
  }
}

function initialState() {
  const search =
    typeof window === 'undefined' ? '' : window.location.search;
  return {
    config: configFromParams(search),
    cameraView: 'perspective',
    drawersOpen: false,
    autoRotate: false,
    toast: null,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_OPTION': {
      const { key, value } = action;
      if (state.config[key] === value) return state;
      return { ...state, config: { ...state.config, [key]: value } };
    }
    case 'TOGGLE_ADDON': {
      const current = state.config.addons;
      const next = current.includes(action.id)
        ? current.filter((id) => id !== action.id)
        : [...current, action.id];
      return { ...state, config: { ...state.config, addons: next } };
    }
    case 'RESET':
      return {
        ...state,
        config: { ...DEFAULT_CONFIG, addons: [...DEFAULT_CONFIG.addons] },
        cameraView: 'perspective',
        drawersOpen: false,
        autoRotate: false,
      };
    case 'TOGGLE_DRAWERS':
      return { ...state, drawersOpen: !state.drawersOpen };
    case 'TOGGLE_AUTO_ROTATE':
      return { ...state, autoRotate: !state.autoRotate };
    case 'SET_CAMERA':
      if (state.cameraView === action.view) return state;
      return { ...state, cameraView: action.view };
    case 'TOAST':
      return { ...state, toast: { message: action.message, id: Date.now() } };
    case 'CLEAR_TOAST':
      return { ...state, toast: null };
    default:
      return state;
  }
}

export function ConfiguratorProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const leaving = useRef(false);

  const price = useMemo(() => calculatePrice(state.config), [state.config]);
  const storeUrl = useMemo(() => buildStoreUrl(state.config), [state.config]);

  const setOption = useCallback((key, value) => {
    dispatch({ type: 'SET_OPTION', key, value });
  }, []);

  const toggleAddon = useCallback((id) => {
    dispatch({ type: 'TOGGLE_ADDON', id });
  }, []);

  const clearAddons = useCallback(() => {
    dispatch({ type: 'SET_OPTION', key: 'addons', value: [] });
  }, []);

  const setCameraView = useCallback((view) => {
    dispatch({ type: 'SET_CAMERA', view });
  }, []);

  const toggleDrawers = useCallback(() => {
    dispatch({ type: 'TOGGLE_DRAWERS' });
  }, []);

  const toggleAutoRotate = useCallback(() => {
    dispatch({ type: 'TOGGLE_AUTO_ROTATE' });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
    dispatch({
      type: 'TOAST',
      message: 'تمت إعادة التصميم إلى الإعدادات الافتراضية.',
    });
  }, []);

  const notify = useCallback((message) => {
    dispatch({ type: 'TOAST', message });
  }, []);

  const clearToast = useCallback(() => dispatch({ type: 'CLEAR_TOAST' }), []);

  const copySpecs = useCallback(async () => {
    const text = copySpecText(state.config);
    try {
      await writeClipboard(text);
      notify('تم نسخ مواصفات التصميم والسعر.');
    } catch {
      try {
        window.prompt('انسخ المواصفات التالية:', text);
        notify('تم عرض المواصفات للنسخ اليدوي.');
      } catch {
        notify('تعذّر النسخ تلقائيًا. يمكنك تحديد النص من بطاقة المواصفات.');
      }
    }
  }, [notify, state.config]);

  const checkout = useCallback(async () => {
    if (leaving.current) return;
    leaving.current = true;
    try {
      await writeClipboard(copySpecText(state.config));
      notify('تم نسخ مواصفاتك — الصقها في خانة «إضافة ملاحظة» داخل المتجر.');
    } catch {
      notify('جارٍ فتح المتجر. يمكنك إدخال مواصفاتك يدويًا في خانة الملاحظات.');
    }
    window.setTimeout(() => window.location.assign(storeUrl), 650);
  }, [notify, state.config, storeUrl]);

  useEffect(() => {
    if (!state.toast) return undefined;
    const timer = window.setTimeout(clearToast, 3600);
    return () => window.clearTimeout(timer);
  }, [state.toast, clearToast]);

  const value = useMemo(
    () => ({
      config: state.config,
      price,
      storeUrl,
      cameraView: state.cameraView,
      drawersOpen: state.drawersOpen,
      autoRotate: state.autoRotate,
      toast: state.toast,
      setOption,
      toggleAddon,
      clearAddons,
      setCameraView,
      toggleDrawers,
      toggleAutoRotate,
      reset,
      copySpecs,
      checkout,
      notify,
      clearToast,
    }),
    [
      state.config,
      state.cameraView,
      state.drawersOpen,
      state.autoRotate,
      state.toast,
      price,
      storeUrl,
      setOption,
      toggleAddon,
      clearAddons,
      setCameraView,
      toggleDrawers,
      toggleAutoRotate,
      reset,
      copySpecs,
      checkout,
      notify,
      clearToast,
    ],
  );

  return (
    <ConfiguratorContext.Provider value={value}>
      {children}
    </ConfiguratorContext.Provider>
  );
}

export function useConfigurator() {
  const context = useContext(ConfiguratorContext);
  if (!context) {
    throw new Error('useConfigurator must be used inside ConfiguratorProvider');
  }
  return context;
}
