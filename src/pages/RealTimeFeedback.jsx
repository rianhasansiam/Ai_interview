import React from 'react';
import { Star, TrendingUp, MessageCircle, BarChart3 } from 'lucide-react';

const RealTimeFeedback = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-100 via-white to-green-200 px-4 py-12">
    <div className="max-w-4xl w-full bg-white/90 rounded-3xl shadow-2xl p-10 flex flex-col items-center text-center border border-green-100">
      <div className="bg-green-200 rounded-full p-5 mb-6 shadow-md">
        <Star className="h-12 w-12 text-green-700" />
      </div>
      <h1 className="text-3xl sm:text-4xl font-extrabold mb-3 text-gray-900">Real-time Feedback & Growth</h1>
      <p className="text-gray-700 text-lg mb-6 font-medium">
        Imagine acing every question, but still facing rejection. Often, it's not about what you know, but how you show it – the depth of your understanding and your unique approach. Knowing how to truly connect with an interviewer's expectations is key. But how do you get that vital feedback without countless rejections and breaking your confidence?
      </p>
      <div className="w-full bg-green-100/60 rounded-xl p-5 mb-6 shadow-inner">
        <p className="text-green-900 font-semibold text-base">
          The answer is our platform.<br/>
          We don't just give you personalized interview questions; we provide real-time feedback on your responses. Our system scores your answers and suggests how you can improve, helping you master the "pattern" interviewers are looking for. This means you're getting better with every practice session, building confidence without the sting of rejection.
        </p>
      </div>
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 rounded-xl p-4 flex flex-col items-center shadow-sm">
          <BarChart3 className="h-7 w-7 text-green-600 mb-2" />
          <span className="font-bold text-green-800">Immediate Scoring</span>
          <p className="text-gray-600 text-sm mt-1">Get instant analysis and scores for every answer.</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 flex flex-col items-center shadow-sm">
          <MessageCircle className="h-7 w-7 text-green-600 mb-2" />
          <span className="font-bold text-green-800">Constructive Feedback</span>
          <p className="text-gray-600 text-sm mt-1">Personalized tips on strengths and areas to improve.</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 flex flex-col items-center shadow-sm">
          <TrendingUp className="h-7 w-7 text-green-600 mb-2" />
          <span className="font-bold text-green-800">Progress Tracking</span>
          <p className="text-gray-600 text-sm mt-1">See your growth over time and build confidence.</p>
        </div>
      </div>
      <div className="w-full bg-green-200/40 rounded-xl p-4 mt-2 shadow-inner">
        <span className="text-green-900 font-semibold text-base">
          We're here to help you get better with every interview session, so you can truly shine!
        </span>
      </div>
    </div>
  </div>
);

export default RealTimeFeedback; 