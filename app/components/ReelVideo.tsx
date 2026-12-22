"use client";

import { useEffect, useRef } from "react";

/* 화면에 보일 때만 재생하는 반복 영상 (움직임 줄이기 설정이면 멈춘 첫 장면만) */
export default function ReelVideo({ name, className, tallMedia }: {
  name: string;
  className?: string;
  tallMedia?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layout = tallMedia ? matchMedia(tallMedia) : null;
    let visible = false;
    const updatePlayback = () => {
      if (visible && !reduce) v.play().catch(() => {}); else v.pause();
    };
    const setPoster = () => {
      v.poster = `/video/${name}_${layout?.matches ? "tall" : "wide"}.jpg`;
    };
    const changeLayout = () => {
      setPoster();
      v.load();
      updatePlayback();
    };
    if (layout) setPoster();
    layout?.addEventListener("change", changeLayout);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      updatePlayback();
    }, { threshold: 0.2 });
    io.observe(v);
    return () => {
      io.disconnect();
      layout?.removeEventListener("change", changeLayout);
    };
  }, [name, tallMedia]);
  return (
    <video ref={ref} className={className} muted loop playsInline preload="metadata" poster={tallMedia ? undefined : `/video/${name}_wide.jpg`} aria-hidden="true">
      <source media={tallMedia ?? "(max-width: 760px)"} src={`/video/${name}_tall.mp4`} type="video/mp4" />
      <source src={`/video/${name}_wide.mp4`} type="video/mp4" />
    </video>
  );
}
