import { formatNaira, STATUS_LABELS } from './format';
import { ROLE_LABELS } from './roles';

export const ACTION_LABELS = {
  'order.status': 'Order status changed',
  'order.refund': 'Order refunded',
  'user.ban': 'User banned',
  'user.unban': 'User unbanned',
  'user.role': 'Role changed',
  'product.create': 'Product added',
  'product.update': 'Product edited',
  'product.hide': 'Product hidden',
  'product.restore': 'Product shown again',
  'category.create': 'Category added',
  'category.rename': 'Category renamed',
  'category.delete': 'Category deleted',
  'review.delete': 'Review removed',
  'upload.image': 'Photo uploaded',
};

const ref = (id) => String(id || '').slice(-8).toUpperCase();
const role = (r) => ROLE_LABELS[r] || r;
// Short names read better in a sentence than the longer ones customers see
const SHORT = { PENDING: 'Awaiting payment', PAID: 'Paid', PROCESSING: 'Preparing', SHIPPED: 'Shipped', DELIVERED: 'Delivered', CANCELLED: 'Cancelled', REFUNDED: 'Refunded' };
const status = (s) => SHORT[s] || STATUS_LABELS[s] || s;

const FIELD_NAMES = { name: 'name', description: 'description', price: 'price', stock: 'stock', categoryId: 'category', imageUrl: 'photo', isActive: 'visibility' };

function changeText(field, [from, to]) {
  if (field === 'price') return `price ${formatNaira(from)} to ${formatNaira(to)}`;
  if (field === 'isActive') return to ? 'now visible' : 'now hidden';
  if (field === 'description') return 'description changed';
  if (field === 'imageUrl' || field === 'categoryId') return `${FIELD_NAMES[field]} changed`;
  return `${FIELD_NAMES[field] || field} ${from} to ${to}`;
}

// A plain-English line describing what happened
export function describeEntry(entry) {
  const d = entry.details || {};
  switch (entry.action) {
    case 'order.status': return `Order ${ref(d.orderId)}: ${status(d.from)} to ${status(d.to)}`;
    case 'order.refund': return `Order ${ref(d.orderId)}: ${formatNaira(d.amount)} refunded${d.reason ? `. Reason: ${d.reason}` : ''}`;
    case 'user.ban':
    case 'user.unban': return `${d.targetEmail || 'A user'} (${role(d.targetRole)})`;
    case 'user.role': return `${d.targetEmail || 'A user'}: ${role(d.from)} to ${role(d.to)}`;
    case 'product.create': return `${d.name} at ${formatNaira(d.price)}, ${d.stock} in stock`;
    case 'product.update':
    case 'product.hide':
    case 'product.restore': {
      const changes = Object.entries(d.changes || {}).map(([f, v]) => changeText(f, v));
      return [d.name, changes.join(', ')].filter(Boolean).join(': ');
    }
    case 'category.create':
    case 'category.rename':
    case 'category.delete': return d.name || '';
    case 'review.delete': return 'A customer review was removed by an admin';
    case 'upload.image': return d.bytes ? `${Math.round(d.bytes / 1024)} KB` : '';
    default: return '';
  }
}
