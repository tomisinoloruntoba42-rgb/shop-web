import { Link } from 'react-router-dom';
import InfoPage from '../../components/InfoPage';
import { DELIVERY_AREA, DELIVERY_NOTE } from '../../lib/config';

export default function DeliveryReturns() {
  const area = DELIVERY_AREA || 'our local delivery area';
  return (
    <InfoPage title="Delivery and returns">
      <h2>Where we deliver</h2>
      <p>We deliver only within {area}. If your address is outside it, we will contact you and refund your order in full.</p>

      <h2>Delivery cost and timing</h2>
      <p>{DELIVERY_NOTE}</p>
      <p>We use the phone number and email on your order, so please make sure both are correct. We will agree a delivery time with you at the same time.</p>

      <h2>Unpaid orders</h2>
      <p>When you start checking out, we keep your items for you while you pay. An order that is not paid within 30 minutes is cancelled and the items go back on sale.</p>

      <h2>Returns</h2>
      <p>You can return an item within 7 days of receiving it, as long as it is unused and in the condition you received it. To start a return, <Link to="/contact">contact us</Link> with your order reference. It is the 8-character code on your order page and in your confirmation email.</p>
      <p>The cost of sending an item back is paid by you, unless the item was faulty, damaged or not what you ordered.</p>

      <h2>Damaged or wrong items</h2>
      <p>If something arrives damaged or is not what you ordered, tell us as soon as you can, ideally within 48 hours of delivery, and include a photo if you can. We will replace it or refund you.</p>

      <h2>Refunds</h2>
      <p>Refunds go back to the card or account you paid with, through our payment provider Paystack. Depending on your bank, it can take a few working days to show up. We email you when a refund is sent.</p>
    </InfoPage>
  );
}
