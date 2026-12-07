import React from 'react';
import { DiagramId } from '../types/game';

interface AnatomicalDiagramProps {
  diagramId: DiagramId;
}

export const AnatomicalDiagram: React.FC<AnatomicalDiagramProps> = ({
  diagramId,
}) => {
  return (
    <div className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 flex flex-col items-center justify-center">
      {diagramId === 'heart-chambers' && <HeartChambersSvg />}
      {diagramId === 'ecg-wave' && <EcgWaveSvg />}
      {diagramId === 'alveoli-gas' && <AlveoliGasSvg />}
      {diagramId === 'spirometry' && <SpirometrySvg />}
      {diagramId === 'sarcomere' && <SarcomereSvg />}
      {diagramId === 'action-potential' && <ActionPotentialSvg />}
      {diagramId === 'myelinated-neuron' && <MyelinatedNeuronSvg />}
      {diagramId === 'brain-lobes' && <BrainLobesSvg />}
      {diagramId === 'nephron-loop' && <NephronLoopSvg />}
      {diagramId === 'cell-cycle' && <CellCycleSvg />}
    </div>
  );
};

const HeartChambersSvg = () => (
  <svg viewBox="0 0 280 210" className="w-full max-w-[260px] h-auto" aria-label="Diagram of heart chambers and major vessels">
    <text x="140" y="16" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
      Cardiac Chambers &amp; Blood Flow
    </text>
    {/* Aorta arch */}
    <path d="M 145 75 C 145 30, 195 30, 195 65" fill="none" stroke="#ef4444" strokeWidth="14" strokeLinecap="round" />
    <text x="188" y="34" fill="#fca5a5" fontSize="9" fontWeight="600">Aorta</text>
    {/* Pulmonary trunk */}
    <path d="M 122 85 C 122 46, 86 44, 65 55" fill="none" stroke="#38bdf8" strokeWidth="11" strokeLinecap="round" />
    <text x="48" y="42" fill="#7dd3fc" fontSize="9" fontWeight="600">Pulmonary Art.</text>

    {/* Right side (deoxygenated - blue) */}
    <rect x="64" y="68" width="66" height="44" rx="10" fill="#1e3a5f" stroke="#38bdf8" strokeWidth="2" />
    <text x="97" y="94" textAnchor="middle" fill="#e0f2fe" fontSize="10" fontWeight="700">RA</text>

    <path d="M 64 116 L 130 116 L 130 182 Q 95 190 70 162 Z" fill="#172554" stroke="#38bdf8" strokeWidth="2" />
    <text x="99" y="152" textAnchor="middle" fill="#e0f2fe" fontSize="10" fontWeight="700">RV</text>

    {/* Left side (oxygenated - red) */}
    <rect x="148" y="68" width="66" height="44" rx="10" fill="#7f1d1d" stroke="#f87171" strokeWidth="2" />
    <text x="181" y="94" textAnchor="middle" fill="#fee2e2" fontSize="10" fontWeight="700">LA</text>

    <path d="M 148 116 L 214 116 L 206 168 Q 175 195 148 182 Z" fill="#991b1b" stroke="#f87171" strokeWidth="2.5" />
    <text x="180" y="152" textAnchor="middle" fill="#fee2e2" fontSize="10" fontWeight="700">LV</text>

    {/* Septum */}
    <line x1="139" y1="68" x2="139" y2="184" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />

    {/* Valves */}
    <line x1="80" y1="116" x2="112" y2="116" stroke="#fde047" strokeWidth="3" />
    <line x1="164" y1="116" x2="196" y2="116" stroke="#fde047" strokeWidth="3" />
    <text x="42" y="120" fill="#fde047" fontSize="8">Tricuspid</text>
    <text x="220" y="120" fill="#fde047" fontSize="8">Mitral</text>

    {/* Legend */}
    <circle cx="62" cy="200" r="4" fill="#38bdf8" />
    <text x="70" y="203" fill="#94a3b8" fontSize="8">Deoxygenated</text>
    <circle cx="155" cy="200" r="4" fill="#ef4444" />
    <text x="163" y="203" fill="#94a3b8" fontSize="8">Oxygenated</text>
  </svg>
);

