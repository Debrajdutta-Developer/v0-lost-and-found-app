import { createClient } from '@/lib/supabase/client'

export const realtimeItems = {
  subscribe: (
    onInsert: (item: any) => void,
    onUpdate: (item: any) => void,
    onDelete: (id: string) => void,
  ) => {
    const supabase = createClient()
    return supabase
      .channel('items-channel')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'lost_items' },
        (payload) => onInsert({ ...payload.new, type: 'lost' }),
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'lost_items' },
        (payload) => onUpdate({ ...payload.new, type: 'lost' }),
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'lost_items' },
        (payload) => onDelete(payload.old.id),
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'found_items' },
        (payload) => onInsert({ ...payload.new, type: 'found' }),
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'found_items' },
        (payload) => onUpdate({ ...payload.new, type: 'found' }),
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'found_items' },
        (payload) => onDelete(payload.old.id),
      )
      .subscribe()
  },
}
