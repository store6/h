import { ShieldCheck } from '@phosphor-icons/react';
import { TRUST_BADGE } from '../config.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__mark" aria-label="حِرفة">
        حِرفة
      </div>
      <p className="site-footer__trust">
        <ShieldCheck size={16} weight="regular" aria-hidden="true" />
        {TRUST_BADGE}
      </p>
    </footer>
  );
}
