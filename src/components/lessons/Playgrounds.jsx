import { useState } from 'react';
import { formatILS, formatUSD } from '../../utils/formatters';
import { TRADING_COSTS } from '../../utils/constants';
import Num from '../common/Num';

function Slider({ label, value, min, max, step = 1, onChange, display }) {
  return (
    <label className="block">
      <div className="flex justify-between text-sm font-bold text-gray-700 mb-1">
        <span>{label}</span>
        <Num>{display ?? value}</Num>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary-500"
      />
    </label>
  );
}

// Compound interest: shows the snowball growing year by year
export function CompoundPlayground() {
  const [amount, setAmount] = useState(1000);
  const [rate, setRate] = useState(7);
  const [years, setYears] = useState(30);

  const rows = [];
  for (let y = 0; y <= years; y++) {
    rows.push({ y, compound: amount * Math.pow(1 + rate / 100, y), simple: amount * (1 + (rate / 100) * y) });
  }
  const final = rows[rows.length - 1];
  const max = final.compound;
  const every = Math.max(1, Math.ceil(years / 15));
  const bars = rows.filter(r => r.y % every === 0 || r.y === years);

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-4">
        <Slider label="כמה שמים" value={amount} min={100} max={10000} step={100} onChange={setAmount} display={formatILS(amount)} />
        <Slider label="תשואה בשנה" value={rate} min={1} max={15} onChange={setRate} display={`${rate}%`} />
        <Slider label="כמה שנים" value={years} min={1} max={50} onChange={setYears} display={years} />
      </div>

      <div className="flex items-end gap-1 h-40 bg-sky-50 rounded-xl p-2" dir="ltr">
        {bars.map(r => (
          <div key={r.y} className="flex-1 flex flex-col justify-end items-center h-full" title={`שנה ${r.y}: ${formatILS(r.compound)}`}>
            <div className="w-full bg-primary-500 rounded-t" style={{ height: `${Math.max(2, (r.compound / max) * 100)}%` }} />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-xs text-gray-500" dir="ltr">
        <span>שנה 0</span>
        <span>שנה {years}</span>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 text-center">
        <div className="bg-gray-100 rounded-xl p-3">
          <p className="text-sm text-gray-600">ריבית רגילה (רק על הסכום המקורי)</p>
          <p className="text-xl font-bold">{formatILS(final.simple)}</p>
        </div>
        <div className="bg-green-100 rounded-xl p-3">
          <p className="text-sm text-green-800">ריבית דריבית ❄️</p>
          <p className="text-2xl font-extrabold text-green-700">{formatILS(final.compound)}</p>
        </div>
      </div>
      <p className="text-center text-sm text-gray-600">
        ההפרש: <b>{formatILS(final.compound - final.simple)}</b> שנוצרו רק מריבית על ריבית!
      </p>
    </div>
  );
}

// Bid / ask: a price tag that shows both prices and the gap
export function SpreadPlayground() {
  const [mid, setMid] = useState(100);
  const half = TRADING_COSTS.SPREAD / 2;
  const ask = mid * (1 + half);
  const bid = mid * (1 - half);

  return (
    <div className="space-y-4">
      <Slider label="מחיר השוק של המניה" value={mid} min={10} max={500} step={10} onChange={setMid} display={formatUSD(mid)} />
      <div className="grid grid-cols-3 gap-2 text-center items-center">
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3">
          <p className="text-xs text-red-700">אתם קונים ב־</p>
          <p className="text-lg font-extrabold text-red-700"><Num>{formatUSD(ask)}</Num></p>
          <p className="text-xs text-gray-500">מחיר קנייה (Ask)</p>
        </div>
        <div className="text-center">
          <p className="text-2xl">↔️</p>
          <p className="text-xs text-gray-600">פער: <Num>{formatUSD(ask - bid)}</Num></p>
        </div>
        <div className="bg-green-50 border-2 border-green-200 rounded-xl p-3">
          <p className="text-xs text-green-700">אתם מוכרים ב־</p>
          <p className="text-lg font-extrabold text-green-700"><Num>{formatUSD(bid)}</Num></p>
          <p className="text-xs text-gray-500">מחיר מכירה (Bid)</p>
        </div>
      </div>
      <p className="text-center text-sm text-gray-600">
        קנייה ומכירה מיידית של 10 מניות = הפסד של <b><Num>{formatUSD((ask - bid) * 10)}</Num></b> עוד לפני עמלה.
      </p>
    </div>
  );
}

// Short selling: drag the final price and see profit or loss
export function ShortPlayground() {
  const [end, setEnd] = useState(70);
  const start = 100;
  const result = start - end;
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-700">
        שאלתם מניה ומכרתם אותה ב־<b>100$</b>. לאן המחיר יגיע כשתקנו אותה בחזרה?
      </p>
      <Slider label="המחיר כשסוגרים את השורט" value={end} min={20} max={250} step={5} onChange={setEnd} display={formatUSD(end)} />
      <div className={`rounded-xl p-4 text-center ${result >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
        <p className="text-3xl">{result >= 0 ? '😎' : '😱'}</p>
        <p className="text-xl font-extrabold">
          {result >= 0 ? 'רווח' : 'הפסד'} של <Num>{formatUSD(Math.abs(result))}</Num>
        </p>
        {result < -100 && <p className="text-sm mt-1">הפסדתם יותר מכל מחיר המניה! זה הסיכון של שורט.</p>}
      </div>
    </div>
  );
}

export const PLAYGROUNDS = {
  compound: CompoundPlayground,
  spread: SpreadPlayground,
  short: ShortPlayground
};
