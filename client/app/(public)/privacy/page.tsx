export const metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for LumiTab smart NFC and QR portfolio cards.",
  openGraph: {
    title: "Privacy Policy - LumiTab",
    description: "Privacy Policy for LumiTab smart NFC and QR portfolio cards.",
  },
  twitter: {
    title: "Privacy Policy - LumiTab",
    description: "Privacy Policy for LumiTab smart NFC and QR portfolio cards.",
  },
};

export default function PrivacyPage() {
  return (
    <div className="py-16 px-4">
      <article className="prose prose-zinc dark:prose-invert mx-auto max-w-3xl">
        <h1>Privacy Policy</h1>
        <p className="text-sm text-zinc-500">Last updated: February 23, 2026</p>

        <h2>1. Introduction</h2>
        <p>
          LumiTab (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;) is
          committed to protecting your privacy. This Privacy Policy explains how
          we collect, use, disclose, and safeguard your information when you use
          our platform.
        </p>

        <h2>2. Information We Collect</h2>
        <h3>Information You Provide</h3>
        <ul>
          <li>
            <strong>Account information:</strong> name, email address, password.
          </li>
          <li>
            <strong>Profile information:</strong> display name, job title, bio,
            phone number, website, social links, profile photo.
          </li>
          <li>
            <strong>Payment information:</strong> processed securely through
            Stripe. We do not store your full credit card number.
          </li>
          <li>
            <strong>Content:</strong> portfolio items, images, and descriptions
            you upload to the platform.
          </li>
        </ul>

        <h3>Information Collected Automatically</h3>
        <ul>
          <li>
            <strong>Analytics data:</strong> page views, scan events, click
            events on your portfolio pages.
          </li>
          <li>
            <strong>Device information:</strong> browser type, operating system,
            IP address (used for approximate geolocation of portfolio visitors).
          </li>
          <li>
            <strong>Usage data:</strong> features used, pages visited within the
            dashboard.
          </li>
        </ul>

        <h2>3. How We Use Your Information</h2>
        <ul>
          <li>To provide and maintain the Service.</li>
          <li>To process payments and manage subscriptions.</li>
          <li>To provide analytics on your portfolio card performance.</li>
          <li>To send important account notifications and updates.</li>
          <li>To improve and optimize the platform.</li>
          <li>To respond to customer support requests.</li>
        </ul>

        <h2>4. Data Sharing</h2>
        <p>We do not sell your personal information. We may share data with:</p>
        <ul>
          <li>
            <strong>Stripe:</strong> for payment processing.
          </li>
          <li>
            <strong>Cloudinary:</strong> for image storage and optimization.
          </li>
          <li>
            <strong>Hosting providers:</strong> for infrastructure (Vercel,
            Railway/Render).
          </li>
          <li>
            <strong>Legal authorities:</strong> when required by law or to
            protect our rights.
          </li>
        </ul>

        <h2>5. Data Security</h2>
        <p>
          We implement industry-standard security measures including encrypted
          data transmission (HTTPS), secure password hashing (bcrypt), JWT-based
          authentication, and regular security audits. However, no method of
          transmission over the Internet is 100% secure.
        </p>

        <h2>6. Data Retention</h2>
        <p>
          We retain your data as long as your account is active. Upon account
          deletion, we soft-delete your data and permanently remove it within 30
          days. You may request a data export at any time from your settings.
        </p>

        <h2>7. Your Rights</h2>
        <p>You have the right to:</p>
        <ul>
          <li>Access and download your personal data.</li>
          <li>Update or correct your information.</li>
          <li>Delete your account and associated data.</li>
          <li>Opt out of non-essential communications.</li>
        </ul>

        <h2>8. Cookies</h2>
        <p>
          We use essential cookies for authentication and session management. We
          do not use third-party tracking cookies. Analytics on portfolio pages
          are first-party and do not rely on cookies.
        </p>

        <h2>9. Children&apos;s Privacy</h2>
        <p>
          The Service is not directed to individuals under the age of 16. We do
          not knowingly collect personal information from children under 16.
        </p>

        <h2>10. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy from time to time. We will notify
          you of any material changes by email or through the Service. Your
          continued use of the Service after changes constitutes acceptance.
        </p>

        <h2>11. Contact Us</h2>
        <p>
          If you have questions about this Privacy Policy, contact us at{" "}
          <a href="mailto:privacy@lumitab.in">privacy@lumitab.in</a>.
        </p>
      </article>
    </div>
  );
}
