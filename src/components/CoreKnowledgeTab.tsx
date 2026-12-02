import React from 'react';
import { BookMarked, Zap, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { MathTopic, SvgDiagramKind } from '../types/math';
import { MathRenderer } from './MathRenderer';

interface CoreKnowledgeTabProps {
  topic: MathTopic;
}

const MathSvgDiagram: React.FC<{ kind: SvgDiagramKind; caption: string }> = ({ kind, caption }) => {
  return (
    <figure className="bg-slate-50 border border-blue-100 rounded-xl p-4 flex flex-col items-center">
      <svg
        viewBox="0 0 360 220"
        className="w-full max-w-[360px] h-auto select-none"
        role="img"
        aria-label={caption}
      >
        <defs>
          <marker id="arrow-axis" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
          </marker>
          <marker id="arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8" />
          </marker>
          <marker id="arrow-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
          </marker>
        </defs>

        <g stroke="#e2e8f0" strokeWidth="0.6">
          {[40, 80, 120, 160, 200, 240, 280, 320].map((x) => (
            <line key={`gx-${x}`} x1={x} y1={15} x2={x} y2={205} />
          ))}
          {[30, 70, 110, 150, 190].map((y) => (
            <line key={`gy-${y}`} x1={20} y1={y} x2={340} y2={y} />
          ))}
        </g>

        {kind === 'parabola' && (
          <g>
            <line x1="30" y1="155" x2="330" y2="155" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-axis)" />
            <line x1="120" y1="200" x2="120" y2="20" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-axis)" />
            <text x="325" y="148" fontSize="11" fill="#334155" fontStyle="italic">x</text>
            <text x="128" y="28" fontSize="11" fill="#334155" fontStyle="italic">y</text>
            <text x="108" y="168" fontSize="10" fill="#475569">O</text>
            <line x1="200" y1="25" x2="200" y2="195" stroke="#0284c7" strokeWidth="1.3" strokeDasharray="5 4" />
            <text x="206" y="34" fontSize="10" fill="#0284c7">x = -b/(2a)</text>
            <path d="M 105 30 Q 200 280 295 30" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
            <circle cx="200" cy="155" r="4.5" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />
            <text x="207" y="170" fontSize="11" fontWeight="600" fill="#1e3a8a">I(x₀; y₀)</text>
          </g>
        )}

        {kind === 'cubic_extrema' && (
          <g>
            <line x1="30" y1="120" x2="330" y2="120" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-axis)" />
            <line x1="180" y1="200" x2="180" y2="20" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-axis)" />
            <text x="325" y="113" fontSize="11" fill="#334155" fontStyle="italic">x</text>
            <text x="188" y="28" fontSize="11" fill="#334155" fontStyle="italic">y</text>
            <path d="M 75 190 C 110 25, 145 30, 180 110 C 215 190, 250 195, 285 30" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
            <line x1="90" y1="62" x2="168" y2="62" stroke="#0284c7" strokeWidth="1.3" strokeDasharray="5 4" />
            <line x1="192" y1="158" x2="270" y2="158" stroke="#0284c7" strokeWidth="1.3" strokeDasharray="5 4" />
            <circle cx="129" cy="62" r="4.5" fill="#059669" stroke="#fff" strokeWidth="1.5" />
            <text x="98" y="50" fontSize="10.5" fontWeight="600" fill="#065f46">CĐ (y&apos; = 0)</text>
            <circle cx="231" cy="158" r="4.5" fill="#d97706" stroke="#fff" strokeWidth="1.5" />
            <text x="206" y="176" fontSize="10.5" fontWeight="600" fill="#92400e">CT (y&apos; = 0)</text>
            <circle cx="180" cy="110" r="3.5" fill="#1d4ed8" />
            <text x="188" y="106" fontSize="10" fill="#1e3a8a">Uốn</text>
          </g>
        )}

        {kind === 'asymptote' && (
          <g>
            <line x1="30" y1="130" x2="330" y2="130" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-axis)" />
            <line x1="130" y1="200" x2="130" y2="20" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-axis)" />
            <line x1="195" y1="20" x2="195" y2="200" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="6 4" />
            <line x1="35" y1="90" x2="325" y2="90" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="6 4" />
            <text x="201" y="34" fontSize="10" fontWeight="600" fill="#dc2626">TCĐ: x = -d/c</text>
            <text x="40" y="83" fontSize="10" fontWeight="600" fill="#0284c7">TCN: y = a/c</text>
            <path d="M 45 96 Q 175 100 189 195" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
            <path d="M 201 25 Q 212 84 320 85" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
            <circle cx="195" cy="90" r="4" fill="#1d4ed8" stroke="#fff" strokeWidth="1.5" />
            <text x="203" y="106" fontSize="10" fill="#1e3a8a">I (Tâm đối xứng)</text>
          </g>
        )}

        {kind === 'trig_circle' && (
          <g>
            <line x1="40" y1="110" x2="320" y2="110" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <line x1="180" y1="200" x2="180" y2="20" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <circle cx="180" cy="110" r="70" fill="none" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="180" y1="110" x2="233.6" y2="65" stroke="#1d4ed8" strokeWidth="2" />
            <line x1="233.6" y1="65" x2="233.6" y2="110" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="4 3" />
            <line x1="233.6" y1="65" x2="180" y2="65" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="4 3" />
            <path d="M 205 110 A 25 25 0 0 0 199 94" fill="none" stroke="#059669" strokeWidth="2" />
            <text x="208" y="101" fontSize="10.5" fill="#065f46">α</text>
            <circle cx="233.6" cy="65" r="4" fill="#1d4ed8" stroke="#fff" strokeWidth="1.5" />
            <text x="240" y="62" fontSize="11" fontWeight="600" fill="#1e3a8a">M(cos α; sin α)</text>
            <text x="223" y="123" fontSize="10" fill="#0284c7">cos α</text>
            <text x="148" y="69" fontSize="10" fill="#0284c7">sin α</text>
          </g>
        )}

        {kind === 'exp_log' && (
          <g>
            <line x1="30" y1="145" x2="325" y2="145" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <line x1="110" y1="205" x2="110" y2="20" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <line x1="55" y1="200" x2="245" y2="10" stroke="#64748b" strokeWidth="1.3" strokeDasharray="5 4" />
            <text x="235" y="25" fontSize="10" fill="#64748b">y = x</text>
            <path d="M 40 142 Q 115 138 155 30" fill="none" stroke="#1d4ed8" strokeWidth="2.4" />
            <text x="160" y="38" fontSize="10.5" fontWeight="600" fill="#1d4ed8">y = aˣ (a &gt; 1)</text>
            <path d="M 113 198 Q 120 135 280 85" fill="none" stroke="#0284c7" strokeWidth="2.4" />
            <text x="220" y="78" fontSize="10.5" fontWeight="600" fill="#0284c7">y = logₐx</text>
            <circle cx="110" cy="120" r="3.5" fill="#1d4ed8" />
            <text x="72" y="118" fontSize="9.5" fill="#1e3a8a">(0;1)</text>
            <circle cx="135" cy="145" r="3.5" fill="#0284c7" />
            <text x="132" y="159" fontSize="9.5" fill="#0369a1">(1;0)</text>
          </g>
        )}

        {kind === 'integral_area' && (
          <g>
            <path d="M 105 160 L 105 110 C 155 45, 210 55, 255 95 L 255 160 Z" fill="#bfdbfe" opacity="0.65" />
            <line x1="30" y1="160" x2="325" y2="160" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-axis)" />
            <line x1="65" y1="200" x2="65" y2="20" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-axis)" />
            <line x1="105" y1="110" x2="105" y2="160" stroke="#1d4ed8" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1="255" y1="95" x2="255" y2="160" stroke="#1d4ed8" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M 45 145 C 120 35, 200 45, 300 120" fill="none" stroke="#1d4ed8" strokeWidth="2.6" />
            <text x="101" y="174" fontSize="11" fontWeight="600" fill="#1e3a8a">a</text>
            <text x="251" y="174" fontSize="11" fontWeight="600" fill="#1e3a8a">b</text>
            <text x="150" y="128" fontSize="12" fontWeight="700" fill="#1e40af">S = ∫|f(x)|dx</text>
            <text x="240" y="75" fontSize="10.5" fill="#1d4ed8">y = f(x)</text>
          </g>
        )}

        {kind === 'pyramid_3d' && (
          <g>
            <line x1="145" y1="35" x2="145" y2="140" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="5 4" />
            <line x1="80" y1="165" x2="145" y2="140" stroke="#334155" strokeWidth="1.5" strokeDasharray="6 4" />
            <line x1="145" y1="140" x2="280" y2="140" stroke="#334155" strokeWidth="1.5" strokeDasharray="6 4" />
            <polyline points="145,129 156,129 156,140" fill="none" stroke="#0284c7" strokeWidth="1.3" />
            <line x1="80" y1="165" x2="225" y2="180" stroke="#0f172a" strokeWidth="2" />
            <line x1="225" y1="180" x2="280" y2="140" stroke="#0f172a" strokeWidth="2" />
            <line x1="145" y1="35" x2="80" y2="165" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="145" y1="35" x2="225" y2="180" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="145" y1="35" x2="280" y2="140" stroke="#1d4ed8" strokeWidth="2.2" />
            <text x="142" y="25" fontSize="12" fontWeight="700" fill="#1e3a8a">S</text>
            <text x="132" y="136" fontSize="11" fontWeight="600" fill="#0f172a">A</text>
            <text x="66" y="172" fontSize="11" fontWeight="600" fill="#0f172a">B</text>
            <text x="228" y="192" fontSize="11" fontWeight="600" fill="#0f172a">C</text>
            <text x="285" y="144" fontSize="11" fontWeight="600" fill="#0f172a">D</text>
            <text x="154" y="92" fontSize="10" fill="#0284c7">SA ⊥ (ABCD)</text>
          </g>
        )}

        {kind === 'prism_3d' && (
          <g>
            <line x1="100" y1="165" x2="260" y2="165" stroke="#334155" strokeWidth="1.5" strokeDasharray="6 4" />
            <line x1="180" y1="130" x2="180" y2="50" stroke="#334155" strokeWidth="1.5" strokeDasharray="6 4" />
            <line x1="100" y1="165" x2="180" y2="195" stroke="#0f172a" strokeWidth="2" />
            <line x1="180" y1="195" x2="260" y2="165" stroke="#0f172a" strokeWidth="2" />
            <line x1="100" y1="165" x2="100" y2="65" stroke="#1d4ed8" strokeWidth="2.1" />
            <line x1="180" y1="195" x2="180" y2="95" stroke="#1d4ed8" strokeWidth="2.1" />
            <line x1="260" y1="165" x2="260" y2="65" stroke="#1d4ed8" strokeWidth="2.1" />
            <polygon points="100,65 180,95 260,65 180,35" fill="#dbeafe" fillOpacity="0.35" stroke="#1d4ed8" strokeWidth="2" />
            <line x1="100" y1="65" x2="260" y2="65" stroke="#1d4ed8" strokeWidth="1.5" />
            <text x="84" y="65" fontSize="11" fontWeight="600" fill="#1e3a8a">A&apos;</text>
            <text x="176" y="110" fontSize="11" fontWeight="600" fill="#1e3a8a">B&apos;</text>
            <text x="266" y="65" fontSize="11" fontWeight="600" fill="#1e3a8a">C&apos;</text>
            <text x="86" y="174" fontSize="11" fontWeight="600" fill="#0f172a">A</text>
            <text x="176" y="210" fontSize="11" fontWeight="600" fill="#0f172a">B</text>
            <text x="266" y="174" fontSize="11" fontWeight="600" fill="#0f172a">C</text>
          </g>
        )}

        {kind === 'sphere_oxyz' && (
          <g>
            <line x1="180" y1="110" x2="315" y2="110" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <line x1="180" y1="110" x2="180" y2="20" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <line x1="180" y1="110" x2="95" y2="185" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <text x="315" y="102" fontSize="11" fill="#334155">y</text>
            <text x="188" y="26" fontSize="11" fill="#334155">z</text>
            <text x="82" y="194" fontSize="11" fill="#334155">x</text>
            <circle cx="195" cy="100" r="62" fill="#dbeafe" fillOpacity="0.3" stroke="#1d4ed8" strokeWidth="2.2" />
            <path d="M 133 100 A 62 18 0 0 0 257 100" fill="none" stroke="#1d4ed8" strokeWidth="1.6" />
            <path d="M 133 100 A 62 18 0 0 1 257 100" fill="none" stroke="#1d4ed8" strokeWidth="1.4" strokeDasharray="5 4" />
            <line x1="195" y1="100" x2="245" y2="62" stroke="#0284c7" strokeWidth="1.8" />
            <circle cx="195" cy="100" r="3.5" fill="#1d4ed8" />
            <text x="185" y="92" fontSize="10.5" fontWeight="600" fill="#1e3a8a">I(a;b;c)</text>
            <text x="218" y="75" fontSize="10.5" fontWeight="600" fill="#0284c7">R</text>
          </g>
        )}

        {kind === 'vector_sum' && (
          <g>
            <line x1="70" y1="170" x2="250" y2="170" stroke="#1d4ed8" strokeWidth="2.4" markerEnd="url(#arrow-blue)" />
            <line x1="70" y1="170" x2="140" y2="65" stroke="#0284c7" strokeWidth="2.4" markerEnd="url(#arrow-sky)" />
            <line x1="140" y1="65" x2="320" y2="65" stroke="#64748b" strokeWidth="1.4" strokeDasharray="5 4" />
            <line x1="250" y1="170" x2="320" y2="65" stroke="#64748b" strokeWidth="1.4" strokeDasharray="5 4" />
            <line x1="70" y1="170" x2="316" y2="67" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrow-axis)" />
            <text x="155" y="188" fontSize="11" fontWeight="600" fill="#1d4ed8">u⃗</text>
            <text x="90" y="110" fontSize="11" fontWeight="600" fill="#0284c7">v⃗</text>
            <text x="200" y="105" fontSize="11" fontWeight="700" fill="#065f46">u⃗ + v⃗</text>
          </g>
        )}

        {kind === 'triangle_law' && (
          <g>
            <polygon points="70,175 280,175 190,50" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="190" y1="50" x2="190" y2="175" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="5 4" />
            <text x="56" y="182" fontSize="12" fontWeight="700" fill="#1e3a8a">B</text>
            <text x="285" y="182" fontSize="12" fontWeight="700" fill="#1e3a8a">C</text>
            <text x="186" y="42" fontSize="12" fontWeight="700" fill="#1e3a8a">A</text>
            <text x="175" y="190" fontSize="11" fill="#334155">a</text>
            <text x="242" y="112" fontSize="11" fill="#334155">b</text>
            <text x="115" y="112" fontSize="11" fill="#334155">c</text>
          </g>
        )}

        {kind === 'half_plane' && (
          <g>
            <polygon points="30,20 220,20 80,200 30,200" fill="#bfdbfe" opacity="0.55" />
            <line x1="30" y1="150" x2="325" y2="150" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <line x1="140" y1="205" x2="140" y2="20" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <line x1="220" y1="20" x2="80" y2="200" stroke="#1d4ed8" strokeWidth="2.4" />
            <text x="225" y="34" fontSize="10.5" fontWeight="600" fill="#1d4ed8">ax + by = c</text>
            <text x="48" y="80" fontSize="11" fontWeight="600" fill="#1e3a8a">Miền nghiệm</text>
          </g>
        )}

        {kind === 'conic_ellipse' && (
          <g>
            <line x1="30" y1="110" x2="330" y2="110" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <line x1="180" y1="200" x2="180" y2="20" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <ellipse cx="180" cy="110" rx="105" ry="62" fill="#eff6ff" fillOpacity="0.45" stroke="#1d4ed8" strokeWidth="2.4" />
            <circle cx="96" cy="110" r="4" fill="#dc2626" />
            <circle cx="264" cy="110" r="4" fill="#dc2626" />
            <text x="86" y="128" fontSize="10.5" fontWeight="600" fill="#dc2626">F₁(-c;0)</text>
            <text x="245" y="128" fontSize="10.5" fontWeight="600" fill="#dc2626">F₂(c;0)</text>
            <circle cx="215" cy="52" r="3.5" fill="#1d4ed8" />
            <line x1="96" y1="110" x2="215" y2="52" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="4 3" />
            <line x1="264" y1="110" x2="215" y2="52" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="218" y="46" fontSize="10.5" fill="#1e3a8a">MF₁ + MF₂ = 2a</text>
          </g>
        )}

        {kind === 'logic_venn' && (
          <g>
            <circle cx="145" cy="110" r="62" fill="#93c5fd" fillOpacity="0.35" stroke="#1d4ed8" strokeWidth="2" />
            <circle cx="215" cy="110" r="62" fill="#7dd3fc" fillOpacity="0.35" stroke="#0284c7" strokeWidth="2" />
            <text x="108" y="114" fontSize="13" fontWeight="700" fill="#1e3a8a">A</text>
            <text x="242" y="114" fontSize="13" fontWeight="700" fill="#0369a1">B</text>
            <text x="166" y="114" fontSize="11" fontWeight="700" fill="#0f172a">A ∩ B</text>
          </g>
        )}

        {kind === 'sequence_bars' && (
          <g>
            <line x1="40" y1="180" x2="320" y2="180" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-axis)" />
            {[1, 2, 3, 4, 5, 6].map((i) => {
              const h = 22 * i;
              return (
                <g key={i}>
                  <rect x={55 + (i - 1) * 42} y={180 - h} width="26" height={h} rx="4" fill="#2563eb" opacity={0.45 + i * 0.08} />
                  <text x={61 + (i - 1) * 42} y={195} fontSize="10" fill="#334155">u{i}</text>
                </g>
              );
            })}
          </g>
        )}

        {kind === 'bayes_tree' && (
          <g>
            <circle cx="45" cy="110" r="5" fill="#1d4ed8" />
            <line x1="45" y1="110" x2="155" y2="60" stroke="#1d4ed8" strokeWidth="2" />
            <line x1="45" y1="110" x2="155" y2="160" stroke="#0284c7" strokeWidth="2" />
            <circle cx="155" cy="60" r="5" fill="#1d4ed8" />
            <circle cx="155" cy="160" r="5" fill="#0284c7" />
            <line x1="155" y1="60" x2="280" y2="35" stroke="#059669" strokeWidth="1.8" />
            <line x1="155" y1="60" x2="280" y2="85" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1="155" y1="160" x2="280" y2="135" stroke="#059669" strokeWidth="1.8" />
            <line x1="155" y1="160" x2="280" y2="185" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="85" y="75" fontSize="10" fill="#1d4ed8">P(A)</text>
            <text x="85" y="152" fontSize="10" fill="#0284c7">P(Ā)</text>
            <text x="205" y="42" fontSize="10" fill="#065f46">P(B|A)</text>
            <text x="205" y="142" fontSize="10" fill="#065f46">P(B|Ā)</text>
            <text x="286" y="39" fontSize="10.5" fontWeight="600" fill="#0f172a">A∩B</text>
            <text x="286" y="139" fontSize="10.5" fontWeight="600" fill="#0f172a">Ā∩B</text>
          </g>
        )}

        {kind === 'stats_boxplot' && (
          <g>
            <line x1="35" y1="168" x2="325" y2="168" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <line x1="65" y1="100" x2="115" y2="100" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="230" y1="100" x2="290" y2="100" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="65" y1="86" x2="65" y2="114" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="290" y1="86" x2="290" y2="114" stroke="#1d4ed8" strokeWidth="2.2" />
            <rect x="115" y="72" width="115" height="56" rx="4" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="168" y1="72" x2="168" y2="128" stroke="#0284c7" strokeWidth="2.8" />
            <circle cx="168" cy="100" r="3.5" fill="#1e40af" />
            <line x1="115" y1="142" x2="230" y2="142" stroke="#059669" strokeWidth="1.6" />
            <text x="53" y="184" fontSize="10" fontWeight="600" fill="#475569">min</text>
            <text x="108" y="64" fontSize="11" fontWeight="700" fill="#1e3a8a">Q₁</text>
            <text x="155" y="64" fontSize="11" fontWeight="700" fill="#0284c7">Med (Q₂)</text>
            <text x="223" y="64" fontSize="11" fontWeight="700" fill="#1e3a8a">Q₃</text>
            <text x="278" y="184" fontSize="10" fontWeight="600" fill="#475569">max</text>
            <text x="148" y="156" fontSize="10.5" fontWeight="700" fill="#065f46">ΔQ = Q₃ - Q₁</text>
          </g>
        )}

        {kind === 'line_coord_10' && (
          <g>
            <line x1="30" y1="165" x2="330" y2="165" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <line x1="80" y1="200" x2="80" y2="20" stroke="#475569" strokeWidth="1.4" markerEnd="url(#arrow-axis)" />
            <line x1="55" y1="145" x2="295" y2="45" stroke="#1d4ed8" strokeWidth="2.4" />
            <line x1="175" y1="95" x2="149" y2="33" stroke="#dc2626" strokeWidth="2.2" markerEnd="url(#arrow-axis)" />
            <line x1="175" y1="95" x2="238" y2="69" stroke="#059669" strokeWidth="2.2" markerEnd="url(#arrow-axis)" />
            <polyline points="171,86 180,82 184,91" fill="none" stroke="#334155" strokeWidth="1.3" />
            <circle cx="175" cy="95" r="4" fill="#1d4ed8" stroke="#fff" strokeWidth="1.5" />
            <text x="298" y="45" fontSize="10.5" fontWeight="700" fill="#1d4ed8">Δ: ax + by + c = 0</text>
            <text x="155" y="34" fontSize="10.5" fontWeight="700" fill="#dc2626">VTPT n⃗(a; b)</text>
            <text x="235" y="84" fontSize="10.5" fontWeight="700" fill="#065f46">VTCP u⃗(-b; a)</text>
            <text x="180" y="112" fontSize="10" fontWeight="600" fill="#1e3a8a">M₀(x₀; y₀)</text>
          </g>
        )}

        {kind === 'counting_pascal_10' && (
          <g>
            <text x="180" y="36" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e3a8a">Tam giác Pascal &amp; Hệ số Cₙᵏ</text>
            <text x="180" y="64" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">n = 2:   1   2   1</text>
            <text x="180" y="92" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">n = 3:   1   3   3   1</text>
            <rect x="65" y="106" width="230" height="26" rx="5" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1.2" />
            <text x="180" y="123" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d4ed8">n = 4:   1    4    6    4    1</text>
            <rect x="45" y="140" width="270" height="28" rx="5" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.4" />
            <text x="180" y="158" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e3a8a">n = 5:   1    5   10   10    5    1</text>
            <text x="180" y="190" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0284c7">Cₙᵏ + Cₙᵏ⁺¹ = Cₙ₊₁ᵏ⁺¹</text>
          </g>
        )}

        {kind === 'prob_classical_10' && (
          <g>
            <rect x="45" y="30" width="270" height="150" rx="12" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
            <text x="58" y="50" fontSize="12" fontWeight="700" fill="#1e3a8a">Không gian mẫu Ω</text>
            <circle cx="135" cy="112" r="48" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2" />
            <text x="135" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e3a8a">Biến cố A</text>
            <text x="135" y="126" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1d4ed8">P(A) = n(A)/n(Ω)</text>
            <text x="245" y="108" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0369a1">Biến cố đối Ā</text>
            <text x="245" y="126" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0284c7">P(Ā) = 1 - P(A)</text>
          </g>
        )}
      </svg>
      <figcaption className="mt-2.5 text-xs text-slate-600 text-center font-medium">
        <MathRenderer content={caption} />
      </figcaption>
    </figure>
  );
};

