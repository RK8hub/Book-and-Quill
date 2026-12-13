type Callback = (error?: unknown) => void;

const cache: Record<string, HTMLAudioElement> = {};

export default class Sound {
  static MAIN_BUNDLE = '';

  static setCategory(): void {}

  private audio: HTMLAudioElement | null = null;

  constructor(filename: string, _bundle?: string, callback?: Callback) {
    const name = filename
      .replace(/^sounds\//, '')
      .replace(/\.ogg$/, '');
    if (!cache[name]) {
      cache[name] = new Audio(`sounds/${name}.ogg`);
    }
    this.audio = cache[name];
    callback?.();
  }

  stop(callback?: () => void): void {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
    callback?.();
  }

  play(callback?: Callback): void {
    if (!this.audio) {
      callback?.();
      return;
    }
    this.audio
      .play()
      .then(() => callback?.())
      .catch(error => callback?.(error));
  }

  release(): void {
    this.audio = null;
  }
}

export function preloadSounds(): void {
  [SFX.click, ...SFX.pageFlip].forEach(name => {
    if (!cache[name]) {
      cache[name] = new Audio(`sounds/${name}.ogg`);
    }
  });
}

export function playSound(name: string): void {
  const sound = new Sound(`sounds/${name}.ogg`);
  sound.stop(() => sound.play());
}

export const SFX = {
  click: 'click_stereo',
  pageFlip: ['open_flip1', 'open_flip2', 'open_flip3'],
};
