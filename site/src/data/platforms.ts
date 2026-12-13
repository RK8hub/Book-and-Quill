export const REPO = 'RK8hub/Book-and-Quill';
export const DOWNLOAD_BASE = `https://github.com/${REPO}/releases/latest/download/`;

export interface Platform {
  id: string;
  icon: string;
  format: string;
  nameKey: string;
  noteKey: string;
  size: string;
  asset: string;
}

export const PLATFORMS: Platform[] = [
  {
    id: 'android',
    icon: 'APK',
    format: 'APK',
    nameKey: 'androidName',
    noteKey: 'androidNote',
    size: '~29 MB',
    asset: 'Book-and-Quill-android.apk',
  },
  {
    id: 'linux-appimage',
    icon: 'APP',
    format: 'AppImage',
    nameKey: 'linuxAppImageName',
    noteKey: 'linuxAppImageNote',
    size: '~170 MB',
    asset: 'Book-and-Quill-linux.AppImage',
  },
  {
    id: 'linux-targz',
    icon: 'TGZ',
    format: 'tar.gz',
    nameKey: 'linuxTarName',
    noteKey: 'linuxTarNote',
    size: '~150 MB',
    asset: 'Book-and-Quill-linux.tar.gz',
  },
  {
    id: 'windows',
    icon: 'EXE',
    format: 'EXE',
    nameKey: 'windowsName',
    noteKey: 'windowsNote',
    size: '~90 MB',
    asset: 'Book-and-Quill-windows-setup.exe',
  },
  {
    id: 'macos',
    icon: 'DMG',
    format: 'DMG',
    nameKey: 'macosName',
    noteKey: 'macosNote',
    size: '~120 MB',
    asset: 'Book-and-Quill-macos.dmg',
  },
];

export const downloadUrl = (platform: Platform): string =>
  `${DOWNLOAD_BASE}${platform.asset}`;

export const platformById = (id: string): Platform | undefined =>
  PLATFORMS.find(platform => platform.id === id);
