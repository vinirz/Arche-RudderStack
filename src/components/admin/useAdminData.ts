import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useState } from 'react'

/**
 * Os dados administrativos vivem no localStorage. Este hook devolve um
 * contador para forçar releitura e uma função que também invalida o cache
 * do catálogo público (react-query), para a vitrine refletir a edição.
 */
export function useAdminData() {
  const queryClient = useQueryClient()
  const [version, setVersion] = useState(0)

  const refresh = useCallback(() => {
    setVersion((v) => v + 1)
    queryClient.invalidateQueries({ queryKey: ['products'] })
    queryClient.invalidateQueries({ queryKey: ['product'] })
  }, [queryClient])

  return { version, refresh }
}
