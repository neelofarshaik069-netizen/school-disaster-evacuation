import { useCallback, useMemo, useState } from 'react'
import {
  ASSEMBLY_POINTS,
  BUILDINGS,
  CLASSROOMS,
  DEFAULT_WALKING_SPEED_MPS,
  EMERGENCY_EXITS,
  EMERGENCY_SCENARIOS,
  HAZARD_CATALOG,
} from '../data/campusData.js'
import {
  computeAllClassroomRoutes,
  findSafeEvacuationRoute,
  getAssemblyStatuses,
  getExitStatuses,
  getRecommendedAssemblyPoint,
  summarizeScenarioImpact,
} from '../utils/evacuationRouting.js'
import { EvacuationContext } from './useEvacuation.js'

const DEFAULT_SCENARIO_ID = 'chemical-spill'

function buildInitialHazards(scenarioId) {
  const scenario =
    EMERGENCY_SCENARIOS.find((s) => s.id === scenarioId) || EMERGENCY_SCENARIOS[0]
  return HAZARD_CATALOG.map((h) => ({
    ...h,
    active: scenario.activeHazardIds.includes(h.id),
  }))
}

function buildInitialOverrides(scenarioId) {
  const scenario =
    EMERGENCY_SCENARIOS.find((s) => s.id === scenarioId) || EMERGENCY_SCENARIOS[0]
  const overrides = {}
  for (const eid of scenario.manualUnsafeExits || []) {
    overrides[eid] = 'unsafe'
  }
  for (const eid of scenario.manualBlockedExits || []) {
    overrides[eid] = 'blocked'
  }
  return overrides
}

function buildInitialOccupancies() {
  const occ = {}
  for (const ap of ASSEMBLY_POINTS) {
    occ[ap.id] = ap.simulatedOccupancy
  }
  return occ
}

function formatTimestamp(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function createInitialTimeline() {
  const now = new Date()
  const t1 = new Date(now.getTime() - 95000)
  const t2 = new Date(now.getTime() - 72000)
  const t3 = new Date(now.getTime() - 48000)
  const t4 = new Date(now.getTime() - 25000)

  return [
    {
      id: 'evt-init-4',
      type: 'Route recalculated',
      severity: 'safe',
      message: 'Room B-202 (Physics Lab) routed safely via Exit E4 to Assembly Point AP-C.',
      timestamp: formatTimestamp(t4),
      isoTime: t4.toISOString(),
    },
    {
      id: 'evt-init-3',
      type: 'Assembly point selected',
      severity: 'safe',
      message: 'AP-A (North Sports Field) & AP-C (South Front Lawn) verified safe with available capacity.',
      timestamp: formatTimestamp(t3),
      isoTime: t3.toISOString(),
    },
    {
      id: 'evt-init-2',
      type: 'Exit blocked',
      severity: 'critical',
      message: 'Emergency Exit E3 (Science North Exit) automatically marked BLOCKED due to chemical fumes.',
      timestamp: formatTimestamp(t2),
      isoTime: t2.toISOString(),
    },
    {
      id: 'evt-init-1',
      type: 'Scenario activated',
      severity: 'critical',
      message: 'Simulation initialized: Science Laboratory Chemical Spill in Block B (Illustrative Layout).',
      timestamp: formatTimestamp(t1),
      isoTime: t1.toISOString(),
    },
  ]
}

const SETTINGS_STORAGE_KEY = 'smart_school_safety_settings_v1'

const DEFAULT_SETTINGS = {
  campusName: 'Demonstration School Campus (Illustrative)',
  distanceUnit: 'm',
  walkingSpeedMps: DEFAULT_WALKING_SPEED_MPS,
  safetyBuffer: 6,
  capacityAwareRouting: true,
  showClassroomLabels: true,
  showBaselineRoutes: true,
  showWalkways: true,
  showAlternativeRouteOnMap: true,
  notifyRouteChanges: true,
  notifyCriticalBanners: true,
  simulatedAudioChime: false,
  gnssProfile: 'soi-cors-ready',
}

function loadSavedSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw)
    return { ...DEFAULT_SETTINGS, ...parsed }
  } catch {
    return DEFAULT_SETTINGS
  }
}

/**
 * Central state provider synchronizing map, scenarios, routing, monitoring, assembly points, and reports.
 */
