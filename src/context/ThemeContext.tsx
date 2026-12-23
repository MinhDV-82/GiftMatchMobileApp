import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SeasonalThemeModal } from '@/components/organisms/SeasonalThemeModal';
import {
  SEASONAL_THEMES,
  getAutoThemeId,
  getSeasonalTheme,
  type SeasonalTheme,
  type SeasonalThemeId,
  type SeasonalThemePref,
} from '@/theme';

const THEME_PREF_KEY = 'giftmatch.seasonalThemePref';
const THEME_FX_KEY = 'giftmatch.seasonalThemeFx';

export interface ThemeContextValue {
  pref: SeasonalThemePref;
  themeId: SeasonalThemeId;
  theme: SeasonalTheme;
  autoTheme: SeasonalTheme;
  isSeasonal: boolean;
  fxOn: boolean;
  setPref: (next: SeasonalThemePref) => void;
  setFxOn: (next: boolean) => void;
  openPicker: () => void;
  closePicker: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isValidPref(val: string | null): val is SeasonalThemePref {
  if (!val) {
    return false;
  }
  if (val === 'auto') {
    return true;
  }
  return SEASONAL_THEMES.some(item => item.id === val);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [pref, setPrefState] = useState<SeasonalThemePref>('auto');
  const [fxOn, setFxState] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(THEME_PREF_KEY),
      AsyncStorage.getItem(THEME_FX_KEY),
    ])
      .then(([savedPref, savedFx]) => {
        if (isValidPref(savedPref)) {
          setPrefState(savedPref);
        }
        if (savedFx === '0') {
          setFxState(false);
        }
      })
      .catch(() => {});
  }, []);

  const autoId = getAutoThemeId();
  const autoTheme = getSeasonalTheme(autoId);
  const themeId: SeasonalThemeId = pref === 'auto' ? autoId : pref;
  const theme = getSeasonalTheme(themeId);
  const isSeasonal = theme.id !== 'default';

  function setPref(next: SeasonalThemePref) {
    setPrefState(next);
    AsyncStorage.setItem(THEME_PREF_KEY, next).catch(() => {});
  }

  function setFxOn(next: boolean) {
    setFxState(next);
    AsyncStorage.setItem(THEME_FX_KEY, next ? '1' : '0').catch(() => {});
  }

  return (
    <ThemeContext.Provider
      value={{
        pref,
        themeId,
        theme,
        autoTheme,
        isSeasonal,
        fxOn,
        setPref,
        setFxOn,
        openPicker: () => setPickerOpen(true),
        closePicker: () => setPickerOpen(false),
      }}
    >
      {children}
      <SeasonalThemeModal
        visible={pickerOpen}
        pref={pref}
        activeId={themeId}
        autoTheme={autoTheme}
        fxOn={fxOn}
        onSelect={setPref}
        onToggleFx={setFxOn}
        onClose={() => setPickerOpen(false)}
      />
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
