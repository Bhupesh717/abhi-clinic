"use client"

import { createContext, useContext, type ReactNode } from "react"
import type { AuthUser } from "@/lib/auth"

const AdminAuthContext = createContext<AuthUser | null>(null)

export function AdminAuthProvider({
  value,
  children,
}: {
  value: AuthUser | null
  children: ReactNode
}) {
  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth(): AuthUser | null {
  return useContext(AdminAuthContext)
}
