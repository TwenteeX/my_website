import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Flower2, Sparkles, Waves, Play, Pause, Volume2, VolumeX, RotateCcw, Maximize, Minimize, Plus, Minus, MoveHorizontal } from 'lucide-react';
import RoomifyPanorama from '@/lib/RoomifyPanorama';
import './RoomifyViewer.css';

const scenes = [
  { file: 'original', en: 'Original', zh: '原始空间', Icon: Box },
  { file: 'monet-garden', en: 'Monet Garden', zh: '莫奈花园', Icon: Flower2 },
  { file: 'wizard-world', en: 'Magic World', zh: '魔法世界', Icon: Sparkles },
  { file: 'underwater', en: 'Underwater', zh: '海底世界', Icon: Waves },
];
const copy = {
  en: {
    preview: 'Roomify · 360° preview', choose: 'Choose a world', hint: 'Drag to look around',
    canvas: '360° panorama. Drag to look around. Arrow keys turn; plus and minus zoom; Home resets the view.',
    loading: 'Loading this world…', buffering: 'Buffering…', slow: 'Still loading. You can try another world.',
    error: 'This scene could not load. Retry or choose another world.', blocked: 'Press play to explore.',
    fallback: '360° is unavailable in this browser. Showing the panoramic video.',
    play: 'Play video', pause: 'Pause video', soundOn: 'Turn sound on', soundOff: 'Turn sound off',
    reset: 'Recenter view', zoomIn: 'Zoom in', zoomOut: 'Zoom out', fullscreen: 'Enter fullscreen', exit: 'Exit fullscreen',
    retry: 'Retry',
  },
  zh: {
    preview: 'Roomify · 360° 全景', choose: '选择场景', hint: '拖动探索四周',
    canvas: '360° 全景。拖动查看四周；方向键调整视角，加减键缩放，Home 键复位。',
    loading: '正在载入场景…', buffering: '正在缓冲…', slow: '仍在载入，也可以切换其他场景。',
    error: '场景暂时无法加载，请重试或选择其他场景。', blocked: '点击播放，开始探索。',
    fallback: '当前浏览器无法显示 360° 视图，已切换为全景视频。',
    play: '播放视频', pause: '暂停视频', soundOn: '开启声音', soundOff: '关闭声音',
    reset: '视角复位', zoomIn: '放大', zoomOut: '缩小', fullscreen: '进入全屏', exit: '退出全屏',
    retry: '重新加载',
  },
};

function Control({ label, Icon, ...props }) {
  return <button type="button" className="roomify-control" aria-label={label} title={label} {...props}>
    <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
  </button>;
}

