import { OP } from './shared/base.js'
import './journey/journey.js'
import './opening/opening.js'
import './legacy/legacy.js'
import './cloud/cloud.js'
import './ai/ai.js'
import './closing/closing.js'
import { followOldAnchor } from './shared/old-anchors.js'

OP.start()
followOldAnchor()
addEventListener('hashchange', followOldAnchor)
