import type { WindowRecord } from '../types';
import { BitcoinTicker } from './BitcoinTicker';
import { FileExplorer } from './FileExplorer';
import { GameFrame } from './GameFrame';
import { GamesDirectory } from './GamesDirectory';
import { MusicPlayer } from './MusicPlayer';
import { ProfileApp } from './ProfileApp';
import { RecycleBin } from './RecycleBin';
import { SystemMessage } from './SystemMessage';
import { VideoPlayer } from './VideoPlayer';

interface WindowContentProps {
  window: WindowRecord;
}

export function WindowContent({ window }: WindowContentProps) {
  if (window.appId === 'my-computer') {
    const payload = window.payload && 'path' in window.payload ? window.payload : undefined;
    return <FileExplorer initialPath={payload?.path ?? 'root'} />;
  }

  if (window.appId === 'recycle-bin') {
    return <RecycleBin />;
  }

  if (window.appId === 'profile') {
    return <ProfileApp />;
  }

  if (window.appId === 'bitcoin') {
    return <BitcoinTicker />;
  }

  if (window.appId === 'music') {
    return <MusicPlayer />;
  }

  if (window.appId === 'video') {
    return <VideoPlayer />;
  }

  if (window.appId === 'games') {
    return <GamesDirectory />;
  }

  if (window.appId === 'game') {
    const payload = window.payload && 'game' in window.payload ? window.payload : undefined;
    return payload?.game ? <GameFrame game={payload.game} /> : null;
  }

  if (window.appId === 'message') {
    const payload = window.payload && 'message' in window.payload ? window.payload : undefined;
    return <SystemMessage windowId={window.id} message={payload?.message ?? '操作无法完成'} />;
  }

  return null;
}
