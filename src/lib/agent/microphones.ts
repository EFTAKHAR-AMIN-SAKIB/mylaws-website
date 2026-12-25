/** Which microphone to use. A browser may hand us a virtual one (a phone-camera app, a mixer) that carries no sound. */
export interface Microphone {
  id: string;
  name: string;
}
type Device = Pick<MediaDeviceInfo, 'deviceId' | 'kind' | 'label'>;

const VIRTUAL = /\b(camo|droidcam|iriun|epoccam|ivcam|virtual|vb-audio|cable output|voicemeeter|voicemod|stereo mix|blackhole|soundflower|loopback|monitor of|obs)\b/i;
export const isVirtualMic = (name: string): boolean => VIRTUAL.test(name);

/** "Default - Microphone (X)" and "Communications - Microphone (X)" are second names of a microphone that is listed too. */
export function listMicrophones(devices: readonly Device[]): Microphone[] {
  return devices
    .filter((d) => d.kind === 'audioinput' && d.deviceId && d.label && d.deviceId !== 'default' && d.deviceId !== 'communications')
    .map((d) => ({ id: d.deviceId, name: d.label.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)$/i, '') }));
}

/** The microphone to move to when the browser gave us a virtual one, or null to stay. The system default comes first. */
export function betterMicrophone(current: string, devices: readonly Device[]): Microphone | null {
  if (!isVirtualMic(current)) return null;
  const real = listMicrophones(devices).filter((m) => !isVirtualMic(m.name));
  const systemDefault = devices.find((d) => d.kind === 'audioinput' && d.deviceId === 'default')?.label ?? '';
  return real.find((m) => systemDefault.includes(m.name)) ?? real[0] ?? null;
}

const KEY = 'mylaws_agent_mic';
export function savedMicrophone(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
export function saveMicrophone(id: string): void {
  try {
    localStorage.setItem(KEY, id);
  } catch {}
}
