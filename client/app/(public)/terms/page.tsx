export const metadata = {
  title: "Terms of Service",
  description: "Terms of Service for LumiTab smart NFC and QR portfolio cards.",
  openGraph: {
    title: "Terms of Service - LumiTab",
    description:
      "Terms of Service for LumiTab smart NFC and QR portfolio cards.",
  },
  twitter: {
    title: "Terms of Service - LumiTab",
    description:
      "Terms of Service for LumiTab smart NFC and QR portfolio cards.",
  },
};

export default function TermsPage() {
  return (
    <div className="py-16 px-4">
      <article className="prose prose-zinc dark:prose-invert mx-auto max-w-3xl">
        <h1>Terms of Service</h1>
        <p className="text-sm text-zinc-500">Last updated: February 23, 2026</p>

        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using the LumiTab platform (&ldquo;Service&rdquo;),
          you agree to be bound by these Terms of Service (&ldquo;Terms&rdquo;).
          If you disagree with any part of these terms, you may not access the
          Service.
        </p>

        <h2>2. Description of Service</h2>
        <p>
          LumiTab provides a software-as-a-service platform that enables users
          to create digital portfolio websites linked to NFC and QR codes. The
          Service includes template selection, card creation, analytics
          tracking, and subscription management.
        </p>

        <h2>3. User Accounts</h2>
        <p>
          You are responsible for maintaining the confidentiality of your
          account credentials and for all activities that occur under your
          account. You must provide accurate and complete information during
          registration and keep it up to date.
        </p>

        <h2>4. Subscription Plans & Billing</h2>
        <ul>
          <li>
            <strong>Basic Plan:</strong> Free, includes limited features as
            described on our pricing page.
          </li>
          <li>
            <strong>Pro Plan:</strong> Paid monthly subscription billed through
            Stripe. You authorize us to charge your payment method on a
            recurring basis.
          </li>
          <li>
            <strong>Custom Plan:</strong> Enterprise pricing as agreed upon
            individually.
          </li>
        </ul>
        <p>
          You may cancel your subscription at any time through your billing
          settings. Cancellation takes effect at the end of the current billing
          period.
        </p>

        <h2>5. Refund Policy</h2>
        <p>
          We offer a 7-day money-back guarantee on paid plans. To request a
          refund, contact our support team within 7 days of your purchase.
        </p>

        <h2>6. Acceptable Use</h2>
        <p>You agree not to use the Service to:</p>
        <ul>
          <li>Violate any applicable laws or regulations.</li>
          <li>
            Upload or distribute content that is unlawful, harmful, threatening,
            abusive, defamatory, or otherwise objectionable.
          </li>
          <li>Impersonate any person or entity.</li>
          <li>
            Interfere with or disrupt the Service or servers connected to the
            Service.
          </li>
          <li>
            Attempt to gain unauthorized access to any part of the Service.
          </li>
        </ul>

        <h2>7. Intellectual Property</h2>
        <p>
          The Service and its original content, features, and functionality are
          owned by LumiTab and are protected by intellectual property laws. You
          retain ownership of the content you create on the platform.
        </p>

        <h2>8. Content Responsibility</h2>
        <p>
          You are solely responsible for the content published through your
          portfolio cards. LumiTab does not endorse any user content and
          reserves the right to remove content that violates these Terms.
        </p>

        <h2>9. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by law, LumiTab shall not be liable
          for any indirect, incidental, special, consequential, or punitive
          damages resulting from your use of or inability to use the Service.
        </p>

        <h2>10. Changes to Terms</h2>
        <p>
          We reserve the right to modify these Terms at any time. We will notify
          users of material changes via email or through the Service. Continued
          use of the Service after changes constitutes acceptance of the revised
          Terms.
        </p>

        <h2>11. Termination</h2>
        <p>
          We may terminate or suspend your account immediately, without prior
          notice, for conduct that we determine violates these Terms or is
          harmful to other users of the Service, us, or third parties, or for
          any other reason.
        </p>

        <h2>12. Governing Law</h2>
        <p>
          These Terms shall be governed by and construed in accordance with the
          laws of India, without regard to its conflict of law provisions.
        </p>

        <h2>13. Contact</h2>
        <p>
          If you have any questions about these Terms, please contact us at{" "}
          <a href="mailto:legal@lumitab.in">legal@lumitab.in</a>.
        </p>
      </article>
    </div>
  );
}
