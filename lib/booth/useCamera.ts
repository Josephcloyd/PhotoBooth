"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CameraError = "denied" | "notfound" | "busy" | "insecure" | "unknown";
export type CameraStatus = "idle" | "starting" | "ready" | "error";
export type Facing = "user" | "environment";

export const CAMERA_ERROR_COPY: Record<CameraError, { title: string; body: string }> = {
  denied: {
    title: "Camera access was blocked",
    body: "Tap the camera icon in your address bar and choose “Allow”, then try again. Or upload photos from your gallery instead.",
  },
  notfound: {
    title: "We couldn't find a camera",
    body: "This device doesn't seem to have a camera we can use. You can still make a strip by uploading photos.",
  },
  busy: {
    title: "Your camera is busy",
    body: "Another app or tab may be using it (Zoom, Meet, another browser tab). Close it and try again.",
  },
  insecure: {
    title: "Camera needs a secure connection",
    body: "This page was opened with http://, and phones only allow the camera on secure https:// pages. Open the https:// link to the booth instead, or upload photos from your gallery.",
  },
  unknown: {
    title: "The camera didn't start",
    body: "Something went wrong while starting the camera. Try again, or upload photos instead.",
  },
};

function classify(err: unknown): CameraError {
  const name = err instanceof DOMException || err instanceof Error ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "denied";
  if (name === "NotFoundError" || name === "OverconstrainedError" || name === "DevicesNotFoundError") return "notfound";
  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") return "busy";
  return "unknown";
}

/** Owns the getUserMedia stream lifecycle. Stops every track on unmount. */
export function useCamera() {
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [error, setError] = useState<CameraError | null>(null);
  const [facing, setFacing] = useState<Facing>("user");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [canSwitch, setCanSwitch] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const requestId = useRef(0);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStream(null);
  }, []);

  const start = useCallback(
    async (want: Facing = facing) => {
      const id = ++requestId.current;
      if (typeof window !== "undefined" && (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia)) {
        setError("insecure");
        setStatus("error");
        return;
      }
      setStatus("starting");
      setError(null);
      stop();
      try {
        const media = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: want, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (id !== requestId.current) {
          media.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = media;
        setStream(media);
        setFacing(want);
        setStatus("ready");
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          setCanSwitch(devices.filter((d) => d.kind === "videoinput").length > 1);
        } catch {
          setCanSwitch(false);
        }
      } catch (err: unknown) {
        if (id !== requestId.current) return;
        setError(classify(err));
        setStatus("error");
      }
    },
    [facing, stop],
  );

  const switchCamera = useCallback(() => start(facing === "user" ? "environment" : "user"), [facing, start]);

  useEffect(() => () => {
    requestId.current++;
    streamRef.current?.getTracks().forEach((t) => t.stop());
  }, []);

  return { status, error, facing, stream, canSwitch, start, stop, switchCamera };
}
