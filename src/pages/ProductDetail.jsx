import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../lib/useFetch';
import { useCart } from '../context/CartContext';
import PriceTag from '../components/PriceTag';
import ProductImage from '../components/ProductImage';
import QtyInput from '../components/QtyInput';
import RatingSummary from '../components/RatingSummary';
import Reviews from '../components/Reviews';
import { ErrorState, Loading } from '../components/StateMessage';

export default function ProductDetail() {
  const { id } = useParams();
  const { data, error, loading, reload } = useFetch(`/products/${id}`);
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (error?.status === 404) {
    return (
      <div className="state">
        <p>This product isn’t available.</p>
        <Link to="/" className="btn btn--ghost">Back to all products</Link>
      </div>
    );
  }
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const product = data.data;
  const soldOut = product.stock === 0;
  const maxQty = Math.min(product.stock, 100);

  function addToCart() {
    add(product, qty);
    setAdded(true);
  }

  return (
    <article className="detail">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">All products</Link>
        {product.category && <> / <Link to={`/?category=${product.category.id}`}>{product.category.name}</Link></>}
      </nav>

      <div className="detail__layout">
        <div className="detail__media">
          <ProductImage product={product} size="detail" />
          <PriceTag kobo={product.price} size="lg" />
        </div>
        <div className="detail__info">
          <h1 className="detail__title">{product.name}</h1>
          <RatingSummary rating={product.rating} />
          <p className="detail__description">{product.description}</p>

          {soldOut ? (
            <p className="notice notice--error">Sold out. Check back soon.</p>
          ) : (
            <>
              {product.stock <= 5
                ? <p className="notice notice--warn">Only {product.stock} left</p>
                : <p className="detail__stock">In stock</p>}
              <div className="detail__buy">
                <QtyInput value={qty} max={maxQty} onChange={(n) => { setQty(n); setAdded(false); }} />
                <button type="button" className="btn btn--lg" onClick={addToCart}>Add to cart</button>
              </div>
              {added && (
                <p className="notice notice--ok" role="status">
                  Added to your cart. <Link to="/cart">View cart</Link>
                </p>
              )}
            </>
          )}
        </div>
      </div>

      <Reviews productId={product.id} onChanged={reload} />
    </article>
  );
}
