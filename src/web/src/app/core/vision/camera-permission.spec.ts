// Spec 012, R4: the platform for the steps, the permission state, and the restart when it becomes "granted".
import { cameraPermission, helpPlatform, onCameraGranted } from './camera-permission';

class FakeStatus extends EventTarget {
  constructor(public state: PermissionState) {
    super();
  }
  set(state: PermissionState): void {
    this.state = state;
    this.dispatchEvent(new Event('change'));
  }
}

const permissions = (status: FakeStatus) => ({
  query: vi.fn(async () => status as unknown as PermissionStatus),
});

describe('camera permission help', () => {
  it('tells Android, iPhone and iPad (also as "Macintosh" with touch) from a computer', () => {
    expect(helpPlatform('Mozilla/5.0 (Linux; Android 14; Pixel 7) Chrome/130', 5)).toBe('android');
    expect(helpPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari', 5)).toBe(
      'ios',
    );
    expect(helpPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari', 5)).toBe('ios');
    expect(helpPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari', 0)).toBe(
      'desktop',
    );
    expect(helpPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130', 0)).toBe('desktop');
  });

  it('reads the state, or "unknown" without the API or when the browser has no "camera" name', async () => {
    expect(await cameraPermission(permissions(new FakeStatus('denied')))).toBe('denied');
    expect(await cameraPermission(undefined)).toBe('unknown');
    const failing = {
      query: vi.fn(async () => {
        throw new TypeError('camera is not a valid permission name');
      }),
    };
    expect(await cameraPermission(failing)).toBe('unknown');
  });

  it('calls back each time the permission becomes "granted", and not after the cleanup', async () => {
    const status = new FakeStatus('denied');
    const granted = vi.fn();
    const stop = onCameraGranted(permissions(status), granted);
    await Promise.resolve();
    await Promise.resolve();
    status.set('prompt');
    expect(granted).not.toHaveBeenCalled();
    status.set('granted');
    expect(granted).toHaveBeenCalledTimes(1);
    stop();
    status.set('denied');
    status.set('granted');
    expect(granted).toHaveBeenCalledTimes(1);
  });

  it('does nothing without the API', () => {
    const stop = onCameraGranted(undefined, vi.fn());
    expect(() => stop()).not.toThrow();
  });
});
