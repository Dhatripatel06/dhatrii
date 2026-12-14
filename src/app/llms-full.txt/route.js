import { llmsFullTxt, textResponse } from '@/lib/llms'

export const dynamic = 'force-static'

export const GET = () => textResponse(llmsFullTxt())
