import type Hls from 'hls.js';
import { useEffect, useRef, useState } from 'react';

const SAMPLE_MP4 = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

export function isSupportedVideoUrl(value: string) {
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) && /\.(mp4|m3u8)(\?.*)?$/i.test(url.pathname + url.search);
  } catch {
    return false;
  }
}

export function isHlsUrl(value: string) {
  return /\.m3u8(\?.*)?$/i.test(new URL(value).pathname + new URL(value).search);
}

export function VideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [input, setInput] = useState(SAMPLE_MP4);
  const [source, setSource] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !source) {
      return undefined;
    }

    let disposed = false;
    let hls: Hls | undefined;

    const connect = async () => {
      if (isHlsUrl(source)) {
        const { default: HlsConstructor } = await import('hls.js/dist/hls.light.mjs');
        if (disposed) {
          return;
        }

        if (HlsConstructor.isSupported()) {
          hls = new HlsConstructor();
          hls.loadSource(source);
          hls.attachMedia(video);
          return;
        }
      }

      video.src = source;
    };

    void connect();

    return () => {
      disposed = true;
      hls?.destroy();
      video.removeAttribute('src');
      video.load();
    };
  }, [source]);

  const loadSource = () => {
    const nextSource = input.trim();
    if (!isSupportedVideoUrl(nextSource)) {
      setError('请输入 http(s) 开头的 .mp4 或 .m3u8 链接。');
      return;
    }

    setError('');
    setSource(nextSource);
  };

  return (
    <section className="videoPlayer" aria-label="快播播放器">
      <div className="qvodHeader">
        <strong>快播</strong>
        <span>Online Video Player</span>
      </div>
      <div className="videoStage">
        <video ref={videoRef} controls playsInline data-testid="qvod-video" />
        {!source ? <span className="videoPlaceholder">等待载入视频链接</span> : null}
      </div>
      <div className="videoControls">
        <input
          aria-label="在线视频链接"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="https://tianmagame.net/video.mp4"
        />
        <button type="button" onClick={loadSource}>
          播放链接
        </button>
        <button type="button" onClick={() => setInput(SAMPLE_MP4)}>
          示例
        </button>
      </div>
      {error ? <p className="formError">{error}</p> : null}
    </section>
  );
}
