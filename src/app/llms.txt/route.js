import { llmsTxt, textResponse } from '@/lib/llms'

export const dynamic = 'force-static'

export const GET = () => textResponse(llmsTxt())
