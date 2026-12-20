import dotenv from 'dotenv'
dotenv.config()

import prisma from '../db/client.js'
import { runRetentionCleanup } from '../src/services/retentionService.js'

const res = await runRetentionCleanup()
console.log('[Retention Cleanup]', JSON.stringify(res))
await prisma.$disconnect()
