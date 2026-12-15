import { formatNaira } from '../lib/format';

export default function PriceTag({ kobo, size = 'md' }) {
  return <span className={`price-tag price-tag--${size}`}>{formatNaira(kobo)}</span>;
}
