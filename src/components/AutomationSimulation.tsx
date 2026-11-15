import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Lightbulb,
  Blinds,
  Sun,
  Moon,
  Clock,
  Activity,
  KeyRound,
  Tv,
  Play,
  RotateCcw,
  Plus,
  Trash2,
  GripVertical,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  SlidersHorizontal,
  Eye,
  Sparkles,
} from 'lucide-react';
import virtualLivingSuiteImg from '../assets/images/virtual_living_suite_1794703159243.jpg';

type BlockCategory = 'when' | 'and' | 'then';

interface TriggerDef {
  id: string;
  label: string;
  device: string;
  summary: string;
  icon: 'motion' | 'sunset' | 'keypad' | 'alarm';
}

interface ConditionDef {
  id: string;
  label: string;
  detail: string;
  kind: 'lux_low' | 'occupied' | 'evening' | 'daytime';
}

type DeviceTarget =
  | 'coveLights'
  | 'chandelier'
  | 'wallWashers'
  | 'sheerShade'
  | 'blackoutDrape';

interface ActionBlock {
  uid: string;
  templateId: string;
  target: DeviceTarget;
  label: string;
  category: 'light' | 'shade';
  // Light target state
  power?: boolean;
  brightness?: number;
  kelvin?: 2700 | 4000 | 6000;
  // Shade target state (0 = Closed, 100 = Open)
  openness?: number;
}

interface RoomState {
  coveLights: { on: boolean; brightness: number; kelvin: 2700 | 4000 | 6000 };
  chandelier: { on: boolean; brightness: number };
  wallWashers: { on: boolean; brightness: number };
  sheerShade: number; // 0 (closed) to 100 (open)
  blackoutDrape: number; // 0 (closed) to 100 (open)
}

interface EnvironmentState {
  hour: number; // 0-23
  outdoorLux: number; // 0-1000
  occupied: boolean;
}

const TRIGGER_LIBRARY: TriggerDef[] = [
  {
    id: 'trig-motion',
    label: 'Presence Detected',
    device: 'Ceiling mmWave Radar',
    summary: 'Zone 1 enters occupied state',
    icon: 'motion',
  },
  {
    id: 'trig-sunset',
    label: 'Sunset Reached',
    device: 'Astronomical Clock',
    summary: 'Solar elevation crosses 0°',
    icon: 'sunset',
  },
  {
    id: 'trig-cinema',
    label: 'Cinema Key Pressed',
    device: '6-Button Brass Keypad',
    summary: 'Button 3 tactile press on KNX bus',
    icon: 'keypad',
  },
  {
    id: 'trig-morning',
    label: 'Morning Wake Routine',
    device: 'Master Scheduler',
    summary: '07:00 weekday schedule fires',
    icon: 'alarm',
  },
];

const CONDITION_LIBRARY: ConditionDef[] = [
  {
    id: 'cond-lux-low',
    label: 'Outdoor Light < 200 lx',
    detail: 'Only run when exterior light is dim',
    kind: 'lux_low',
  },
  {
    id: 'cond-occupied',
    label: 'Room Is Occupied',
    detail: 'Verified by mmWave presence',
    kind: 'occupied',
  },
  {
    id: 'cond-evening',
    label: 'Time Is 18:00 – 23:30',
    detail: 'Evening comfort window active',
    kind: 'evening',
  },
  {
    id: 'cond-daytime',
    label: 'Daytime Hours (06:00 – 17:59)',
    detail: 'Solar harvesting window active',
    kind: 'daytime',
  },
];

const ACTION_LIBRARY: Omit<ActionBlock, 'uid'>[] = [
  {
    templateId: 'act-cove-warm',
    target: 'coveLights',
    label: 'Cove Lights → 65% Warm (2700K)',
    category: 'light',
    power: true,
    brightness: 65,
    kelvin: 2700,
  },
  {
    templateId: 'act-chandelier-on',
    target: 'chandelier',
    label: 'Chandelier → Dim 80%',
    category: 'light',
    power: true,
    brightness: 80,
  },
  {
    templateId: 'act-washers-on',
    target: 'wallWashers',
    label: 'Art Wall Washers → 75%',
    category: 'light',
    power: true,
    brightness: 75,
  },
  {
    templateId: 'act-all-lights-dim',
    target: 'coveLights',
    label: 'Cove Lights → Cinema 15%',
    category: 'light',
    power: true,
    brightness: 15,
    kelvin: 2700,
  },
  {
    templateId: 'act-sheer-half',
    target: 'sheerShade',
    label: 'Sheer Curtain → 50% Filtered',
    category: 'shade',
    openness: 50,
  },
  {
    templateId: 'act-sheer-open',
    target: 'sheerShade',
    label: 'Sheer Curtain → 100% Open',
    category: 'shade',
    openness: 100,
  },
  {
    templateId: 'act-blackout-close',
    target: 'blackoutDrape',
    label: 'Blackout Drapes → 0% Closed',
    category: 'shade',
    openness: 0,
  },
  {
    templateId: 'act-blackout-open',
    target: 'blackoutDrape',
    label: 'Blackout Drapes → 100% Open',
    category: 'shade',
    openness: 100,
  },
];

const INITIAL_ACTIONS: ActionBlock[] = [
  { ...ACTION_LIBRARY[0], uid: 'init-1' },
  { ...ACTION_LIBRARY[4], uid: 'init-2' },
  { ...ACTION_LIBRARY[6], uid: 'init-3' },
];

