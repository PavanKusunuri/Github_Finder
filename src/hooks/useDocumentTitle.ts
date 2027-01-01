import { useEffect } from 'react'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · GitHub Finder` : 'GitHub Finder'
  }, [title])
}
