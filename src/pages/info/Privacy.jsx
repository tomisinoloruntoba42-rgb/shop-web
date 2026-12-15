import { Link } from 'react-router-dom';
import InfoPage from '../../components/InfoPage';
import { STORE_NAME } from '../../lib/config';

export default function Privacy() {
  return (
    <InfoPage title="Privacy policy">
      <p>This page explains what {STORE_NAME} collects about you, why, and who else sees it.</p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Your account:</strong> your name, email address and password. The password is stored only in scrambled form, so we cannot read it.</li>
        <li><strong>Delivery details:</strong> the names, phone numbers and addresses you enter at checkout or save in your account.</li>
        <li><strong>Your orders:</strong> what you bought, when, how much it cost and its status.</li>
        <li><strong>Reviews:</strong> the ratings and comments you write. Other shoppers see your first name only.</li>
        <li><strong>Technical information:</strong> your internet address and basic request details, which our systems use to keep the site secure and to block abuse.</li>
      </ul>
      <p>We do not collect or store your card details. They are handled by Paystack.</p>

      <h2>Why we use it</h2>
      <p>To create your account, take and deliver your orders, take payments and refunds, email you about your orders, answer your questions, keep the site secure, and keep the financial records we are required to keep.</p>

      <h2>Who else sees it</h2>
      <ul>
        <li><strong>Paystack</strong> processes your payment and sees your email and payment details.</li>
        <li><strong>Email service:</strong> we use a service to send you order emails. It sees your name, email address and what the email says.</li>
        <li><strong>Hosting and database providers</strong> store and run the site for us.</li>
        <li><strong>Delivery:</strong> whoever delivers your order needs your name, address and phone number.</li>
      </ul>
      <p>We do not sell your information and we do not use advertising trackers.</p>

      <h2>What is stored in your browser</h2>
      <p>The site keeps your login and your shopping cart in your browser so they are still there when you come back. Logging out removes your login.</p>

      <h2>How long we keep it</h2>
      <p>We keep your account until you ask us to delete it. We keep order and payment records for as long as we need them for accounting, tax and legal reasons.</p>

      <h2>Your choices</h2>
      <p>You can ask to see the information we hold about you, correct it, or delete your account. <Link to="/contact">Contact us</Link> and we will help. Some records, such as paid orders, we may have to keep.</p>

      <h2>Keeping it safe</h2>
      <p>The site uses an encrypted connection, passwords are stored scrambled, and only authorised staff can see customer information.</p>

      <h2>Changes</h2>
      <p>If we change this policy, the date at the top changes too.</p>
    </InfoPage>
  );
}
