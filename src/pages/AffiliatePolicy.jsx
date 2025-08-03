import React from 'react';

const AffiliatePolicy = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Byteblooper Your Interview Affiliate and Credit Policy</h1>
      <p className="text-gray-600 mb-6">Effective Date: June 18, 2025</p>

      <div className="space-y-8">
        <section>
          <h2 className="text-2xl font-semibold mb-4">1. Overview</h2>
          <p className="text-gray-700">
            This Affiliate and Credit Policy ("Policy") sets forth the legally binding terms and conditions governing Byteblooper's Your Interview referral program. The purpose of this program is to reward users ("Affiliates") for introducing new paying users ("Referees") to the Your Interview platform. By participating, you agree to be bound by this Policy in its entirety without exception. All credits earned are non-cash, application-bound units with defined terms of use. Byteblooper reserves all rights, including the right to deny, suspend, or modify the program at any time.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">2. Definitions</h2>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Affiliate: A registered Your Interview user participating in the referral program.</li>
            <li>Referee: A new user who registers on Your Interview using the Affiliate's referral code or link and completes at least one paid purchase.</li>
            <li>Credit: A non-monetary unit issued by Byteblooper, usable only for paid features within the Your Interview platform. It has no real-world cash value and is non-transferable.</li>
            <li>Referral Link/Code: A unique identifier assigned to each Affiliate for tracking referred users and qualifying activity.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">3. Eligibility</h2>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Only users with an active, verified, and non-suspended Your Interview account may participate.</li>
            <li>Affiliates must be at least 16 years old and legally permitted to enter contracts under applicable laws.</li>
            <li>Byteblooper may reject or remove any user from the program at its sole and final discretion.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">4. Referral and Earning Credits</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-medium mb-2">4.1. Valid Referral</h3>
              <p className="text-gray-700">A valid referral occurs when a Referee uses the Affiliate's referral link or code to register and completes a successful paid transaction.</p>
            </div>
            <div>
              <h3 className="text-xl font-medium mb-2">4.2. Credit Amount</h3>
              <p className="text-gray-700">The Affiliate will receive exactly 5 credits per qualified Referee. One credit cannot be split or converted. Byteblooper may adjust this amount for future referrals but such changes shall not be retroactive.</p>
            </div>
            <div>
              <h3 className="text-xl font-medium mb-2">4.3. Timing</h3>
              <p className="text-gray-700">Credits will be added to the Affiliate's account within 48 hours of transaction verification. Byteblooper reserves the right to delay or revoke credits if the transaction is disputed, reversed, fraudulent, or otherwise non-compliant.</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">5. Credit Usage</h2>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Credits can only be redeemed within the Your Interview application for interview sessions, question packs, or subscriptions.</li>
            <li>Credits are non-transferable, non-redeemable for cash, and cannot be exchanged, sold, or gifted under any circumstance.</li>
            <li>Each credit is valid for 180 days from the date of issuance. Expired credits cannot be reactivated.</li>
            <li>If a purchase requires more than the available credits, the user must cover the balance with approved payment methods.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Fraud Prevention and Restrictions</h2>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Self-referrals using the same device, payment method, or other linked accounts are strictly prohibited.</li>
            <li>Any attempts to generate fake signups, use bots, falsify identities, or exploit the system will result in immediate account suspension and forfeiture of all credits.</li>
            <li>Spamming referral links or engaging in misleading or coercive promotional practices is not allowed.</li>
            <li>Byteblooper may conduct audits at any time to verify compliance. Byteblooper's decision in any such investigation shall be final.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">7. Termination and Forfeiture</h2>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Byteblooper may modify or terminate the referral program at any time without prior notice.</li>
            <li>If an Affiliate is found in violation of any terms, all credits (used or unused) will be forfeited without appeal.</li>
            <li>Terminated accounts will lose all accumulated credits and eligibility for future referral benefits.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">8. Legal and Tax Responsibilities</h2>
          <p className="text-gray-700">
            Affiliates are solely responsible for any taxes, reporting obligations, or legal consequences arising from credits received under this program. Byteblooper does not provide tax advice.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">9. Disputes and Contact Information</h2>
          <p className="text-gray-700 mb-4">
            For disputes or questions regarding referrals or credits, contact Byteblooper at:
          </p>
          <div className="text-gray-700">
            <p>Email: official@byteblooper.com</p>
            <p>Response Time: Within 2 business days</p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">10. Binding Agreement</h2>
          <p className="text-gray-700">
            By participating in the referral program, you affirm that you have read and understood this Policy and agree to be bound by its terms. This Policy is incorporated into and subject to the Your Interview Terms and Conditions and Privacy Policy. Byteblooper reserves the full right to final interpretation and enforcement of all program rules.
          </p>
        </section>
      </div>
    </div>
  );
};

export default AffiliatePolicy; 