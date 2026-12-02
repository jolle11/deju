import { useEffect, useState } from 'react'
import { isLoggedIn } from './pb'

/** Session state after hydration, so prerendered HTML always matches the signed-out render. */
export function useLoggedIn() {
  const [loggedIn, setLoggedIn] = useState(false)
  useEffect(() => setLoggedIn(isLoggedIn()), [])
  return loggedIn
}
