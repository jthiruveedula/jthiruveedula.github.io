import { OP } from './base.js'
import './journey.js'
import './opening.js'
import './legacy.js'
import './cloud.js'
import './ai.js'
import './closing.js'
import { followOldAnchor } from './old-anchors.js'

OP.start()
followOldAnchor()
addEventListener('hashchange', followOldAnchor)
