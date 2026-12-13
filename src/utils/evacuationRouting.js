import {
  ASSEMBLY_POINTS,
  DEFAULT_WALKING_SPEED_MPS,
  EMERGENCY_EXITS,
  NAVIGATION_EDGES,
  NAVIGATION_NODES,
  UNIT_TO_METERS,
} from '../data/campusData.js'

/**
 * Formats a distance in meters into 'm' or 'ft' based on user preference.
 */
export function formatDistance(meters, unit = 'm') {
  if (unit === 'ft') {
    return `${Math.round(meters * 3.28084)} ft`
  }
  return `${meters} m`
}

/**
 * Euclidean distance between two [y, x] campus coordinates.
 */
export function distanceBetween(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

/**
 * Checks whether line segment AB intersects or enters `radius` of `center`.
 */
export function segmentIntersectsCircle(pointA, pointB, center, radius) {
  const [ay, ax] = pointA
  const [by, bx] = pointB
  const [cy, cx] = center

  const segDy = by - ay
  const segDx = bx - ax
  const lenSq = segDy * segDy + segDx * segDx

  if (lenSq === 0) {
    return distanceBetween(pointA, center) <= radius
  }

  let t = ((cy - ay) * segDy + (cx - ax) * segDx) / lenSq
  t = Math.max(0, Math.min(1, t))

  const closest = [ay + t * segDy, ax + t * segDx]
  return distanceBetween(closest, center) <= radius
}

/**
 * Determines OPEN, BLOCKED, or UNSAFE status for every emergency exit E1-E8.
 */
export function getExitStatuses(
  activeHazards = [],
  exitOverrides = {},
  safetyBuffer = 6,
) {
  const statuses = {}

  for (const exit of EMERGENCY_EXITS) {
    const manual = exitOverrides[exit.id]
    if (manual === 'blocked') {
      statuses[exit.id] = {
        status: 'blocked',
        reason: 'Manually marked BLOCKED by safety operator.',
        hazard: null,
      }
      continue
    }
    if (manual === 'unsafe') {
      statuses[exit.id] = {
        status: 'unsafe',
        reason: 'Manually marked UNSAFE for inspection.',
        hazard: null,
      }
      continue
    }

    let blockedBy = null
    let unsafeBy = null

    for (const hazard of activeHazards) {
      const dist = distanceBetween(exit.position, hazard.position)
      if (dist <= hazard.radius + safetyBuffer) {
        if (hazard.severity === 'warning') {
          unsafeBy = unsafeBy || hazard
        } else {
          blockedBy = blockedBy || hazard
        }
      } else if (dist <= hazard.radius + safetyBuffer + 18) {
        unsafeBy = unsafeBy || hazard
      }
    }

    if (blockedBy) {
      statuses[exit.id] = {
        status: 'blocked',
        reason: `Blocked by ${blockedBy.title}.`,
        hazard: blockedBy,
      }
    } else if (unsafeBy) {
      statuses[exit.id] = {
        status: 'unsafe',
        reason: `Near active hazard: ${unsafeBy.title}.`,
        hazard: unsafeBy,
      }
    } else {
      statuses[exit.id] = {
        status: 'open',
        reason: 'Verified clear and safe for evacuation.',
        hazard: null,
      }
    }
  }

  return statuses
}

/**
 * Determines safety status ('safe' | 'hazard') for each assembly point AP-A, AP-B, AP-C.
 */
export function getAssemblyStatuses(activeHazards = [], safetyBuffer = 12) {
  const statuses = {}
  for (const ap of ASSEMBLY_POINTS) {
    const blockingHazard = activeHazards.find(
      (h) => distanceBetween(ap.position, h.position) <= h.radius + safetyBuffer + 10,
    )
    statuses[ap.id] = blockingHazard
      ? { status: 'hazard', reason: `Inside/near hazard: ${blockingHazard.title}`, hazard: blockingHazard }
      : { status: 'safe', reason: 'Verified safe outdoor muster zone', hazard: null }
  }
  return statuses
}

/**
 * Returns the overall recommended Assembly Point based on safety status and available capacity.
 */
export function getRecommendedAssemblyPoint(assemblyStatuses, assemblyOccupancies = {}) {
  const safePoints = ASSEMBLY_POINTS.filter(
    (ap) => assemblyStatuses[ap.id]?.status === 'safe',
  ).map((ap) => {
    const occupied = assemblyOccupancies[ap.id] ?? ap.simulatedOccupancy
    const available = Math.max(0, ap.capacity - occupied)
    return { ...ap, occupied, available }
  })

  if (safePoints.length === 0) return null
  safePoints.sort((a, b) => b.available - a.available)
  return safePoints[0]
}

function findBlockingHazardOnEdge(posA, posB, activeHazards, safetyBuffer) {
  return activeHazards.find((hazard) =>
    segmentIntersectsCircle(posA, posB, hazard.position, hazard.radius + safetyBuffer),
  )
}

function runSingleRouteSearch({
  startNodeId,
  customStartPos,
  targetAssemblyId,
  activeHazards,
  exitStatuses,
  assemblyStatuses,
  assemblyOccupancies,
  excludedExitIds = [],
  walkingSpeedMps = DEFAULT_WALKING_SPEED_MPS,
  safetyBuffer = 6,
  capacityAwareRouting = true,
}) {
  const nodes = { ...NAVIGATION_NODES }
  const adjacency = {}
  for (const id of Object.keys(nodes)) {
    adjacency[id] = []
  }

  const avoidedHazards = new Set()
  const blockedExitsEncountered = new Set()

  for (const [fromId, toId] of NAVIGATION_EDGES) {
    const nodeA = nodes[fromId]
    const nodeB = nodes[toId]
    if (!nodeA || !nodeB) continue

    // Strictly forbid traversing any BLOCKED, UNSAFE, or excluded exit
    for (const candidateNode of [nodeA, nodeB]) {
      if (candidateNode.type === 'exit') {
        const exitState = exitStatuses[candidateNode.exitId]?.status
        if (exitState === 'blocked' || exitState === 'unsafe') {
          blockedExitsEncountered.add(candidateNode.exitId)
        }
      }
    }

    const usesForbiddenExit =
      (nodeA.type === 'exit' &&
        (exitStatuses[nodeA.exitId]?.status !== 'open' ||
          excludedExitIds.includes(nodeA.exitId))) ||
      (nodeB.type === 'exit' &&
        (exitStatuses[nodeB.exitId]?.status !== 'open' ||
          excludedExitIds.includes(nodeB.exitId)))

    if (usesForbiddenExit) {
      continue
    }

    const blocker = findBlockingHazardOnEdge(nodeA.pos, nodeB.pos, activeHazards, safetyBuffer)
    if (blocker) {
      avoidedHazards.add(blocker.title)
      continue
    }

    const weight = distanceBetween(nodeA.pos, nodeB.pos)
    adjacency[fromId].push({ to: toId, weight })
    adjacency[toId].push({ to: fromId, weight })
  }

  let effectiveStartId = startNodeId

  if (customStartPos) {
    const startHazard = activeHazards.find(
      (h) => distanceBetween(customStartPos, h.position) <= h.radius + 2,
    )
    if (startHazard) {
      return {
        reachable: false,
        reason: `Selected pin is inside active danger zone (${startHazard.title}). Follow emergency shelter-in-place protocol and await trained responders.`,
        points: [],
        nodeIds: [],
        exit: null,
        assemblyPoint: null,
        distanceMeters: 0,
        estimatedSeconds: 0,
        steps: [],
        avoidedHazards: [startHazard.title],
        avoidanceReason: `Pin lies inside ${startHazard.title}.`,
      }
    }

    const customId = '__custom_origin__'
    nodes[customId] = { pos: customStartPos, label: 'Pinned Campus Location', type: 'custom' }
    adjacency[customId] = []

    const nearby = Object.entries(NAVIGATION_NODES)
      .filter(([, n]) => n.type !== 'assembly')
      .map(([id, n]) => ({ id, dist: distanceBetween(customStartPos, n.pos), pos: n.pos, n }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 6)

    for (const cand of nearby) {
      if (cand.n.type === 'exit' && exitStatuses[cand.n.exitId]?.status !== 'open') continue
      if (!findBlockingHazardOnEdge(customStartPos, cand.pos, activeHazards, safetyBuffer)) {
        adjacency[customId].push({ to: cand.id, weight: cand.dist })
        adjacency[cand.id].push({ to: customId, weight: cand.dist })
      }
    }

    effectiveStartId = customId
  }

  if (!effectiveStartId || !nodes[effectiveStartId]) {
    return {
      reachable: false,
      reason: 'Select a valid starting classroom or campus location.',
      points: [],
      nodeIds: [],
      exit: null,
      assemblyPoint: null,
      distanceMeters: 0,
      estimatedSeconds: 0,
      steps: [],
      avoidedHazards: [],
      avoidanceReason: '',
    }
  }

  // Dijkstra shortest safe path
  const distances = {}
  const previous = {}
  const unvisited = new Set(Object.keys(nodes))

  for (const id of unvisited) {
    distances[id] = Infinity
    previous[id] = null
  }
  distances[effectiveStartId] = 0

  while (unvisited.size > 0) {
    let current = null
    let bestDist = Infinity
    for (const id of unvisited) {
      if (distances[id] < bestDist) {
        bestDist = distances[id]
        current = id
      }
    }
    if (current === null || bestDist === Infinity) break
    unvisited.delete(current)

    for (const neighbor of adjacency[current]) {
      if (!unvisited.has(neighbor.to)) continue
      const alt = distances[current] + neighbor.weight
      if (alt < distances[neighbor.to]) {
        distances[neighbor.to] = alt
        previous[neighbor.to] = current
      }
    }
  }

  // Never recommend an assembly point inside or compromised by an active hazard
  const safeAssemblyPool = ASSEMBLY_POINTS.filter(
    (ap) => assemblyStatuses[ap.id]?.status === 'safe',
  )

  let assemblyFallbackNote = ''
  let targetPool = safeAssemblyPool
  if (targetAssemblyId !== 'auto') {
    const manualSafe = safeAssemblyPool.filter((ap) => ap.id === targetAssemblyId)
    if (manualSafe.length > 0) {
      targetPool = manualSafe
    } else if (safeAssemblyPool.length > 0) {
      const requestedAp = ASSEMBLY_POINTS.find((ap) => ap.id === targetAssemblyId)
      const hazardReason = assemblyStatuses[targetAssemblyId]?.reason || 'active hazard nearby'
      assemblyFallbackNote = `Selected ${requestedAp?.code || 'assembly point'} is currently unsafe (${hazardReason}). Automatically redirected to the nearest safe assembly point.`
    } else {
      targetPool = []
    }
  }

  const candidates = targetPool
    .map((ap) => {
      const dist = distances[ap.nodeId] ?? Infinity
      const occupied = assemblyOccupancies[ap.id] ?? ap.simulatedOccupancy
      const available = Math.max(0, ap.capacity - occupied)
      const capacityPenalty = capacityAwareRouting && available < 25 ? 180 : 0
      return {
        ap,
        dist,
        available,
        score: dist + capacityPenalty,
      }
    })
    .filter((entry) => entry.dist < Infinity)
    .sort((a, b) => a.score - b.score)

  if (candidates.length === 0) {
    return {
      reachable: false,
      reason:
        'NO SAFE ROUTE AVAILABLE — FOLLOW APPROVED CAMPUS EMERGENCY PROCEDURES AND WAIT FOR AUTHORIZED RESPONDERS.',
      points: [],
      nodeIds: [],
      exit: null,
      assemblyPoint: null,
      distanceMeters: 0,
      estimatedSeconds: 0,
      steps: [],
      avoidedHazards: Array.from(avoidedHazards),
      avoidanceReason:
        avoidedHazards.size > 0
          ? `All nearby exits or corridors are affected by: ${Array.from(avoidedHazards).join(', ')}.`
          : 'No verified safe assembly point is reachable from this location.',
    }
  }

  const best = candidates[0]
  const nodeIds = []
  let cursor = best.ap.nodeId
  while (cursor) {
    nodeIds.unshift(cursor)
    cursor = previous[cursor]
  }

  const points = nodeIds.map((id) => nodes[id].pos)
  const exitNodeId = nodeIds.find((id) => nodes[id]?.type === 'exit')
  const exitObj = exitNodeId
    ? EMERGENCY_EXITS.find((e) => e.id === nodes[exitNodeId].exitId) || null
    : null

  const distanceMeters = Math.max(4, Math.round(best.dist * UNIT_TO_METERS))
  const estimatedSeconds = Math.max(4, Math.round(distanceMeters / walkingSpeedMps))

  const steps = buildPlainEnglishSteps(nodeIds, nodes, exitObj, best.ap)

  const blockedExitLabels = Array.from(blockedExitsEncountered)
    .map((eid) => EMERGENCY_EXITS.find((e) => e.id === eid))
    .filter(Boolean)
    .map((e) => `${e.code} (${e.name})`)

  let avoidanceReason = ''
  if (avoidedHazards.size > 0 || blockedExitLabels.length > 0 || assemblyFallbackNote) {
    const parts = []
    if (avoidedHazards.size > 0 || blockedExitLabels.length > 0) {
      const affectedDesc =
        blockedExitLabels.length > 0
          ? `Exit ${blockedExitLabels.join(', ')} is blocked or unsafe`
          : `a nearby corridor is affected by ${Array.from(avoidedHazards).join(', ')}`
      const chosenExitText = exitObj
        ? `through verified safe ${exitObj.code} (${exitObj.name})`
        : 'along a verified safe path'
      parts.push(
        `Your original exit or corridor is unsafe because ${affectedDesc}. A new route has been calculated ${chosenExitText} that avoids the affected area.`,
      )
    }
    if (assemblyFallbackNote) {
      parts.push(assemblyFallbackNote)
    }
    avoidanceReason = parts.join(' ')
  }

  return {
    reachable: true,
    reason: null,
    points,
    nodeIds,
    exit: exitObj,
    assemblyPoint: best.ap,
    distanceMeters,
    estimatedSeconds,
    steps,
    avoidedHazards: Array.from(avoidedHazards),
    avoidanceReason,
  }
}

/**
 * Computes primary safe evacuation route AND an alternative safe route (if one exists).
 */
export function findSafeEvacuationRoute({
  startNodeId,
  customStartPos = null,
  targetAssemblyId = 'auto',
  activeHazards = [],
  exitOverrides = {},
  assemblyOccupancies = {},
  walkingSpeedMps = DEFAULT_WALKING_SPEED_MPS,
  safetyBuffer = 6,
  capacityAwareRouting = true,
}) {
  const exitStatuses = getExitStatuses(activeHazards, exitOverrides, safetyBuffer)
  const assemblyStatuses = getAssemblyStatuses(activeHazards, safetyBuffer)

  const primary = runSingleRouteSearch({
    startNodeId,
    customStartPos,
    targetAssemblyId,
    activeHazards,
    exitStatuses,
    assemblyStatuses,
    assemblyOccupancies,
    excludedExitIds: [],
    walkingSpeedMps,
    safetyBuffer,
    capacityAwareRouting,
  })

  let alternativeRoute = null
  if (primary.reachable && primary.exit) {
    const alt = runSingleRouteSearch({
      startNodeId,
      customStartPos,
      targetAssemblyId,
      activeHazards,
      exitStatuses,
      assemblyStatuses,
      assemblyOccupancies,
      excludedExitIds: [primary.exit.id],
      walkingSpeedMps,
      safetyBuffer,
      capacityAwareRouting,
    })
    if (alt.reachable && alt.exit && alt.exit.id !== primary.exit.id) {
      alternativeRoute = alt
    }
  }

  return {
    ...primary,
    alternativeRoute,
    exitStatuses,
    assemblyStatuses,
  }
}

/**
 * Formats clear, numbered plain-English steps for students and teachers.
 */
function buildPlainEnglishSteps(nodeIds, nodes, exitObj, assemblyPoint) {
  if (nodeIds.length === 0) return []
  const steps = []

  const startNode = nodes[nodeIds[0]]
  steps.push(`You are currently in ${startNode.label}.`)

  const corridors = nodeIds.filter((id) => nodes[id]?.type === 'corridor')
  if (corridors.length > 0) {
    const firstCorridor = nodes[corridors[0]].label
    const lastCorridor = nodes[corridors[corridors.length - 1]].label
    if (firstCorridor === lastCorridor) {
      steps.push(`Move along the ${firstCorridor}.`)
    } else {
      steps.push(`Move from the ${firstCorridor} toward the ${lastCorridor}.`)
    }
  }

  if (exitObj) {
    steps.push(
      `Exit the building through verified safe ${exitObj.code} (${exitObj.name}).`,
    )
  }

  const walkways = nodeIds.filter((id) => nodes[id]?.type === 'walkway')
  if (walkways.length > 0) {
    steps.push(
      `Follow the highlighted outdoor evacuation path via ${nodes[walkways[0]].label}.`,
    )
  }

  if (assemblyPoint) {
    steps.push(
      `Gather at ${assemblyPoint.code} (${assemblyPoint.name}) and report for attendance headcount.`,
    )
  }

  return steps
}

/**
 * Computes live evacuation readiness across all classrooms for Planner, Assembly Points & Reports.
 */
export function computeAllClassroomRoutes({
  classrooms,
  activeHazards,
  exitOverrides,
  assemblyOccupancies,
  walkingSpeedMps,
  safetyBuffer,
  capacityAwareRouting,
}) {
  return classrooms.map((room) => {
    const route = findSafeEvacuationRoute({
      startNodeId: room.nodeId,
      targetAssemblyId: 'auto',
      activeHazards,
      exitOverrides,
      assemblyOccupancies,
      walkingSpeedMps,
      safetyBuffer,
      capacityAwareRouting,
    })
    return { room, route }
  })
}

/**
 * Computes affected buildings, exits, and assembly points from current hazards and statuses.
 */
export function summarizeScenarioImpact({
  buildings,
  activeHazards,
  exitStatuses,
  assemblyStatuses,
}) {
  const affectedBuildings = buildings.filter((bldg) =>
    activeHazards.some((h) => h.affectedBuildingIds?.includes(bldg.id)),
  )
  const blockedExits = EMERGENCY_EXITS.filter(
    (e) => exitStatuses[e.id]?.status === 'blocked',
  )
  const unsafeExits = EMERGENCY_EXITS.filter(
    (e) => exitStatuses[e.id]?.status === 'unsafe',
  )
  const affectedAssemblyPoints = ASSEMBLY_POINTS.filter(
    (ap) => assemblyStatuses[ap.id]?.status !== 'safe',
  )

  return {
    affectedBuildings,
    blockedExits,
    unsafeExits,
    affectedAssemblyPoints,
  }
}