export const CoreKnowledgeTab: React.FC<CoreKnowledgeTabProps> = ({ topic }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-5">
        <div className="bg-white border border-blue-100 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-blue-700" />
            <h4 className="text-sm font-bold text-slate-900">Định lý & Công thức trọng tâm</h4>
          </div>

          <div className="space-y-4">
            {topic.theorems.map((th, idx) => (
              <div
                key={idx}
                className="bg-slate-50/80 border border-blue-100 rounded-xl p-4 space-y-2.5"
              >
                <div className="text-sm font-bold text-blue-950 leading-snug">
                  <MathRenderer content={th.title} />
                </div>
                <div className="bg-white border border-blue-100 rounded-lg px-4 py-3 text-slate-900 overflow-x-auto shadow-2xs">
                  <MathRenderer content={th.formula} />
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  <MathRenderer content={th.note} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-blue-100 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-sky-600" />
            <h4 className="text-sm font-bold text-slate-900">Phương pháp giải nhanh & Lưu ý tránh sai</h4>
          </div>
          <ul className="space-y-2.5">
            {topic.quickMethods.map((m, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-slate-800 bg-sky-50/50 border border-sky-100 rounded-lg p-3"
              >
                <span className="font-mono-num font-bold text-blue-700 shrink-0">0{idx + 1}.</span>
                <MathRenderer content={m} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white border border-blue-100 rounded-xl p-5 shadow-xs space-y-3">
          <h4 className="text-sm font-bold text-slate-900">Hình vẽ minh họa chuẩn SGK</h4>
          <p className="text-xs text-slate-500">
            Quy ước nét liền (nhìn thấy / bờ lấy dấu bằng) và nét đứt (đường khuất / trục đối xứng / đường tiệm cận).
          </p>
          <MathSvgDiagram kind={topic.svgDiagram} caption={topic.svgCaption} />
        </div>

        <div className="bg-white border border-amber-200 rounded-xl p-5 shadow-xs space-y-3.5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <h4 className="text-sm font-bold text-slate-900">Những lỗi sai thường gặp cần tránh</h4>
          </div>
          <div className="space-y-3">
            {topic.commonMistakes.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5 space-y-2"
              >
                <div className="flex items-start gap-2 text-xs font-bold text-amber-950 leading-relaxed">
                  <span className="font-mono-num text-amber-700 shrink-0">#{idx + 1}</span>
                  <MathRenderer content={item.mistake} />
                </div>
                {item.wrongExample && (
                  <div className="rounded-lg bg-white border border-rose-200 px-3 py-2 text-xs text-slate-800 overflow-x-auto">
                    <MathRenderer content={item.wrongExample} />
                  </div>
                )}
                <div className="flex items-start gap-1.5 text-xs text-emerald-900 bg-emerald-50/70 border border-emerald-200/70 rounded-lg px-2.5 py-2 leading-relaxed">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <MathRenderer content={item.correction} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
