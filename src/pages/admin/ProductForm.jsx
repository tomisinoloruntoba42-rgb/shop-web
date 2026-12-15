import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, errorMessage } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { ErrorState, Loading } from '../../components/StateMessage';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function Editor({ product, categories }) {
  const navigate = useNavigate();
  const editing = Boolean(product);
  const [form, setForm] = useState({
    name: product?.name ?? '',
    description: product?.description ?? '',
    price: product ? String(product.price / 100) : '',
    stock: product ? String(product.stock) : '0',
    categoryId: product?.categoryId ?? '',
    imageUrl: product?.imageUrl ?? '',
    isActive: product?.isActive ?? true,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [imageBroken, setImageBroken] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInput = useRef(null);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'imageUrl') setImageBroken(false);
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ''; // so choosing the same file again still works
    if (!file) return;
    setUploadError('');
    if (!ALLOWED_TYPES.includes(file.type)) { setUploadError('Choose a JPEG, PNG, WebP or GIF photo.'); return; }
    if (file.size > MAX_PHOTO_BYTES) { setUploadError('That photo is larger than 5 MB. Choose a smaller one.'); return; }
    setUploading(true);
    try {
      const r = await api('/admin/uploads/image', { method: 'POST', body: file });
      setImageBroken(false);
      setForm((f) => ({ ...f, imageUrl: r.url }));
    } catch (err) {
      setUploadError(errorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Math.round(Number(form.price) * 100), // naira to kobo
      stock: parseInt(form.stock, 10),
      categoryId: form.categoryId || null,
      imageUrl: form.imageUrl.trim() || null,
      isActive: form.isActive,
    };
    try {
      if (editing) await api(`/products/${product.id}`, { method: 'PUT', body });
      else await api('/products', { method: 'POST', body });
      navigate('/admin/products');
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form className="form form--wide" onSubmit={submit}>
      <div className="field">
        <label htmlFor="p-name">Name</label>
        <input id="p-name" name="name" value={form.name} onChange={onChange} required minLength="2" maxLength="120" />
      </div>
      <div className="field">
        <label htmlFor="p-description">Description</label>
        <textarea id="p-description" name="description" rows="5" value={form.description} onChange={onChange} required maxLength="5000" />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="p-price">Price in naira</label>
          <input id="p-price" name="price" type="number" min="0" step="0.01" inputMode="decimal" value={form.price} onChange={onChange} required />
        </div>
        <div className="field">
          <label htmlFor="p-stock">Number in stock</label>
          <input id="p-stock" name="stock" type="number" min="0" step="1" inputMode="numeric" value={form.stock} onChange={onChange} required />
        </div>
      </div>
      <div className="field">
        <label htmlFor="p-category">Category</label>
        <select id="p-category" name="categoryId" value={form.categoryId} onChange={onChange}>
          <option value="">No category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="field">
        <span className="field__label" id="photo-label">Photo</span>
        <div className="photo-actions" role="group" aria-labelledby="photo-label">
          <input ref={fileInput} id="p-photo" className="visually-hidden" type="file" accept={ALLOWED_TYPES.join(',')} onChange={onFile} />
          <button type="button" className="btn btn--ghost" onClick={() => fileInput.current?.click()} disabled={uploading}>
            {uploading ? 'Uploading…' : form.imageUrl ? 'Replace photo' : 'Upload a photo'}
          </button>
          {form.imageUrl && !uploading && (
            <button type="button" className="link-button link-button--danger" onClick={() => setForm((f) => ({ ...f, imageUrl: '' }))}>
              Remove photo
            </button>
          )}
        </div>
        <span className="field__hint">JPEG, PNG, WebP or GIF, up to 5 MB.</span>
        {uploadError && <span className="notice notice--error" role="alert">{uploadError}</span>}
        {form.imageUrl && !imageBroken && (
          <img className="image-preview" src={form.imageUrl} alt="Preview of the photo" onError={() => setImageBroken(true)} />
        )}
        {form.imageUrl && imageBroken && <span className="notice notice--warn">That link doesn’t show an image.</span>}

        <label htmlFor="p-image" className="field__sublabel">Or paste a link to a photo</label>
        <input id="p-image" name="imageUrl" type="url" placeholder="https://…" value={form.imageUrl} onChange={onChange} />
      </div>
      <label className="check">
        <input type="checkbox" name="isActive" checked={form.isActive} onChange={onChange} />
        <span>Show this product in the store</span>
      </label>

      {error && <p className="notice notice--error" role="alert">{error}</p>}
      <div className="form__actions">
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add product'}</button>
        <Link to="/admin/products" className="btn btn--ghost">Cancel</Link>
      </div>
    </form>
  );
}

export default function ProductForm() {
  const { id } = useParams();
  const categories = useFetch('/categories');
  const product = useFetch(id ? `/admin/products/${id}` : null);

  if (id && product.error?.status === 404) {
    return (
      <div className="state">
        <p>That product doesn’t exist.</p>
        <Link to="/admin/products" className="btn btn--ghost">Back to products</Link>
      </div>
    );
  }
  if (product.error) return <ErrorState error={product.error} onRetry={product.reload} />;
  if (categories.error) return <ErrorState error={categories.error} onRetry={categories.reload} />;
  if (!categories.data || (id && !product.data)) return <Loading />;

  return (
    <section aria-labelledby="form-title">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/admin/products">Products</Link></nav>
      <h2 id="form-title" className="section-title section-title--flush">{id ? 'Edit product' : 'Add a product'}</h2>
      <Editor key={id || 'new'} product={product.data?.data} categories={categories.data.data} />
    </section>
  );
}
