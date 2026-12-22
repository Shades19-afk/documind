import type { Metadata } from "next";
import { Editorial } from "@/components/editorial";
import { SupportContributions } from "@/components/support-contributions";
import { SupportIllustration } from "@/components/support-illustration";

export const metadata: Metadata = {
  title: "Support DocuMind",
  description:
    "Help keep DocuMind free and support its ongoing development. Contributions are always voluntary.",
};

function getSupportUpiId() {
  const value = process.env.SUPPORT_UPI_ID?.trim();
  if (!value) return null;
  if (!/^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$/.test(value)) {
    console.error("SUPPORT_UPI_ID is not a valid UPI ID; hiding UPI payments.");
    return null;
  }
  return value;
}

function getSupportPaymentUrl() {
  const value = process.env.SUPPORT_PAYMENT_URL?.trim();
  if (!value) return null;
  try {
    if (new URL(value).protocol === "https:") return value;
  } catch {
    console.error(
      "SUPPORT_PAYMENT_URL must be an absolute HTTPS URL; hiding external payments.",
    );
    return null;
  }
  console.error(
    "SUPPORT_PAYMENT_URL must use HTTPS; hiding external payments.",
  );
  return null;
}

export default function SupportPage() {
  return (
    <Editorial>
      <div className="support-page">
        <section className="support-hero">
          <div className="support-intro">
            <p className="kicker">A note from the creator</p>
            <h1>Free to use. Supported by you.</h1>
            <p className="support-lede">
              I built DocuMind as a student who wanted a calmer way to work
              through dense reading. If it has made your own study sessions a
              little lighter, a voluntary contribution helps me keep improving
              it while keeping the core experience free for everyone.
            </p>
          </div>
          <SupportIllustration />
        </section>

        <section className="support-sections">
          <div className="support-card contribution-card">
            <p className="kicker">Every bit helps</p>
            <h2>Choose what feels right</h2>
            <p className="support-card-intro">
              There is no subscription and no feature unlock. Contributions
              are entirely optional.
            </p>
            <SupportContributions
              upiId={getSupportUpiId()}
              paymentUrl={getSupportPaymentUrl()}
            />
          </div>

          <aside className="support-card support-impact">
            <p className="kicker">Where it goes</p>
            <h2>Keeping the lights on</h2>
            <ul>
              <li>AI processing costs</li>
              <li>Server and hosting expenses</li>
              <li>Development of new features</li>
              <li>Maintaining free access for everyone</li>
            </ul>
            <div className="support-promise">
              DocuMind stays free to use, whether or not you contribute.
            </div>
          </aside>
        </section>

        <section className="support-signoff" aria-label="A note from the creator">
          <p>
            Thank you for reading, sharing feedback, and helping this little
            project grow.
          </p>
          <div>
            <span className="support-signature">Shabd Srivastava</span>
            <span>Creator of DocuMind</span>
          </div>
        </section>
      </div>
    </Editorial>
  );
}
