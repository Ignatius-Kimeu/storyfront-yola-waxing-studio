import { $ } from './site.js';
import('./monogram.js').then(({ mountMonogram }) => { const m = mountMonogram($('#nfMono'), { scale: innerWidth < 760 ? 1.3 : 1 }); addEventListener('click', () => m.spin()); }).catch(() => $('#nfMono').remove());