const EcgWaveSvg = () => (
  <svg viewBox="0 0 280 175" className="w-full max-w-[260px] h-auto" aria-label="ECG Waveform Diagram">
    <text x="140" y="16" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
      Normal Sinus ECG Trace
    </text>
    {/* Grid */}
    <g stroke="#1e293b" strokeWidth="1">
      <line x1="25" y1="40" x2="260" y2="40" />
      <line x1="25" y1="70" x2="260" y2="70" />
      <line x1="25" y1="100" x2="260" y2="100" />
      <line x1="25" y1="130" x2="260" y2="130" />
    </g>
    {/* Baseline & ECG */}
    <path
      d="M 25 110 L 60 110 Q 72 95 84 110 L 106 110 L 114 120 L 126 38 L 138 134 L 146 110 L 178 110 Q 198 82 218 110 L 260 110"
      fill="none"
      stroke="#2dd4bf"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    {/* Wave Labels */}
    <text x="72" y="92" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">P</text>
    <text x="110" y="135" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="700">Q</text>
    <text x="126" y="31" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="700">R</text>
    <text x="142" y="148" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="700">S</text>
    <text x="198" y="84" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">T</text>
    <text x="140" y="166" textAnchor="middle" fill="#94a3b8" fontSize="8.5">Time (ms) · Isoelectric Baseline</text>
  </svg>
);

const AlveoliGasSvg = () => (
  <svg viewBox="0 0 280 190" className="w-full max-w-[260px] h-auto" aria-label="Alveolus and Capillary Gas Exchange Diagram">
    <text x="140" y="16" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
      Alveolar-Capillary Gas Exchange
    </text>
    {/* Bronchiole & Alveolar sac */}
    <path d="M 125 28 L 125 65 C 88 70, 75 115, 110 135 C 125 144, 155 144, 170 135 C 205 115, 192 70, 155 65 L 155 28" fill="#1e293b" stroke="#cbd5e1" strokeWidth="2.5" />
    <text x="140" y="96" textAnchor="middle" fill="#f1f5f9" fontSize="10" fontWeight="700">Alveolus</text>
    <text x="140" y="110" textAnchor="middle" fill="#7dd3fc" fontSize="9">High PO2 · Low PCO2</text>
    {/* Capillary below */}
    <path d="M 28 158 Q 140 165 252 158" fill="none" stroke="#ef4444" strokeWidth="14" strokeLinecap="round" opacity="0.85" />
    <path d="M 28 158 Q 95 162 140 162" fill="none" stroke="#38bdf8" strokeWidth="14" strokeLinecap="round" opacity="0.85" />
    <text x="58" y="161" textAnchor="middle" fill="#f8fafc" fontSize="8" fontWeight="700">Venous</text>
    <text x="220" y="161" textAnchor="middle" fill="#f8fafc" fontSize="8" fontWeight="700">Arterial</text>
    {/* Diffusion arrows */}
    <path d="M 122 126 L 122 148" stroke="#34d399" strokeWidth="2.5" />
    <polygon points="118,144 126,144 122,152" fill="#34d399" />
    <text x="108" y="142" fill="#34d399" fontSize="9" fontWeight="700">O2</text>

    <path d="M 158 150 L 158 128" stroke="#fbbf24" strokeWidth="2.5" />
    <polygon points="154,132 162,132 158,124" fill="#fbbf24" />
    <text x="166" y="142" fill="#fbbf24" fontSize="9" fontWeight="700">CO2</text>
    <text x="140" y="182" textAnchor="middle" fill="#94a3b8" fontSize="8.5">Pulmonary Capillary Bed</text>
  </svg>
);

