import { QuizQuestion } from '../types/game';

export const QUESTION_BANK: QuizQuestion[] = [
  // CARDIOVASCULAR (4 questions)
  {
    id: 'cv-1',
    system: 'Cardiovascular',
    question:
      'Which chamber of the human heart pumps oxygenated blood directly into the aorta for systemic circulation?',
    options: [
      'Right Atrium',
      'Right Ventricle',
      'Left Atrium',
      'Left Ventricle',
    ],
    correctIndex: 3,
    explanation:
      'The muscular Left Ventricle generates high pressure to eject oxygenated blood through the aortic valve into the aorta.',
    diagramId: 'heart-chambers',
  },
  {
    id: 'cv-2',
    system: 'Cardiovascular',
    question:
      'On a standard electrocardiogram (ECG), what does the QRS complex primarily represent?',
    options: [
      'Atrial depolarization',
      'Ventricular depolarization',
      'Ventricular repolarization',
      'Atrial repolarization',
    ],
    correctIndex: 1,
    explanation:
      'The sharp QRS spike reflects rapid electrical depolarization spreading across both ventricles prior to contraction.',
    diagramId: 'ecg-wave',
  },
  {
    id: 'cv-3',
    system: 'Cardiovascular',
    question:
      'Which heart valve prevents backflow of blood from the Left Ventricle into the Left Atrium during systole?',
    options: [
      'Tricuspid valve',
      'Pulmonary valve',
      'Mitral (bicuspid) valve',
      'Aortic valve',
    ],
    correctIndex: 2,
    explanation:
      'The mitral (bicuspid) valve guards the left atrioventricular opening, closing tightly when the left ventricle contracts.',
    diagramId: 'heart-chambers',
  },
  {
    id: 'cv-4',
    system: 'Cardiovascular',
    question:
      'Which blood vessels carry deoxygenated blood from the Right Ventricle toward the lungs?',
    options: [
      'Pulmonary arteries',
      'Pulmonary veins',
      'Superior vena cava',
      'Coronary arteries',
    ],
    correctIndex: 0,
    explanation:
      'Pulmonary arteries carry deoxygenated blood from the right ventricle to the alveolar capillaries.',
    diagramId: 'heart-chambers',
  },

  // RESPIRATORY (4 questions)
  {
    id: 'resp-1',
    system: 'Respiratory',
    question:
      'Where in the respiratory tract does gas exchange (O2 uptake and CO2 removal) primarily occur?',
    options: [
      'Trachea',
      'Primary bronchi',
      'Alveoli',
      'Nasopharynx',
    ],
    correctIndex: 2,
    explanation:
      'Thin-walled alveoli wrapped in pulmonary capillaries create an ultra-short diffusion barrier for O2 and CO2 exchange.',
    diagramId: 'alveoli-gas',
  },
  {
    id: 'resp-2',
    system: 'Respiratory',
    question:
      'Which respiratory volume represents the air inspired or expired during a single quiet, relaxed breath?',
    options: [
      'Residual Volume (RV)',
      'Tidal Volume (TV)',
      'Inspiratory Reserve Volume (IRV)',
      'Vital Capacity (VC)',
    ],
    correctIndex: 1,
    explanation:
      'Tidal Volume (~500 mL in adults) is the normal volume moved in and out during effortless breathing at rest.',
    diagramId: 'spirometry',
  },
  {
    id: 'resp-3',
    system: 'Respiratory',
    question:
      'What happens to the dome-shaped diaphragm muscle during normal inhalation?',
    options: [
      'It relaxes and domes upward',
      'It contracts and flattens downward',
      'It narrows the trachea',
      'It closes the glottis',
    ],
    correctIndex: 1,
    explanation:
      'Diaphragm contraction pulls its central dome downward, expanding thoracic volume and dropping alveolar pressure.',
  },
  {
    id: 'resp-4',
    system: 'Respiratory',
    question:
      'What is the main physiological role of pulmonary surfactant secreted by Type II alveolar cells?',
    options: [
      'Increases mucus viscosity',
      'Reduces surface tension inside alveoli',
      'Transports oxygen inside plasma',
      'Constricts bronchial smooth muscle',
    ],
    correctIndex: 1,
    explanation:
      'Surfactant lowers alveolar surface tension, preventing small alveoli from collapsing during exhalation.',
    diagramId: 'alveoli-gas',
  },

  // MUSCULOSKELETAL (3 questions)
  {
    id: 'msk-1',
    system: 'Musculoskeletal',
    question:
      'In a skeletal muscle sarcomere, which two proteins slide past each other to generate contraction?',
    options: [
      'Collagen and Elastin',
      'Actin and Myosin',
      'Keratin and Fibrin',
      'Tubulin and Dynein',
    ],
    correctIndex: 1,
    explanation:
      'Myosin heads bind to actin filaments and pull them inward toward the M-line, shortening the sarcomere.',
    diagramId: 'sarcomere',
  },
  {
    id: 'msk-2',
    system: 'Musculoskeletal',
    question:
      'Which ion binds to troponin on thin filaments to expose myosin-binding sites during muscle contraction?',
    options: [
      'Sodium (Na+)',
      'Potassium (K+)',
      'Calcium (Ca2+)',
      'Chloride (Cl-)',
    ],
    correctIndex: 2,
    explanation:
      'Sarcoplasmic reticulum release of Ca2+ shifts tropomyosin via troponin, allowing actin-myosin cross-bridge cycling.',
    diagramId: 'sarcomere',
  },
  {
    id: 'msk-3',
    system: 'Musculoskeletal',
    question:
      'In a sarcomere, which structural boundary marks the outer borders of one single sarcomere unit?',
    options: [
      'H-zone',
      'M-line',
      'Z-discs (Z-lines)',
      'A-band',
    ],
    correctIndex: 2,
    explanation:
      'Each sarcomere extends from one Z-disc to the next Z-disc; during contraction, the Z-discs are pulled closer together.',
    diagramId: 'sarcomere',
  },

  // NEUROLOGY (4 questions)
  {
    id: 'neuro-1',
    system: 'Neurology',
    question:
      'During the rising depolarization phase of a neuronal action potential, which voltage-gated channels open rapidly?',
    options: [
      'Voltage-gated K+ channels',
      'Voltage-gated Na+ channels',
      'Leak Cl- channels',
      'ATP-sensitive Mg2+ channels',
    ],
    correctIndex: 1,
    explanation:
      'Rapid opening of voltage-gated Na+ channels causes Na+ influx, driving membrane potential from -70 mV toward +30 mV.',
    diagramId: 'action-potential',
  },
  {
    id: 'neuro-2',
    system: 'Neurology',
    question:
      'What are the unmyelinated gaps along an axon where action potentials regenerate during saltatory conduction?',
    options: [
      'Synaptic clefts',
      'Nodes of Ranvier',
      'Dendritic spines',
      'Axon hillocks',
    ],
    correctIndex: 1,
    explanation:
      'High-density Na+ channels cluster at the Nodes of Ranvier, letting impulses leap rapidly from node to node.',
    diagramId: 'myelinated-neuron',
  },
  {
    id: 'neuro-3',
    system: 'Neurology',
    question:
      'Which lobe of the cerebral cortex is primarily responsible for processing visual information?',
    options: [
      'Frontal lobe',
      'Parietal lobe',
      'Temporal lobe',
      'Occipital lobe',
    ],
    correctIndex: 3,
    explanation:
      'The posterior Occipital lobe houses the primary visual cortex, decoding signals relayed from the retina.',
    diagramId: 'brain-lobes',
  },
  {
    id: 'neuro-4',
    system: 'Neurology',
    question:
      'Which posterior brain structure coordinates balance, posture, and smooth motor precision?',
    options: [
      'Cerebellum',
      'Hypothalamus',
      'Corpus callosum',
      'Hippocampus',
    ],
    correctIndex: 0,
    explanation:
      'The Cerebellum integrates sensory feedback with motor commands to fine-tune posture, gait, and coordinated movement.',
    diagramId: 'brain-lobes',
  },

  // RENAL (3 questions)
  {
    id: 'renal-1',
    system: 'Renal',
    question:
      'Which capillary tuft inside Bowman’s capsule performs initial blood plasma filtration in the nephron?',
    options: [
      'Vasa recta',
      'Glomerulus',
      'Loop of Henle',
      'Collecting duct',
    ],
    correctIndex: 1,
    explanation:
      'High hydrostatic pressure inside the Glomerulus forces water and small solutes across the filtration membrane.',
    diagramId: 'nephron-loop',
  },
  {
    id: 'renal-2',
    system: 'Renal',
    question:
      'Which segment of the nephron establishes the medullary osmotic gradient via countercurrent multiplication?',
    options: [
      'Proximal Convoluted Tubule',
      'Loop of Henle',
      'Bowman’s Capsule',
      'Renal Pelvis',
    ],
    correctIndex: 1,
    explanation:
      'The descending and ascending limbs of the Loop of Henle concentrate interstitial fluid in the renal medulla.',
    diagramId: 'nephron-loop',
  },
  {
    id: 'renal-3',
    system: 'Renal',
    question:
      'Antidiuretic Hormone (ADH) increases water reabsorption primarily by inserting aquaporin channels into which structure?',
    options: [
      'Collecting duct',
      'Glomerular capillaries',
      'Proximal tubule brush border',
      'Afferent arteriole',
    ],
    correctIndex: 0,
    explanation:
      'ADH stimulates aquaporin-2 insertion in principal cells of the collecting duct, conserving body water.',
    diagramId: 'nephron-loop',
  },

  // CELLULAR & ONCOLOGY (3 questions for Biopsy Quiz Nodes & general pool)
  {
    id: 'onc-1',
    system: 'Cellular & Oncology',
    question:
      'During which phase of the eukaryotic cell cycle is nuclear DNA replicated prior to mitosis?',
    options: [
      'G1 (Gap 1) phase',
      'S (Synthesis) phase',
      'G2 (Gap 2) phase',
      'M (Mitosis) phase',
    ],
    correctIndex: 1,
    explanation:
      'During S phase, the cell duplicates its entire genome so each daughter cell inherits a complete chromosome set.',
    diagramId: 'cell-cycle',
  },
  {
    id: 'onc-2',
    system: 'Cellular & Oncology',
    question:
      'Which tumor suppressor protein is known as the "guardian of the genome" for arresting damaged cells at the G1/S checkpoint?',
    options: [
      'Hemoglobin',
      'p53',
      'Albumin',
      'Myoglobin',
    ],
    correctIndex: 1,
    explanation:
      'p53 halts cell cycle progression upon DNA damage, triggering repair or programmed apoptosis to prevent malignant growth.',
    diagramId: 'cell-cycle',
  },
  {
    id: 'onc-3',
    system: 'Cellular & Oncology',
    question:
      'What process allows solid tumors to stimulate new blood vessel sprouting to supply oxygen and nutrients?',
    options: [
      'Angiogenesis',
      'Osmosis',
      'Phagocytosis',
      'Erythropoiesis',
    ],
    correctIndex: 0,
    explanation:
      'Tumors secrete VEGF to drive angiogenesis—building new capillary networks that feed rapid tumor expansion.',
    diagramId: 'cell-cycle',
  },
];
