import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Sparkles, Compass, SlidersHorizontal } from 'lucide-react';
import { SimulationKind } from '../types/math';
import { MathRenderer } from './MathRenderer';
import {
  ALL_SIMULATIONS,
  SIMULATION_META,
  SimState,
  createInitialSimState,
} from './simulations/simCatalog';
import { CANVAS_H, CANVAS_W, fmt } from './simulations/simHelpers';
import {
  ALGEBRA_GEOMETRY_KINDS,
  drawAndDescribeAlgebraGeometry,
} from './simulations/renderAlgebraGeometry';
import {
  LogicStatsProbDescriptor,
  drawAndDescribeLogicStatsProb,
} from './simulations/renderLogicStatsProb';

interface MathSimulationProps {
  kind: SimulationKind;
  title: string;
  topicId?: string;
  relatedSimulations?: SimulationKind[];
  onInteract?: () => void;
}

export const MathSimulation: React.FC<MathSimulationProps> = ({
  kind,
  title,
  topicId,
  relatedSimulations = [],
  onInteract,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeKind, setActiveKind] = useState<SimulationKind>(kind);
  const [simState, setSimState] = useState<SimState>(() => createInitialSimState(kind));
  const [playing, setPlaying] = useState(false);

  // Sync back to the lesson's primary simulation when switching lessons
  useEffect(() => {
    setActiveKind(kind);
    setSimState(createInitialSimState(kind));
    setPlaying(false);
  }, [kind, topicId]);

  const handleSelectKind = (nextKind: SimulationKind) => {
    setActiveKind(nextKind);
    setSimState(createInitialSimState(nextKind));
    setPlaying(false);
    onInteract?.();
  };

  const activeMeta = SIMULATION_META[activeKind];
  const isPrimary = activeKind === kind;
  const displayTitle = isPrimary ? title : activeMeta.title;

  // Group all 25 simulations by chapter for the full library selector
  const groupedSimulations = useMemo(() => {
    const groups: Array<{ chapter: string; items: typeof ALL_SIMULATIONS }> = [];
    ALL_SIMULATIONS.forEach((item) => {
      const chKey = item.chapter.split(' · ')[0];
      let group = groups.find((g) => g.chapter === chKey);
      if (!group) {
        group = { chapter: chKey, items: [] };
        groups.push(group);
      }
      group.items.push(item);
    });
    return groups;
  }, []);

  // Animation loop for interactive play mode
  useEffect(() => {
    if (!playing || !activeMeta.supportsAnimation) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      setSimState((prev) => {
        if (activeKind === 'trig_halfcircle') {
          const next = prev.p1 + dt * 38;
          return { ...prev, p1: next > 180 ? 0 : next };
        }
        if (activeKind === 'triangle_solve') {
          const next = prev.p3 + dt * 28;
          return { ...prev, p3: next > 155 ? 20 : next };
        }
        if (activeKind === 'linear_program') {
          const next = prev.p5 + dt * 2.5;
          return { ...prev, p5: next > 10 ? 0 : next };
        }
        if (activeKind === 'vector_scale') {
          if (prev.mode === 0) {
            const next = prev.p1 + dt * 1.1;
            return { ...prev, p1: next > 2.5 ? -2.5 : next };
          }
          const next = prev.p4 + dt * 0.45;
          const wrapped = next > 1.5 ? -0.5 : next;
          return { ...prev, p4: wrapped, p5: Number((1 - wrapped).toFixed(2)) };
        }
        if (activeKind === 'function_var') {
          const next = prev.p4 + dt * 1.4;
          return { ...prev, p4: next > 4 ? -4 : next };
        }
        if (activeKind === 'quadratic') {
          const next = prev.p4 + dt * 1.6;
          return { ...prev, p4: next > 4 ? -4 : next };
        }
        if (activeKind === 'line_2d') {
          const next = prev.p4 + dt * 0.8;
          return { ...prev, p4: next > 1.5 ? -1.5 : next };
        }
        if (activeKind === 'circle_tangent') {
          return { ...prev, p4: (prev.p4 + dt * 52) % 360 };
        }
        if (activeKind === 'conic_sections') {
          return { ...prev, p3: (prev.p3 + dt * 55) % 360 };
        }
        return prev;
      });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, activeKind, activeMeta.supportsAnimation]);

  // Render canvas & compute live formula + controls descriptor
  const descriptor: LogicStatsProbDescriptor = useMemo(() => {
    if (ALGEBRA_GEOMETRY_KINDS.has(activeKind)) {
      return drawAndDescribeAlgebraGeometry(null, activeKind, simState);
    }
    return drawAndDescribeLogicStatsProb(null, activeKind, simState);
  }, [activeKind, simState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    if (ALGEBRA_GEOMETRY_KINDS.has(activeKind)) {
      drawAndDescribeAlgebraGeometry(ctx, activeKind, simState);
    } else {
      drawAndDescribeLogicStatsProb(ctx, activeKind, simState);
    }
  }, [activeKind, simState]);

  const updateParam = (key: 'p1' | 'p2' | 'p3' | 'p4' | 'p5', value: number) => {
    setPlaying(false);
    setSimState((prev) => ({ ...prev, [key]: value }));
    onInteract?.();
  };

  const quickChips = useMemo(() => {
    const set = new Set<SimulationKind>([kind, ...relatedSimulations]);
    return Array.from(set).filter((k) => Boolean(SIMULATION_META[k]));
  }, [kind, relatedSimulations]);

  return (
    <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
      {/* Simulation Switcher Bar */}
      <div className="px-5 py-3.5 bg-blue-50/60 border-b border-blue-100 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
              <Compass className="w-3.5 h-3.5" />
              <span>{activeMeta.chapter}</span>
              {!isPrimary && (
                <button
                  type="button"
                  onClick={() => handleSelectKind(kind)}
                  className="ml-1 underline text-blue-800 hover:text-blue-950"
                >
                  Quay lại mô phỏng chính của bài
                </button>
              )}
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-0.5">
              <MathRenderer content={displayTitle} />
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">{activeMeta.shortDesc}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeMeta.supportsAnimation && (
              <button
                type="button"
                onClick={() => {
                  setPlaying((p) => !p);
                  onInteract?.();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? 'Tạm dừng' : 'Chạy chuyển động'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setSimState(createInitialSimState(activeKind));
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-white hover:bg-blue-50 text-slate-700 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Đặt lại
            </button>
          </div>
        </div>

        {/* Quick Lesson + Related Simulation Switcher + Full 25-Sim Library */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-blue-100/80">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mr-1">
              Mô phỏng phù hợp:
            </span>
            {quickChips.map((chipKind) => {
              const meta = SIMULATION_META[chipKind];
              const isSelected = activeKind === chipKind;
              return (
                <button
                  key={chipKind}
                  type="button"
                  onClick={() => handleSelectKind(chipKind)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors border ${
                    isSelected
                      ? 'bg-blue-700 text-white border-blue-700 shadow-2xs'
                      : 'bg-white text-slate-700 border-blue-200 hover:bg-blue-50'
                  }`}
                >
                  {chipKind === kind ? `★ ${meta.title}` : meta.title}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-700 shrink-0" />
            <select
              aria-label="Chọn từ kho 25 mô phỏng Toán 10"
              value={activeKind}
              onChange={(e) => handleSelectKind(e.target.value as SimulationKind)}
              className="text-xs font-semibold text-slate-800 bg-white border border-blue-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-[260px]"
            >
              {groupedSimulations.map((grp) => (
                <optgroup key={grp.chapter} label={grp.chapter}>
                  {grp.items.map((item) => (
                    <option key={item.kind} value={item.kind}>
                      {item.chapter.replace(`${grp.chapter} · `, '')}: {item.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Canvas + Control Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 items-start">
        <div className="lg:col-span-8 space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
            <canvas
              ref={canvasRef}
              className="w-full h-auto block"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>
          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 text-slate-800 overflow-x-auto">
            <MathRenderer content={descriptor.liveFormula} />
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-800">
              Bảng điều khiển thông số
            </h4>

            {/* Mode buttons */}
            {descriptor.modes && descriptor.modes.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-600">
                  {descriptor.modeLabel || 'Chế độ mô phỏng'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {descriptor.modes.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setSimState((prev) => ({
                          ...prev,
                          mode: m.value,
                          trialsTotal: 0,
                          trialsHit: 0,
                          lastSample: [],
                        }));
                        onInteract?.();
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        simState.mode === m.value
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-blue-50'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Boolean toggle */}
            {descriptor.toggleLabel && (
              <button
                type="button"
                onClick={() => {
                  setSimState((prev) => ({ ...prev, flag: !prev.flag }));
                  onInteract?.();
                }}
                className={`w-full px-3 py-2 rounded-lg text-xs font-semibold border text-left flex items-center justify-between transition-colors ${
                  simState.flag
                    ? 'bg-blue-50 border-blue-300 text-blue-900'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <span>{descriptor.toggleLabel}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    simState.flag ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {simState.flag ? 'BẬT' : 'TẮT'}
                </span>
              </button>
            )}

            {/* Preset quick buttons */}
            {descriptor.presetActions && descriptor.presetActions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {descriptor.presetActions.map((act) => (
                  <button
                    key={act.label}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setSimState((prev) => act.apply(prev));
                      onInteract?.();
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-blue-200 text-blue-800 hover:bg-blue-50 transition-colors"
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            )}

            {/* Monte Carlo / Trial action buttons */}
            {descriptor.trialActions && descriptor.trialActions.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-600">Chạy phép thử thực nghiệm</p>
                <div className="grid grid-cols-2 gap-2">
                  {descriptor.trialActions.map((act, idx) => (
                    <button
                      key={act.label}
                      type="button"
                      onClick={() => {
                        setSimState((prev) => act.run(prev));
                        onInteract?.();
                      }}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                        idx === descriptor.trialActions!.length - 1
                          ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          : 'bg-blue-700 text-white border-blue-700 hover:bg-blue-800'
                      }`}
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Numeric Sliders */}
            {descriptor.sliders.map((sl) => {
              const rawVal = simState[sl.key];
              const clampedVal = Math.min(sl.max, Math.max(sl.min, rawVal));
              return (
                <div key={sl.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>{sl.label}</span>
                    <span className="font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      {fmt(clampedVal, sl.step < 0.05 ? 3 : 2)}
                      {sl.unit || ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={sl.min}
                    max={sl.max}
                    step={sl.step}
                    value={clampedVal}
                    onChange={(e) => updateParam(sl.key, parseFloat(e.target.value))}
                    className="w-full accent-blue-700 cursor-pointer"
                  />
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-sky-50 border border-sky-100 space-y-2 text-xs text-slate-700">
            <div className="flex items-center gap-1.5 font-bold text-sky-900">
              <Sparkles className="w-4 h-4 text-sky-600" />
              Mẹo quan sát nhanh
            </div>
            <div className="leading-relaxed">
              <MathRenderer content={descriptor.tip} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
