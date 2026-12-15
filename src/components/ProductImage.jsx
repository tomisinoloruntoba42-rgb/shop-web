import { optimizeImage } from '../lib/images';

const TINTS = ['#D6E4D9', '#D9E2EE', '#EFE3BF', '#EAD8D1', '#D3E5E7', '#E3DAEA'];

const WIDTHS = { tile: 600, detail: 1000, thumb: 200 };

function hash(text) {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

// Shows the product photo, or a tinted block with the first letter when there is no photo yet
export default function ProductImage({ product, size = 'tile' }) {
  if (product.imageUrl) {
    const src = optimizeImage(product.imageUrl, WIDTHS[size] ?? 600);
    return <img className={`pimg pimg--${size}`} src={src} alt={product.name} loading="lazy" />;
  }
  const tint = TINTS[hash(product.name) % TINTS.length];
  return (
    <div className={`pimg pimg--${size} pimg--blank`} style={{ background: tint }} role="img" aria-label={product.name}>
      <span aria-hidden="true">{product.name.trim().charAt(0).toUpperCase()}</span>
    </div>
  );
}