const SpirometrySvg = () => (
  <svg viewBox="0 0 280 180" className="w-full max-w-[260px] h-auto" aria-label="Spirometry Lung Volumes Graph">
    <text x="140" y="16" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
      Spirometry Lung Volumes
    </text>
    <line x1="36" y1="30" x2="36" y2="152" stroke="#475569" strokeWidth="1.5" />
    <line x1="36" y1="152" x2="262" y2="152" stroke="#475569" strokeWidth="1.5" />
    {/* Tidal waves + deep breath */}
    <path
      d="M 42 104 Q 54 88 66 104 Q 78 120 90 104 Q 102 88 114 104 Q 126 120 138 104 L 156 42 L 182 132 Q 196 104 210 104 Q 222 88 234 104 Q 246 120 256 104"
      fill="none"
      stroke="#38bdf8"
      strokeWidth="2.5"
    />
    {/* Band markers */}
    <line x1="36" y1="42" x2="255" y2="42" stroke="#334155" strokeDasharray="3 3" />
    <line x1="36" y1="88" x2="255" y2="88" stroke="#334155" strokeDasharray="3 3" />
    <line x1="36" y1="118" x2="255" y2="118" stroke="#334155" strokeDasharray="3 3" />
    <line x1="36" y1="132" x2="255" y2="132" stroke="#334155" strokeDasharray="3 3" />
    <text x="195" y="65" fill="#7dd3fc" fontSize="9" fontWeight="600">IRV (Max Inhale)</text>
    <text x="58" y="79" fill="#2dd4bf" fontSize="9" fontWeight="700">TV (~500mL)</text>
    <text x="195" y="128" fill="#fbbf24" fontSize="8.5" fontWeight="600">ERV</text>
    <text x="145" y="145" fill="#94a3b8" fontSize="8.5">Residual Volume (RV)</text>
  </svg>
);

const SarcomereSvg = () => (
  <svg viewBox="0 0 280 175" className="w-full max-w-[260px] h-auto" aria-label="Muscle Sarcomere Structure">
    <text x="140" y="16" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
      Skeletal Muscle Sarcomere
    </text>
    {/* Z-discs */}
    <path d="M 40 42 L 45 55 L 40 68 L 45 81 L 40 94 L 45 107 L 40 120" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
    <path d="M 240 42 L 235 55 L 240 68 L 235 81 L 240 94 L 235 107 L 240 120" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
    <text x="42" y="135" textAnchor="middle" fill="#7dd3fc" fontSize="9" fontWeight="700">Z-Disc</text>
    <text x="238" y="135" textAnchor="middle" fill="#7dd3fc" fontSize="9" fontWeight="700">Z-Disc</text>

    {/* Thin filaments (Actin) */}
    <g stroke="#2dd4bf" strokeWidth="2.5">
      <line x1="43" y1="52" x2="112" y2="52" />
      <line x1="43" y1="74" x2="112" y2="74" />
      <line x1="43" y1="96" x2="112" y2="96" />
      <line x1="43" y1="116" x2="112" y2="116" />
      <line x1="168" y1="52" x2="237" y2="52" />
      <line x1="168" y1="74" x2="237" y2="74" />
      <line x1="168" y1="96" x2="237" y2="96" />
      <line x1="168" y1="116" x2="237" y2="116" />
    </g>

    {/* Thick filaments (Myosin) */}
    <g stroke="#f59e0b" strokeWidth="5" strokeLinecap="round">
      <line x1="88" y1="63" x2="192" y2="63" />
      <line x1="88" y1="85" x2="192" y2="85" />
      <line x1="88" y1="106" x2="192" y2="106" />
    </g>
    {/* M-line */}
    <line x1="140" y1="48" x2="140" y2="118" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 2" />
    <text x="140" y="38" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">M-Line</text>
    <text x="76" y="154" textAnchor="middle" fill="#2dd4bf" fontSize="9" fontWeight="600">Thin (Actin)</text>
    <text x="194" y="154" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="600">Thick (Myosin)</text>
  </svg>
);

const ActionPotentialSvg = () => (
  <svg viewBox="0 0 280 185" className="w-full max-w-[260px] h-auto" aria-label="Neuronal Action Potential Curve">
    <text x="140" y="16" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
      Neuronal Action Potential (mV)
    </text>
    {/* Axes */}
    <line x1="42" y1="28" x2="42" y2="152" stroke="#475569" strokeWidth="1.5" />
    <line x1="42" y1="152" x2="262" y2="152" stroke="#475569" strokeWidth="1.5" />
    {/* Reference lines */}
    <line x1="42" y1="120" x2="255" y2="120" stroke="#334155" strokeDasharray="3 3" />
    <line x1="42" y1="104" x2="255" y2="104" stroke="#64748b" strokeDasharray="4 3" />
    <text x="38" y="42" textAnchor="end" fill="#94a3b8" fontSize="8">+30</text>
    <text x="38" y="107" textAnchor="end" fill="#fbbf24" fontSize="8">-55</text>
    <text x="38" y="123" textAnchor="end" fill="#94a3b8" fontSize="8">-70</text>

    {/* Curve */}
    <path
      d="M 44 120 L 84 120 Q 100 118 106 104 L 128 38 Q 134 32 140 42 L 166 136 Q 178 142 198 120 L 256 120"
      fill="none"
      stroke="#38bdf8"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <text x="90" y="76" fill="#2dd4bf" fontSize="8.5" fontWeight="700">Depolarization</text>
    <text x="155" y="76" fill="#f87171" fontSize="8.5" fontWeight="700">Repolarization</text>
    <text x="180" y="148" fill="#a78bfa" fontSize="8">Hyperpolarization</text>
    <text x="220" y="100" fill="#fbbf24" fontSize="8">Threshold</text>
  </svg>
);

