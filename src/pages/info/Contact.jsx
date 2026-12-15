import InfoPage from '../../components/InfoPage';
import { useAuth } from '../../context/AuthContext';
import { STAFF } from '../../lib/roles';
import { BUSINESS_ADDRESS, CONTACT_EMAIL, CONTACT_PHONE, DELIVERY_AREA, STORE_NAME } from '../../lib/config';

export default function Contact() {
  const { user } = useAuth();
  const nothingSet = !CONTACT_EMAIL && !CONTACT_PHONE && !BUSINESS_ADDRESS;

  return (
    <InfoPage title="Contact us">
      <p>Questions about an order, a delivery or a return? Get in touch with {STORE_NAME}.</p>

      {nothingSet && user && STAFF.includes(user.role) && (
        <p className="notice notice--warn">
          Only you can see this note: no contact details are set yet. In Netlify, open Site configuration, then Environment variables, add
          VITE_CONTACT_EMAIL and VITE_CONTACT_PHONE, and deploy the site again.
        </p>
      )}

      <dl className="contact">
        {CONTACT_EMAIL && (<><dt>Email</dt><dd><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></dd></>)}
        {CONTACT_PHONE && (<><dt>Phone</dt><dd><a href={`tel:${CONTACT_PHONE.replace(/\s+/g, '')}`}>{CONTACT_PHONE}</a></dd></>)}
        {BUSINESS_ADDRESS && (<><dt>Address</dt><dd>{BUSINESS_ADDRESS}</dd></>)}
        {DELIVERY_AREA && (<><dt>We deliver to</dt><dd>{DELIVERY_AREA}</dd></>)}
      </dl>

      <p>When you write to us about an order, please include your <strong>order reference</strong>. It is the 8-character code on your order page and in your confirmation email.</p>
    </InfoPage>
  );
}
