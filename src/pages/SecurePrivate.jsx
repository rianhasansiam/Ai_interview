import React from 'react';
import { Shield, Lock, EyeOff, UserCheck } from 'lucide-react';

const SecurePrivate = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-100 via-white to-purple-200 px-4 py-12">
    <div className="max-w-4xl w-full bg-white/90 rounded-3xl shadow-2xl p-10 flex flex-col items-center text-center border border-purple-100">
      <div className="bg-purple-200 rounded-full p-5 mb-6 shadow-md">
        <Shield className="h-12 w-12 text-purple-700" />
      </div>
      <h1 className="text-3xl sm:text-4xl font-extrabold mb-3 text-gray-900">Your Security & Privacy</h1>
      <p className="text-gray-700 text-lg mb-6 font-medium">
        We know how important trust is, especially with personal information. That's why your privacy is always our top priority. Every piece of your data is protected with end-to-end encryption and managed with the highest confidentiality. You can focus entirely on your interview prep, knowing your information is secure, private, and never shared.
      </p>
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-purple-50 rounded-xl p-4 flex flex-col items-center shadow-sm">
          <Lock className="h-7 w-7 text-purple-600 mb-2" />
          <span className="font-bold text-purple-800">End-to-End Encryption</span>
          <p className="text-gray-600 text-sm mt-1">All your data is encrypted from start to finish.</p>
        </div>
        <div className="bg-purple-50 rounded-xl p-4 flex flex-col items-center shadow-sm">
          <EyeOff className="h-7 w-7 text-purple-600 mb-2" />
          <span className="font-bold text-purple-800">Never Shared</span>
          <p className="text-gray-600 text-sm mt-1">Your personal information is never shared.</p>
        </div>
        <div className="bg-purple-50 rounded-xl p-4 flex flex-col items-center shadow-sm">
          <UserCheck className="h-7 w-7 text-purple-600 mb-2" />
          <span className="font-bold text-purple-800">Private Practice</span>
          <p className="text-gray-600 text-sm mt-1">Practice in a completely secure and private environment.</p>
        </div>
      </div>
      <div className="w-full bg-purple-200/40 rounded-xl p-4 mt-2 shadow-inner">
        <span className="text-purple-900 font-semibold text-base">
          Your trust is our promise. Practice with confidence.
        </span>
      </div>
    </div>
  </div>
);

export default SecurePrivate; 