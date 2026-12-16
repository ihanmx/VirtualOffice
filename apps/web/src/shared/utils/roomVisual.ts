import amber from '@/assets/office/rooms/room-amber.png'
import blue from '@/assets/office/rooms/room-blue.png'
import cyan from '@/assets/office/rooms/room-cyan.png'
import green from '@/assets/office/rooms/room-green.png'
import purple from '@/assets/office/rooms/room-purple.png'
import red from '@/assets/office/rooms/room-red.png'

/** Room card headers (docs/ui/02-admin-dashboard/roomvisual), in the design's order. */
export const ROOM_VISUALS = [blue, purple, red, cyan, amber, green] as const

/** Header image for the room at `index`; the six colours repeat in order for new rooms. */
export const roomVisual = (index: number) => ROOM_VISUALS[index % ROOM_VISUALS.length]!
