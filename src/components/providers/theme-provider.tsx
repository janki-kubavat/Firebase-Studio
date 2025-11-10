"use client"

import * as React from "react"
type ThemeProviderProps = any

const ThemeProviderContext = React.createContext<ThemeProviderProps | undefined>(undefined)

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  React.useEffect(() => {
    const root = window.document.documentElement
    const theme = localStorage.getItem("theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    root.classList.add(theme)
  }, [])
  return <ThemeProviderContext.Provider value={props}>{children}</ThemeProviderContext.Provider>
}

export const useTheme = () => {
  const context = React.useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")
    
  const setTheme = (theme: "light" | "dark" | "system") => {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light"

      root.classList.add(systemTheme)
      localStorage.setItem("theme", "system")
      return
    }

    root.classList.add(theme)
    localStorage.setItem("theme", theme)
  }

  return { theme: context.theme, setTheme: setTheme }
}
