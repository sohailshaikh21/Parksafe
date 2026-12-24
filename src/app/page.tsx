import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'

export const instant = false

async function TestData() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('test_connection').select('*')

  if (error) {
    return <pre className="text-red-600">{error.message}</pre>
  }

  return <pre>{JSON.stringify(data, null, 2)}</pre>
}

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-xl font-bold mb-4">ParkEasy M0 Test</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <TestData />
      </Suspense>
    </main>
  )
}