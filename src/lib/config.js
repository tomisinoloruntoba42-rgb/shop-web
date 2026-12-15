export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
export const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'Shop';

// Details for the policy and contact pages. Set these in Netlify (Site configuration, Environment variables).
export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || '';
export const CONTACT_PHONE = import.meta.env.VITE_CONTACT_PHONE || '';
export const BUSINESS_ADDRESS = import.meta.env.VITE_BUSINESS_ADDRESS || '';
// The city or state you deliver to, for example "Abuja"
export const DELIVERY_AREA = import.meta.env.VITE_DELIVERY_AREA || '';
export const DELIVERY_NOTE = import.meta.env.VITE_DELIVERY_NOTE
  || 'Delivery is not included in the total. We will contact you after your order to agree the delivery cost.';
