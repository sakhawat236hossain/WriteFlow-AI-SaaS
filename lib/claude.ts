import Anthropic from "@anthropic-ai/sdk";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

// Graceful check to see if key is configured
export const isClaudeConfigured = !!(
  ANTHROPIC_API_KEY && 
  ANTHROPIC_API_KEY !== "sk-ant-api03-..." &&
  !ANTHROPIC_API_KEY.includes("...")
);

// Initialize official SDK
export const anthropic = isClaudeConfigured
  ? new Anthropic({ apiKey: ANTHROPIC_API_KEY })
  : null;

interface GenerateTextOptions {
  systemPrompt?: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
}

/**
 * High-performance text generator utilizing Anthropic Claude 3.5 Sonnet
 * falling back gracefully to structured content generation if keys are unconfigured.
 */
export async function generateContentWithClaude({
  systemPrompt = "You are an expert AI copywriting assistant.",
  userPrompt,
  temperature = 0.7,
  maxTokens = 1500
}: GenerateTextOptions): Promise<string> {
  
  if (anthropic) {
    try {
      const response = await anthropic.messages.create({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: maxTokens,
        temperature,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      });

      const text = response.content[0].type === "text" ? response.content[0].text : "";
      return text;
    } catch (error: any) {
      console.error("Anthropic Claude API error, using simulation fallback:", error);
      // Fallback is handled below
    }
  }

  // High-fidelity simulation fallback for local development or testing when keys are missing
  console.warn("⚠️ Anthropic API key is not configured in .env.local. Simulating high-fidelity response.");
  await new Promise((resolve) => setTimeout(resolve, 2000)); // Simulate latency

  if (userPrompt.toLowerCase().includes("blog") || userPrompt.toLowerCase().includes("article")) {
    return JSON.stringify({
      title: "How Autonomous AI Agents are Optimizing SaaS Content Workspaces",
      content: `<h2>The Rise of Background Content Agents</h2>
<p>In today's digital landscape, copywriters face immense pressure to research, draft, edit, and publish high-quality pieces at high frequencies. Traditional tooling helps write, but does not execute. That is where autonomous agents step in.</p>
<h3>Step 1: Structural Research</h3>
<p>Unlike simple copy paste templates, an agentic AI outlines sections by checking target audience metrics and SEO keywords, building a cohesive structure before drafting sentences.</p>
<h3>Step 2: Flow Synthesis</h3>
<p>With structured outlines active, background copywriters generate readable paragraphs matching formal or casual tones, optimizing vocabulary to bypass generic templates sounds.</p>
<h3>Conclusion</h3>
<p>Deploying a unified, full-stack content workspace like WriteFlow AI enables teams to scale outputs by 10x while maintaining brand integrity. The future of writing is collaborative, structured, and autonomous.</p>`,
      metaDescription: "Explore how autonomous AI drafting agents are disrupting traditional copywriting and helping content teams scale campaign pipelines.",
      tags: ["AI", "SaaS", "Copywriting", "Automation", "Marketing"]
    });
  }

  if (userPrompt.toLowerCase().includes("linkedin") || userPrompt.toLowerCase().includes("social")) {
    return `💡 Want to scale your corporate SaaS output by 10x without hiring more copywriters?

Here is how autonomous background agents are disrupting traditional marketing workspaces:

1️⃣ Outlining: Agents study target keyword parameters before writing.
2️⃣ Tone Tuning: Copywriters rewrite paragraphs from formal to persuasive.
3️⃣ Seamless Publish: Click a button to sync drafts directly to production.

Traditional editors require you to click and write. Agentic editors do the heavy lifting in the background.

Agree or disagree? Drop your thoughts below! 👇

#AI #Marketing #SaaS #Copywriting #Automation`;
  }

  if (userPrompt.toLowerCase().includes("email") || userPrompt.toLowerCase().includes("newsletter")) {
    return `Subject: Quick question regarding your content scaling model...

Hi {Name},

I noticed your squad is expanding marketing channels. Traditional editors require copywriters to write word-by-word.

Our background content agents plan campaigns, write SEO blogs, and dispatch newsletter outlines in seconds.

We built a quick workspace outline demonstrating this. Would you have 10 minutes for a brief chat this Thursday at 3 PM?

Best regards,
{My Name}
WriteFlow AI Team`;
  }

  // Chatbot standard responses
  return `I have analyzed your workspace canvas document. 

Here is an outline to expand your current section:
1. **Introduce Painpoints:** Detail why traditional copywriting is slow.
2. **AI Solutioning:** Contrast direct generation vs background agents planning.
3. **Execution Metrics:** Show stats demonstrating 10x output increases.

Let me know if you would like me to draft any of these subsections for you!`;
}
