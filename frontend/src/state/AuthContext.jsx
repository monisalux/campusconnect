import React, { createContext, useContext, useEffect, useState } from 'react'
import { initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, getIdToken } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { firebaseConfig } from '../firebaseConfig'
const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
getFirestore(app)
const AuthCtx = createContext(null)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [idToken, setIdToken] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) {
        const t = await getIdToken(u, true)
        setIdToken(t)
      } else {
        setIdToken(null)
      }
      setLoading(false)
    })
  }, [])
  const loginWithGoogle = async () => { const provider = new GoogleAuthProvider(); await signInWithPopup(auth, provider) }
  const logout = () => signOut(auth)
  const role = user?.stsTokenManager ? (JSON.parse(atob(user.stsTokenManager.accessToken.split('.')[1])).role || 'student') : 'student'
  return (<AuthCtx.Provider value={{ user, idToken, role, loading, loginWithGoogle, logout }}>{children}</AuthCtx.Provider>)
}
export const useAuth = () => useContext(AuthCtx)