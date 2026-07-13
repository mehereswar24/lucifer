import { useQuery } from '@tanstack/react-query'

import { getNeptuneConfigRecord } from '@/neptune'
import { queryClient, writeCache } from '@/lib/query-client'
import type { NeptuneConfigRecord } from '@/types/neptune'

// One shared cache for the whole profile config record (`GET /api/config`).
// Every settings surface (MCP, model, config) reads and writes through this key
// so a save in one shows in the others, and revisiting a tab paints the cache
// instead of blanking on a fresh fetch.
//
// Distinct from session/hooks/use-neptune-config.ts, which is side-effecting —
// it pushes personality/cwd/voice/… into the session stores for live chat.
export const NEPTUNE_CONFIG_KEY = ['neptune-config-record'] as const

// staleTime 0 → serve cache instantly, background-revalidate on every mount.
export const useNeptuneConfigRecord = () =>
  useQuery({ queryKey: NEPTUNE_CONFIG_KEY, queryFn: getNeptuneConfigRecord, staleTime: 0 })

export const setNeptuneConfigCache = writeCache<NeptuneConfigRecord>(NEPTUNE_CONFIG_KEY)

export const invalidateNeptuneConfig = () => queryClient.invalidateQueries({ queryKey: NEPTUNE_CONFIG_KEY })
