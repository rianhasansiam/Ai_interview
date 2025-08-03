import React from 'react';
import { Brain, FileText, ClipboardList, Sparkles, Layers, Repeat } from 'lucide-react';

const AIQuestions = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 via-white to-indigo-100 px-4 py-12">
    <div className="max-w-4xl w-full bg-white/90 rounded-3xl shadow-2xl p-10 flex flex-col items-center text-center border border-blue-100">
      <div className="bg-blue-200 rounded-full p-5 mb-6 shadow-md">
        <Brain className="h-12 w-12 text-blue-700" />
      </div>
      <h1 className="text-3xl sm:text-4xl font-extrabold mb-3 text-gray-900">Personalized AI Interview Questions</h1>
      <p className="text-gray-700 text-lg mb-6 font-medium">
        Tired of generic interview practice? Our innovative system brings the real interview environment to you, right when you need it. Our platform takes the guesswork out of interview prep, making it incredibly personalized and convenient.
      </p>
      <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-6 mb-6">
        <div className="flex flex-col items-center">
          <FileText className="h-8 w-8 text-blue-500 mb-2" />
          <span className="font-semibold text-blue-700">1. Upload your CV/resume</span>
        </div>
        <div className="flex flex-col items-center">
          <ClipboardList className="h-8 w-8 text-blue-500 mb-2" />
          <span className="font-semibold text-blue-700">2. Add the job description</span>
        </div>
      </div>
      <p className="text-gray-700 text-base mb-6">
        Our system instantly generates relevant interview questions. And that's not all – our questions are:
      </p>
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-xl p-4 flex flex-col items-center shadow-sm">
          <Sparkles className="h-7 w-7 text-blue-600 mb-2" />
          <span className="font-bold text-blue-800">Personalized</span>
          <p className="text-gray-600 text-sm mt-1">Get questions tailored specifically to your background.</p>
        </div>
        <div className="bg-blue-50 rounded-xl p-4 flex flex-col items-center shadow-sm">
          <Layers className="h-7 w-7 text-blue-600 mb-2" />
          <span className="font-bold text-blue-800">Comprehensive</span>
          <p className="text-gray-600 text-sm mt-1">Covers technical, behavioral, and situational topics.</p>
        </div>
        <div className="bg-blue-50 rounded-xl p-4 flex flex-col items-center shadow-sm">
          <Repeat className="h-7 w-7 text-blue-600 mb-2" />
          <span className="font-bold text-blue-800">Adaptive</span>
          <p className="text-gray-600 text-sm mt-1">The interview adapts to your responses for a dynamic experience.</p>
        </div>
      </div>
      <div className="w-full bg-blue-100/60 rounded-xl p-5 mt-2 mb-6 shadow-inner">
        <p className="text-blue-900 font-semibold text-base">
          Practice at your own pace, choose your interview length, and step into your interview feeling prepared and confident! <br />
          <span className="text-blue-700 font-bold">It’s like having a mock interview on demand!</span>
        </p>
      </div>
    </div>
  </div>
);

export default AIQuestions; 