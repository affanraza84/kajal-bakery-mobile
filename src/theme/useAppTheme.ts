import { useColorScheme } from 'react-native';
import { usePreferencesStore } from '@/stores/preferencesStore';
import { Palette, type ThemeColors } from './tokens';

export function useAppTheme(): { colors: ThemeColors; isDark: boolean } {
  const systemScheme = useColorScheme();
  const preference = usePreferencesStore((s) => s.themePreference);

  const isDark =
    preference === 'dark' || (preference === 'system' && systemScheme === 'dark');

  return {
    colors: isDark ? Palette.dark : Palette.light,
    isDark,
  };
}
