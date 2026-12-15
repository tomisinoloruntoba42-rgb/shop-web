import { Link } from 'react-router-dom';
import InfoPage from '../../components/InfoPage';
import { STORE_NAME } from '../../lib/config';

export default function Terms() {
  return (
    <InfoPage title="Terms of use">
      <p>These terms apply when you use this website and buy from {STORE_NAME}. By placing an order you agree to them.</p>

      <h2>Your account</h2>
      <p>Give us correct details and keep your password private. You are responsible for what happens under your account. Tell us straight away if you think someone else is using it.</p>

      <h2>Products and prices</h2>
      <p>Prices are in Nigerian naira. We work to keep descriptions, photos, prices and stock accurate, but mistakes can happen. If we make a mistake, we will tell you and give you the choice to continue at the correct price or cancel for a full refund.</p>

      <h2>Orders and payment</h2>
      <p>Your order is confirmed when your payment succeeds. You pay through Paystack. We never see or store your card details. Delivery is not part of the price shown. See <Link to="/delivery-returns">Delivery and returns</Link>.</p>

      <h2>Delivery and returns</h2>
      <p>Our <Link to="/delivery-returns">Delivery and returns</Link> page is part of these terms.</p>

      <h2>Reviews</h2>
      <p>Only customers who have bought a product can review it. We may remove reviews that are abusive, untrue or not about the product.</p>

      <h2>Using the site</h2>
      <p>Do not misuse the site, try to break into it, or use it to do anything illegal.</p>

      <h2>Our responsibility</h2>
      <p>We are responsible for the products we sell and for any loss that is a direct and foreseeable result of our failure to take reasonable care. We are not responsible for losses that could not reasonably have been expected, or for delays caused by things outside our control. Nothing here limits any right you have under the law.</p>

      <h2>Changes to these terms</h2>
      <p>We may update these terms. The date at the top shows when they last changed. Orders you have already placed stay under the terms that applied when you ordered.</p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of Nigeria.</p>

      <p>Questions? <Link to="/contact">Contact us</Link>.</p>
    </InfoPage>
  );
}