const MyelinatedNeuronSvg = () => (
  <svg viewBox="0 0 280 160" className="w-full max-w-[260px] h-auto" aria-label="Myelinated Neuron Structure">
    <text x="140" y="16" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
      Myelinated Motor Neuron
    </text>
    {/* Dendrites */}
    <g stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round">
      <line x1="56" y1="80" x2="32" y2="54" />
      <line x1="56" y1="80" x2="26" y2="80" />
      <line x1="56" y1="80" x2="34" y2="108" />
    </g>
    {/* Soma */}
    <circle cx="62" cy="80" r="18" fill="#0369a1" stroke="#38bdf8" strokeWidth="2" />
    <circle cx="62" cy="80" r="6" fill="#bae6fd" />
    {/* Axon */}
    <line x1="80" y1="80" x2="232" y2="80" stroke="#cbd5e1" strokeWidth="4" />
    {/* Myelin sheaths */}
    <rect x="92" y="70" width="32" height="20" rx="8" fill="#f59e0b" stroke="#fde68a" strokeWidth="1.5" />
    <rect x="136" y="70" width="32" height="20" rx="8" fill="#f59e0b" stroke="#fde68a" strokeWidth="1.5" />
    <rect x="180" y="70" width="32" height="20" rx="8" fill="#f59e0b" stroke="#fde68a" strokeWidth="1.5" />
    {/* Terminals */}
    <g stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round">
      <line x1="232" y1="80" x2="254" y2="64" />
      <line x1="232" y1="80" x2="254" y2="96" />
    </g>
    <text x="62" y="114" textAnchor="middle" fill="#7dd3fc" fontSize="8.5">Soma</text>
    <text x="152" y="60" textAnchor="middle" fill="#fde68a" fontSize="8.5">Myelin Sheath</text>
    <text x="130" y="114" textAnchor="middle" fill="#2dd4bf" fontSize="8.5" fontWeight="700">Gap (Node)</text>
    <line x1="130" y1="84" x2="130" y2="104" stroke="#2dd4bf" strokeWidth="1.5" strokeDasharray="2 2" />
  </svg>
);

const BrainLobesSvg = () => (
  <svg viewBox="0 0 280 185" className="w-full max-w-[260px] h-auto" aria-label="Cerebral Lobes and Cerebellum Diagram">
    <text x="140" y="16" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
      Brain Lobes &amp; Cerebellum
    </text>
    {/* Frontal */}
    <path d="M 65 98 C 58 62, 88 38, 134 40 L 134 94 Z" fill="#1e40af" stroke="#60a5fa" strokeWidth="2" />
    <text x="98" y="72" textAnchor="middle" fill="#dbeafe" fontSize="9.5" fontWeight="700">Frontal</text>
    {/* Parietal */}
    <path d="M 134 40 C 175 38, 206 54, 212 86 L 134 86 Z" fill="#0f766e" stroke="#2dd4bf" strokeWidth="2" />
    <text x="172" y="68" textAnchor="middle" fill="#ccfbf1" fontSize="9.5" fontWeight="700">Parietal</text>
    {/* Temporal */}
    <path d="M 96 96 L 182 88 L 186 122 C 150 132, 102 126, 96 96 Z" fill="#7c2d12" stroke="#fb923c" strokeWidth="2" />
    <text x="142" y="110" textAnchor="middle" fill="#ffedd5" fontSize="9.5" fontWeight="700">Temporal</text>
    {/* Occipital */}
    <path d="M 184 86 L 214 86 C 224 102, 218 124, 186 122 Z" fill="#581c87" stroke="#c084fc" strokeWidth="2" />
    <text x="202" y="108" textAnchor="middle" fill="#f3e8ff" fontSize="8.5" fontWeight="700">Occip.</text>
    {/* Cerebellum */}
    <path d="M 162 126 Q 198 122 202 146 Q 180 162 156 144 Z" fill="#991b1b" stroke="#f87171" strokeWidth="2" />
    <text x="182" y="144" textAnchor="middle" fill="#fee2e2" fontSize="8.5" fontWeight="700">Cereb.</text>
    {/* Brainstem */}
    <path d="M 134 126 L 152 126 L 154 166 L 136 166 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
    <text x="115" y="156" fill="#94a3b8" fontSize="8">Brainstem</text>
  </svg>
);

