import TradeModal from './TradeModal';

function BuyStockModal({ stock, onClose }) {
  return <TradeModal mode="buy" stock={stock} onClose={onClose} />;
}

export default BuyStockModal;
