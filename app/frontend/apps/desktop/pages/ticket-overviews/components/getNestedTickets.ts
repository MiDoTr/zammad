import type { TicketByList } from '#shared/entities/ticket/types.ts'

export type TicketWithIndent = TicketByList & { _indentLevel?: number }

export const getNestedTickets = (tickets: TicketByList[]): TicketWithIndent[] => {
  if (!tickets || tickets.length === 0) return []

  const result: TicketWithIndent[] = []
  const ticketMap = new Map<string, TicketWithIndent>()
  const childrenSet = new Set<string>()

  // Make shallow copies so we can safely mutate _indentLevel
  tickets.forEach((t) => {
    const ticketCopy = { ...t, _indentLevel: 0 } as TicketWithIndent
    ticketMap.set(t.id, ticketCopy)
  })

  // Identify all children present in the current ticket list
  ticketMap.forEach((ticket) => {
    if (ticket.links && Array.isArray(ticket.links)) {
      ticket.links.forEach((link) => {
        if (link.type === 'child' && link.item && 'id' in link.item) {
          childrenSet.add(link.item.id)
        }
      })
    }
  })

  // Helper to recursively fetch children and assign indent levels
  const getChildren = (parentId: string, currentIndent: number, visited = new Set<string>()): TicketWithIndent[] => {
    const parentTicket = ticketMap.get(parentId)
    if (!parentTicket || !parentTicket.links) return []

    const children: TicketWithIndent[] = []
    parentTicket.links.forEach((link) => {
      if (link.type === 'child' && link.item && 'id' in link.item) {
        const childId = link.item.id
        const childTicket = ticketMap.get(childId)

        if (childTicket && !visited.has(childId)) {
          visited.add(childId)
          childTicket._indentLevel = currentIndent + 1
          children.push(childTicket)
          children.push(...getChildren(childId, currentIndent + 1, visited))
        }
      }
    })
    return children
  }

  // Build the final array: Top-level items first, followed immediately by their children
  tickets.forEach((t) => {
    // If it's not a child of anything in this list, or its parent wasn't fetched, treat as top-level
    if (!childrenSet.has(t.id)) {
      const topLevelTicket = ticketMap.get(t.id)
      if (topLevelTicket) {
        result.push(topLevelTicket)
        result.push(...getChildren(topLevelTicket.id, 0))
      }
    }
  })

  return result
}
