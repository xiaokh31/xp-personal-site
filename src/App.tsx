import { Bsod } from './components/Bsod';
import { Desktop } from './components/Desktop';
import { useIsMobile } from './hooks/useIsMobile';
import { useThemeStore } from './stores/themeStore';

export function App() {
  const isMobile = useIsMobile();
  const theme = useThemeStore((state) => state.theme);

  return <div className={`themeRoot theme-${theme}`}>{isMobile ? <Bsod /> : <Desktop />}</div>;
}
