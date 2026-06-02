import { useEffect, useRef, useState } from 'react';
import { formatDuration } from './MusicPlayer';

export function Bsod() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        setAutoplayBlocked(false);
      })
      .catch(() => setAutoplayBlocked(true));
  }, []);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    await audio.play();
    setAutoplayBlocked(false);
    setIsPlaying(true);
  };

  return (
    <main className="bsod" role="alert" aria-label="移动端蓝屏提示">
      <section>
        <h1>StoneGame石头世纪娱乐</h1>
        <p>STOP: 0x0000007B (TOUCH_DEVICE_DETECTED)</p>
        <p>这个怀旧桌面需要鼠标、双击、拖拽和窗口缩放。请使用桌面浏览器访问。</p>
        <div className="bsodPlayer" aria-label="移动端音乐播放器">
          <div>
            <strong>Now Playing: 枫</strong>
            <span>
              {formatDuration(currentTime)} / {formatDuration(duration)}
            </span>
          </div>
          <button type="button" onClick={togglePlayback} aria-label={isPlaying ? '暂停移动端音乐' : '播放移动端音乐'}>
            {isPlaying ? '暂停' : '播放'}
          </button>
          {autoplayBlocked ? <small>浏览器阻止了自动播放，请点击播放。</small> : <small>蓝屏电台自动播放中</small>}
          <audio
            ref={audioRef}
            src="/assets/feng.flac"
            loop
            preload="auto"
            onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            onEnded={() => setIsPlaying(false)}
          />
        </div>
        <p>Technical information: XP_DESKTOP_REQUIRES_POINTER_AND_KEYBOARD</p>
      </section>
    </main>
  );
}
