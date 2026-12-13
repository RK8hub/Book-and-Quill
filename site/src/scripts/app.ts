import {PLATFORMS, REPO, downloadUrl, platformById} from '../data/platforms';
import {STRINGS, type Lang} from '../data/strings';

const BASE = import.meta.env.BASE_URL;

const storage = (() => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
})();

const storedLang = storage?.getItem('bq-lang');
let lang: Lang =
  storedLang === 'es' || storedLang === 'en'
    ? storedLang
    : (navigator.language || 'es').toLowerCase().startsWith('en')
      ? 'en'
      : 'es';

const t = (key: string): string => STRINGS[lang][key] ?? key;

const cart = new Set<string>();
const $ = <T extends Element = Element>(selector: string): T | null =>
  document.querySelector<T>(selector);
const $$ = <T extends Element = Element>(selector: string): T[] =>
  Array.from(document.querySelectorAll<T>(selector));

function fmtSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${Math.round(mb)} MB`;
}

function renderCart(): void {
  const list = $('#cartItems');
  if (list) {
    list.textContent = '';
    for (const id of cart) {
      const platform = platformById(id);
      if (!platform) continue;
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = t(platform.nameKey);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.dataset.remove = id;
      remove.setAttribute('aria-label', `${t('remove')}: ${t(platform.nameKey)}`);
      remove.textContent = '×';
      li.append(name, remove);
      list.append(li);
    }
  }

  $$('.item').forEach(item => {
    const id = (item as HTMLElement).dataset.platform ?? '';
    item.classList.toggle('is-in-cart', cart.has(id));
  });

  const total = $('#cartTotal');
  if (total) total.textContent = '0';

  const empty = $('#cartEmpty');
  if (empty) (empty as HTMLElement).hidden = cart.size > 0;

  const checkout = $<HTMLButtonElement>('#checkout');
  if (checkout) checkout.disabled = cart.size === 0;
}

function updateBannerText(): void {
  const banner = $('[data-banner]');
  const text = $('[data-banner-text]');
  if (!banner || !text) return;
  text.textContent = t(
    banner.classList.contains('is-fools') ? 'bannerFools' : 'banner',
  );
}

function applyLanguage(): void {
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach(el => {
    const key = (el as HTMLElement).dataset.i18n ?? '';
    const value = STRINGS[lang][key];
    if (value) el.textContent = value;
  });
  const langBtn = $('#lang');
  if (langBtn) langBtn.textContent = lang === 'es' ? 'EN' : 'ES';
  updateBannerText();
  renderCart();
}

function setLanguage(next: Lang): void {
  lang = next;
  storage?.setItem('bq-lang', lang);
  applyLanguage();
}

function goToDownloads(): void {
  const ids = Array.from(cart);
  const only = ids.length === 1 ? platformById(ids[0]) : undefined;
  window.location.assign(
    only ? downloadUrl(only) : `https://github.com/${REPO}/releases/latest`,
  );
}

function runRaptor(): void {
  const el = document.createElement('div');
  el.className = 'raptor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<span class="raptor-text">RAWR!</span><img class="raptor-img" src="${BASE}assets/img/velociraptor.png" alt="" />`;
  document.body.append(el);
  window.setTimeout(() => el.remove(), 2600);
}

function showFiddlesticks(): void {
  const egg = document.createElement('div');
  egg.textContent = 'FIDDLESTICKS!!!1';
  egg.style.cssText =
    'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-6deg);' +
    'z-index:99;padding:18px 26px;font-size:clamp(20px,5vw,44px);font-weight:700;' +
    'color:#241304;background:#e0842f;border:4px solid #111;' +
    'box-shadow:inset 4px 4px 0 rgba(255,255,255,.18),inset -4px -4px 0 rgba(0,0,0,.4),8px 8px 0 rgba(0,0,0,.4);' +
    'pointer-events:none;';
  document.body.append(egg);
  window.setTimeout(() => egg.remove(), 2200);
}

function konami(): void {
  const seq = [
    'ArrowUp',
    'ArrowUp',
    'ArrowDown',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowLeft',
    'ArrowRight',
    'b',
    'a',
  ];
  let pos = 0;
  window.addEventListener('keydown', event => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    pos = key === seq[pos] ? pos + 1 : key === seq[0] ? 1 : 0;
    if (pos === seq.length) {
      pos = 0;
      showFiddlesticks();
      runRaptor();
    }
  });
}

interface ReleaseAsset {
  name: string;
  size: number;
}

interface Release {
  tag_name?: string;
  assets?: ReleaseAsset[];
}

async function loadReleaseInfo(): Promise<void> {
  if (!window.fetch) return;
  try {
    const res = await fetch(
      `https://api.github.com/repos/${REPO}/releases/latest`,
      {headers: {Accept: 'application/vnd.github+json'}},
    );
    if (!res.ok) return;
    const release = (await res.json()) as Release;
    const version = String(release.tag_name ?? '').replace(/^v/, '');
    if (version) {
      $$('[data-version]').forEach(el => {
        el.textContent = version;
      });
    }
    const byAsset = new Map(
      (release.assets ?? []).map(asset => [asset.name, asset]),
    );
    for (const platform of PLATFORMS) {
      const asset = byAsset.get(platform.asset);
      const size = asset ? fmtSize(asset.size) : '';
      if (size) {
        $$(`[data-size="${platform.id}"]`).forEach(el => {
          el.textContent = size;
        });
      }
    }
  } catch {
    // Offline or rate limited: keep the static fallback values.
  }
}

document.addEventListener('DOMContentLoaded', () => {
  applyLanguage();
  void loadReleaseInfo();
  konami();

  const langBtn = $('#lang');
  if (langBtn) {
    langBtn.addEventListener('click', () =>
      setLanguage(lang === 'es' ? 'en' : 'es'),
    );
  }

  const banner = $('[data-banner]');
  if (banner) {
    banner.addEventListener('click', () => {
      banner.classList.toggle('is-fools');
      updateBannerText();
    });
  }

  document.addEventListener('click', event => {
    const target = event.target as Element | null;
    const add = target?.closest<HTMLElement>('[data-add]');
    if (add) {
      cart.add(add.dataset.add ?? '');
      renderCart();
      return;
    }
    const remove = target?.closest<HTMLElement>('[data-remove]');
    if (remove) {
      cart.delete(remove.dataset.remove ?? '');
      renderCart();
    }
  });

  const checkout = $<HTMLButtonElement>('#checkout');
  if (checkout) {
    checkout.addEventListener('click', () => {
      if (cart.size === 0) return;
      const label =
        checkout.querySelector<HTMLElement>('[data-i18n="checkout"]') ?? checkout;
      label.textContent = 'Fiddlesticks!!!1';
      runRaptor();
      window.setTimeout(goToDownloads, 1200);
      window.setTimeout(() => {
        label.textContent = t('checkout');
      }, 2800);
    });
  }
});
