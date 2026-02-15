'use client';

import { PerformanceMetrics, ShortcutStory } from '@/types/shortcut';

interface MetricsDisplayProps {
  metrics: PerformanceMetrics;
  stories: ShortcutStory[];
}

export default function MetricsDisplay({ metrics, stories }: MetricsDisplayProps) {
  const ticketsByMonthEntries = Object.entries(metrics.ticketsByMonth).sort((a, b) => {
    const dateA = new Date(a[0]);
    const dateB = new Date(b[0]);
    return dateA.getTime() - dateB.getTime();
  });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6">Performance Metrics</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
          <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Total Tickets</p>
          <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">{metrics.totalTickets}</p>
        </div>

        <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4">
          <p className="text-sm text-green-600 dark:text-green-400 font-medium">Story Points</p>
          <p className="text-3xl font-bold text-green-700 dark:text-green-300">{metrics.storyPointsCompleted}</p>
        </div>

        <div className="bg-purple-50 dark:bg-purple-900/30 rounded-lg p-4">
          <p className="text-sm text-purple-600 dark:text-purple-400 font-medium">Features</p>
          <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">{metrics.byType.feature}</p>
        </div>

        <div className="bg-orange-50 dark:bg-orange-900/30 rounded-lg p-4">
          <p className="text-sm text-orange-600 dark:text-orange-400 font-medium">Bugs Fixed</p>
          <p className="text-3xl font-bold text-orange-700 dark:text-orange-300">{metrics.byType.bug}</p>
        </div>
      </div>

      {/* Ticket Type Breakdown */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">Ticket Type Breakdown</h3>
        <div className="space-y-3">
          {[
            { type: 'Feature', count: metrics.byType.feature, color: 'bg-purple-500' },
            { type: 'Bug', count: metrics.byType.bug, color: 'bg-orange-500' },
            { type: 'Chore', count: metrics.byType.chore, color: 'bg-gray-500' },
          ].map(item => {
            const percentage = metrics.totalTickets > 0 ? (item.count / metrics.totalTickets) * 100 : 0;
            return (
              <div key={item.type}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{item.type}</span>
                  <span>{item.count} ({percentage.toFixed(1)}%)</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className={`${item.color} h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tickets by Month */}
      {ticketsByMonthEntries.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4">Tickets Completed by Month</h3>
          <div className="flex items-end gap-2 h-32">
            {ticketsByMonthEntries.map(([month, count]) => {
              const maxCount = Math.max(...Object.values(metrics.ticketsByMonth));
              const height = maxCount > 0 ? (count / maxCount) * 100 : 0;
              return (
                <div key={month} className="flex-1 flex flex-col items-center">
                  <span className="text-sm font-medium mb-1">{count}</span>
                  <div
                    className="w-full bg-blue-500 rounded-t transition-all duration-500"
                    style={{ height: `${height}%`, minHeight: '4px' }}
                  />
                  <span className="text-xs mt-2 text-gray-600 dark:text-gray-400">{month}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Epics Contributed */}
      {metrics.epicsContributed.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Epics Contributed To</h3>
          <div className="flex flex-wrap gap-2">
            {metrics.epicsContributed.map((epic, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm"
              >
                {epic}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent Completed Stories */}
      {stories.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4">Recent Completed Stories</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b dark:border-gray-700">
                  <th className="text-left py-2">Story</th>
                  <th className="text-left py-2">Type</th>
                  <th className="text-left py-2">Points</th>
                </tr>
              </thead>
              <tbody>
                {stories.slice(0, 10).map(story => (
                  <tr key={story.id} className="border-b dark:border-gray-700">
                    <td className="py-2">{story.name}</td>
                    <td className="py-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        story.story_type === 'feature' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' :
                        story.story_type === 'bug' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' :
                        'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {story.story_type}
                      </span>
                    </td>
                    <td className="py-2">{story.estimate || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

