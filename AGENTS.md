<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# ModelMatch Project Rules

## Security — always follow
- Never hardcode API keys. Always use process.env
- Every API route must check authentication first
- Validate all user input with Zod before using it
- Never send raw error messages or DB errors to client
- Return generic "Something went wrong" on errors

## Code style
- TypeScript strict mode — no `any` type
- App Router only — never use Pages Router
- All API routes in /app/api/ folder
- Use mongoose for all MongoDB operations

## Environment variables used
- MONGODB_URI
- GEMINI_API_KEY
- NEXTAUTH_SECRET
- NEXTAUTH_URL