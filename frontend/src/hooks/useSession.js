import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

// undefined = still loading, null = signed out, object = signed in
export function useSession() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    // Fires INITIAL_SESSION right away, then on every sign-in and sign-out.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  return session
}
