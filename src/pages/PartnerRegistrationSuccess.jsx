
import React from "react";

const PartnerRegistrationSuccess = () => {
  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-xl">

        {/* Brand */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1176bc]">
            ATTEND<span className="text-[#f99a1b]">.</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Partner Portal
          </p>
        </div>

        {/* Success Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 sm:p-12 text-center">

          {/* Success Icon */}
          <div className="mx-auto w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mb-7">
            <svg
              className="w-10 h-10 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-green-700 bg-green-50 px-4 py-2 rounded-full mb-5">
            Registration Submitted
          </span>

          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            You're one step closer!
          </h2>

          <p className="text-gray-500 leading-7 max-w-md mx-auto">
            Thank you for choosing ATTEND. Your restaurant registration
            has been successfully submitted. Our team will review
            your details and get back to you.
          </p>

          {/* Status */}
          <div className="mt-9 bg-[#f8fafc] border border-gray-100 rounded-2xl p-5 text-left">

            <div className="flex items-center justify-between mb-5">
              <span className="font-semibold text-gray-800">
                Application Status
              </span>
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-full">
                Under Review
              </span>
            </div>

            <div className="space-y-5">

              <div className="flex gap-3 items-start">
                <div className="w-7 h-7 shrink-0 bg-green-100 text-green-700 rounded-full flex items-center justify-center">
                  ✓
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Registration submitted
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Your business details have been received.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <div className="w-7 h-7 shrink-0 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center">
                  2
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Application review
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Our team is reviewing your application.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <div className="w-7 h-7 shrink-0 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center">
                  3
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Account activation
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Get started once your application is approved.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* CTA */}
          <a
            href="/login"
            className="mt-8 w-full flex items-center justify-center
            bg-[#1176bc] hover:bg-[#0d639e] text-white
            font-semibold py-4 rounded-xl transition-all"
          >
            Back to Login →
          </a>

          <p className="text-xs text-gray-400 mt-6">
            Thank you for being a part of ATTEND.
          </p>

        </div>

        <p className="text-center text-xs text-gray-400 mt-7">
          © {new Date().getFullYear()} ATTEND. All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default PartnerRegistrationSuccess;
