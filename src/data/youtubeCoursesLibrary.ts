export type CourseDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface YouTubeCourseLesson {
  id: string;
  chapterNumber: number;
  title: string;
  topicSummary: string;
  videoId: string;
  channelName: string;
  watchUrl: string;
  thumbnailUrl: string;
}

export interface YouTubeCourse {
  id: string;
  slug: string;
  title: string;
  subject: string;
  description: string;
  difficulty: CourseDifficulty;
  language: string;
  primaryChannel: string;
  thumbnailUrl: string;
  verifiedDate: string;
  lessons: YouTubeCourseLesson[];
}

export const COURSE_PROGRESS_STORAGE_KEY = 'bionexa_course_progress_v1';

export const YOUTUBE_COURSE_SUBJECTS = [
  'Biotechnology Fundamentals',
  'Molecular Biology',
  'Genetics',
  'Microbiology',
  'Genetic Engineering',
  'Bioinformatics',
  'Immunology',
  'Cell Biology',
  'Biochemistry',
  'Industrial Biotechnology',
  'Plant Biotechnology',
  'Medical Biotechnology',
  'Protein Chemistry',
  'Genomics',
  'Proteomics',
] as const;

function makeLesson(
  courseSlug: string,
  chapterNumber: number,
  title: string,
  topicSummary: string,
  videoId: string,
  channelName: string
): YouTubeCourseLesson {
  return {
    id: `${courseSlug}-ch-${chapterNumber}`,
    chapterNumber,
    title,
    topicSummary,
    videoId,
    channelName,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}

export const YOUTUBE_COURSES_LIBRARY: YouTubeCourse[] = [
  {
    id: 'yt-course-01',
    slug: 'biotechnology-fundamentals',
    title: 'Biotechnology Fundamentals',
    subject: 'Biotechnology Fundamentals',
    description:
      'Core laboratory principles of modern biotechnology including genetic modification, Polymerase Chain Reaction (PCR), and gel electrophoresis workflows.',
    difficulty: 'Beginner',
    language: 'English',
    primaryChannel: 'Professor Dave Explains & Amoeba Sisters',
    thumbnailUrl: 'https://i.ytimg.com/vi/OVf_ASEGuns/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'biotechnology-fundamentals',
        1,
        'Biotechnology: Genetic Modification, Cloning, Stem Cells & Beyond',
        'Overview of foundational biotechnology methods, recombinant DNA applications, and ethical scope.',
        'OVf_ASEGuns',
        'Professor Dave Explains'
      ),
      makeLesson(
        'biotechnology-fundamentals',
        2,
        'PCR (Polymerase Chain Reaction)',
        'Step-by-step denaturation, annealing, and extension thermal cycling for DNA amplification.',
        'a5jmdh9AnS4',
        'Amoeba Sisters'
      ),
      makeLesson(
        'biotechnology-fundamentals',
        3,
        'Gel Electrophoresis',
        'Separating and visualizing DNA fragments by size using agarose gels and molecular ladders.',
        'ZDZUAleWX78',
        'Amoeba Sisters'
      ),
    ],
  },
  {
    id: 'yt-course-02',
    slug: 'molecular-biology',
    title: 'Molecular Biology',
    subject: 'Molecular Biology',
    description:
      'Central dogma of molecular biology: semi-conservative DNA replication, transcription, translation, and prokaryotic/eukaryotic gene regulation.',
    difficulty: 'Beginner',
    language: 'English',
    primaryChannel: 'Amoeba Sisters',
    thumbnailUrl: 'https://i.ytimg.com/vi/Qqe4thU-os8/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'molecular-biology',
        1,
        'DNA Replication (Updated)',
        'Helicase, DNA polymerase, primase, ligase, and leading vs. lagging strand synthesis.',
        'Qqe4thU-os8',
        'Amoeba Sisters'
      ),
      makeLesson(
        'molecular-biology',
        2,
        'Protein Synthesis: Transcription and Translation',
        'RNA polymerase, mRNA processing, codons, tRNA anticodons, and ribosomal peptide synthesis.',
        'oefAI2x2CQM',
        'Amoeba Sisters'
      ),
      makeLesson(
        'molecular-biology',
        3,
        'Gene Expression and Regulation',
        'How cells control gene activity through transcription factors, enhancers, and operons.',
        'ebIpkw3XapE',
        'Amoeba Sisters'
      ),
    ],
  },
  {
    id: 'yt-course-03',
    slug: 'genetics',
    title: 'Genetics',
    subject: 'Genetics',
    description:
      'Classical Mendelian inheritance patterns, Punnett square problem-solving, and molecular classification of chromosomal and point mutations.',
    difficulty: 'Beginner',
    language: 'English',
    primaryChannel: 'Bozeman Science & Amoeba Sisters',
    thumbnailUrl: 'https://i.ytimg.com/vi/NWqgZUnJdAY/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'genetics',
        1,
        'Mendelian Genetics',
        'Law of segregation, independent assortment, dominance, and genetic probability.',
        'NWqgZUnJdAY',
        'Bozeman Science'
      ),
      makeLesson(
        'genetics',
        2,
        'Monohybrids and Punnett Squares',
        'Genotype vs. phenotype ratios and structured monohybrid cross predictions.',
        'i-0rSv6oxSY',
        'Amoeba Sisters'
      ),
      makeLesson(
        'genetics',
        3,
        'Mutations (Updated)',
        'Substitutions, insertions, deletions, frameshifts, and chromosomal rearrangements.',
        'vl6Vlf2thvI',
        'Amoeba Sisters'
      ),
    ],
  },
  {
    id: 'yt-course-04',
    slug: 'microbiology',
    title: 'Microbiology',
    subject: 'Microbiology',
    description:
      'Introduction to microbial diversity, prokaryotic bacterial physiology, viral replication cycles, and laboratory significance of microorganisms.',
    difficulty: 'Beginner',
    language: 'English',
    primaryChannel: 'Professor Dave Explains & Amoeba Sisters',
    thumbnailUrl: 'https://i.ytimg.com/vi/ycO-oWYvaQI/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'microbiology',
        1,
        'Introduction to the Microbial World',
        'Historical milestones, microbial taxonomy, and ecological roles across health and industry.',
        'ycO-oWYvaQI',
        'Professor Dave Explains'
      ),
      makeLesson(
        'microbiology',
        2,
        'Bacteria (Updated)',
        'Bacterial cell wall structure, binary fission, conjugation, plasmids, and antibiotic resistance.',
        'ORB866QSGv8',
        'Amoeba Sisters'
      ),
      makeLesson(
        'microbiology',
        3,
        'Viruses (Updated)',
        'Capsid architecture, lytic and lysogenic life cycles, and bacteriophage applications.',
        '8FqlTslU22s',
        'Amoeba Sisters'
      ),
    ],
  },
  {
    id: 'yt-course-05',
    slug: 'genetic-engineering',
    title: 'Genetic Engineering',
    subject: 'Genetic Engineering',
    description:
      'Precision genome editing with CRISPR-Cas9, molecular DNA cloning with plasmids and restriction enzymes, and applied genetic engineering systems.',
    difficulty: 'Intermediate',
    language: 'English',
    primaryChannel: "Professor Dave Explains, Shomu's Biology & CrashCourse",
    thumbnailUrl: 'https://i.ytimg.com/vi/IiPL5HgPehs/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'genetic-engineering',
        1,
        'CRISPR-Cas9 Genome Editing Technology',
        'Guide RNA design, PAM motifs, Cas9 double-strand cleavage, NHEJ, and HDR repair.',
        'IiPL5HgPehs',
        'Professor Dave Explains'
      ),
      makeLesson(
        'genetic-engineering',
        2,
        'DNA Cloning & Recombinant Vector Strategy',
        'Restriction digestion, plasmid ligation, bacterial transformation, and colony screening.',
        'MIfDx417SDs',
        "Shomu's Biology"
      ),
      makeLesson(
        'genetic-engineering',
        3,
        'Changing the Blueprints of Life — Genetic Engineering',
        'Engineering perspectives on selective breeding, optogenetics, and modern genome modification.',
        'FY_ZUEKWhBc',
        'CrashCourse'
      ),
    ],
  },
  {
    id: 'yt-course-06',
    slug: 'bioinformatics',
    title: 'Bioinformatics',
    subject: 'Bioinformatics',
    description:
      'Computational biology foundations covering biological sequence databases, NCBI BLAST sequence alignment workflows, and molecular phylogenetics.',
    difficulty: 'Intermediate',
    language: 'English',
    primaryChannel: 'METUOpenCourseWare, Science Buddies & Bozeman Science',
    thumbnailUrl: 'https://i.ytimg.com/vi/eZfyWdHnzR0/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'bioinformatics',
        1,
        'Introduction to Bioinformatics — University Lecture',
        'Core computational problems in sequence analysis, biological databases, and algorithmic modeling.',
        'eZfyWdHnzR0',
        'METUOpenCourseWare'
      ),
      makeLesson(
        'bioinformatics',
        2,
        'How to Use BLAST for DNA & Protein Sequence Alignment',
        'Practical walkthrough of NCBI BLASTn/BLASTp queries, E-values, and percent identity interpretation.',
        'WRKQGwh_Mw0',
        'Science Buddies'
      ),
      makeLesson(
        'bioinformatics',
        3,
        'Phylogenetics & Evolutionary Tree Construction',
        'Building and reading cladograms and phylogenetic trees from molecular sequence homology.',
        'fQwI90bkJl4',
        'Bozeman Science'
      ),
    ],
  },
  {
    id: 'yt-course-07',
    slug: 'immunology',
    title: 'Immunology',
    subject: 'Immunology',
    description:
      'Innate and adaptive immune defense mechanisms, antigen-antibody interactions, and diagnostic immunoassays including ELISA.',
    difficulty: 'Intermediate',
    language: 'English',
    primaryChannel: "Amoeba Sisters, Professor Dave Explains & Henrik's Lab",
    thumbnailUrl: 'https://i.ytimg.com/vi/fSEFXl2XQpc/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'immunology',
        1,
        'Immune System Overview',
        'Barriers, leukocytes, humoral vs. cell-mediated immunity, and immunological memory.',
        'fSEFXl2XQpc',
        'Amoeba Sisters'
      ),
      makeLesson(
        'immunology',
        2,
        'Introduction to Innate Immunity',
        'Pattern recognition receptors, macrophages, neutrophils, complement cascade, and inflammation.',
        'sNIcR1PAGIk',
        'Professor Dave Explains'
      ),
      makeLesson(
        'immunology',
        3,
        'ELISA (Enzyme-Linked Immunosorbent Assay)',
        'Direct, indirect, sandwich, and competitive ELISA protocols used in clinical and research labs.',
        'ERk0hwqhyDw',
        "Henrik's Lab"
      ),
    ],
  },
  {
    id: 'yt-course-08',
    slug: 'cell-biology',
    title: 'Cell Biology',
    subject: 'Cell Biology',
    description:
      'Eukaryotic and prokaryotic cell architecture, organelle specialization, mitotic cell division, and passive/active membrane transport.',
    difficulty: 'Beginner',
    language: 'English',
    primaryChannel: 'Amoeba Sisters',
    thumbnailUrl: 'https://i.ytimg.com/vi/8IlzKri08kk/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'cell-biology',
        1,
        'Introduction to Cells: The Grand Cell Tour',
        'Cell theory, organelle structure-function relationships, and eukaryotic vs. prokaryotic systems.',
        '8IlzKri08kk',
        'Amoeba Sisters'
      ),
      makeLesson(
        'cell-biology',
        2,
        'Mitosis & Cell Division',
        'Prophase, metaphase, anaphase, telophase, cytokinesis, and cell-cycle checkpoint fidelity.',
        'ShEzlXZPpPM',
        'Amoeba Sisters'
      ),
      makeLesson(
        'cell-biology',
        3,
        'Cell Membrane & Transport',
        'Phospholipid bilayer dynamics, diffusion, osmosis, facilitated transport, and ATP-driven pumps.',
        'Ptmlvtei8hw',
        'Amoeba Sisters'
      ),
    ],
  },
  {
    id: 'yt-course-09',
    slug: 'biochemistry',
    title: 'Biochemistry',
    subject: 'Biochemistry',
    description:
      'Structure and function of biological macromolecules, enzymatic catalysis, and metabolic bioenergetics through glycolysis, Krebs cycle, and oxidative phosphorylation.',
    difficulty: 'Beginner',
    language: 'English',
    primaryChannel: 'Amoeba Sisters',
    thumbnailUrl: 'https://i.ytimg.com/vi/1Dx7LDwINLU/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'biochemistry',
        1,
        'Biomolecules (Carbohydrates, Lipids, Proteins, Nucleic Acids)',
        'Monomer building blocks, polymer chemistry, and biological roles of core macromolecules.',
        '1Dx7LDwINLU',
        'Amoeba Sisters'
      ),
      makeLesson(
        'biochemistry',
        2,
        'Enzymes & Catalytic Mechanisms',
        'Active sites, induced fit, activation energy lowering, cofactors, and pH/temperature effects.',
        'qgVFkRn8f10',
        'Amoeba Sisters'
      ),
      makeLesson(
        'biochemistry',
        3,
        'Cellular Respiration & Bioenergetics',
        'ATP synthesis pathways across glycolysis, citric acid cycle, and electron transport chain.',
        'eJ9Zjc-jdys',
        'Amoeba Sisters'
      ),
    ],
  },
  {
    id: 'yt-course-10',
    slug: 'industrial-biotechnology',
    title: 'Industrial Biotechnology',
    subject: 'Industrial Biotechnology',
    description:
      'Bioprocess engineering fundamentals, industrial bioreactors vs. fermenters, upstream microbial cultivation, and NPTEL bioprocess downstream principles.',
    difficulty: 'Intermediate',
    language: 'English',
    primaryChannel: "NPTEL (IIT) & Shomu's Biology",
    thumbnailUrl: 'https://i.ytimg.com/vi/jDR95W_oyXM/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'industrial-biotechnology',
        1,
        'Introduction to Industrial Bioprocessing (NPTEL Lecture)',
        'Academic overview of industrial biotechnology, microbial fermentation workflows, and scale-up.',
        'jDR95W_oyXM',
        'nptelhrd'
      ),
      makeLesson(
        'industrial-biotechnology',
        2,
        'Bioreactor vs. Fermenter Architecture',
        'Key design components, aeration, agitation, sterilization, and process control parameters.',
        'yLxzk0RNFl4',
        "Shomu's Biology"
      ),
      makeLesson(
        'industrial-biotechnology',
        3,
        'Industrial Biotechnology Applications Overview',
        'Bio-based chemicals, industrial enzymes, biofuels, and sustainable biomanufacturing.',
        '2CqjfuTu4K0',
        'Industrial Biotechnology'
      ),
    ],
  },
  {
    id: 'yt-course-11',
    slug: 'plant-biotechnology',
    title: 'Plant Biotechnology',
    subject: 'Plant Biotechnology',
    description:
      'Plant tissue culture and totipotency, Agrobacterium tumefaciens Ti-plasmid transformation vectors, and transgenic crop engineering such as Bt Cotton.',
    difficulty: 'Intermediate',
    language: 'English',
    primaryChannel: 'Animated biology With arpan, Dr Sachin Kapur & BioMed GPS',
    thumbnailUrl: 'https://i.ytimg.com/vi/dFrx-t5J0PA/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'plant-biotechnology',
        1,
        'Plant Tissue Culture Overview',
        'Callus induction, micropropagation, MS media composition, auxin/cytokinin balance, and somatic embryogenesis.',
        'dFrx-t5J0PA',
        'Animated biology With arpan'
      ),
      makeLesson(
        'plant-biotechnology',
        2,
        'Agrobacterium tumefaciens & Ti-Plasmid Plant Vectors',
        'T-DNA transfer mechanism, vir genes, crown gall biology, and disarmed vector engineering.',
        '-0IhOsT0vUE',
        'Dr Sachin Kapur'
      ),
      makeLesson(
        'plant-biotechnology',
        3,
        'Transgenic Plants & Bt Cotton Mechanism',
        'Bacillus thuringiensis cry gene expression, insect resistance mechanism, and agricultural impact.',
        'WvtSxhLs9Hw',
        'BioMed GPS'
      ),
    ],
  },
  {
    id: 'yt-course-12',
    slug: 'medical-biotechnology',
    title: 'Medical Biotechnology',
    subject: 'Medical Biotechnology',
    description:
      'Biopharmaceutical and therapeutic platforms: hybridoma monoclonal antibody production, clinical gene therapy vectors, and mRNA vaccine biotechnology.',
    difficulty: 'Intermediate',
    language: 'English',
    primaryChannel: "Henrik's Lab, Professor Dave Explains & Simply Explained",
    thumbnailUrl: 'https://i.ytimg.com/vi/CNPwxbeP7B8/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'medical-biotechnology',
        1,
        'Hybridoma Technology for Monoclonal Antibodies',
        'B-cell myeloma fusion, HAT medium selection, clonal screening, and therapeutic mAb applications.',
        'CNPwxbeP7B8',
        "Henrik's Lab"
      ),
      makeLesson(
        'medical-biotechnology',
        2,
        'Gene Therapy Principles & Viral Vectors',
        'Ex vivo vs. in vivo gene delivery, AAV/lentiviral vectors, and monogenic disease correction.',
        '19fSG4Skvws',
        'Professor Dave Explains'
      ),
      makeLesson(
        'medical-biotechnology',
        3,
        'How mRNA Vaccines Work',
        'Lipid nanoparticle encapsulation, cellular mRNA translation, antigen presentation, and safety mechanisms.',
        'WOvvyqJ-vwo',
        'Simply Explained'
      ),
    ],
  },
  {
    id: 'yt-course-13',
    slug: 'protein-chemistry',
    title: 'Protein Chemistry',
    subject: 'Protein Chemistry',
    description:
      'Amino acid chemistry, hierarchical protein structure and folding thermodynamics, and quantitative Michaelis-Menten enzyme kinetics.',
    difficulty: 'Advanced',
    language: 'English',
    primaryChannel: 'Amoeba Sisters, Professor Dave Explains & PremedHQ',
    thumbnailUrl: 'https://i.ytimg.com/vi/hok2hyED9go/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'protein-chemistry',
        1,
        'Protein Structure and Folding',
        'Primary, secondary (alpha-helix, beta-sheet), tertiary, and quaternary folding plus denaturation.',
        'hok2hyED9go',
        'Amoeba Sisters'
      ),
      makeLesson(
        'protein-chemistry',
        2,
        'Amino Acids & Peptide Chemistry',
        'Side-chain polarity, acid-base ionization (pKa), zwitterions, and peptide bond geometry.',
        'J6R8zDAl_vw',
        'Professor Dave Explains'
      ),
      makeLesson(
        'protein-chemistry',
        3,
        'Enzyme Kinetics: Michaelis-Menten, Vmax & Km',
        'Reaction velocity curves, substrate affinity interpretation, and competitive vs. non-competitive inhibition.',
        'kmyR1cYxRL4',
        'PremedHQ Science Academy'
      ),
    ],
  },
  {
    id: 'yt-course-14',
    slug: 'genomics',
    title: 'Genomics',
    subject: 'Genomics',
    description:
      'High-throughput Next-Generation Sequencing (NGS) chemistry, Human Genome Project insights, and RNA-Seq transcriptomics analysis pipelines.',
    difficulty: 'Advanced',
    language: 'English',
    primaryChannel: 'Illumina, FuseSchool & Viologia Animations',
    thumbnailUrl: 'https://i.ytimg.com/vi/fCd6B5HRaZ8/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'genomics',
        1,
        'Illumina Sequencing by Synthesis (NGS) Workflow',
        'Library preparation, bridge amplification cluster generation, reversible terminators, and base calling.',
        'fCd6B5HRaZ8',
        'Illumina'
      ),
      makeLesson(
        'genomics',
        2,
        'The Human Genome Project & Comparative Genomics',
        'Genome mapping milestones, functional annotation, and personalized genomic medicine.',
        '-hryHoTIHak',
        'FuseSchool - Global Education'
      ),
      makeLesson(
        'genomics',
        3,
        'RNA Sequencing (RNA-Seq) & Transcriptomics',
        'cDNA library construction, read alignment, and differential gene expression quantification.',
        'J6E01XWrFIM',
        'Viologia Animations'
      ),
    ],
  },
  {
    id: 'yt-course-15',
    slug: 'proteomics',
    title: 'Proteomics',
    subject: 'Proteomics',
    description:
      'Large-scale proteome characterization via NPTEL proteomics lectures, clinical mass spectrometry workflows, and 2D gel electrophoresis separation.',
    difficulty: 'Advanced',
    language: 'English',
    primaryChannel: 'NPTEL (IIT Bombay), JAMA Network & Animated biology With arpan',
    thumbnailUrl: 'https://i.ytimg.com/vi/OXobyZ945I0/hqdefault.jpg',
    verifiedDate: '2026-12-15',
    lessons: [
      makeLesson(
        'proteomics',
        1,
        'Introduction to Proteomics (NPTEL IIT Bombay)',
        'Scope of expression, structural, and functional proteomics in modern biomedical research.',
        'OXobyZ945I0',
        'nptelhrd'
      ),
      makeLesson(
        'proteomics',
        2,
        'Proteomics 101 — Clinical & Mass Spectrometry Overview',
        'High-throughput protein profiling, biomarker discovery, and translational proteomics.',
        'loqUmQzTt8g',
        'JAMA Network'
      ),
      makeLesson(
        'proteomics',
        3,
        '2D Gel Electrophoresis in Proteomics',
        'Isoelectric focusing (pI) followed by SDS-PAGE molecular weight separation for complex protein mixtures.',
        'FHvblg338Gg',
        'Animated biology With arpan'
      ),
    ],
  },
];

