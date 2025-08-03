import React from 'react';

const RefundPolicy = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Byteblooper Your Interview Refund Policy</h1>
      <p className="text-gray-600 mb-6">Effective Date: June 18, 2025</p>

      <div className="space-y-8">
        <section>
          <h2 className="text-2xl font-semibold mb-4">Scope</h2>
          <p className="text-gray-700">
            This Refund Policy governs all payments made by users for accessing Byteblooper's "Your Interview" services. This includes—but is not limited to—fees for single interview sessions, question packages, assessment modules, learning content, premium access features, and any future services provided under the Your Interview platform.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">Strict No-Refund Policy</h2>
          <p className="text-gray-700 mb-4">
            All payments made to Byteblooper are final and non-refundable, regardless of the circumstances. This applies to:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Unused or partially used sessions or subscriptions.</li>
            <li>Dissatisfaction with the interview content, delivery, or results.</li>
            <li>Missed or skipped interview attempts.</li>
            <li>Account inactivity after payment.</li>
            <li>Technical limitations of the user's device or internet connection.</li>
            <li>Errors made by the user during the payment process.</li>
            <li>Any other reasons not explicitly caused by proven, unresolved technical faults on our end.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">Responsibility for Understanding the Service</h2>
          <p className="text-gray-700">
            It is your responsibility to read the service descriptions and understand the offerings before making a purchase. We encourage users to explore any free previews, documentation, or FAQs if available, and contact support prior to payment if they have questions.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">Payment Confirmation</h2>
          <p className="text-gray-700 mb-4">
            Upon successful payment, users will receive a confirmation email including:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>The total amount paid.</li>
            <li>Date and time of the transaction.</li>
            <li>A summary of what was purchased.</li>
            <li>An invoice or receipt for records.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">Recurring Subscriptions & Cancellations</h2>
          <p className="text-gray-700">
            If you subscribe to a recurring plan, you may cancel it at any time through your account settings. Cancellation prevents future billing but does not provide a refund for already charged periods. Access to the service continues until the end of the current billing cycle.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">Technical Assistance and Support</h2>
          <p className="text-gray-700 mb-4">
            While we do not offer refunds, we are committed to delivering a quality experience. If you experience technical problems (e.g., access errors, performance issues), please contact our support team:
          </p>
          <div className="text-gray-700">
            <p>Email: official@byteblooper.com</p>
            <p>Response Time: Within 2 business days</p>
          </div>
          <p className="text-gray-700 mt-4">
            We will investigate and try to resolve the issue. If a persistent service outage or defect on our end significantly affects access, Byteblooper may, at its sole discretion, offer service credit or access extensions—but not monetary refunds.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">Unauthorized Transactions</h2>
          <p className="text-gray-700">
            If you believe your account or payment method was used fraudulently, please notify us and your payment provider immediately. Byteblooper will investigate all claims of unauthorized access. Note: chargebacks without prior communication may result in account suspension.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">Policy Modifications</h2>
          <p className="text-gray-700">
            Byteblooper may amend this Refund Policy at any time. The updated version will be posted on our platform with a new effective date. Continued use of Your Interview after such updates means you accept the revised policy.
          </p>
        </section>
      </div>
    </div>
  );
};

export default RefundPolicy; 