import {NextRequest, NextResponse} from "next/server";
import {GoogleGenAI} from "@google/genai";
import {PerformanceMetrics, ShortcutStory, ShortcutEpic} from "@/types/shortcut";

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({error: "Gemini API key not configured"}, {status: 500});
  }

  try {
    const {userNames, year, quarter, metrics, stories, epics} = (await request.json()) as {
      userNames: string[];
      year: number;
      quarter: number;
      metrics: PerformanceMetrics;
      stories: ShortcutStory[];
      epics: ShortcutEpic[];
    };

    const ai = new GoogleGenAI({apiKey});

    const storyTitles = stories
      .slice(0, 50)
      .map((s) => `- ${s.name} (${s.story_type})`)
      .join("\n");
    const epicNames = epics.map((e) => `- ${e.name}`).join("\n");

    const prompt = `You are analyzing performance review data for ${userNames.join(", ")} for Q${quarter} ${year}.

### DATA INPUTS
**Metrics:**
- Total tickets completed: ${metrics.totalTickets}
- Features: ${metrics.byType.feature} | Bugs: ${metrics.byType.bug} | Chores: ${metrics.byType.chore}
- Story points completed: ${metrics.storyPointsCompleted}

**Work Context:**
- Epics contributed to: ${epicNames || "No epics found"}
- Sample of completed tickets: ${storyTitles || "No tickets found"}

### YOUR TASK
You must provide TWO separate summaries. Use the exact headers shown below.

---

## MANAGER REVIEW

Write a professional and constructive performance summary (2-3 paragraphs) from a manager's perspective. You must:

1. **Extraction of Work Areas:** Analyze the ticket titles and epics to identify 2-3 specific technical "Areas of Work" (e.g., Frontend Architecture, API Security, Performance Optimization, Internal Tooling).
2. **Work Type Pattern:** Identify if their contribution was primarily "Foundational" (new features), "Stabilizing" (bug fixing/debt), or "Operational" (chores/infrastructure).
3. **Synthesis:** Combine these into a summary that includes:
    - A high-level overview of the quarter's output.
    - A "Key Focus Areas" section that explicitly names the extracted themes and explains their impact.
    - Patterns found in their work (e.g., "A heavy focus on stabilizing the payment pipeline while delivering 3 major UI features").

**Tone:** Managerial, high-praise where metrics are strong, and growth-oriented. Avoid generic summaries; use the extracted areas to make the review feel personalized.

---

## SELF REVIEW

Write a brief self-review summary (1-2 paragraphs) in FIRST PERSON that the employee can use as a starting point for their own self-review. This should:

1. Summarize the key focus areas and accomplishments in first person (e.g., "This quarter, I focused on...")
2. Highlight the most impactful contributions
3. Reference specific epics or themes from the work completed
4. Be professional but personal, suitable for a self-assessment

**Tone:** Confident but humble, achievement-focused, using "I" statements throughout.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const fullResponse = response.text || "";

    // Parse the response to separate manager review and self review
    const managerMatch = fullResponse.match(/## MANAGER REVIEW\s*([\s\S]*?)(?=## SELF REVIEW|$)/i);
    const selfMatch = fullResponse.match(/## SELF REVIEW\s*([\s\S]*?)$/i);

    const managerSummary = managerMatch ? managerMatch[1].trim() : fullResponse;
    const selfReviewSummary = selfMatch ? selfMatch[1].trim() : "";

    return NextResponse.json({
      summary: managerSummary,
      selfReview: selfReviewSummary,
    });
  } catch (error) {
    console.error("Error generating summary:", error);
    return NextResponse.json({error: "Failed to generate summary"}, {status: 500});
  }
}
