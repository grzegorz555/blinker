// Spec 012, R4: help when the browser blocks the camera (the author, 2026-11-29). Whether the browser would ask again
// ("prompt") or blocks it ("denied") decides what the help says; a change to "granted" restarts the camera by itself.
// The Permissions API: https://developer.mozilla.org/docs/Web/API/Permissions/query (camera: Chromium, Safari 16+;
// Firefox has no "camera" name, so it is "unknown" there).

export type CameraPermission = PermissionState | 'unknown';

/** Where the steps to allow the camera differ. */
export type HelpPlatform = 'android' | 'ios' | 'desktop';

/** The platform from the user agent; an iPad says "Macintosh" but has touch points. Read on the device only. */
export function helpPlatform(userAgent: string, maxTouchPoints: number): HelpPlatform {
  if (/Android/i.test(userAgent)) return 'android';
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) {
    return 'ios';
  }
  return 'desktop';
}

type PermissionsLike = Pick<Permissions, 'query'> | undefined;

async function query(permissions: PermissionsLike): Promise<PermissionStatus | null> {
  try {
    return (await permissions?.query({ name: 'camera' as PermissionName })) ?? null;
  } catch {
    return null;
  }
}

/** The camera permission now, or "unknown" where the browser cannot say. */
export async function cameraPermission(permissions: PermissionsLike): Promise<CameraPermission> {
  return (await query(permissions))?.state ?? 'unknown';
}

/**
 * Calls `granted` each time the camera permission becomes "granted" (allowed in the browser settings while Blinker
 * is open). Returns the cleanup.
 */
export function onCameraGranted(permissions: PermissionsLike, granted: () => void): () => void {
  let status: PermissionStatus | null = null;
  let stopped = false;
  const onChange = () => {
    if (status?.state === 'granted') granted();
  };
  void query(permissions).then((s) => {
    if (stopped || !s) return;
    status = s;
    s.addEventListener('change', onChange);
  });
  return () => {
    stopped = true;
    status?.removeEventListener('change', onChange);
  };
}