export interface YouTubeCourseFilterOptions {
  search?: string;
  subject?: string;
  difficulty?: 'all' | CourseDifficulty;
}

export function filterYouTubeCourses(
  courses: YouTubeCourse[],
  options: YouTubeCourseFilterOptions
): YouTubeCourse[] {
  const searchNeedle = (options.search || '').trim().toLowerCase();
  const subjectFilter = (options.subject || 'all').trim().toLowerCase();
  const difficultyFilter = options.difficulty || 'all';

  return courses.filter((course) => {
    if (subjectFilter !== 'all' && course.subject.toLowerCase() !== subjectFilter) {
      return false;
    }
    if (difficultyFilter !== 'all' && course.difficulty !== difficultyFilter) {
      return false;
    }
    if (searchNeedle) {
      const lessonText = course.lessons
        .map((l) => `${l.title} ${l.topicSummary} ${l.channelName}`)
        .join(' ');
      const haystack =
        `${course.title} ${course.subject} ${course.description} ${course.primaryChannel} ${lessonText}`.toLowerCase();
      if (!haystack.includes(searchNeedle)) {
        return false;
      }
    }
    return true;
  });
}

export function computeCourseProgress(
  course: YouTubeCourse,
  completedLessonIds: string[]
): { completedCount: number; totalCount: number; percent: number } {
  const totalCount = course.lessons.length;
  if (totalCount === 0) return { completedCount: 0, totalCount: 0, percent: 0 };
  const completedSet = new Set(completedLessonIds);
  const completedCount = course.lessons.filter((l) => completedSet.has(l.id)).length;
  return {
    completedCount,
    totalCount,
    percent: Math.round((completedCount / totalCount) * 100),
  };
}

export function computeLibraryProgress(
  courses: YouTubeCourse[],
  completedLessonIds: string[]
): {
  completedLessons: number;
  totalLessons: number;
  completedCourses: number;
  totalCourses: number;
  overallPercent: number;
} {
  const completedSet = new Set(completedLessonIds);
  let totalLessons = 0;
  let completedLessons = 0;
  let completedCourses = 0;

  for (const course of courses) {
    totalLessons += course.lessons.length;
    const doneInCourse = course.lessons.filter((l) => completedSet.has(l.id)).length;
    completedLessons += doneInCourse;
    if (course.lessons.length > 0 && doneInCourse === course.lessons.length) {
      completedCourses += 1;
    }
  }

  return {
    completedLessons,
    totalLessons,
    completedCourses,
    totalCourses: courses.length,
    overallPercent: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
  };
}

export function loadCompletedLessonIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COURSE_PROGRESS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveCompletedLessonIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COURSE_PROGRESS_STORAGE_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