export function EvacuationProvider({ children }) {
  const [selectedRoomId, setSelectedRoomId] = useState('room-b202')
  const [customOriginPos, setCustomOriginPos] = useState(null)
  const [targetAssemblyId, setTargetAssemblyId] = useState('auto')
  const [activeScenarioId, setActiveScenarioId] = useState(DEFAULT_SCENARIO_ID)
  const [hazards, setHazards] = useState(() => buildInitialHazards(DEFAULT_SCENARIO_ID))
  const [exitOverrides, setExitOverrides] = useState(() =>
    buildInitialOverrides(DEFAULT_SCENARIO_ID),
  )
  const [assemblyOccupancies, setAssemblyOccupancies] = useState(buildInitialOccupancies)
  const [settings, setSettings] = useState(loadSavedSettings)
  const [timeline, setTimeline] = useState(createInitialTimeline)
  const [lastUpdatedAt, setLastUpdatedAt] = useState(() => new Date())

  const appendEvent = useCallback((type, message, severity = 'info') => {
    const now = new Date()
    setLastUpdatedAt(now)
    setTimeline((prev) => [
      {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        severity,
        message,
        timestamp: formatTimestamp(now),
        isoTime: now.toISOString(),
      },
      ...prev.slice(0, 39),
    ])
  }, [])

  const activeHazards = useMemo(() => hazards.filter((h) => h.active), [hazards])

  const exitStatuses = useMemo(
    () => getExitStatuses(activeHazards, exitOverrides, settings.safetyBuffer),
    [activeHazards, exitOverrides, settings.safetyBuffer],
  )

  const assemblyStatuses = useMemo(
    () => getAssemblyStatuses(activeHazards, settings.safetyBuffer),
    [activeHazards, settings.safetyBuffer],
  )

  const scenarioImpact = useMemo(
    () =>
      summarizeScenarioImpact({
        buildings: BUILDINGS,
        activeHazards,
        exitStatuses,
        assemblyStatuses,
      }),
    [activeHazards, exitStatuses, assemblyStatuses],
  )

  const activeScenario = useMemo(() => {
    const preset = EMERGENCY_SCENARIOS.find((s) => s.id === activeScenarioId)
    const hasCustomOverride =
      Object.keys(exitOverrides).length > 0 &&
      (!preset || activeScenarioId === 'standard-drill')

    if (preset && !hasCustomOverride) {
      return preset
    }

    const hasActiveCondition =
      activeHazards.length > 0 ||
      scenarioImpact.blockedExits.length > 0 ||
      scenarioImpact.unsafeExits.length > 0

    if (!hasActiveCondition) {
      return EMERGENCY_SCENARIOS.find((s) => s.id === 'standard-drill')
    }

    const affectedExitCodes = [
      ...scenarioImpact.blockedExits,
      ...scenarioImpact.unsafeExits,
    ].map((e) => e.code)

    return {
      id: 'custom',
      label: 'Custom Emergency Configuration',
      shortLabel: 'Custom Alert',
      severity: scenarioImpact.blockedExits.length > 0 || activeHazards.some((h) => h.severity === 'critical')
        ? 'critical'
        : 'warning',
      isEmergency: true,
      whatHappened: `${activeHazards.length} simulated hazard zone(s) and/or manual exit overrides are active.`,
      where:
        activeHazards.length > 0
          ? activeHazards.map((h) => h.location).join('; ')
          : `Exits ${affectedExitCodes.join(', ')}`,
      whatIsAffected:
        affectedExitCodes.length > 0
          ? `Exit(s) ${affectedExitCodes.join(', ')} are blocked or unsafe.`
          : 'Nearby campus pathways are avoided by routing.',
      recommendation:
        'Follow highlighted green routes through verified OPEN exits and safe assembly points.',
      summary:
        'Custom hazards or manual exit overrides are active. All routes automatically avoid affected exits and areas.',
    }
  }, [activeScenarioId, activeHazards, exitOverrides, scenarioImpact])

  const recommendedAssembly = useMemo(
    () => getRecommendedAssemblyPoint(assemblyStatuses, assemblyOccupancies),
    [assemblyStatuses, assemblyOccupancies],
  )

  const selectedRoom = useMemo(
    () => CLASSROOMS.find((r) => r.id === selectedRoomId) || CLASSROOMS[0],
    [selectedRoomId],
  )

  const activeRoute = useMemo(
    () =>
      findSafeEvacuationRoute({
        startNodeId: selectedRoom?.nodeId,
        customStartPos: customOriginPos,
        targetAssemblyId,
        activeHazards,
        exitOverrides,
        assemblyOccupancies,
        walkingSpeedMps: settings.walkingSpeedMps,
        safetyBuffer: settings.safetyBuffer,
        capacityAwareRouting: settings.capacityAwareRouting,
      }),
    [
      selectedRoom,
      customOriginPos,
      targetAssemblyId,
      activeHazards,
      exitOverrides,
      assemblyOccupancies,
      settings,
    ],
  )

  const allClassroomRoutes = useMemo(
    () =>
      computeAllClassroomRoutes({
        classrooms: CLASSROOMS,
        activeHazards,
        exitOverrides,
        assemblyOccupancies,
        walkingSpeedMps: settings.walkingSpeedMps,
        safetyBuffer: settings.safetyBuffer,
        capacityAwareRouting: settings.capacityAwareRouting,
      }),
    [activeHazards, exitOverrides, assemblyOccupancies, settings],
  )

  const selectClassroom = useCallback(
    (roomId) => {
      const room = CLASSROOMS.find((r) => r.id === roomId)
      setCustomOriginPos(null)
      setSelectedRoomId(roomId)
      if (room && settings.notifyRouteChanges) {
        appendEvent(
          'Route recalculated',
          `Recalculated safe evacuation route from ${room.code} (${room.name}).`,
          'safe',
        )
      }
    },
    [appendEvent, settings.notifyRouteChanges],
  )

  const placeCustomOrigin = useCallback(
    (point) => {
      setCustomOriginPos(point)
      appendEvent(
        'Route recalculated',
        `Custom starting pin set at campus grid [${point[0]}, ${point[1]}].`,
        'info',
      )
    },
    [appendEvent],
  )

  const clearCustomOrigin = useCallback(() => {
    setCustomOriginPos(null)
  }, [])

  const changeTargetAssembly = useCallback(
    (assemblyId) => {
      setTargetAssemblyId(assemblyId)
      const ap = ASSEMBLY_POINTS.find((a) => a.id === assemblyId)
      appendEvent(
        'Assembly point selected',
        ap
          ? `Preferred assembly target set to ${ap.code} (${ap.name}).`
          : 'Assembly target set to Auto (nearest safe assembly point).',
        'safe',
      )
    },
    [appendEvent],
  )

  const selectScenario = useCallback(
    (scenarioId) => {
      const scenario = EMERGENCY_SCENARIOS.find((s) => s.id === scenarioId)
      if (!scenario) return

      setActiveScenarioId(scenarioId)
      const nextHazards = HAZARD_CATALOG.map((h) => ({
        ...h,
        active: scenario.activeHazardIds.includes(h.id),
      }))
      setHazards(nextHazards)
      setExitOverrides(buildInitialOverrides(scenarioId))

      const nextStatuses = getExitStatuses(
        nextHazards.filter((h) => h.active),
        buildInitialOverrides(scenarioId),
        settings.safetyBuffer,
      )
      const blockedList = EMERGENCY_EXITS.filter(
        (e) => nextStatuses[e.id]?.status !== 'open',
      ).map((e) => e.code)

      appendEvent(
        'Scenario activated',
        `${scenario.label} activated. ${scenario.summary}`,
        scenario.severity === 'normal' ? 'safe' : scenario.severity,
      )

      if (blockedList.length > 0) {
        appendEvent(
          'Exit blocked',
          `Affected exit(s) flagged non-usable: ${blockedList.join(', ')}. Routes recalculated.`,
          'critical',
        )
      }
    },
    [appendEvent, settings.safetyBuffer],
  )

  const resetScenario = useCallback(() => {
    selectScenario('standard-drill')
    appendEvent(
      'Scenario reset',
      'Simulation reset to Standard Evacuation Drill (all hazards cleared, all 8 exits OPEN).',
      'safe',
    )
  }, [selectScenario, appendEvent])

  const toggleHazard = useCallback(
    (hazardId) => {
      let targetTitle = ''
      let nextState = false
      setHazards((prev) =>
        prev.map((h) => {
          if (h.id !== hazardId) return h
          targetTitle = h.title
          nextState = !h.active
          return { ...h, active: nextState }
        }),
      )
      setActiveScenarioId('custom')
      if (targetTitle) {
        appendEvent(
          nextState ? 'Hazard detected' : 'Route recalculated',
          nextState
            ? `Hazard activated: ${targetTitle}. Safe routes recalculated.`
            : `Hazard cleared: ${targetTitle}. Safe routes updated.`,
          nextState ? 'critical' : 'safe',
        )
      }
    },
    [appendEvent],
  )

  const addCustomHazard = useCallback(
    (point) => {
      const id = `hazard-custom-${Date.now()}`
      const newHazard = {
        id,
        title: 'Reported Hazard Zone',
        location: `Campus Grid [${point[0]}, ${point[1]}]`,
        affectedBuildingIds: [],
        severity: 'critical',
        position: point,
        radius: 30,
        active: true,
        isCustom: true,
        description:
          'Operator-reported danger zone. Evacuation paths automatically route around this area.',
      }
      setHazards((prev) => [...prev, newHazard])
      setActiveScenarioId('custom')
      appendEvent(
        'Hazard detected',
        `Custom danger zone placed at grid [${point[0]}, ${point[1]}]. Routes recalculated.`,
        'critical',
      )
    },
    [appendEvent],
  )

  const removeCustomHazard = useCallback(
    (hazardId) => {
      setHazards((prev) => prev.filter((h) => h.id !== hazardId))
      setActiveScenarioId('custom')
      appendEvent('Route recalculated', 'Custom hazard zone removed.', 'safe')
    },
    [appendEvent],
  )

  const setExitManualStatus = useCallback(
    (exitId, status) => {
      const exit = EMERGENCY_EXITS.find((e) => e.id === exitId)
      setExitOverrides((prev) => {
        const next = { ...prev }
        if (status === 'auto') {
          delete next[exitId]
        } else {
          next[exitId] = status
        }
        return next
      })
      if (exit) {
        appendEvent(
          status === 'blocked' ? 'Exit blocked' : 'Route recalculated',
          `${exit.code} (${exit.name}) manually set to ${status.toUpperCase()}.`,
          status === 'blocked' ? 'critical' : status === 'unsafe' ? 'warning' : 'safe',
        )
      }
    },
    [appendEvent],
  )

  const adjustAssemblyOccupancy = useCallback((assemblyId, delta) => {
    const ap = ASSEMBLY_POINTS.find((a) => a.id === assemblyId)
    if (!ap) return
    setAssemblyOccupancies((prev) => {
      const current = prev[assemblyId] ?? ap.simulatedOccupancy
      const nextVal = Math.max(0, Math.min(ap.capacity, current + delta))
      return { ...prev, [assemblyId]: nextVal }
    })
  }, [])

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value }
      try {
        window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage errors in restricted environments
      }
      return next
    })
  }, [])

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS))
    } catch {
      // Ignore storage errors
    }
  }, [])

  const clearTimeline = useCallback(() => {
    setTimeline([])
  }, [])

  const metrics = useMemo(() => {
    const openExits = EMERGENCY_EXITS.filter((e) => exitStatuses[e.id]?.status === 'open').length
    const blockedExits = EMERGENCY_EXITS.filter(
      (e) => exitStatuses[e.id]?.status === 'blocked',
    ).length
    const unsafeExits = EMERGENCY_EXITS.filter(
      (e) => exitStatuses[e.id]?.status === 'unsafe',
    ).length
    const safeAssemblyPoints = ASSEMBLY_POINTS.filter(
      (ap) => assemblyStatuses[ap.id]?.status === 'safe',
    ).length

    return {
      totalBuildings: BUILDINGS.length,
      totalClassrooms: CLASSROOMS.length,
      totalExits: EMERGENCY_EXITS.length,
      openExits,
      blockedExits,
      unsafeExits,
      activeHazardsCount: activeHazards.length,
      safeAssemblyPoints,
      totalAssemblyPoints: ASSEMBLY_POINTS.length,
    }
  }, [exitStatuses, assemblyStatuses, activeHazards])

  const value = {
    selectedRoomId,
    selectedRoom,
    customOriginPos,
    targetAssemblyId,
    activeScenarioId,
    activeScenario,
    scenarioImpact,
    hazards,
    activeHazards,
    exitOverrides,
    exitStatuses,
    assemblyStatuses,
    assemblyOccupancies,
    recommendedAssembly,
    activeRoute,
    allClassroomRoutes,
    settings,
    timeline,
    lastUpdatedAt,
    metrics,
    selectClassroom,
    placeCustomOrigin,
    clearCustomOrigin,
    changeTargetAssembly,
    selectScenario,
    resetScenario,
    toggleHazard,
    addCustomHazard,
    removeCustomHazard,
    setExitManualStatus,
    adjustAssemblyOccupancy,
    updateSetting,
    resetSettings,
    clearTimeline,
  }

  return <EvacuationContext.Provider value={value}>{children}</EvacuationContext.Provider>
}