export default function RoomifyViewer({ language }) {
  const t = copy[language] || copy.en;
  const root = useRef(null);
  const video = useRef(null);
  const canvas = useRef(null);
  const panorama = useRef(null);
  const generation = useRef(0);
  const desiredPlaying = useRef(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const active = useRef(true);
  const [scene, setScene] = useState(0);
  const [retry, setRetry] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [status, setStatus] = useState('loading');
  const [flat, setFlat] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const play = useCallback(async () => {
    const current = video.current;
    const request = generation.current;
    try {
      await current.play();
      // A scene change, scroll, or unmount may happen before play() resolves.
      if (request === generation.current && (!active.current || !desiredPlaying.current)) current.pause();
    } catch (error) {
      if (request === generation.current && active.current && error.name !== 'AbortError' && !current.error) setStatus('blocked');
    }
  }, []);

  useEffect(() => {
    const current = video.current;
    try { panorama.current = new RoomifyPanorama(canvas.current, current, () => setFlat(true)); }
    catch { setFlat(true); }
    let inView = true;
    const updateActivity = () => {
      active.current = inView && !document.hidden;
      panorama.current?.setActive(active.current);
      if (!active.current) current.pause();
      else if (desiredPlaying.current && current.currentSrc) void play();
    };
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; updateActivity(); });
    observer.observe(root.current);
    const updateFullscreen = () => setFullscreen(document.fullscreenElement === root.current);
    document.addEventListener('visibilitychange', updateActivity);
    document.addEventListener('fullscreenchange', updateFullscreen);
    updateActivity();
    return () => {
      generation.current++;
      active.current = false;
      observer.disconnect();
      document.removeEventListener('visibilitychange', updateActivity);
      document.removeEventListener('fullscreenchange', updateFullscreen);
      panorama.current?.dispose();
      panorama.current = null;
      current.pause();
      current.removeAttribute('src');
      current.load();
    };
  }, [play]);

  useEffect(() => {
    const current = video.current;
    generation.current++;
    current.pause();
    setStatus('loading');
    current.src = '/roomify-demo/' + scenes[scene].file + '.mp4';
    current.load();
    panorama.current?.invalidate();
    const timer = setTimeout(() => {
      if (current.readyState < 2 && !current.error) setStatus('slow');
    }, 12000);
    if (desiredPlaying.current && active.current) void play();
    return () => { clearTimeout(timer); generation.current++; };
  }, [scene, retry, play]);

  // Full-window fallback also supports browsers that disallow native fullscreen.
  useEffect(() => {
    if (!expanded) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = event => {
      if (event.key === 'Escape') { setExpanded(false); return; }
      if (event.key !== 'Tab') return;
      const targets = [...root.current.querySelectorAll('button:not(:disabled), canvas[tabindex="0"]')];
      const first = targets[0], last = targets.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [expanded]);

  const togglePlayback = () => {
    desiredPlaying.current = !playing;
    if (desiredPlaying.current) void play();
    else video.current.pause();
  };
  const toggleSound = () => {
    const current = video.current;
    current.muted = !current.muted;
    if (desiredPlaying.current && current.paused) void play();
  };
  const toggleFullscreen = async () => {
    if (expanded) { setExpanded(false); return; }
    try {
      if (document.fullscreenElement === root.current) await document.exitFullscreen();
      else if (document.fullscreenEnabled && root.current.requestFullscreen) await root.current.requestFullscreen();
      else setExpanded(true);
    } catch { setExpanded(true); }
  };

  return <section ref={root} className={'roomify-hero' + (flat ? ' is-flat' : '') + (expanded ? ' is-expanded' : '')} role={expanded ? 'dialog' : 'region'} aria-modal={expanded || undefined} aria-label={t.preview}>
    <video ref={video} className="roomify-video" muted loop playsInline preload="auto" aria-label={scenes[scene][language] || scenes[scene].en}
      onLoadedData={() => { setStatus(''); panorama.current?.invalidate(); }}
      onPlaying={() => { setPlaying(true); setStatus(''); }}
      onPause={() => setPlaying(false)}
      onWaiting={() => setStatus('buffering')}
      onError={() => setStatus('error')}
      onVolumeChange={() => setSound(!video.current.muted)} />
    <canvas ref={canvas} className="roomify-canvas" tabIndex={flat ? -1 : 0} aria-label={t.canvas} aria-describedby="roomify-look-hint" />
    <div className="roomify-overlay" aria-hidden="true" />
    <div className="roomify-topline"><span>{t.preview}</span><span>{String(scene + 1).padStart(2, '0')} / 04</span></div>
    {(status || flat) && <div className="roomify-message" role="status" aria-live="polite">
      <p>{status ? t[status] : t.fallback}</p>
      {(status === 'error' || status === 'blocked') && <button type="button" onClick={() => {
        desiredPlaying.current = true;
        if (status === 'error') setRetry(value => value + 1);
        else void play();
      }}><Play size={15} aria-hidden="true" />{status === 'error' ? t.retry : t.play}</button>}
    </div>}
    <div className="roomify-dock">
      <div className="roomify-toolbar">
        <p id="roomify-look-hint" className="roomify-hint"><MoveHorizontal size={17} aria-hidden="true" />{flat ? '360° video' : t.hint}</p>
        <div className="roomify-controls">
          <Control label={playing ? t.pause : t.play} Icon={playing ? Pause : Play} onClick={togglePlayback} />
          <Control label={sound ? t.soundOff : t.soundOn} Icon={sound ? Volume2 : VolumeX} aria-pressed={sound} onClick={toggleSound} />
          <span className="roomify-control-divider" aria-hidden="true" />
          <Control label={t.zoomOut} Icon={Minus} disabled={flat} onClick={() => panorama.current?.zoom(5)} />
          <Control label={t.zoomIn} Icon={Plus} disabled={flat} onClick={() => panorama.current?.zoom(-5)} />
          <Control label={t.reset} Icon={RotateCcw} disabled={flat} onClick={() => panorama.current?.reset()} />
          <Control label={fullscreen || expanded ? t.exit : t.fullscreen} Icon={fullscreen || expanded ? Minimize : Maximize} onClick={toggleFullscreen} />
        </div>
      </div>
      <div className="roomify-scenes" role="group" aria-label={t.choose}>
        {scenes.map(({ file, Icon, ...names }, index) => <button type="button" key={file} aria-pressed={scene === index} onClick={() => setScene(index)}>
          <Icon size={19} strokeWidth={1.5} aria-hidden="true" /><span>{names[language] || names.en}</span>
        </button>)}
      </div>
    </div>
  </section>;
}
