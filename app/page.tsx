import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import ModelSelector from "@/app/components/ModelSelector"
import FeedbackTrigger from "@/app/components/FeedbackTrigger"
import Link from "next/link"

export default async function Home() {
  const session = await getServerSession(authOptions)
  const user = session?.user

  return (
    <main className="flex-1 flex items-center justify-center px-6 py-16">
      {!user ? (
        <div className="max-w-2xl text-center">
          <h1 className="text-5xl font-bold tracking-tight text-gray-900 dark:text-white mb-4">
            ModelMatch
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
            Find the right AI model for your project
          </p>
          <Link
            href="/auth/signin"
            className="inline-block px-6 py-3 text-base font-medium text-white bg-gray-900 hover:bg-gray-800 rounded-lg transition-colors"
          >
            Get Started
          </Link>
        </div>
      ) : (
        <div className="max-w-5xl w-full">
          <ModelSelector />
          <FeedbackTrigger />
        </div>
      )}
    </main>
  )
}

