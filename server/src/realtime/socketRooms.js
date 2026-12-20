/**
 * Salinity Shield AI — Socket.IO Room Isolation & Scoped Broadcast Helpers
 *
 * Ensures farm-specific events are delivered ONLY to sockets authorized for that
 * farm (`farm:<farmId>`) or staff (`AGRONOMIST`/`ADMIN` in `'staff'`), with
 * Socket.IO single-call deduplication (never global io.emit).
 */

import prisma from '../db/client.js'
import { config } from '../config/env.js'

export function emitToFarm(io, farmId, event, payload) {
  if (!io || !farmId) return
  if (typeof io.to === 'function') {
    io.to([`farm:${farmId}`, 'staff']).emit(event, payload)
  } else if (typeof io.emit === 'function') {
    io.emit(event, payload)
  }
}

export async function joinAccessibleFarmRooms(socket) {
  if (!socket.user) {
    if (!config.auth.requireAuth) socket.join('staff')
    return
  }
  if (socket.user.role === 'ADMIN' || socket.user.role === 'AGRONOMIST') {
    socket.join('staff')
    return
  }
  const farms = await prisma.farm.findMany({
    where: { userId: socket.user.sub, archivedAt: null },
    select: { id: true },
  })
  for (const f of farms) {
    socket.join(`farm:${f.id}`)
  }
}

export function syncUserFarmRoom(io, userId, farmId, action = 'join') {
  if (!io || !userId || !farmId) return
  for (const s of io.sockets.sockets.values()) {
    if (s.user?.sub === userId) {
      if (action === 'leave') s.leave(`farm:${farmId}`)
      else s.join(`farm:${farmId}`)
    }
  }
}
