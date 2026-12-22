"use client";
import { useRestoUi } from "./Shared.jsx";
import { useFoodMoney } from "../../lib/foodMoney.js";

/** Ce que le client paie : sous-total, Frais Hcompany, total. Montants du serveur, sans détail des frais. La livraison se paie à part. */
export default function OrderTotals({ o, delivery }) {
  const t = useRestoUi().totals;
  const money = useFoodMoney(o.currency);
  const row = "flex justify-between gap-4";
  return (
    <div className="text-sm space-y-1" data-order-totals>
      <dl className="space-y-1">
        <div className={`${row} text-ink-soft`}><dt>{t.items}</dt><dd>{money(o.items_total)}</dd></div>
        {o.service_fee != null && <div className={`${row} text-ink-soft`}><dt>{t.fee}</dt><dd>{money(o.service_fee)}</dd></div>}
        {o.fees_known_total > 0 && <div className={`${row} text-ink-soft`}><dt>{t.oldDelivery}</dt><dd>{money(o.fees_known_total)}</dd></div>}
        <div className={`${row} font-medium text-ink text-base border-t border-line pt-2 mt-2`}><dt>{t.total}</dt><dd>{money(o.grand_total)}</dd></div>
      </dl>
      {delivery && !(o.fees_known_total > 0) && <p className="text-xs text-ink-soft pt-1">{t.deliveryApart}</p>}
    </div>
  );
}
