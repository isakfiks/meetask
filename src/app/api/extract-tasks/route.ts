import { google } from '@ai-sdk/google'
import { generateObject } from 'ai'
import { z } from 'zod'

const TaskSchema = z.object({
  title: z.string().describe('A clear, concise title for the task'),
  description: z.string().describe('Detailed description of what needs to be done'),
  priority: z.enum(['low', 'medium', 'high']).describe('Priority level based on urgency and importance mentioned'),
  assignee: z.string().optional().describe('Person assigned to the task if mentioned'),
  deadline: z.string().optional().describe('Deadline in YYYY-MM-DD format if mentioned'),
})

const TasksSchema = z.object({
  tasks: z.array(TaskSchema).describe('Array of actionable tasks extracted from the meeting transcript'),
})

export async function POST(req: Request) {
  try {
    const { transcript } = await req.json()

    if (!transcript || typeof transcript !== 'string') {
      return Response.json({ error: 'Transcript is required' }, { status: 400 })
    }

    // Check if Google API key is available
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      console.error('GOOGLE_GENERATIVE_AI_API_KEY is not set')
      return Response.json(
        { error: 'API configuration error' },
        { status: 500 }
      )
    }

    const result = await generateObject({
      model: google('gemini-1.5-flash'),
      schema: TasksSchema,
      prompt: `
        Analyze the following meeting transcript and extract actionable tasks. 
        Focus on:
        - Clear action items that need to be completed
        - Specific assignments mentioned (who will do what)
        - Deadlines or timeframes mentioned
        - Priority indicators (urgent, important, etc.)
        
        For each task:
        - Create a clear, actionable title
        - Provide a detailed description
        - Assign appropriate priority (high for urgent/important items, medium for standard tasks, low for nice-to-have items)
        - Include assignee if specifically mentioned
        - Include deadline if mentioned (convert relative dates like "next week" to approximate dates)
        
        Only extract tasks that are clearly actionable items, not general discussion points.
        
        Meeting Transcript:
        ${transcript}
      `,
    })

    return Response.json(result.object)
  } catch (error) {
    console.error('Error extracting tasks:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    })
    return Response.json(
      { error: 'Failed to extract tasks from transcript' },
      { status: 500 }
    )
  }
}
