import { useRef, useState } from 'react';

const TRACK = {
  title: '枫',
  artist: '技术测试音频',
  src: '/assets/feng.flac'
};

export function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }

  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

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
    setIsPlaying(true);
  };

  return (
    <section className="musicPlayer" aria-label="千千静听播放器">
      <div className="musicSkinHeader">
        <div>
          <strong>千千静听</strong>
          <span>TTPlayer XP Skin</span>
        </div>
        <div className="equalizer" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="musicScreen">
        <p>{TRACK.title}</p>
        <span>{TRACK.artist}</span>
      </div>
      <div className="musicControls">
        <button type="button" onClick={togglePlayback} aria-label={isPlaying ? '暂停' : '播放'}>
          {isPlaying ? '暂停' : '播放'}
        </button>
        <input
          aria-label="播放进度"
          type="range"
          min={0}
          max={duration || 100}
          step={0.1}
          value={currentTime}
          onChange={(event) => {
            const nextTime = Number(event.target.value);
            if (audioRef.current) {
              audioRef.current.currentTime = nextTime;
            }
            setCurrentTime(nextTime);
          }}
        />
        <span>
          {formatDuration(currentTime)} / {formatDuration(duration)}
        </span>
      </div>
      <div className="playlist" aria-label="播放列表">
        <button type="button" className="playlistItem playlistItem-active">
          {TRACK.title} - {TRACK.artist}
        </button>
      </div>
      <p className="mediaDisclaimer">仅供技术测试，无商业用途；未内置受版权保护的原始歌曲音频。</p>
      <audio
        ref={audioRef}
        src={TRACK.src}
        preload="metadata"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onEnded={() => setIsPlaying(false)}
      />
    </section>
  );
}
