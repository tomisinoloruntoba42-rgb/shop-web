import { STATUS_LABELS } from '../lib/format';

export default function StatusPill({ status }) {
  return <span className={`pill pill--${status.toLowerCase()}`}>{STATUS_LABELS[status] || status}</span>;
}
