import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Alsh Designer Menswear",
  description:
    "Learn about how Alsh Designer protects your personal information, bespoke measurements, and payment data.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="alsh-privacy-page">
      {/* page-title */}
      <div className="tf-page-title style-2">
        <div className="container-full">
          <div className="heading text-center">Privacy Policy</div>
        </div>
      </div>

      {/* main-page */}
      <section className="flat-spacing-25">
        <div className="container">
          <div className="tf-main-area-page">
            <h4>Alsh Designer Couture Privacy Policy</h4>
            <p>
              Alsh Designer (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) is committed to protecting your
              privacy. This Privacy Policy details how we collect, use, and safeguard personal information obtained
              through our website, bespoke ateliers, and WhatsApp styling consultations.
            </p>
            <p>
              <strong>1. Information We Collect:</strong> We collect details necessary to tailor your bespoke royal
              garments, including your name, email address, shipping destination, phone number, and personalized
              anatomical measurements (chest, waist, shoulder, arm length, etc.).
            </p>
            <p>
              <strong>2. How We Use Your Data:</strong> Your information is used solely to craft your bespoke
              outfits, communicate measurement fittings, fulfill courier dispatches, and provide concierge client
              support. We never sell or lease your personal information to third parties.
            </p>
            <p>
              <strong>3. Payment Security:</strong> All financial transactions and online payments are securely
              processed through PCI-DSS certified payment gateways. We do not store credit card or banking PIN
              information on our servers.
            </p>
            <p>
              <strong>4. Contact Information:</strong> For any privacy-related questions or data deletion requests,
              please reach out to our privacy officer at{" "}
              <a href="mailto:privacy@alshdesigner.com" style={{ color: "#B58428" }}>
                privacy@alshdesigner.com
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
