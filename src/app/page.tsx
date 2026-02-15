"use client";

import {useState, useEffect} from "react";
import {ShortcutUser, PerformanceMetrics, ShortcutStory, ShortcutEpic} from "@/types/shortcut";
import MetricsDisplay from "@/components/MetricsDisplay";
import SummaryDisplay from "@/components/SummaryDisplay";
import UserAutocomplete from "@/components/UserAutocomplete";

const currentYear = new Date().getFullYear();
const years = Array.from({length: 5}, (_, i) => currentYear - i);
const quarters = [
  {value: 1, label: "Q1 (Feb - Apr)"},
  {value: 2, label: "Q2 (May - Jul)"},
  {value: 3, label: "Q3 (Aug - Oct)"},
  {value: 4, label: "Q4 (Nov - Jan)"},
];

// Calculate current quarter with 1-month offset (Q1 starts in Feb)
function getCurrentQuarter(): {year: number; quarter: number} {
  const month = new Date().getMonth(); // 0-indexed (0=Jan, 1=Feb, etc.)
  // Jan (0) → Q4 of previous year, Feb-Apr (1-3) → Q1, May-Jul (4-6) → Q2, Aug-Oct (7-9) → Q3, Nov-Dec (10-11) → Q4
  if (month === 0) return {year: currentYear - 1, quarter: 4};
  if (month <= 3) return {year: currentYear, quarter: 1};
  if (month <= 6) return {year: currentYear, quarter: 2};
  if (month <= 9) return {year: currentYear, quarter: 3};
  return {year: currentYear, quarter: 4};
}
const currentQuarterInfo = getCurrentQuarter();

export default function Home() {
  const [users, setUsers] = useState<ShortcutUser[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(currentQuarterInfo.year);
  const [selectedQuarter, setSelectedQuarter] = useState<number>(currentQuarterInfo.quarter);
  const [loading, setLoading] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [stories, setStories] = useState<ShortcutStory[]>([]);
  const [epics, setEpics] = useState<ShortcutEpic[]>([]);
  const [summary, setSummary] = useState<string | null>(null);
  const [selfReview, setSelfReview] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const response = await fetch("/api/shortcut/users");
      if (!response.ok) throw new Error("Failed to fetch users");
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      setError("Failed to load users. Please check your Shortcut API token.");
      console.error(err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUsers.length === 0) {
      setError("Please select at least one user");
      return;
    }

    setLoading(true);
    setError(null);
    setMetrics(null);
    setSummary(null);
    setSelfReview(null);

    try {
      // Fetch stories from Shortcut using user IDs
      const storiesResponse = await fetch("/api/shortcut/stories", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          userIds: selectedUsers,
          year: selectedYear,
          quarter: selectedQuarter,
        }),
      });

      if (!storiesResponse.ok) throw new Error("Failed to fetch stories");
      const storiesData = await storiesResponse.json();

      setMetrics(storiesData.metrics);
      setStories(storiesData.stories);
      setEpics(storiesData.epics);

      // Generate AI summary
      const selectedUserNames = users.filter((u) => selectedUsers.includes(u.id)).map((u) => u.profile.name);

      const summaryResponse = await fetch("/api/gemini/summary", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          userNames: selectedUserNames,
          year: selectedYear,
          quarter: selectedQuarter,
          metrics: storiesData.metrics,
          stories: storiesData.stories,
          epics: storiesData.epics,
        }),
      });

      if (summaryResponse.ok) {
        const summaryData = await summaryResponse.json();
        setSummary(summaryData.summary);
        setSelfReview(summaryData.selfReview || null);
      }
    } catch (err) {
      setError("Failed to fetch performance data. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen p-8 font-(family-name:--font-geist-sans)'>
      <header className='mb-8'>
        <h1 className='text-3xl font-bold mb-2'>Performance Review Dashboard</h1>
        <p className='text-gray-600 dark:text-gray-400'>Track team performance metrics and generate AI-powered summaries</p>
      </header>

      <main className='max-w-6xl mx-auto'>
        <form onSubmit={handleSubmit} className='bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8'>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
            {/* User Selector */}
            <div className='lg:col-span-2'>
              <label className='block text-sm font-medium mb-2'>Select Team Members</label>
              <UserAutocomplete users={users} selectedUsers={selectedUsers} onSelectionChange={setSelectedUsers} loading={loadingUsers} />
            </div>

            {/* Year Selector */}
            <div>
              <label className='block text-sm font-medium mb-2'>Year</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className='w-full border border-gray-300 dark:border-gray-600 rounded-md p-2 bg-white dark:bg-gray-700'
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            {/* Quarter Selector */}
            <div>
              <label className='block text-sm font-medium mb-2'>Quarter</label>
              <select
                value={selectedQuarter}
                onChange={(e) => setSelectedQuarter(Number(e.target.value))}
                className='w-full border border-gray-300 dark:border-gray-600 rounded-md p-2 bg-white dark:bg-gray-700'
              >
                {quarters.map((q) => (
                  <option key={q.value} value={q.value}>
                    {q.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <div className='mt-6'>
            <button
              type='submit'
              disabled={loading || selectedUsers.length === 0}
              className='w-full md:w-auto px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium'
            >
              {loading ?
                <span className='flex items-center justify-center gap-2'>
                  <svg className='animate-spin h-5 w-5' viewBox='0 0 24 24'>
                    <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4' fill='none' />
                    <path
                      className='opacity-75'
                      fill='currentColor'
                      d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                    />
                  </svg>
                  Fetching Data...
                </span>
              : "Generate Performance Review"}
            </button>
          </div>

          {/* Error Display */}
          {error && <div className='mt-4 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-400 rounded-md'>{error}</div>}
        </form>

        {/* Results */}
        {metrics && (
          <div className='space-y-8'>
            <MetricsDisplay metrics={metrics} stories={stories} />
            {summary && <SummaryDisplay summary={summary} selfReview={selfReview || undefined} />}
          </div>
        )}
      </main>
    </div>
  );
}
