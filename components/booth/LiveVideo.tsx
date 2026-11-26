"use client";

import { useEffect, useRef, type CSSProperties } from "react";

interface LiveVideoProps {
  stream: MediaStream | null;
  className?: string;
  style?: CSSProperties;
  videoRef?: React.RefObject<HTMLVideoElement | null>;
  label?: string;
}

/** Muted, inline, autoplaying <video> bound to a MediaStream (iOS needs all three). */
export function LiveVideo({ stream, className = "", style, videoRef, label }: LiveVideoProps) {
  const ownRef = useRef<HTMLVideoElement>(null);
  const ref = videoRef ?? ownRef;

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.srcObject = stream;
    if (stream) void v.play().catch(() => undefined);
  }, [stream, ref]);

  return (
    <video
      ref={ref}
      className={className}
      style={style}
      autoPlay
      muted
      playsInline
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
