
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

export type ThemePreference = 'light' | 'dark' | 'system';
type ColorScheme = 'light' | 'dark';

type ThemeContextValue = {
  preference: ThemePreference;
  colorScheme: ColorScheme;
  colors: typeof Colors.light | typeof Colors.dark;
  isLoaded: boolean;
  setPreference: (preference: ThemePreference) => void;
};

const STORAGE_KEY = 'artemis-theme-preference';

const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined
);

type ThemeProviderProps = {
  children: ReactNode;
};

export function ArtemisThemeProvider({
  children,
}: ThemeProviderProps) {
  const systemScheme = useColorScheme();

  const [preference, setPreference] =
    useState<ThemePreference>('system');

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadPreference() {
      try {
        const savedPreference = await AsyncStorage.getItem(STORAGE_KEY);

        if (
          savedPreference === 'light' ||
          savedPreference === 'dark' ||
          savedPreference === 'system'
        ) {
          setPreference(savedPreference);
        }
      } catch (error) {
        console.error('Unable to load theme preference:', error);
      } finally {
        setIsLoaded(true);
      }
    }

    loadPreference();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    AsyncStorage.setItem(STORAGE_KEY, preference).catch((error) => {
      console.error('Unable to save theme preference:', error);
    });
  }, [preference, isLoaded]);

  const colorScheme: ColorScheme =
    preference === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : preference;

  const colors = Colors[colorScheme];

  const value = useMemo(
    () => ({
      preference,
      colorScheme,
      colors,
      isLoaded,
      setPreference,
    }),
    [preference, colorScheme, colors, isLoaded]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useAppTheme must be used inside ArtemisThemeProvider'
    );
  }

  return context;
}
