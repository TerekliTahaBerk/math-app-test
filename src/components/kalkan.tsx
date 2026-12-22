import { Component } from 'react';
import type { ReactNode } from 'react';
import { S, head } from '../art/art';
import { seaBg } from '../art/ui';
import { t } from '../i18n';
import { show } from '../state/nav';
import { setSave } from '../state/save';
import { Bg, Btn, Raw } from './ui';

/** Bir ekran çizilemezse boş sayfa yerine Tosbi ve haritaya dönüş düğmesi görünür. İlerleme durur; yalnız yarım seviye bırakılır, yoksa "Devam et" çocuğu aynı bozuk ekrana geri götürebilir. App her ziyarette yeniden kurar. */
export class Kalkan extends Component<{ children: ReactNode }, { broken: boolean }> {
  override state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  override render() {
    if (!this.state.broken) return this.props.children;
    return (
      <div data-ekran="kalkan"><Bg html={seaBg()} />
        <div aria-hidden="true" style={{ position: 'absolute', left: 65, top: 210 }}><Raw html={S('-112 -100 224 212', 260, 246, head('l'))} /></div>
        <Btn id="kalkan-harita" w={300} h={78} fs={28} label={t('ui.backToMap')} onClick={() => { setSave({ half: null }); show({ n: 'harita' }); }} style={{ position: 'absolute', left: 45, bottom: 60 }} />
      </div>
    );
  }
}