export const AutomationSimulation: React.FC = () => {
  // Drag-and-drop Flow State (WHEN -> AND -> THEN)
  const [selectedTrigger, setSelectedTrigger] = useState<TriggerDef>(TRIGGER_LIBRARY[1]);
  const [selectedCondition, setSelectedCondition] = useState<ConditionDef | null>(CONDITION_LIBRARY[0]);
  const [selectedActions, setSelectedActions] = useState<ActionBlock[]>(INITIAL_ACTIONS);

  // Environment context for testing Homey-style AND conditions
  const [env, setEnv] = useState<EnvironmentState>({
    hour: 19,
    outdoorLux: 90,
    occupied: true,
  });

  // Live physical room state (Lights & Shades)
  const [room, setRoom] = useState<RoomState>({
    coveLights: { on: false, brightness: 70, kelvin: 2700 },
    chandelier: { on: false, brightness: 80 },
    wallWashers: { on: false, brightness: 75 },
    sheerShade: 90,
    blackoutDrape: 85,
  });

  // Simulation execution phase
  const [simPhase, setSimPhase] = useState<'idle' | 'when' | 'and' | 'blocked' | 'then' | 'done'>('idle');
  const [simMessage, setSimMessage] = useState<string>(
    'Drag triggers, conditions, or lights & shades into the flow slots, or interact directly with the living suite.'
  );

  // Drag-and-drop visual highlights
  const [dragPayload, setDragPayload] = useState<{ category: BlockCategory; id: string } | null>(null);
  const [hoverZone, setHoverZone] = useState<BlockCategory | 'room' | null>(null);

  // Room container ref for direct pointer dragging on sheer curtain & blackout drapes
  const roomStageRef = useRef<HTMLDivElement | null>(null);
  const [draggingShade, setDraggingShade] = useState<'sheer' | 'blackout' | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // Evaluate whether the active AND condition passes
  const evaluateCondition = useCallback(
    (cond: ConditionDef | null, currentEnv: EnvironmentState): { passed: boolean; reason: string } => {
      if (!cond) {
        return { passed: true, reason: 'Unconditional flow · no filter gate set' };
      }
      switch (cond.kind) {
        case 'lux_low': {
          const passed = currentEnv.outdoorLux < 200;
          return {
            passed,
            reason: passed
              ? `Passed: Outdoor light is ${currentEnv.outdoorLux} lx (< 200 lx)`
              : `Halted: Outdoor light is ${currentEnv.outdoorLux} lx (>= 200 lx threshold)`,
          };
        }
        case 'occupied': {
          return {
            passed: currentEnv.occupied,
            reason: currentEnv.occupied
              ? 'Passed: Ceiling mmWave confirms room occupancy'
              : 'Halted: Room is currently vacant',
          };
        }
        case 'evening': {
          const passed = currentEnv.hour >= 18 && currentEnv.hour <= 23;
          return {
            passed,
            reason: passed
              ? `Passed: Current time ${String(currentEnv.hour).padStart(2, '0')}:00 is inside 18:00–23:30`
              : `Halted: Current time ${String(currentEnv.hour).padStart(2, '0')}:00 is outside evening window`,
          };
        }
        case 'daytime': {
          const passed = currentEnv.hour >= 6 && currentEnv.hour < 18;
          return {
            passed,
            reason: passed
              ? `Passed: Current time ${String(currentEnv.hour).padStart(2, '0')}:00 is daytime`
              : `Halted: Current time ${String(currentEnv.hour).padStart(2, '0')}:00 is after sunset`,
          };
        }
      }
    },
    []
  );

  const conditionEval = evaluateCondition(selectedCondition, env);

  // Apply a single action block to room state
  const applySingleAction = useCallback((action: Omit<ActionBlock, 'uid'> | ActionBlock) => {
    setRoom((prev) => {
      const next = { ...prev };
      if (action.target === 'coveLights') {
        next.coveLights = {
          on: action.power ?? true,
          brightness: action.brightness ?? prev.coveLights.brightness,
          kelvin: action.kelvin ?? prev.coveLights.kelvin,
        };
      } else if (action.target === 'chandelier') {
        next.chandelier = {
          on: action.power ?? true,
          brightness: action.brightness ?? prev.chandelier.brightness,
        };
      } else if (action.target === 'wallWashers') {
        next.wallWashers = {
          on: action.power ?? true,
          brightness: action.brightness ?? prev.wallWashers.brightness,
        };
      } else if (action.target === 'sheerShade' && typeof action.openness === 'number') {
        next.sheerShade = action.openness;
      } else if (action.target === 'blackoutDrape' && typeof action.openness === 'number') {
        next.blackoutDrape = action.openness;
      }
      return next;
    });
  }, []);

  // Run the Homey-style WHEN -> AND -> THEN sequence
  const handleRunSimulation = () => {
    clearTimers();
    if (selectedActions.length === 0) {
      setSimPhase('idle');
      setSimMessage('Add at least one light or shade block to the THEN zone first.');
      return;
    }

    setSimPhase('when');
    setSimMessage(`WHEN triggered: ${selectedTrigger.label} (${selectedTrigger.device})`);

    const t1 = window.setTimeout(() => {
      setSimPhase('and');
      setSimMessage('Evaluating Homey-style AND logic gate...');

      const t2 = window.setTimeout(() => {
        const result = evaluateCondition(selectedCondition, env);
        if (!result.passed) {
          setSimPhase('blocked');
          setSimMessage(`Flow Blocked at AND Gate — ${result.reason}`);
          return;
        }

        setSimPhase('then');
        setSimMessage(
          `${result.reason} — Dispatching ${selectedActions.length} synchronized command${selectedActions.length > 1 ? 's' : ''}.`
        );

        const t3 = window.setTimeout(() => {
          selectedActions.forEach((act) => applySingleAction(act));
          setSimPhase('done');
          setSimMessage(
            `Flow Executed: ${selectedActions.length} device state${selectedActions.length > 1 ? 's' : ''} synchronized cleanly.`
          );
        }, 650);
        timersRef.current.push(t3);
      }, 750);
      timersRef.current.push(t2);
    }, 650);
    timersRef.current.push(t1);
  };

  const handleResetSimulation = () => {
    clearTimers();
    setSimPhase('idle');
    setRoom({
      coveLights: { on: false, brightness: 70, kelvin: 2700 },
      chandelier: { on: false, brightness: 80 },
      wallWashers: { on: false, brightness: 75 },
      sheerShade: 90,
      blackoutDrape: 85,
    });
    setSimMessage('Virtual living suite reset to neutral baseline. Drag blocks or toggle fixtures.');
  };

  // Load curated preset flows
  const loadPreset = (preset: 'evening' | 'cinema' | 'morning') => {
    clearTimers();
    setSimPhase('idle');
    if (preset === 'evening') {
      setSelectedTrigger(TRIGGER_LIBRARY[1]);
      setSelectedCondition(CONDITION_LIBRARY[0]);
      setSelectedActions([
        { ...ACTION_LIBRARY[0], uid: `p-${Date.now()}-1` },
        { ...ACTION_LIBRARY[2], uid: `p-${Date.now()}-2` },
        { ...ACTION_LIBRARY[4], uid: `p-${Date.now()}-3` },
      ]);
      setEnv({ hour: 19, outdoorLux: 85, occupied: true });
      setSimMessage('Loaded "Evening Warmth" flow — press Run Flow Simulation to watch the logic execute.');
    } else if (preset === 'cinema') {
      setSelectedTrigger(TRIGGER_LIBRARY[2]);
      setSelectedCondition(CONDITION_LIBRARY[1]);
      setSelectedActions([
        { ...ACTION_LIBRARY[3], uid: `p-${Date.now()}-1` },
        { ...ACTION_LIBRARY[1], uid: `p-${Date.now()}-2`, power: false, label: 'Chandelier → OFF' },
        { ...ACTION_LIBRARY[6], uid: `p-${Date.now()}-3` },
      ]);
      setEnv({ hour: 21, outdoorLux: 10, occupied: true });
      setSimMessage('Loaded "Cinema Blackout" flow — press Run Flow Simulation to test.');
    } else {
      setSelectedTrigger(TRIGGER_LIBRARY[3]);
      setSelectedCondition(CONDITION_LIBRARY[3]);
      setSelectedActions([
        { ...ACTION_LIBRARY[5], uid: `p-${Date.now()}-1` },
        { ...ACTION_LIBRARY[7], uid: `p-${Date.now()}-2` },
        { ...ACTION_LIBRARY[0], uid: `p-${Date.now()}-3`, power: false, label: 'Cove Lights → OFF (Daylight)' },
      ]);
      setEnv({ hour: 8, outdoorLux: 650, occupied: true });
      setSimMessage('Loaded "Morning Daylight" flow — press Run Flow Simulation to open shades.');
    }
  };

  // Add item to flow slots (used by both Drag-and-Drop and Tap-to-Add buttons)
  const assignBlockToFlow = (category: BlockCategory, id: string) => {
    setSimPhase('idle');
    if (category === 'when') {
      const found = TRIGGER_LIBRARY.find((t) => t.id === id);
      if (found) {
        setSelectedTrigger(found);
        setSimMessage(`WHEN trigger set to "${found.label}".`);
      }
    } else if (category === 'and') {
      const found = CONDITION_LIBRARY.find((c) => c.id === id);
      if (found) {
        setSelectedCondition(found);
        setSimMessage(`AND condition set to "${found.label}".`);
      }
    } else if (category === 'then') {
      const found = ACTION_LIBRARY.find((a) => a.templateId === id);
      if (found) {
        setSelectedActions((prev) => {
          // Replace existing action for the same target so the queue stays clear and purposeful
          const filtered = prev.filter((item) => item.target !== found.target);
          return [...filtered, { ...found, uid: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }];
        });
        setSimMessage(`Added "${found.label}" to THEN actions.`);
      }
    }
  };

  const handleToggleActionPower = (uid: string) => {
    setSelectedActions((prev) =>
      prev.map((act) => {
        if (act.uid !== uid) return act;
        if (act.category === 'light') {
          const nextPower = !(act.power ?? true);
          const baseName = act.label.split('→')[0].trim();
          return {
            ...act,
            power: nextPower,
            label: nextPower ? `${baseName} → ${act.brightness ?? 70}% ON` : `${baseName} → OFF`,
          };
        }
        const nextOpen = (act.openness ?? 0) > 20 ? 0 : 100;
        const baseName = act.label.split('→')[0].trim();
        return {
          ...act,
          openness: nextOpen,
          label: `${baseName} → ${nextOpen}% ${nextOpen === 0 ? 'Closed' : 'Open'}`,
        };
      })
    );
  };

  const handleRemoveAction = (uid: string) => {
    setSelectedActions((prev) => prev.filter((a) => a.uid !== uid));
  };

  // HTML5 Drag Handlers
  const onDragStartBlock = (e: React.DragEvent, category: BlockCategory, id: string) => {
    const payload = { category, id };
    setDragPayload(payload);
    e.dataTransfer.setData('application/json', JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'copyMove';
  };

  const onDragEndBlock = () => {
    setDragPayload(null);
    setHoverZone(null);
  };

  const onDropOnZone = (e: React.DragEvent, targetZone: BlockCategory) => {
    e.preventDefault();
    setHoverZone(null);
    let payload = dragPayload;
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (raw) payload = JSON.parse(raw);
    } catch {
      // Fallback to state payload
    }
    if (!payload) return;
    // Allow smart routing: dropping anywhere assigns to the matching Homey column
    assignBlockToFlow(payload.category, payload.id);
    setDragPayload(null);
  };

  const onDropOnRoom = (e: React.DragEvent) => {
    e.preventDefault();
    setHoverZone(null);
    let payload = dragPayload;
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (raw) payload = JSON.parse(raw);
    } catch {
      // Fallback to state payload
    }
    if (!payload) return;

    if (payload.category === 'then') {
      const found = ACTION_LIBRARY.find((a) => a.templateId === payload!.id);
      if (found) {
        applySingleAction(found);
        assignBlockToFlow('then', found.templateId);
        setSimMessage(`Directly actuated "${found.label}" inside the virtual living room.`);
      }
    } else {
      assignBlockToFlow(payload.category, payload.id);
    }
    setDragPayload(null);
  };

  // Direct pointer drag inside the window aperture of the living room photo
  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingShade || !roomStageRef.current) return;
    const rect = roomStageRef.current.getBoundingClientRect();
    if (draggingShade === 'sheer') {
      // Window vertical aperture spans roughly 28.8% to 72.2% of stage height
      const yPct = ((e.clientY - rect.top) / rect.height) * 100;
      const closedRatio = Math.min(1, Math.max(0, (yPct - 28.8) / 43.4));
      const openness = Math.round((1 - closedRatio) * 100);
      setRoom((prev) => ({ ...prev, sheerShade: openness }));
    } else if (draggingShade === 'blackout') {
      // Window horizontal aperture spans roughly 19.8% to 80.2% (center 50%, half-span 30.2%)
      const xPct = ((e.clientX - rect.left) / rect.width) * 100;
      const distFromCenter = Math.abs(xPct - 50);
      const openness = Math.min(100, Math.max(0, Math.round((distFromCenter / 30.2) * 100)));
      setRoom((prev) => ({ ...prev, blackoutDrape: openness }));
    }
  };

  const handleStagePointerUp = () => {
    if (draggingShade) {
      setDraggingShade(null);
    }
  };

  // Visual atmosphere derived from outdoorLux + hour + curtains/drapes + interior lights
  const isNight = env.hour >= 19 || env.hour < 6;
  const isDusk = env.hour === 18 || env.hour === 6;
  const daylightFactor = Math.min(1, env.outdoorLux / 850);
  const curtainTransmission = (0.38 + (room.sheerShade / 100) * 0.62) * (room.blackoutDrape / 100);
  const naturalRoomLight = daylightFactor * curtainTransmission;

  const coveGlowColor =
    room.coveLights.kelvin === 2700
      ? 'rgba(245, 184, 65, 0.95)'
      : room.coveLights.kelvin === 4000
      ? 'rgba(255, 241, 208, 0.95)'
      : 'rgba(224, 242, 254, 0.95)';

  const totalLightBrightness =
    (room.coveLights.on ? room.coveLights.brightness : 0) * 0.45 +
    (room.chandelier.on ? room.chandelier.brightness : 0) * 0.35 +
    (room.wallWashers.on ? room.wallWashers.brightness : 0) * 0.2;

  // Ambient darkness overlay: darkens room realistically when drapes are closed & fixtures are off
  const artificialFactor = totalLightBrightness / 100;
  const roomLuminance = Math.min(1, 0.16 + naturalRoomLight * 0.58 + artificialFactor * 0.72);
  const darknessOverlayOpacity = Math.max(0, Math.min(0.76, 1 - roomLuminance));
  const photoBrightness = 0.72 + roomLuminance * 0.36;

  const renderTriggerIcon = (icon: TriggerDef['icon']) => {
    switch (icon) {
      case 'motion':
        return <Activity className="w-4 h-4" />;
      case 'sunset':
        return <Sun className="w-4 h-4" />;
      case 'keypad':
        return <Tv className="w-4 h-4" />;
      case 'alarm':
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <section
      id="automation-simulation"
      className="py-20 bg-[#F3EDE3] dark:bg-[#0D1117] border-b border-[#E8DFD3] dark:border-[#202833] transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#9E7A17] dark:text-[#E2BE58]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interactive Automation Simulation</span>
            </div>
            <h2 className="font-['Cinzel'] text-3xl sm:text-4xl font-bold text-[#1E2229] dark:text-white text-balance">
              Drag, Drop &amp; Actuate Virtual Lights and Shades
            </h2>
            <p className="text-sm sm:text-base text-[#5E5242] dark:text-[#9BA3AF] leading-relaxed">
              Build your own Homey-style rule below by dragging triggers, environmental checks, and lighting or shade blocks into the flow lanes—or grab the window shades and light fixtures directly inside the living suite.
            </p>
          </div>

          {/* Preset Loaders */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs font-medium text-[#7C6C57] dark:text-[#9BA3AF] mr-1">
              Quick Flows:
            </span>
            <button
              onClick={() => loadPreset('evening')}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-[#161D26] border border-[#DDD3C4] dark:border-[#2A3543] text-[#1E2229] dark:text-[#E5E7EB] hover:border-[#C59B27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Evening Warmth
            </button>
            <button
              onClick={() => loadPreset('cinema')}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-[#161D26] border border-[#DDD3C4] dark:border-[#2A3543] text-[#1E2229] dark:text-[#E5E7EB] hover:border-[#C59B27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cinema Blackout
            </button>
            <button
              onClick={() => loadPreset('morning')}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-[#161D26] border border-[#DDD3C4] dark:border-[#2A3543] text-[#1E2229] dark:text-[#E5E7EB] hover:border-[#C59B27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Morning Daylight
            </button>
          </div>
        </div>

        {/* Main Two-Zone Interactive Sandbox */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          {/* LEFT ZONE (7 cols): Draggable Block Library + Homey Flow Canvas */}
          <div className="xl:col-span-7 flex flex-col gap-5">
            {/* Draggable Block Dock */}
            <div className="rounded-2xl bg-white dark:bg-[#161D26] border border-[#DDD3C4] dark:border-[#2A3543] p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#EAE2D5] dark:border-[#26313E]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1E2229] dark:text-white">
                  <GripVertical className="w-4 h-4 text-[#C59B27]" />
                  <span>Logic Block Dock</span>
                  <span className="text-[#7C6C57] dark:text-[#9BA3AF] font-normal">
                    · Drag onto a lane or tap + to assign
                  </span>
                </div>
                <span className="text-[11px] font-['JetBrains_Mono'] text-[#7C6C57] dark:text-[#9BA3AF]">
                  KNX + Zigbee 3.0 Logic
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* WHEN Triggers */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold tracking-wider uppercase text-[#0F4C81] dark:text-[#38BDF8]">
                    WHEN · Triggers
                  </div>
                  <div className="space-y-1.5">
                    {TRIGGER_LIBRARY.map((trig) => {
                      const isSelected = selectedTrigger.id === trig.id;
                      return (
                        <div
                          key={trig.id}
                          draggable
                          onDragStart={(e) => onDragStartBlock(e, 'when', trig.id)}
                          onDragEnd={onDragEndBlock}
                          className={`group flex items-center justify-between gap-2 p-2.5 rounded-lg border text-left cursor-grab active:cursor-grabbing transition-all ${
                            isSelected
                              ? 'bg-[#0F4C81]/10 dark:bg-[#0F4C81]/25 border-[#0F4C81] text-[#0F4C81] dark:text-[#38BDF8]'
                              : 'bg-[#FAF7F2] dark:bg-[#1B232D] border-[#E4DACD] dark:border-[#2C3746] text-[#1E2229] dark:text-[#E5E7EB] hover:border-[#0F4C81]/60'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <GripVertical className="w-3.5 h-3.5 shrink-0 opacity-50" />
                            <span className="text-xs font-semibold truncate">{trig.label}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => assignBlockToFlow('when', trig.id)}
                            aria-label={`Use ${trig.label} trigger`}
                            className="p-1 rounded hover:bg-[#0F4C81]/15 shrink-0 cursor-pointer"
                            title="Assign to WHEN"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* AND Conditions */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold tracking-wider uppercase text-[#9E7A17] dark:text-[#E2BE58]">
                    AND · Conditions
                  </div>
                  <div className="space-y-1.5">
                    {CONDITION_LIBRARY.map((cond) => {
                      const isSelected = selectedCondition?.id === cond.id;
                      return (
                        <div
                          key={cond.id}
                          draggable
                          onDragStart={(e) => onDragStartBlock(e, 'and', cond.id)}
                          onDragEnd={onDragEndBlock}
                          className={`group flex items-center justify-between gap-2 p-2.5 rounded-lg border text-left cursor-grab active:cursor-grabbing transition-all ${
                            isSelected
                              ? 'bg-[#C59B27]/12 dark:bg-[#C59B27]/20 border-[#C59B27] text-[#9E7A17] dark:text-[#E2BE58]'
                              : 'bg-[#FAF7F2] dark:bg-[#1B232D] border-[#E4DACD] dark:border-[#2C3746] text-[#1E2229] dark:text-[#E5E7EB] hover:border-[#C59B27]/60'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <GripVertical className="w-3.5 h-3.5 shrink-0 opacity-50" />
                            <span className="text-xs font-semibold truncate">{cond.label}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => assignBlockToFlow('and', cond.id)}
                            aria-label={`Use ${cond.label} condition`}
                            className="p-1 rounded hover:bg-[#C59B27]/20 shrink-0 cursor-pointer"
                            title="Assign to AND"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* THEN Lights & Shades */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold tracking-wider uppercase text-emerald-700 dark:text-emerald-400">
                    THEN · Lights &amp; Shades
                  </div>
                  <div className="space-y-1.5 max-h-[196px] overflow-y-auto pr-1">
                    {ACTION_LIBRARY.map((act) => (
                      <div
                        key={act.templateId}
                        draggable
                        onDragStart={(e) => onDragStartBlock(e, 'then', act.templateId)}
                        onDragEnd={onDragEndBlock}
                        className="group flex items-center justify-between gap-2 p-2.5 rounded-lg border bg-[#FAF7F2] dark:bg-[#1B232D] border-[#E4DACD] dark:border-[#2C3746] text-[#1E2229] dark:text-[#E5E7EB] hover:border-emerald-600/60 cursor-grab active:cursor-grabbing transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {act.category === 'light' ? (
                            <Lightbulb className="w-3.5 h-3.5 text-[#C59B27] shrink-0" />
                          ) : (
                            <Blinds className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#38BDF8] shrink-0" />
                          )}
                          <span className="text-xs font-medium truncate">{act.label}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => assignBlockToFlow('then', act.templateId)}
                          aria-label={`Add ${act.label} action`}
                          className="p-1 rounded hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 shrink-0 cursor-pointer"
                          title="Add to THEN"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Active Homey Flow Assembly Drop Canvas */}
            <div className="flex-1 rounded-2xl bg-white dark:bg-[#161D26] border border-[#DDD3C4] dark:border-[#2A3543] p-5 shadow-sm flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EAE2D5] dark:border-[#26313E]">
                <div>
                  <h3 className="font-['Cinzel'] text-lg font-bold text-[#1E2229] dark:text-white">
                    Active Homey Flow Pipeline
                  </h3>
                  <p className="text-xs text-[#7C6C57] dark:text-[#9BA3AF]">
                    Drop blocks into lanes below · click any THEN device pill to toggle ON/OFF or Open/Close
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetSimulation}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#F2ECE1] dark:bg-[#202935] text-[#615544] dark:text-[#CBD5E1] hover:text-[#1E2229] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRunSimulation}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white rounded-lg bg-gradient-to-r from-[#C59B27] to-[#9E7A17] hover:from-[#E2BE58] hover:to-[#B38822] shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Run Flow Simulation</span>
                  </button>
                </div>
              </div>

              {/* Three Interactive Drop Zones: WHEN -> AND -> THEN */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
                {/* Drop Zone 1: WHEN */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setHoverZone('when');
                  }}
                  onDragLeave={() => setHoverZone(null)}
                  onDrop={(e) => onDropOnZone(e, 'when')}
                  className={`rounded-xl p-4 border-2 transition-all duration-200 flex flex-col justify-between ${
                    hoverZone === 'when'
                      ? 'border-dashed border-[#0F4C81] bg-[#0F4C81]/10 scale-[1.01]'
                      : simPhase === 'when'
                      ? 'border-[#0F4C81] bg-[#0F4C81]/10 ring-2 ring-[#0F4C81]/30'
                      : 'border-[#DDD3C4] dark:border-[#2C3746] bg-[#FAF7F2] dark:bg-[#1B232D]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-['JetBrains_Mono'] font-bold bg-[#0F4C81] text-white">
                        WHEN
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#0F4C81] dark:text-[#38BDF8] hidden md:block" />
                    </div>
                    <div className="p-3 rounded-lg bg-white dark:bg-[#161D26] border border-[#E4DACD] dark:border-[#2A3543]">
                      <div className="flex items-center gap-2 text-[#0F4C81] dark:text-[#38BDF8] mb-1">
                        {renderTriggerIcon(selectedTrigger.icon)}
                        <span className="text-xs font-bold">{selectedTrigger.label}</span>
                      </div>
                      <p className="text-[11px] text-[#7C6C57] dark:text-[#9BA3AF]">
                        {selectedTrigger.device} · {selectedTrigger.summary}
                      </p>
                    </div>
                  </div>
                  <p className="text-[10px] font-['JetBrains_Mono'] text-[#7C6C57] dark:text-[#9BA3AF] mt-3">
                    Drop any trigger card here
                  </p>
                </div>

                {/* Drop Zone 2: AND */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setHoverZone('and');
                  }}
                  onDragLeave={() => setHoverZone(null)}
                  onDrop={(e) => onDropOnZone(e, 'and')}
                  className={`rounded-xl p-4 border-2 transition-all duration-200 flex flex-col justify-between ${
                    hoverZone === 'and'
                      ? 'border-dashed border-[#C59B27] bg-[#C59B27]/10 scale-[1.01]'
                      : simPhase === 'and'
                      ? 'border-[#C59B27] bg-[#C59B27]/12 ring-2 ring-[#C59B27]/30'
                      : simPhase === 'blocked'
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-[#DDD3C4] dark:border-[#2C3746] bg-[#FAF7F2] dark:bg-[#1B232D]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-['JetBrains_Mono'] font-bold bg-[#C59B27] text-white">
                        AND
                      </span>
                      {conditionEval.passed ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-['JetBrains_Mono'] font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-['JetBrains_Mono'] font-semibold text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="w-3 h-3" />
                          False
                        </span>
                      )}
                    </div>

                    {selectedCondition ? (
                      <div className="p-3 rounded-lg bg-white dark:bg-[#161D26] border border-[#E4DACD] dark:border-[#2A3543]">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-[#1E2229] dark:text-white">
                            {selectedCondition.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedCondition(null)}
                            className="text-[#7C6C57] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                            title="Remove condition (always run)"
                            aria-label="Remove AND condition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-[#7C6C57] dark:text-[#9BA3AF]">
                          {conditionEval.reason}
                        </p>
                      </div>
                    ) : (
                      <div className="p-3 rounded-lg border border-dashed border-[#D3C6B4] dark:border-[#344152] text-xs text-[#7C6C57] dark:text-[#9BA3AF]">
                        Always Run (no AND filter active). Drag a condition here to gate this flow.
                      </div>
                    )}
                  </div>

                  {/* Interactive Context Controls for testing AND logic */}
                  <div className="mt-3 pt-2.5 border-t border-[#E4DACD] dark:border-[#2A3543] space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-['JetBrains_Mono']">
                      <span className="text-[#7C6C57] dark:text-[#9BA3AF]">Outdoor Lux</span>
                      <span className="font-bold text-[#1E2229] dark:text-white tabular-nums">
                        {env.outdoorLux} lx
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={900}
                      step={10}
                      value={env.outdoorLux}
                      onChange={(e) => setEnv((p) => ({ ...p, outdoorLux: Number(e.target.value) }))}
                      aria-label="Simulated outdoor daylight in lux"
                      className="w-full accent-[#C59B27] cursor-pointer"
                    />
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() =>
                          setEnv((p) => ({
                            ...p,
                            hour: p.hour >= 18 ? 10 : 19,
                            outdoorLux: p.hour >= 18 ? 650 : 80,
                          }))
                        }
                        className="px-2 py-1 rounded bg-white dark:bg-[#161D26] border border-[#DDD3C4] dark:border-[#2C3746] font-medium text-[#1E2229] dark:text-[#E5E7EB] hover:border-[#C59B27] cursor-pointer"
                      >
                        {isNight || isDusk ? 'Switch to 10:00 Day' : 'Switch to 19:00 Dusk'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEnv((p) => ({ ...p, occupied: !p.occupied }))}
                        className={`px-2 py-1 rounded border font-medium cursor-pointer ${
                          env.occupied
                            ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
                            : 'bg-white dark:bg-[#161D26] border-[#DDD3C4] dark:border-[#2C3746] text-[#7C6C57] dark:text-[#9BA3AF]'
                        }`}
                      >
                        {env.occupied ? 'Occupied' : 'Vacant'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Drop Zone 3: THEN */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setHoverZone('then');
                  }}
                  onDragLeave={() => setHoverZone(null)}
                  onDrop={(e) => onDropOnZone(e, 'then')}
                  className={`rounded-xl p-4 border-2 transition-all duration-200 flex flex-col justify-between ${
                    hoverZone === 'then'
                      ? 'border-dashed border-emerald-600 bg-emerald-500/10 scale-[1.01]'
                      : simPhase === 'then' || simPhase === 'done'
                      ? 'border-emerald-600 bg-emerald-500/10 ring-2 ring-emerald-500/30'
                      : 'border-[#DDD3C4] dark:border-[#2C3746] bg-[#FAF7F2] dark:bg-[#1B232D]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-['JetBrains_Mono'] font-bold bg-emerald-600 text-white">
                        THEN
                      </span>
                      <span className="text-[10px] font-['JetBrains_Mono'] text-[#7C6C57] dark:text-[#9BA3AF] tabular-nums">
                        {selectedActions.length} queued
                      </span>
                    </div>

                    {selectedActions.length === 0 ? (
                      <div className="p-3 rounded-lg border border-dashed border-[#D3C6B4] dark:border-[#344152] text-xs text-[#7C6C57] dark:text-[#9BA3AF]">
                        Drop virtual light or shade blocks here to build synchronized actions.
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {selectedActions.map((act) => (
                          <div
                            key={act.uid}
                            className="p-2 rounded-lg bg-white dark:bg-[#161D26] border border-[#E4DACD] dark:border-[#2A3543] flex items-center justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleActionPower(act.uid)}
                              className="flex items-center gap-2 text-left min-w-0 flex-1 cursor-pointer group"
                              title="Click to invert target state (ON/OFF or Open/Closed)"
                            >
                              {act.category === 'light' ? (
                                <Lightbulb
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    act.power !== false ? 'text-[#C59B27]' : 'text-slate-400'
                                  }`}
                                />
                              ) : (
                                <Blinds className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#38BDF8] shrink-0" />
                              )}
                              <span className="text-[11px] font-semibold text-[#1E2229] dark:text-white group-hover:text-[#C59B27] truncate">
                                {act.label}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveAction(act.uid)}
                              aria-label={`Remove ${act.label}`}
                              className="text-[#7C6C57] hover:text-red-600 dark:hover:text-red-400 shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <p className="text-[10px] font-['JetBrains_Mono'] text-[#7C6C57] dark:text-[#9BA3AF] mt-3">
                    Click action to flip ON/OFF or Open/Close
                  </p>
                </div>
              </div>

              {/* Execution Readout Bar */}
              <div
                className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                  simPhase === 'blocked'
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-300'
                    : simPhase === 'done'
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                    : 'bg-[#FAF7F2] dark:bg-[#1B232D] border-[#E4DACD] dark:border-[#2C3746] text-[#1E2229] dark:text-[#E5E7EB]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {simPhase === 'blocked' ? (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  ) : simPhase === 'done' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <SlidersHorizontal className="w-4 h-4 text-[#C59B27] shrink-0" />
                  )}
                  <span className="font-medium truncate">{simMessage}</span>
                </div>
                <span className="font-['JetBrains_Mono'] text-[11px] shrink-0 tabular-nums">
                  {String(env.hour).padStart(2, '0')}:00 · {env.outdoorLux} lx
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT ZONE (5 cols): Interactive Architectural Living Suite (Direct Toggle & Shade Drag) */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setHoverZone('room');
            }}
            onDragLeave={() => setHoverZone(null)}
            onDrop={onDropOnRoom}
            className={`xl:col-span-5 rounded-2xl bg-white dark:bg-[#161D26] border-2 p-5 shadow-sm flex flex-col justify-between transition-all ${
              hoverZone === 'room'
                ? 'border-dashed border-[#C59B27] ring-2 ring-[#C59B27]/30'
                : 'border-[#DDD3C4] dark:border-[#2A3543]'
            }`}
          >
            {/* Room Header */}
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#EAE2D5] dark:border-[#26313E]">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#C59B27]" />
                <div>
                  <h3 className="font-['Cinzel'] text-base font-bold text-[#1E2229] dark:text-white">
                    Virtual Living Suite
                  </h3>
                  <p className="text-[11px] text-[#7C6C57] dark:text-[#9BA3AF]">
                    Click fixtures to toggle · drag window handles to slide shades
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-['JetBrains_Mono'] font-semibold text-[#9E7A17] dark:text-[#E2BE58] tabular-nums">
                {Math.round(totalLightBrightness)}% Lit
              </span>
            </div>

            {/* Interactive Photorealistic Living Suite Stage */}
            <div
              ref={roomStageRef}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerLeave={handleStagePointerUp}
              className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#DDD3C4] dark:border-[#2C3746] bg-[#161B22] select-none touch-none"
            >
              {/* Fallback Architectural Backdrop if image hasn't painted */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#252B34] to-[#171B22]" />

              {/* Real Living Room Photograph */}
              <img
                src={virtualLivingSuiteImg}
                alt="Luxury minimalist living suite with panoramic glass window, coffered ceiling cove, brass chandelier, and travertine walls"
                referrerPolicy="no-referrer"
                draggable={false}
                style={{ filter: `brightness(${photoBrightness.toFixed(2)})` }}
                className="relative w-full h-full object-cover transition-[filter] duration-500 pointer-events-none"
              />

              {/* Exterior Time / Outdoor Lux Tint inside the Panoramic Window Aperture */}
              <div
                aria-hidden="true"
                className="absolute left-[19.8%] top-[28.8%] w-[60.4%] h-[43.4%] pointer-events-none transition-colors duration-500"
                style={{
                  background: isNight
                    ? 'linear-gradient(180deg, rgba(10,18,38,0.68) 0%, rgba(16,26,48,0.45) 100%)'
                    : env.outdoorLux > 450
                    ? `linear-gradient(180deg, rgba(254,249,231,${Math.min(0.32, daylightFactor * 0.3)}) 0%, rgba(255,255,255,0.12) 100%)`
                    : 'transparent',
                  mixBlendMode: isNight ? 'multiply' : 'screen',
                }}
              />

              {/* Panoramic Window Aperture: Motorized Sheer Curtain + Blackout Drapes */}
              <div className="absolute left-[19.8%] top-[28.8%] w-[60.4%] h-[43.4%] overflow-hidden">
                {/* 1. Translucent Pleated Sheer Curtain (slides vertically from top pelmet) */}
                <div
                  style={{
                    height: `${Math.max(4, 100 - room.sheerShade)}%`,
                    transition: draggingShade === 'sheer' ? 'none' : 'height 450ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="absolute top-0 left-0 right-0 z-10 pointer-events-none"
                >
                  {/* Translucent woven sheer fabric texture */}
                  <div
                    className="w-full h-full backdrop-blur-[1.5px]"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(90deg, rgba(250,245,235,0.72) 0px, rgba(226,216,198,0.52) 7px, rgba(255,252,245,0.78) 14px)',
                      boxShadow: 'inset 0 -8px 16px rgba(30,25,18,0.12)',
                    }}
                  />
                  {/* Draggable Gold Sheer Hem Bar */}
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setDraggingShade('sheer');
                    }}
                    aria-label="Drag up or down to adjust sheer curtain openness"
                    title={`Sheer Curtain: ${room.sheerShade}% Open — Drag vertically`}
                    className="pointer-events-auto absolute -bottom-2 left-0 right-0 h-4 flex items-center justify-center cursor-ns-resize group focus-visible:outline-none"
                  >
                    <span className="w-full h-1.5 bg-[#C59B27] group-hover:bg-[#E2BE58] shadow-sm transition-colors block" />
                    <span className="absolute px-2 py-0.5 rounded bg-[#1E2229]/90 text-[#E2BE58] text-[9px] font-['JetBrains_Mono'] font-bold tracking-wider uppercase border border-[#C59B27]/60 shadow">
                      Sheer {room.sheerShade}%
                    </span>
                  </button>
                </div>

                {/* 2. Motorized Blackout Drapes (Left & Right Tailored Fabric Panels gliding inward) */}
                {(() => {
                  // When 100% open, panels rest neatly stacked at 7% width on each outer edge; when 0% open, each covers 50.5% to seal tightly at center
                  const panelWidthPct = 7 + ((100 - room.blackoutDrape) / 100) * 43.5;
                  return (
                    <>
                      {/* Left Blackout Drape */}
                      <div
                        style={{
                          width: `${panelWidthPct}%`,
                          transition:
                            draggingShade === 'blackout'
                              ? 'none'
                              : 'width 500ms cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                        className="absolute top-0 bottom-0 left-0 z-20 pointer-events-none"
                      >
                        <div
                          className="w-full h-full border-r border-[#C59B27]/40 shadow-[6px_0_18px_rgba(0,0,0,0.45)]"
                          style={{
                            backgroundImage:
                              'repeating-linear-gradient(90deg, #1A2029 0px, #252D38 9px, #12171E 18px)',
                          }}
                        />
                        <button
                          type="button"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setDraggingShade('blackout');
                          }}
                          aria-label="Drag left or right to adjust left blackout drape"
                          title={`Blackout Drapes: ${room.blackoutDrape}% Open — Drag horizontally`}
                          className="pointer-events-auto absolute top-1/2 -right-2.5 -translate-y-1/2 w-5 h-10 rounded-full bg-[#0F4C81] hover:bg-[#38BDF8] border-2 border-white shadow-md flex items-center justify-center cursor-ew-resize"
                        >
                          <span className="w-0.5 h-4 bg-white/90 rounded-full" />
                        </button>
                      </div>

                      {/* Right Blackout Drape */}
                      <div
                        style={{
                          width: `${panelWidthPct}%`,
                          transition:
                            draggingShade === 'blackout'
                              ? 'none'
                              : 'width 500ms cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                        className="absolute top-0 bottom-0 right-0 z-20 pointer-events-none"
                      >
                        <div
                          className="w-full h-full border-l border-[#C59B27]/40 shadow-[-6px_0_18px_rgba(0,0,0,0.45)]"
                          style={{
                            backgroundImage:
                              'repeating-linear-gradient(90deg, #1A2029 0px, #252D38 9px, #12171E 18px)',
                          }}
                        />
                        <button
                          type="button"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setDraggingShade('blackout');
                          }}
                          aria-label="Drag left or right to adjust right blackout drape"
                          title={`Blackout Drapes: ${room.blackoutDrape}% Open — Drag horizontally`}
                          className="pointer-events-auto absolute top-1/2 -left-2.5 -translate-y-1/2 w-5 h-10 rounded-full bg-[#0F4C81] hover:bg-[#38BDF8] border-2 border-white shadow-md flex items-center justify-center cursor-ew-resize"
                        >
                          <span className="w-0.5 h-4 bg-white/90 rounded-full" />
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Ambient Room Darkness Layer (darkens interior walls & floor when drapes close and lights are off) */}
              <div
                aria-hidden="true"
                style={{ opacity: darknessOverlayOpacity }}
                className="absolute inset-0 bg-[#070A0F] pointer-events-none transition-opacity duration-500 z-20"
              />

              {/* LIGHTING LAYER 1: Architectural Coffered Ceiling Cove Light Wash (clickable hotspot) */}
              <button
                type="button"
                onClick={() =>
                  setRoom((p) => ({
                    ...p,
                    coveLights: { ...p.coveLights, on: !p.coveLights.on },
                  }))
                }
                aria-label="Toggle ceiling cove lights"
                title="Click ceiling cove to toggle Cove Strip Lights"
                className="absolute top-0 left-[12%] right-[12%] h-[27%] z-30 cursor-pointer focus-visible:outline-none group"
              >
                <div
                  className="w-full h-full transition-opacity duration-500"
                  style={{
                    opacity: room.coveLights.on ? (room.coveLights.brightness / 100) * 0.78 : 0,
                    background: `radial-gradient(ellipse 85% 95% at 50% 42%, ${coveGlowColor} 0%, rgba(245,184,65,0.22) 55%, transparent 100%)`,
                    mixBlendMode: 'screen',
                  }}
                />
                {!room.coveLights.on && (
                  <div
                    className="w-full h-full bg-[#090D14]/45 transition-opacity duration-500"
                    aria-hidden="true"
                  />
                )}
              </button>

              {/* LIGHTING LAYER 2: Sculptural Brass Chandelier Pendant Glow (clickable hotspot) */}
              <button
                type="button"
                onClick={() =>
                  setRoom((p) => ({
                    ...p,
                    chandelier: { ...p.chandelier, on: !p.chandelier.on },
                  }))
                }
                aria-label="Toggle central chandelier"
                title="Click pendant chandelier to toggle Chandelier"
                className="absolute left-[40%] top-[20%] w-[20%] h-[32%] z-30 cursor-pointer focus-visible:outline-none"
              >
                <div
                  className="w-full h-full transition-opacity duration-500"
                  style={{
                    opacity: room.chandelier.on ? (room.chandelier.brightness / 100) * 0.9 : 0,
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(255,235,175,0.92) 0%, rgba(245,184,65,0.42) 38%, transparent 72%)',
                    mixBlendMode: 'screen',
                  }}
                />
              </button>

              {/* Chandelier Table Cast Light onto Sofa & Travertine Coffee Table */}
              <div
                aria-hidden="true"
                className="absolute left-[26%] right-[26%] top-[48%] bottom-[8%] z-30 pointer-events-none transition-opacity duration-500"
                style={{
                  opacity: room.chandelier.on ? (room.chandelier.brightness / 100) * 0.42 : 0,
                  background:
                    'radial-gradient(ellipse 70% 60% at 50% 55%, rgba(255,228,165,0.85) 0%, transparent 75%)',
                  mixBlendMode: 'screen',
                }}
              />

              {/* LIGHTING LAYER 3: Twin Framed Art Wall Washers (clickable left & right wall hotspots) */}
              <button
                type="button"
                onClick={() =>
                  setRoom((p) => ({
                    ...p,
                    wallWashers: { ...p.wallWashers, on: !p.wallWashers.on },
                  }))
                }
                aria-label="Toggle left art wall washer"
                title="Click left framed art to toggle Art Wall Washers"
                className="absolute left-0 top-[24%] w-[16%] h-[52%] z-30 cursor-pointer focus-visible:outline-none"
              >
                <div
                  className="w-full h-full transition-opacity duration-500"
                  style={{
                    opacity: room.wallWashers.on ? (room.wallWashers.brightness / 100) * 0.85 : 0,
                    background:
                      'radial-gradient(ellipse 85% 75% at 50% 42%, rgba(252,211,77,0.8) 0%, rgba(245,158,11,0.22) 55%, transparent 80%)',
                    mixBlendMode: 'screen',
                  }}
                />
              </button>

              <button
                type="button"
                onClick={() =>
                  setRoom((p) => ({
                    ...p,
                    wallWashers: { ...p.wallWashers, on: !p.wallWashers.on },
                  }))
                }
                aria-label="Toggle right art wall washer"
                title="Click right framed art to toggle Art Wall Washers"
                className="absolute right-0 top-[24%] w-[16%] h-[52%] z-30 cursor-pointer focus-visible:outline-none"
              >
                <div
                  className="w-full h-full transition-opacity duration-500"
                  style={{
                    opacity: room.wallWashers.on ? (room.wallWashers.brightness / 100) * 0.85 : 0,
                    background:
                      'radial-gradient(ellipse 85% 75% at 50% 42%, rgba(252,211,77,0.8) 0%, rgba(245,158,11,0.22) 55%, transparent 80%)',
                    mixBlendMode: 'screen',
                  }}
                />
              </button>

              {/* Subtle Interactive Legend Overlay at Bottom */}
              <div className="absolute bottom-2.5 left-2.5 right-2.5 z-30 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-black/55 backdrop-blur-sm text-[10px] font-['JetBrains_Mono'] text-white/90 pointer-events-none">
                <span>
                  Sheer {room.sheerShade}% · Blackout {room.blackoutDrape}%
                </span>
                <span>
                  Cove {room.coveLights.on ? `${room.coveLights.brightness}%` : 'OFF'} · Chandelier{' '}
                  {room.chandelier.on ? `${room.chandelier.brightness}%` : 'OFF'}
                </span>
              </div>
            </div>

            {/* Direct Tactile Control Panel for Lights & Shades */}
            <div className="mt-4 space-y-3">
              {/* Quick Click-to-Toggle Light Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setRoom((p) => ({
                      ...p,
                      coveLights: { ...p.coveLights, on: !p.coveLights.on },
                    }))
                  }
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    room.coveLights.on
                      ? 'bg-[#C59B27]/12 border-[#C59B27] text-[#1E2229] dark:text-white'
                      : 'bg-[#FAF7F2] dark:bg-[#1B232D] border-[#E4DACD] dark:border-[#2C3746] text-[#7C6C57] dark:text-[#9BA3AF]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Lightbulb className={`w-3.5 h-3.5 ${room.coveLights.on ? 'text-[#C59B27]' : ''}`} />
                    <span className="text-[10px] font-['JetBrains_Mono'] font-bold tabular-nums">
                      {room.coveLights.on ? `${room.coveLights.brightness}%` : 'OFF'}
                    </span>
                  </div>
                  <span className="block text-[11px] font-semibold truncate">Cove Strip</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setRoom((p) => ({
                      ...p,
                      chandelier: { ...p.chandelier, on: !p.chandelier.on },
                    }))
                  }
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    room.chandelier.on
                      ? 'bg-[#C59B27]/12 border-[#C59B27] text-[#1E2229] dark:text-white'
                      : 'bg-[#FAF7F2] dark:bg-[#1B232D] border-[#E4DACD] dark:border-[#2C3746] text-[#7C6C57] dark:text-[#9BA3AF]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Lightbulb className={`w-3.5 h-3.5 ${room.chandelier.on ? 'text-[#C59B27]' : ''}`} />
                    <span className="text-[10px] font-['JetBrains_Mono'] font-bold tabular-nums">
                      {room.chandelier.on ? `${room.chandelier.brightness}%` : 'OFF'}
                    </span>
                  </div>
                  <span className="block text-[11px] font-semibold truncate">Chandelier</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setRoom((p) => ({
                      ...p,
                      wallWashers: { ...p.wallWashers, on: !p.wallWashers.on },
                    }))
                  }
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    room.wallWashers.on
                      ? 'bg-[#C59B27]/12 border-[#C59B27] text-[#1E2229] dark:text-white'
                      : 'bg-[#FAF7F2] dark:bg-[#1B232D] border-[#E4DACD] dark:border-[#2C3746] text-[#7C6C57] dark:text-[#9BA3AF]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Lightbulb className={`w-3.5 h-3.5 ${room.wallWashers.on ? 'text-[#C59B27]' : ''}`} />
                    <span className="text-[10px] font-['JetBrains_Mono'] font-bold tabular-nums">
                      {room.wallWashers.on ? `${room.wallWashers.brightness}%` : 'OFF'}
                    </span>
                  </div>
                  <span className="block text-[11px] font-semibold truncate">Art Washers</span>
                </button>
              </div>

              {/* Dual Shade Sliders */}
              <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1B232D] border border-[#E4DACD] dark:border-[#2C3746] space-y-2.5">
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-semibold text-[#1E2229] dark:text-white flex items-center gap-1.5">
                      <Blinds className="w-3.5 h-3.5 text-[#C59B27]" />
                      Sheer Curtain (Drag gold hem bar)
                    </span>
                    <span className="font-['JetBrains_Mono'] font-bold text-[#9E7A17] dark:text-[#E2BE58] tabular-nums">
                      {room.sheerShade}% Open
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={room.sheerShade}
                    onChange={(e) => setRoom((p) => ({ ...p, sheerShade: Number(e.target.value) }))}
                    aria-label="Sheer motorized curtain openness percentage"
                    className="w-full accent-[#C59B27] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-semibold text-[#1E2229] dark:text-white flex items-center gap-1.5">
                      <Moon className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#38BDF8]" />
                      Blackout Drapes (Drag blue handles)
                    </span>
                    <span className="font-['JetBrains_Mono'] font-bold text-[#0F4C81] dark:text-[#38BDF8] tabular-nums">
                      {room.blackoutDrape}% Open
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={room.blackoutDrape}
                    onChange={(e) => setRoom((p) => ({ ...p, blackoutDrape: Number(e.target.value) }))}
                    aria-label="Blackout drapes openness percentage"
                    className="w-full accent-[#0F4C81] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