const NephronLoopSvg = () => (
  <svg viewBox="0 0 280 195" className="w-full max-w-[260px] h-auto" aria-label="Renal Nephron Diagram">
    <text x="140" y="16" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
      Nephron Filtration &amp; Tubular System
    </text>
    {/* Bowman's Capsule & Glomerulus */}
    <path d="M 55 48 C 36 48, 36 86, 55 86 C 68 86, 72 74, 72 67 C 72 60, 68 48, 55 48 Z" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.5" />
    <circle cx="54" cy="67" r="9" fill="#ef4444" stroke="#fca5a5" strokeWidth="1.5" />
    <text x="54" y="38" textAnchor="middle" fill="#fde68a" fontSize="8.5" fontWeight="700">Glomerulus</text>

    {/* PCT -> Loop of Henle -> DCT -> Collecting Duct */}
    <path
      d="M 72 67 C 88 55, 102 78, 114 67 L 114 156 Q 130 174 146 156 L 146 67 C 160 55, 174 78, 188 67 L 208 67 L 208 164"
      fill="none"
      stroke="#38bdf8"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <text x="96" y="54" textAnchor="middle" fill="#7dd3fc" fontSize="8.5">PCT</text>
    <text x="130" y="182" textAnchor="middle" fill="#2dd4bf" fontSize="9" fontWeight="700">Loop of Henle</text>
    <text x="172" y="54" textAnchor="middle" fill="#7dd3fc" fontSize="8.5">DCT</text>
    <text x="236" y="114" textAnchor="middle" fill="#a78bfa" fontSize="8.5" fontWeight="700">Collecting</text>
    <text x="236" y="125" textAnchor="middle" fill="#a78bfa" fontSize="8.5" fontWeight="700">Duct</text>
  </svg>
);

const CellCycleSvg = () => (
  <svg viewBox="0 0 280 190" className="w-full max-w-[260px] h-auto" aria-label="Eukaryotic Cell Cycle Phases Diagram">
    <text x="140" y="16" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
      Eukaryotic Cell Cycle &amp; Checkpoints
    </text>
    {/* Ring */}
    <circle cx="140" cy="102" r="56" fill="none" stroke="#1e293b" strokeWidth="18" />
    {/* G1 arc */}
    <path d="M 140 46 A 56 56 0 0 1 196 102" fill="none" stroke="#38bdf8" strokeWidth="18" />
    {/* S arc */}
    <path d="M 196 102 A 56 56 0 0 1 112 150" fill="none" stroke="#14b8a6" strokeWidth="18" />
    {/* G2 arc */}
    <path d="M 112 150 A 56 56 0 0 1 92 72" fill="none" stroke="#f59e0b" strokeWidth="18" />
    {/* M arc */}
    <path d="M 92 72 A 56 56 0 0 1 140 46" fill="none" stroke="#ef4444" strokeWidth="18" />

    <text x="184" y="62" fill="#7dd3fc" fontSize="9.5" fontWeight="700">G1 (Growth)</text>
    <text x="176" y="156" fill="#2dd4bf" fontSize="9.5" fontWeight="700">S (DNA Rep.)</text>
    <text x="58" y="126" fill="#fbbf24" fontSize="9.5" fontWeight="700">G2</text>
    <text x="90" y="42" fill="#fca5a5" fontSize="9.5" fontWeight="700">M (Mitosis)</text>

    {/* Checkpoint marker */}
    <circle cx="196" cy="102" r="5" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
    <text x="234" y="105" textAnchor="middle" fill="#fde047" fontSize="8">G1/S Check</text>
    <text x="140" y="105" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="600">Interphase</text>
  </svg>
);
