import { Link } from 'react-router-dom';
import PriceTag from './PriceTag';
import ProductImage from './ProductImage';
import RatingSummary from './RatingSummary';

export default function ProductTile({ product }) {
  const soldOut = product.stock === 0;
  return (
    <li className={`tile${soldOut ? ' tile--sold-out' : ''}`}>
      <Link to={`/products/${product.id}`} className="tile__link">
        <div className="tile__media">
          <ProductImage product={product} />
          {soldOut && <span className="tile__sold-out">Sold out</span>}
          <PriceTag kobo={product.price} />
        </div>
        <span className="tile__name">{product.name}</span>
      </Link>
      <div className="tile__meta"><RatingSummary rating={product.rating} /></div>
    </li>
  );
}
