import {Platform} from 'react-native';
import Sound from 'react-native-sound';

Sound.setCategory('Playback', true);

// On Android `react-native-sound` only resolves files inside the APK assets
// when the path is prefixed with `asset:/`. Without it the native side strips
// the extension, looks for a `raw` resource and a relative file, and fails.
const SOUND_DIR = Platform.OS === 'android' ? 'asset:/sounds' : 'sounds';
const cache: Record<string, Sound | null> = {};

function load(name: string): Sound | null {
  if (cache[name] !== undefined) {
    return cache[name];
  }
  cache[name] = null;
  const sound = new Sound(`${SOUND_DIR}/${name}.ogg`, Sound.MAIN_BUNDLE, (error) => {
    cache[name] = error ? null : sound;
  });
  cache[name] = sound;
  return sound;
}

export function playSound(name: string): void {
  const sound = load(name);
  if (!sound || !sound.isLoaded()) {
    return;
  }
  sound.stop(() => {
    sound.play();
  });
}

export function preloadSounds(): void {
  [SFX.click, ...SFX.pageFlip].forEach(load);
}

export const SFX = {
  click: 'click_stereo',
  pageFlip: ['open_flip1', 'open_flip2', 'open_flip3'],
};
