import { useEffect, useRef, useState } from 'react';
import { useClock } from '../hooks/useClock';
import { openApp } from '../lib/launchers';
import { THEME_LABELS, useThemeStore } from '../stores/themeStore';
import { useWindowStore } from '../stores/windowStore';
import type { ThemeId } from '../types';

export function Taskbar() {
  const clock = useClock();
  const [isStartOpen, setIsStartOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const windows = useWindowStore((state) => state.windows);
  const activeWindowId = useWindowStore((state) => state.activeWindowId);
  const toggleTaskbarWindow = useWindowStore((state) => state.toggleTaskbarWindow);
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  useEffect(() => {
    if (!isStartOpen) {
      return undefined;
    }

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsStartOpen(false);
      }
    };

    window.addEventListener('mousedown', closeOnOutsideClick);
    return () => window.removeEventListener('mousedown', closeOnOutsideClick);
  }, [isStartOpen]);

  const launchFromStart = (appId: Parameters<typeof openApp>[0]) => {
    openApp(appId);
    setIsStartOpen(false);
  };

  const chooseTheme = (nextTheme: ThemeId) => {
    setTheme(nextTheme);
    setIsStartOpen(false);
  };

  return (
    <footer className="taskbar" aria-label="Windows XP 任务栏">
      <div className="startArea" ref={menuRef}>
        {isStartOpen ? (
          <nav className="startMenu" aria-label="开始菜单">
            <div className="startMenuHeader">
              <span className="startMenuAvatar" aria-hidden="true">SG</span>
              <strong>StoneGame</strong>
            </div>
            <div className="startMenuBody">
              <button type="button" onClick={() => launchFromStart('profile')}>
                <span className="startMenuIcon startMenuIcon-profile" aria-hidden="true" />
                个人档案
              </button>
              <button type="button" onClick={() => launchFromStart('bitcoin')}>
                <span className="startMenuIcon startMenuIcon-bitcoin" aria-hidden="true" />
                比特币行情
              </button>
              <button type="button" onClick={() => launchFromStart('my-computer')}>
                <span className="startMenuIcon startMenuIcon-computer" aria-hidden="true" />
                我的电脑
              </button>
              <button type="button" onClick={() => launchFromStart('games')}>
                <span className="startMenuIcon startMenuIcon-games" aria-hidden="true" />
                游戏
              </button>
              <div className="startMenuSeparator" />
              <section className="themeChooser" aria-label="切换系统风格">
                <span>切换系统风格</span>
                {(Object.keys(THEME_LABELS) as ThemeId[]).map((themeId) => (
                  <button
                    key={themeId}
                    type="button"
                    className={theme === themeId ? 'themeChoice themeChoice-active' : 'themeChoice'}
                    onClick={() => chooseTheme(themeId)}
                  >
                    <span aria-hidden="true">{theme === themeId ? '✓' : ''}</span>
                    {THEME_LABELS[themeId]}
                  </button>
                ))}
              </section>
            </div>
            <div className="startMenuFooter">Web XP Session</div>
          </nav>
        ) : null}
        <button
          type="button"
          className={`startButton ${isStartOpen ? 'startButton-active' : ''}`}
          aria-label="开始菜单"
          aria-expanded={isStartOpen}
          onClick={() => setIsStartOpen((value) => !value)}
        >
          <span className="startFlag" aria-hidden="true">
            <span />
          </span>
          开始
        </button>
      </div>
      <div className="taskbarPrograms" role="list" aria-label="运行中的程序">
        {windows.map((window) => (
          <div role="listitem" key={window.id} className="taskbarProgramItem">
            <button
              type="button"
              aria-pressed={activeWindowId === window.id && window.status !== 'minimized'}
              className={`taskbarProgram ${
                activeWindowId === window.id && window.status !== 'minimized' ? 'taskbarProgram-active' : ''
              }`}
              onClick={() => toggleTaskbarWindow(window.id)}
            >
              {window.title}
            </button>
          </div>
        ))}
      </div>
      <div className="systemTray" aria-label="系统托盘">
        <span className="trayIcon" aria-hidden="true" />
        <time>{clock}</time>
      </div>
    </footer>
  );
}
