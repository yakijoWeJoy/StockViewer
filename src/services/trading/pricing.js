import { TRADING_COSTS, USD_ILS_RATE } from '../../utils/constants';

const round2 = (n) => Math.round(n * 100) / 100;

/**
 * Turn the market (mid) price into the two prices a trader actually sees:
 * ask = what you pay to buy, bid = what you get when you sell.
 */
export function getBidAsk(midPrice, spread = TRADING_COSTS.SPREAD) {
  const half = spread / 2;
  return {
    mid: midPrice,
    ask: round2(midPrice * (1 + half)),
    bid: round2(midPrice * (1 - half))
  };
}

export function usdToIls(usd, rate = USD_ILS_RATE) {
  return usd * rate;
}

export function calcCommission(amountIls, costs = TRADING_COSTS) {
  if (amountIls <= 0) return 0;
  return round2(Math.max(costs.MIN_COMMISSION_ILS, amountIls * costs.COMMISSION_RATE));
}

/**
 * Everything the kid needs to see before buying.
 * Prices in USD per share; money amounts in ILS.
 */
export function quoteBuy(midPriceUsd, quantity, rate = USD_ILS_RATE, costs = TRADING_COSTS) {
  const { ask, mid } = getBidAsk(midPriceUsd, costs.SPREAD);
  const subtotalIls = round2(usdToIls(ask * quantity, rate));
  const spreadCostIls = round2(usdToIls((ask - mid) * quantity, rate));
  const commissionIls = quantity > 0 ? calcCommission(subtotalIls, costs) : 0;
  return {
    pricePerShareUsd: ask,
    pricePerShareIls: round2(usdToIls(ask, rate)),
    midPriceUsd: mid,
    subtotalIls,
    spreadCostIls,
    commissionIls,
    totalIls: round2(subtotalIls + commissionIls),
    rate
  };
}

/** Everything the kid needs to see before selling. */
export function quoteSell(midPriceUsd, quantity, rate = USD_ILS_RATE, costs = TRADING_COSTS) {
  const { bid, mid } = getBidAsk(midPriceUsd, costs.SPREAD);
  const subtotalIls = round2(usdToIls(bid * quantity, rate));
  const spreadCostIls = round2(usdToIls((mid - bid) * quantity, rate));
  const commissionIls = quantity > 0 ? calcCommission(subtotalIls, costs) : 0;
  return {
    pricePerShareUsd: bid,
    pricePerShareIls: round2(usdToIls(bid, rate)),
    midPriceUsd: mid,
    subtotalIls,
    spreadCostIls,
    commissionIls,
    totalIls: round2(Math.max(0, subtotalIls - commissionIls)),
    rate
  };
}

/** Largest whole number of shares the cash can pay for, fees included. */
export function maxAffordableQuantity(midPriceUsd, cashIls, rate = USD_ILS_RATE, costs = TRADING_COSTS) {
  if (!(midPriceUsd > 0) || !(cashIls > 0)) return 0;
  const perShareIls = usdToIls(getBidAsk(midPriceUsd, costs.SPREAD).ask, rate);
  let qty = Math.floor(cashIls / perShareIls);
  while (qty > 0 && quoteBuy(midPriceUsd, qty, rate, costs).totalIls > cashIls) {
    qty -= 1;
  }
  return qty;
}

/** What a holding is worth right now if sold, before commission (in ILS). */
export function holdingValueIls(quantity, midPriceUsd, rate = USD_ILS_RATE, costs = TRADING_COSTS) {
  return usdToIls(getBidAsk(midPriceUsd, costs.SPREAD).bid * quantity, rate);
}
