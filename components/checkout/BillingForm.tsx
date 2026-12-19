"use client";

import React from "react";

export interface CheckoutFormData {
  firstName: string;
  lastName: string;
  country: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  note: string;
  paymentMethod: string;
  agree: boolean;
}

interface BillingFormProps {
  formData: CheckoutFormData;
  setFormData: React.Dispatch<React.SetStateAction<CheckoutFormData>>;
}

export default function BillingForm({ formData, setFormData }: BillingFormProps) {
  return (
    <div className="tf-page-cart-item">
      <h5 className="fw-5 mb_20">Billing &amp; Atelier Fitting Details</h5>
      <div className="form-checkout">
        <div className="box grid-2">
          <fieldset className="fieldset">
            <label htmlFor="first-name">First Name *</label>
            <input
              type="text"
              id="first-name"
              required
              placeholder="Your First Name"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            />
          </fieldset>
          <fieldset className="fieldset">
            <label htmlFor="last-name">Last Name</label>
            <input
              type="text"
              id="last-name"
              placeholder="Your Last Name"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            />
          </fieldset>
        </div>

        <fieldset className="box fieldset">
          <label htmlFor="country">Country/Region</label>
          <div className="select-custom">
            <select
              className="tf-select w-100"
              id="country"
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            >
              <option value="India">India</option>
              <option value="United Arab Emirates">United Arab Emirates</option>
              <option value="United States">United States</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="Canada">Canada</option>
              <option value="Australia">Australia</option>
              <option value="Singapore">Singapore</option>
            </select>
          </div>
        </fieldset>

        <fieldset className="box fieldset">
          <label htmlFor="city">Town / City *</label>
          <input
            type="text"
            id="city"
            required
            placeholder="e.g. Mumbai, Delhi, London, New York"
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          />
        </fieldset>

        <fieldset className="box fieldset">
          <label htmlFor="address">Delivery Street Address</label>
          <input
            type="text"
            id="address"
            placeholder="Apartment, suite, street details"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
        </fieldset>

        <div className="box grid-2">
          <fieldset className="box fieldset">
            <label htmlFor="phone">Phone / WhatsApp Number *</label>
            <input
              type="tel"
              id="phone"
              required
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </fieldset>

          <fieldset className="box fieldset">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              placeholder="your.email@domain.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </fieldset>
        </div>

        <fieldset className="box fieldset">
          <label htmlFor="note">Bespoke Fitting Notes &amp; Wedding Date (Optional)</label>
          <textarea
            id="note"
            rows={3}
            placeholder="Mention your event date, custom measurement preferences, or special embroidery requests..."
            value={formData.note}
            onChange={(e) => setFormData({ ...formData, note: e.target.value })}
          />
        </fieldset>
      </div>
    </div>
  );
}
