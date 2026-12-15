export default function TermsPrivacy() {
  return (
    <section className="about-content terms-content">
      <div className="eyebrow">PATIENT ACCOUNTS</div>
      <h1>Terms and privacy information</h1>
      <article>
        <h2>Using SehatLink</h2>
        <p>SehatLink helps people explore healthcare facilities and manage patient account workflows. Directory information may be incomplete or out of date. It is not an emergency service, a substitute for professional medical advice, or a confirmed appointment service.</p>
      </article>
      <article>
        <h2>Account information</h2>
        <p>Your account stores your name, email address, mobile number and profile details. Passwords and Vault PINs are stored as hashes.</p>
      </article>
      <article>
        <h2>Medical Vault and documents</h2>
        <p>The Medical Vault is optional. Your CNIC is encrypted and a keyed digest is used for matching. CNIC entry does not verify your identity with NADRA.</p>
        <p>Hospitals receive record access only after you approve a request. A hospital may retain a copy it already downloaded after access is revoked.</p>
      </article>
      <article>
        <h2>Your choices</h2>
        <p>You can use public discovery without creating an account, decline hospital access requests, and revoke active permissions from your account.</p>
      </article>
    </section>
  );
}
