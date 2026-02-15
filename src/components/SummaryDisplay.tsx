"use client";

import {useState} from "react";

interface SummaryDisplayProps {
  summary: string;
  selfReview?: string;
}

export default function SummaryDisplay({summary, selfReview}: SummaryDisplayProps) {
  const [copiedManager, setCopiedManager] = useState(false);
  const [copiedSelf, setCopiedSelf] = useState(false);

  const handleCopy = async (text: string, type: "manager" | "self") => {
    await navigator.clipboard.writeText(text);
    if (type === "manager") {
      setCopiedManager(true);
      setTimeout(() => setCopiedManager(false), 2000);
    } else {
      setCopiedSelf(true);
      setTimeout(() => setCopiedSelf(false), 2000);
    }
  };

  return (
    <div className='space-y-6'>
      {/* Manager Review */}
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow-md p-6'>
        <div className='flex items-center justify-between mb-4'>
          <div className='flex items-center gap-2'>
            <svg className='w-6 h-6 text-blue-500' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z'
              />
            </svg>
            <h2 className='text-2xl font-bold'>Manager Review</h2>
          </div>
          <button
            onClick={() => handleCopy(summary, "manager")}
            className='flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors'
          >
            {copiedManager ?
              <>
                <svg className='w-4 h-4 text-green-500' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                </svg>
                Copied!
              </>
            : <>
                <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z'
                  />
                </svg>
                Copy
              </>
            }
          </button>
        </div>

        <div className='bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-6'>
          <div className='prose dark:prose-invert max-w-none'>
            {summary.split("\n").map(
              (paragraph, index) =>
                paragraph.trim() && (
                  <p key={index} className='mb-4 last:mb-0 text-gray-700 dark:text-gray-300 leading-relaxed'>
                    {paragraph}
                  </p>
                ),
            )}
          </div>
        </div>
      </div>

      {/* Self Review */}
      {selfReview && (
        <div className='bg-white dark:bg-gray-800 rounded-lg shadow-md p-6'>
          <div className='flex items-center justify-between mb-4'>
            <div className='flex items-center gap-2'>
              <svg className='w-6 h-6 text-green-500' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' />
              </svg>
              <h2 className='text-2xl font-bold'>Self Review Draft</h2>
              <span className='text-sm text-gray-500 dark:text-gray-400'>(First Person)</span>
            </div>
            <button
              onClick={() => handleCopy(selfReview, "self")}
              className='flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors'
            >
              {copiedSelf ?
                <>
                  <svg className='w-4 h-4 text-green-500' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                  </svg>
                  Copied!
                </>
              : <>
                  <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z'
                    />
                  </svg>
                  Copy
                </>
              }
            </button>
          </div>

          <div className='bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-6'>
            <div className='prose dark:prose-invert max-w-none'>
              {selfReview.split("\n").map(
                (paragraph, index) =>
                  paragraph.trim() && (
                    <p key={index} className='mb-4 last:mb-0 text-gray-700 dark:text-gray-300 leading-relaxed'>
                      {paragraph}
                    </p>
                  ),
              )}
            </div>
          </div>

          <div className='mt-3 text-sm text-gray-500 dark:text-gray-400 italic'>💡 Use this as a starting point for your self-review. Feel free to edit and personalize it.</div>
        </div>
      )}

      <div className='flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400'>
        <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
          <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' />
        </svg>
        <span>Generated using Google Gemini AI based on your Shortcut data</span>
      </div>
    </div>
  );
}
