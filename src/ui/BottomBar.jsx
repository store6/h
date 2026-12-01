import { useState } from 'react';
import { ShoppingBag } from '@phosphor-icons/react';
import { useConfigurator } from '../state/ConfiguratorContext.jsx';
import { formatSAR, installmentText } from '../state/specText.js';

export default function BottomBar() {
  const { price, storeUrl, checkout } = useConfigurator();
  const [leaving, setLeaving] = useState(false);

  function handleOrder(event) {
    event.preventDefault();
    if (leaving) return;
    setLeaving(true);
    checkout();
  }

  return (
    <div className="bottom-bar">
      <div className="bottom-bar__inner">
        <div className="bottom-bar__price">
          <span>الإجمالي</span>
          <strong className="tabular">{formatSAR(price.total)} ر.س</strong>
          <small>
            سعر القطعة {formatSAR(price.unitPrice)} ر.س × الكمية {price.quantity}
          </small>
          <small className="installment-pill">{installmentText(price.total)}</small>
        </div>
        <a
          className="btn btn--primary bottom-bar__cta"
          href={storeUrl}
          onClick={handleOrder}
          aria-disabled={leaving}
        >
          <ShoppingBag size={19} weight="bold" aria-hidden="true" />
          <span>{leaving ? 'جارٍ فتح متجر حِرفة…' : 'اطلب طاولة اليكس من متجر حِرفة'}</span>
        </a>
      </div>
    </div>
  );
}
