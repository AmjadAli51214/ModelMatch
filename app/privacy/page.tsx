import Link from 'next/link';

export default function PrivacyPolicy() {
  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link href="/" className="text-indigo-600 hover:text-indigo-800 font-medium">
            &larr; Back to Home
          </Link>
        </div>
        <div className="space-y-8 text-gray-700">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Privacy Policy</h1>
          <p className="text-sm text-gray-500">Last updated: April 22, 2026</p>

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">1. What data we collect</h2>
            <p>We collect the minimum information necessary to provide our service. This includes:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li><strong>From Google OAuth Login:</strong> Your name and email address.</li>
              <li><strong>From Manual Signup:</strong> Your name, email address, and a securely hashed password.</li>
              <li><strong>From App Usage:</strong> The project preferences you select in our recommendation wizard.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">2. What we do NOT collect</h2>
            <p>Your privacy is critical. We have a strict policy of not collecting sensitive data:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>We never store your code or the prompts you enter.</li>
              <li>We do not collect or store any payment information.</li>
              <li>We do not use any tracking or analytics cookies.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">3. How we use your data</h2>
            <p>Your data is used solely for the following purposes:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>To create and authenticate your account.</li>
              <li>To provide you with personalized model recommendations based on your preferences.</li>
              <li>We will never sell, rent, or share your personal data with third parties for marketing purposes.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">4. AI Chatbot (Ask AI Feature)</h2>
            <p>Our &quot;Ask AI&quot; feature uses the Google Gemini API to process your queries.</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Queries you submit are sent directly to the Google Gemini API.</li>
              <li>If you are using the free tier of our service, Google may use your queries to improve their models, as per their standard API usage policies.</li>
              <li>We do not store your chat history or prompts in our own database.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">5. Third-Party Services</h2>
            <p>We rely on a few trusted third-party services to provide our application:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li><strong>Google OAuth:</strong> For user authentication.</li>
              <li><strong>Google Gemini API:</strong> To power our AI chatbot feature.</li>
              <li><strong>MongoDB Atlas:</strong> For secure database hosting.</li>
              <li><strong>Vercel:</strong> For application hosting and deployment.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">6. Data Deletion</h2>
            <p>You have the right to delete your account and all associated data at any time. To do so, please send a request to our support team.</p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">7. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy, please contact us at: <a href="mailto:privacy@modelmatch.com" className="text-indigo-600 hover:underline">privacy@modelmatch.com</a>.</p>
          </div>

          <div>
            <p>All rights reserved.<a href="mailto:privacy@modelmatch.com" className="text-indigo-600 hover:underline">® Amjad Ali</a>.</p>
          </div>

        </div>
      </div>
    </div>
  );
}
