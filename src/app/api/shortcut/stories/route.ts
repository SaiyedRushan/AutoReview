import {NextRequest, NextResponse} from "next/server";
import {ShortcutStory, ShortcutEpic, PerformanceMetrics} from "@/types/shortcut";

const SHORTCUT_API_URL = "https://api.app.shortcut.com/api/v3";

interface Iteration {
  id: number;
  name: string;
}

function getMonthName(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString("default", {month: "short", year: "numeric"});
}

export async function POST(request: NextRequest) {
  const apiToken = process.env.SHORTCUT_API_TOKEN;

  if (!apiToken) {
    return NextResponse.json({error: "Shortcut API token not configured"}, {status: 500});
  }

  try {
    const {userIds, year, quarter} = await request.json();

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json({error: "User IDs required"}, {status: 400});
    }

    // Build the iteration search pattern (e.g., "Q1 2026")
    const iterationPattern = `Q${quarter} ${year}`;

    // Step 1: Search for iterations matching the quarter pattern
    const iterationsResponse = await fetch(`${SHORTCUT_API_URL}/search/iterations?query=${encodeURIComponent(iterationPattern)}&page_size=250`, {
      headers: {
        "Content-Type": "application/json",
        "Shortcut-Token": apiToken,
      },
    });

    if (!iterationsResponse.ok) {
      return NextResponse.json({error: "Failed to fetch iterations"}, {status: 500});
    }

    const iterationsResult = await iterationsResponse.json();
    const matchingIterations: Iteration[] = iterationsResult.data || [];

    if (matchingIterations.length === 0) {
      return NextResponse.json({
        stories: [],
        epics: [],
        metrics: {
          totalTickets: 0,
          byType: {feature: 0, bug: 0, chore: 0},
          storyPointsCompleted: 0,
          epicsContributed: [],
          projectsWorkedOn: [],
          ticketsByMonth: {},
        },
      });
    }

    // Extract iteration IDs
    const iterationIds = matchingIterations.map((iter) => iter.id);

    // Step 2: Search for stories using iteration_ids and owner_ids
    const storiesResponse = await fetch(`${SHORTCUT_API_URL}/stories/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Shortcut-Token": apiToken,
      },
      body: JSON.stringify({
        iteration_ids: iterationIds,
        owner_ids: userIds,
      }),
    });

    let allStories: ShortcutStory[] = [];

    if (storiesResponse.ok) {
      allStories = await storiesResponse.json();
    }

    // Remove duplicates (in case a story has multiple owners from selection)
    const uniqueStories = allStories.filter((story, index, self) => index === self.findIndex((s) => s.id === story.id));

    const stories: ShortcutStory[] = uniqueStories;

    // Get unique epic IDs
    const epicIds = [...new Set(stories.map((s) => s.epic_id).filter(Boolean))] as number[];

    // Fetch epic details
    const epics: ShortcutEpic[] = [];
    for (const epicId of epicIds) {
      try {
        const epicResponse = await fetch(`${SHORTCUT_API_URL}/epics/${epicId}`, {
          headers: {
            "Content-Type": "application/json",
            "Shortcut-Token": apiToken,
          },
        });
        if (epicResponse.ok) {
          const epic = await epicResponse.json();
          epics.push({id: epic.id, name: epic.name, description: epic.description});
        }
      } catch {
        console.error(`Error fetching epic ${epicId}`);
      }
    }

    // Calculate metrics
    const metrics: PerformanceMetrics = {
      totalTickets: stories.length,
      byType: {
        feature: stories.filter((s) => s.story_type === "feature").length,
        bug: stories.filter((s) => s.story_type === "bug").length,
        chore: stories.filter((s) => s.story_type === "chore").length,
      },
      storyPointsCompleted: stories.reduce((sum, s) => sum + (s.estimate || 0), 0),
      epicsContributed: epics.map((e) => e.name),
      projectsWorkedOn: [],
      ticketsByMonth: {},
    };

    // Group by month
    stories.forEach((story) => {
      if (story.completed_at) {
        const month = getMonthName(story.completed_at);
        metrics.ticketsByMonth[month] = (metrics.ticketsByMonth[month] || 0) + 1;
      }
    });

    return NextResponse.json({stories, epics, metrics});
  } catch (error) {
    console.error("Error fetching stories:", error);
    return NextResponse.json({error: "Failed to fetch stories from Shortcut"}, {status: 500});
  }
}
