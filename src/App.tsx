/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  ChevronRight, 
  Info, 
  User, 
  GraduationCap, 
  Award, 
  BookOpen, 
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  Save,
  Download,
  Trash2,
  Printer,
  FileUp,
  Loader2
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
// @ts-ignore
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

// Set worker source for pdfjs
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

// --- Types ---

type Qualification = 'PhD' | 'MPhil_MTech' | 'Others';

interface PromotionStage {
  id: string;
  title: string;
  fromLevel: string;
  toLevel: string;
  yearsRequired: number;
  requirements: string[];
  description: string;
  payCommission: string;
}

// --- Constants ---

const QUALIFICATIONS: { value: Qualification; label: string }[] = [
  { value: 'PhD', label: 'Ph.D. at Entry' },
  { value: 'MPhil_MTech', label: 'M.Phil / M.E. / M.Tech / M.Arch / M.Pharm / LL.M. at Entry' },
  { value: 'Others', label: 'Others (B.E. / B.Tech / B.Arch / B.Pharm / Others)' },
];

const PAY_COMMISSIONS = {
  FIFTH: {
    name: '5th Pay',
    endDate: new Date('2019-09-10'),
  },
  SIXTH: {
    name: '6th Pay',
    startDate: new Date('2019-09-11'),
    endDate: new Date('2024-12-31'),
  },
  SEVENTH: {
    name: '7th Pay',
    startDate: new Date('2025-01-01'),
  },
};

const STAGE_RULES = {
  stage1to2: {
    title: 'Assistant Professor (Stage 1 to 2)',
    description: 'Promotion to Senior Scale / Level 11',
    levels: 'Level 10 → 11',
    [PAY_COMMISSIONS.FIFTH.name]: {
      years: (q: Qualification) => (q === 'PhD' ? 4 : q === 'MPhil_MTech' ? 5 : 6),
      requirements: [
        'Consistently satisfactory performance appraisal reports (Min Grade B)',
        'One Orientation and one Refresher course',
        'Service relaxation: 2 yrs for PhD, 1 yr for M.Phil'
      ]
    },
    [PAY_COMMISSIONS.SIXTH.name]: {
      years: (q: Qualification) => (q === 'PhD' ? 4 : q === 'MPhil_MTech' ? 5 : 6),
      requirements: [
        'Minimum API scores using PBAS (Category I: 75/yr, II: 15/yr, I+II: 100/yr)',
        'One Orientation and one Refresher course',
        'Satisfactory ACR/APAR scores'
      ]
    },
    [PAY_COMMISSIONS.SEVENTH.name]: {
      years: (q: Qualification) => (q === 'PhD' ? 4 : q === 'MPhil_MTech' ? 5 : 6),
      requirements: [
        'Minimum average ACR/APAR score of 5.50 on 10-point scale',
        'Avg. 360° feedback score between 5 to 10',
        'One Orientation and one Refresher course'
      ]
    }
  },
  stage2to3: {
    title: 'Assistant Professor (Stage 2 to 3)',
    description: 'Promotion to Selection Grade / Level 12',
    levels: 'Level 11 → 12',
    years: 5,
    [PAY_COMMISSIONS.FIFTH.name]: {
      requirements: [
        '5 years of service in Senior Scale',
        'Consistently good performance appraisal reports (Min Grade B)',
        'One Refresher course / Research Methodology course'
      ]
    },
    [PAY_COMMISSIONS.SIXTH.name]: {
      requirements: [
        '5 years of service in Stage 2',
        'Minimum API scores (Category III: 10/yr - 50/period)',
        'One Refresher course / Research Methodology course'
      ]
    },
    [PAY_COMMISSIONS.SEVENTH.name]: {
      requirements: [
        '5 years of service in Level 11',
        'Minimum average ACR/APAR score of 5.50',
        'Avg. 360° feedback score between 5 to 10'
      ]
    }
  },
  stage3to4: {
    title: 'Associate Professor (Stage 3 to 4)',
    description: 'Promotion to Associate Professor / Level 13A',
    levels: 'Level 12 → 13A',
    [PAY_COMMISSIONS.FIFTH.name]: {
      years: 3,
      requirements: [
        '3 years of service in Selection Grade',
        'Consistently good performance appraisal reports (Min Grade B+)',
        'Ph.D. degree is mandatory for Reader/Associate Professor'
      ]
    },
    [PAY_COMMISSIONS.SIXTH.name]: {
      years: 3,
      requirements: [
        '3 years of service in Stage 3',
        'Minimum API scores (Category III: 15/yr - 45/period)',
        'Ph.D. Degree is mandatory'
      ]
    },
    [PAY_COMMISSIONS.SEVENTH.name]: {
      years: 3,
      requirements: [
        '3 years of service in Level 12',
        'Ph.D. Degree is mandatory',
        'Minimum average ACR/APAR score of 5.50'
      ]
    }
  },
  stage4to5: {
    title: 'Professor (Stage 4 to 5)',
    description: 'Promotion to Professor / Level 14',
    levels: 'Level 13A → 14',
    [PAY_COMMISSIONS.FIFTH.name]: {
      years: 8,
      requirements: [
        '8 years of service as Assistant Professor',
        'Ph.D. Degree in relevant field',
        'Minimum 4 research publications'
      ]
    },
    [PAY_COMMISSIONS.SIXTH.name]: {
      years: 3,
      requirements: [
        '3 years of service in Stage 4',
        'Minimum API scores (Category III: 20/yr - 60/period)',
        'Minimum 5 research publications'
      ]
    },
    [PAY_COMMISSIONS.SEVENTH.name]: {
      years: 3,
      requirements: [
        '3 years of service in Level 13A',
        'Minimum 10 research publications',
        'Evidence of having guided at least one Ph.D. candidate'
      ]
    }
  },
  stage5to6: {
    title: 'Senior Professor (Stage 5 to 6)',
    description: 'Promotion to Senior Professor / Level 15',
    levels: 'Level 14 → 15',
    [PAY_COMMISSIONS.FIFTH.name]: {
      years: 10,
      requirements: ['Not applicable in 5th Pay Commission']
    },
    [PAY_COMMISSIONS.SIXTH.name]: {
      years: 10,
      requirements: ['Not applicable in 6th Pay Commission']
    },
    [PAY_COMMISSIONS.SEVENTH.name]: {
      years: 10,
      requirements: [
        'Minimum 10 years of experience in the Cadre of Professor',
        'Ph.D. Degree in relevant field',
        'At least 8 research publications in SCI journals/UGC/AICTE approved list',
        'At least 2 successful Ph.D. guided as Supervisor/Co-Supervisor',
        'At least 1 patent awarded or Development of One MOOCS course',
        'Minimum average ACR score of 5.50 on 10 point scale'
      ]
    }
  }
};

// --- Helper Functions ------

const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

const addYears = (date: Date, years: number) => {
  const newDate = new Date(date);
  newDate.setFullYear(newDate.getFullYear() + years);
  return newDate;
};

// --- Components ---

export default function App() {
  const [joiningDate, setJoiningDate] = useState<string>('');
  const [pgDate, setPgDate] = useState<string>('');
  const [phdDate, setPhdDate] = useState<string>('');
  const [facultyName, setFacultyName] = useState<string>('');
  const [department, setDepartment] = useState<string>('');
  const [college, setCollege] = useState<string>('');
  const [results, setResults] = useState<{ stage: PromotionStage; date: Date }[]>([]);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingPdf(true);
    setUploadError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ 
        data: arrayBuffer,
        useWorkerFetch: false,
        isEvalSupported: false
      });
      
      const pdf = await loadingTask.promise;
      let fullText = '';

      if (pdf.numPages === 0) {
        setUploadError("The PDF appears to be empty.");
        return;
      }

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => ('str' in item ? item.str : ''))
          .join(' ');
        fullText += pageText + '\n';
      }

      // Regex to find dates near keywords
      const findDate = (keyword: string) => {
        // Support DD/MM/YYYY, YYYY-MM-DD, and DD Month YYYY formats
        const dateRegex = /(\d{1,2}[/-]\d{1,2}[/-]\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4})/i;
        
        // Improved regex: 
        // 1. Look for the keyword preceded by a number or start of line to avoid headers
        // 2. Use word boundaries for the keyword
        // 3. Ensure we don't match "FOR PH.D" header
        const regex = new RegExp(`(?:^|\\n|\\d\\s+)(?<!FOR\\s+)${keyword}.*?${dateRegex.source}`, 'is');
        const match = fullText.match(regex);
        
        if (match && match[1]) {
          const dateStr = match[1].trim();
          
          // Handle "DD Month YYYY" format
          if (/[a-zA-Z]/.test(dateStr)) {
            const months: { [key: string]: string } = {
              jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
              jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12'
            };
            const parts = dateStr.split(/\s+/);
            if (parts.length >= 3) {
              const day = parts[0].padStart(2, '0');
              const monthName = parts[1].toLowerCase().substring(0, 3);
              const month = months[monthName];
              const year = parts[2];
              if (month && year) return `${year}-${month}-${day}`;
            }
          }

          const parts = dateStr.split(/[/-]/);
          if (parts.length === 3) {
            if (parts[0].length === 4) return dateStr; // YYYY-MM-DD
            return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`; // DD/MM/YYYY
          }
        }
        return null;
      };

      // Regex to find text near keywords
      const findText = (keyword: string) => {
        const regex = new RegExp(`${keyword}[^\\w]*\\n?([^\\n\\r]+)`, 'i');
        const match = fullText.match(regex);
        return (match && match[1]) ? match[1].trim() : null;
      };

      const foundJoining = findDate('Date of Joining');
      // For PG, look for M.E, M.Tech, M.Phil or Master
      const foundPg = findDate('\\b(?:M\\.E|M\\.Tech|M\\.Phil|Master)\\b');
      // For Ph.D, look specifically for the Ph.D entry, avoiding the header
      const foundPhd = findDate('\\bPh\\.D\\b');
      const foundName = findText('FULL NAME \\(ENGLISH\\)');
      const foundDept = findText('COURSE');
      const foundCollege = findText('INSTITUTE');

      if (foundJoining) setJoiningDate(foundJoining);
      if (foundPg) setPgDate(foundPg);
      if (foundPhd) setPhdDate(foundPhd);
      if (foundName) setFacultyName(foundName);
      if (foundDept) setDepartment(foundDept);
      if (foundCollege) setCollege(foundCollege);

      if (!foundJoining && !foundPg && !foundPhd && !foundName) {
        setUploadError("Could not find relevant dates in the PDF. Please enter them manually.");
      }
    } catch (error: any) {
      console.error('Error parsing PDF:', error);
      const message = error.message || "Unknown error";
      setUploadError(`Error parsing PDF: ${message}. Please ensure it's a valid document.`);
    } finally {
      setIsParsingPdf(false);
    }
  };

  const calculatePromotions = () => {
    if (!joiningDate) return;

    const start = new Date(joiningDate);
    const pg = pgDate ? new Date(pgDate) : null;
    const phd = phdDate ? new Date(phdDate) : null;
    const calculatedResults: { stage: PromotionStage; date: Date }[] = [];

    const getCommission = (date: Date) => {
      if (date <= PAY_COMMISSIONS.FIFTH.endDate) return PAY_COMMISSIONS.FIFTH.name;
      if (date <= PAY_COMMISSIONS.SIXTH.endDate) return PAY_COMMISSIONS.SIXTH.name;
      return PAY_COMMISSIONS.SEVENTH.name;
    };

    let currentDate = start;

    // Stage 1 to 2
    // Rules: 4 yrs with PhD, 5 yrs with PG/MPhil, 6 yrs others
    let s1Years = 6;
    let s1Date = addYears(start, 6);

    // Check if PhD reduces it to 4 years
    if (phd) {
      const potentialS1DateWithPhd = addYears(start, 4);
      const effectivePhdDate = phd > start ? phd : start;
      const phdEligibilityDate = effectivePhdDate > potentialS1DateWithPhd ? effectivePhdDate : potentialS1DateWithPhd;
      if (phdEligibilityDate < s1Date) {
        s1Date = phdEligibilityDate;
        s1Years = 4;
      }
    }

    // Check if PG reduces it to 5 years (if not already reduced by PhD)
    if (pg && s1Years > 5) {
      const potentialS1DateWithPg = addYears(start, 5);
      const effectivePgDate = pg > start ? pg : start;
      const pgEligibilityDate = effectivePgDate > potentialS1DateWithPg ? effectivePgDate : potentialS1DateWithPg;
      if (pgEligibilityDate < s1Date) {
        s1Date = pgEligibilityDate;
        s1Years = 5;
      }
    }

    const s1Comm = getCommission(s1Date);
    const s1Rules = STAGE_RULES.stage1to2;
    calculatedResults.push({
      stage: {
        id: 'stage1to2',
        title: s1Rules.title,
        fromLevel: 'Level 10',
        toLevel: 'Level 11',
        yearsRequired: s1Years,
        requirements: (s1Rules as any)[s1Comm].requirements,
        description: s1Rules.description,
        payCommission: s1Comm,
      },
      date: s1Date,
    });
    currentDate = s1Date;

    // Stage 2 to 3
    const s2Rules = STAGE_RULES.stage2to3;
    const s2Years = 5;
    const s2Date = addYears(currentDate, s2Years);
    const s2Comm = getCommission(s2Date);
    calculatedResults.push({
      stage: {
        id: 'stage2to3',
        title: s2Rules.title,
        fromLevel: 'Level 11',
        toLevel: 'Level 12',
        yearsRequired: s2Years,
        requirements: (s2Rules as any)[s2Comm].requirements,
        description: s2Rules.description,
        payCommission: s2Comm,
      },
      date: s2Date,
    });
    currentDate = s2Date;

    // Stage 3 to 4 (Associate Professor)
    // Rules: 3 years for all commissions (5th, 6th, 7th)
    // Ph.D. is mandatory for Associate Professor designation
    const s3Rules = STAGE_RULES.stage3to4;
    let s3Years = 3;
    let tempDate = addYears(currentDate, 3);
    let s3Comm = getCommission(tempDate);

    // Ph.D. Requirement Check
    // If Ph.D. is obtained after the service requirement, the promotion date is the Ph.D. date
    if (phd && phd > tempDate) {
      tempDate = phd;
      // Re-check commission if date shifted significantly
      s3Comm = getCommission(tempDate);
    }

    const s3Date = tempDate;
    calculatedResults.push({
      stage: {
        id: 'stage3to4',
        title: s3Rules.title,
        fromLevel: 'Level 12',
        toLevel: 'Level 13A',
        yearsRequired: s3Years,
        requirements: (s3Rules as any)[s3Comm].requirements,
        description: s3Rules.description,
        payCommission: s3Comm,
      },
      date: s3Date,
    });
    currentDate = s3Date;

    // Stage 4 to 5
    const s4Rules = STAGE_RULES.stage4to5;
    let s4Years = 3;
    let tempDate4 = addYears(currentDate, 3);
    let s4Comm = getCommission(tempDate4);
    if (s4Comm === PAY_COMMISSIONS.FIFTH.name) {
      s4Years = 8;
      tempDate4 = addYears(currentDate, 8);
      s4Comm = getCommission(tempDate4);
    }
    const s4Date = tempDate4;
    calculatedResults.push({
      stage: {
        id: 'stage4to5',
        title: s4Rules.title,
        fromLevel: 'Level 13A',
        toLevel: 'Level 14',
        yearsRequired: s4Years,
        requirements: (s4Rules as any)[s4Comm].requirements,
        description: s4Rules.description,
        payCommission: s4Comm,
      },
      date: s4Date,
    });
    currentDate = s4Date;

    // Stage 5 to 6
    const s5Rules = STAGE_RULES.stage5to6;
    const s5Years = 10;
    const s5Date = addYears(currentDate, s5Years);
    const s5Comm = getCommission(s5Date);
    calculatedResults.push({
      stage: {
        id: 'stage5to6',
        title: s5Rules.title,
        fromLevel: 'Level 14',
        toLevel: 'Level 15',
        yearsRequired: s5Years,
        requirements: (s5Rules as any)[s5Comm].requirements,
        description: s5Rules.description,
        payCommission: s5Comm,
      },
      date: s5Date,
    });

    setResults(calculatedResults);
  };

  const saveToLocalStorage = () => {
    const data = { joiningDate, pgDate, phdDate, facultyName, department, college };
    localStorage.setItem('cas_calculator_data', JSON.stringify(data));
    alert('Details saved successfully!');
  };

  const loadFromLocalStorage = () => {
    const savedData = localStorage.getItem('cas_calculator_data');
    if (savedData) {
      const { 
        joiningDate: savedJoining, 
        pgDate: savedPg, 
        phdDate: savedPhd,
        facultyName: savedName,
        department: savedDept,
        college: savedCollege
      } = JSON.parse(savedData);
      setJoiningDate(savedJoining || '');
      setPgDate(savedPg || '');
      setPhdDate(savedPhd || '');
      setFacultyName(savedName || '');
      setDepartment(savedDept || '');
      setCollege(savedCollege || '');
    } else {
      alert('No saved details found.');
    }
  };

  const clearInputs = () => {
    setJoiningDate('');
    setPgDate('');
    setPhdDate('');
    setFacultyName('');
    setDepartment('');
    setCollege('');
    setResults([]);
  };

  const handlePrint = () => {
    window.print();
  };

  useEffect(() => {
    if (joiningDate) {
      calculatePromotions();
    }
  }, [joiningDate, pgDate, phdDate]);

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#1a1a1a] font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10 print:hidden">
        <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-serif font-bold tracking-tight text-gray-900">
              CAS Promotion <span className="italic font-normal text-blue-600">Calculator</span>
            </h1>
            <p className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-600" />
              <span className="uppercase tracking-widest text-[10px]">Career Advancement Scheme</span>
              <span className="w-1 h-1 bg-gray-300 rounded-full" />
              <span className="italic serif text-gray-400">Academic Faculty</span>
            </p>
          </div>
          <div className="md:text-right space-y-2">
            <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold">Created By</p>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-800">
                Dr Kawita Thakur 
                <span className="block text-[10px] font-normal text-gray-500 italic">Govt College of Engineering Amravati</span>
              </p>
              <p className="text-xs font-semibold text-gray-800">
                Dr Nitin Phadkule 
                <span className="block text-[10px] font-normal text-gray-500 italic">Govt College of Engineering Chh Sambhajinagar</span>
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        {/* Upload Section */}
        <section className="mb-10 p-6 bg-blue-50/50 rounded-2xl border border-blue-100 border-dashed no-print print:hidden">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                {isParsingPdf ? (
                  <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                ) : (
                  <FileUp className="w-6 h-6 text-blue-600" />
                )}
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">Upload your MIS CAS Application</h3>
                <p className="text-xs text-gray-500">Auto-fill details by uploading your PDF application</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <label className={`cursor-pointer px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium text-sm hover:bg-blue-700 transition-all shadow-sm shadow-blue-100 flex items-center gap-2 ${isParsingPdf ? 'opacity-50 cursor-not-allowed' : ''}`}>
                {isParsingPdf ? 'Parsing...' : 'Select PDF'}
                <input 
                  type="file" 
                  className="hidden" 
                  accept=".pdf" 
                  onChange={handleFileUpload}
                  disabled={isParsingPdf}
                />
              </label>
              {uploadError && (
                <p className="text-[10px] text-red-500 font-medium">{uploadError}</p>
              )}
            </div>
          </div>
        </section>

        {/* Input Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-10 print:hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <User className="w-4 h-4" />
                Faculty Name
              </label>
              <input
                type="text"
                value={facultyName}
                onChange={(e) => setFacultyName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Computer Science"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" />
                College / Institution
              </label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                placeholder="Enter college name"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Date of Joining
              </label>
              <input
                type="date"
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" />
                Date of PG / M.Phil / M.Tech
              </label>
              <input
                type="date"
                value={pgDate}
                onChange={(e) => setPgDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Award className="w-4 h-4" />
                Date of Ph.D.
              </label>
              <input
                type="date"
                value={phdDate}
                onChange={(e) => setPhdDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3 mt-8 pt-6 border-t border-gray-100">
            <button
              onClick={saveToLocalStorage}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium text-sm hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm shadow-blue-100"
            >
              <Save className="w-4 h-4" />
              Save Details
            </button>
            <button
              onClick={loadFromLocalStorage}
              className="px-6 py-2.5 bg-white text-gray-700 border border-gray-200 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Load Saved
            </button>
            <button
              onClick={clearInputs}
              className="px-6 py-2.5 bg-white text-red-600 border border-red-100 rounded-xl font-medium text-sm hover:bg-red-50 transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Clear All
            </button>
            {results.length > 0 && (
              <div className="flex gap-3 no-print print:hidden">
                <button
                  onClick={handlePrint}
                  className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-100 active:scale-95"
                >
                  <Printer className="w-5 h-5" />
                  Print Report / Save as PDF
                </button>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2 mt-4 no-print print:hidden">
            <Info className="w-3.5 h-3.5 text-gray-400" />
            <p className="text-[10px] text-gray-400 italic">
              Tip: Use the "Print Report" button and select "Save as PDF" in your browser's print destination to download the report.
            </p>
          </div>
          
          <p className="text-[10px] text-gray-400 mt-4 italic print:hidden">
            * PG and Ph.D. dates are used to calculate service relaxation and mandatory eligibility for Associate Professor stage.
          </p>
        </section>

        {/* Results Section */}
        <div>
          <AnimatePresence mode="wait">
            {!joiningDate ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300"
            >
              <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">Ready to Calculate</h3>
              <p className="text-gray-500 max-w-xs mx-auto mt-2">
                Please enter your joining date and qualification to see your promotion timeline.
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Print Only Header */}
              <div className="hidden print:block mb-8 border-b-2 border-gray-900 pb-4">
                <h1 className="text-2xl font-bold text-gray-900">CAS Promotion Calculation Report</h1>
                <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                  <p><span className="font-bold">Faculty Name:</span> {facultyName || 'Not Provided'}</p>
                  <p><span className="font-bold">Department:</span> {department || 'Not Provided'}</p>
                  <p><span className="font-bold">College:</span> {college || 'Not Provided'}</p>
                  <p><span className="font-bold">Generated on:</span> {new Date().toLocaleDateString()}</p>
                  <p><span className="font-bold">Faculty Joining:</span> {formatDate(new Date(joiningDate))}</p>
                  {pgDate && <p><span className="font-bold">Date of PG:</span> {formatDate(new Date(pgDate))}</p>}
                  {phdDate && <p><span className="font-bold">Date of Ph.D.:</span> {formatDate(new Date(phdDate))}</p>}
                </div>
              </div>

              {/* Career Summary Stats */}
              {results.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Info className="w-5 h-5 text-blue-600" />
                    Career Progression Summary
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600 mb-1">Entry Level</p>
                      <p className="text-sm font-bold text-gray-800">Level 10</p>
                      <p className="text-[10px] text-blue-500 mt-1">{formatDate(new Date(joiningDate))}</p>
                    </div>
                    <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 mb-1">Associate Prof.</p>
                      <p className="text-sm font-bold text-gray-800">Level 13A</p>
                      <p className="text-[10px] text-emerald-500 mt-1">
                        {results.find(r => r.stage.id === 'stage3to4') ? formatDate(results.find(r => r.stage.id === 'stage3to4')!.date) : 'TBD'}
                      </p>
                    </div>
                    <div className="p-4 bg-purple-50/50 rounded-xl border border-purple-100">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-purple-600 mb-1">Professor</p>
                      <p className="text-sm font-bold text-gray-800">Level 14</p>
                      <p className="text-[10px] text-purple-500 mt-1">
                        {results.find(r => r.stage.id === 'stage4to5') ? formatDate(results.find(r => r.stage.id === 'stage4to5')!.date) : 'TBD'}
                      </p>
                    </div>
                    <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-100">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600 mb-1">Total Span</p>
                      <p className="text-sm font-bold text-gray-800">
                        {Math.floor((results[results.length - 1].date.getTime() - new Date(joiningDate).getTime()) / (1000 * 60 * 60 * 24 * 365.25))} Years
                      </p>
                      <p className="text-[10px] text-amber-500 mt-1">To Level 15</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Promotion Timeline</h2>
              </div>

              <div className="space-y-6">
                {results.map((res, index) => (
                  <motion.div
                    key={res.stage.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="group relative"
                  >
                    {/* Connector Line */}
                    {index !== results.length - 1 && (
                      <div className="absolute left-4 md:left-6 top-12 bottom-0 w-0.5 bg-gray-200 group-hover:bg-blue-200 transition-colors" />
                    )}

                    <div className="bg-white rounded-2xl border border-gray-200 p-5 md:p-6 ml-10 md:ml-12 shadow-sm hover:shadow-md transition-all">
                      {/* Timeline Dot */}
                      <div className="absolute left-[-36px] md:left-[-48px] top-6 w-8 h-8 md:w-12 md:h-12 rounded-full bg-white border-2 border-blue-500 flex items-center justify-center z-10 shadow-sm group-hover:scale-110 transition-transform">
                        <span className="text-blue-600 font-bold text-xs md:text-sm">{index + 1}</span>
                      </div>

                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="text-base md:text-lg font-bold text-gray-900 leading-tight">{res.stage.title}</h3>
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 px-2 py-0.5 rounded whitespace-nowrap">
                              {res.stage.fromLevel} → {res.stage.toLevel}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 mb-4">{res.stage.description}</p>
                          
                          <div className="space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                              <BookOpen className="w-3 h-3" />
                              Key Requirements
                            </h4>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                              {res.stage.requirements.map((req, i) => (
                                <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500 mt-0.5 shrink-0" />
                                  <span className="leading-tight">{req}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Pay Commission Details */}
                          <div className="mt-6 pt-4 border-t border-gray-50 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 bg-blue-50 rounded-lg">
                                <Info className="w-3.5 h-3.5 text-blue-600" />
                              </div>
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Applicable Framework</p>
                                <p className="text-xs font-bold text-blue-700">{res.stage.payCommission} Rules</p>
                              </div>
                            </div>
                            <div className="text-left md:text-right">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Commission Period</p>
                              <p className="text-[10px] font-medium text-gray-500 italic">
                                {res.stage.payCommission === '5th Pay' ? 'Up to 10 Sep 2019' : 
                                 res.stage.payCommission === '6th Pay' ? '11 Sep 2019 - 31 Dec 2024' : 
                                 'From 01 Jan 2025'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="md:text-right bg-blue-50 md:bg-transparent p-4 md:p-0 rounded-xl shrink-0">
                          <p className="text-xs font-bold uppercase tracking-widest text-blue-500 mb-1">Possible Date</p>
                          <p className="text-lg md:text-xl font-black text-blue-700">{formatDate(res.date)}</p>
                          <p className="text-[10px] md:text-xs text-blue-500 font-medium mt-1">
                            After {res.stage.yearsRequired} years of service
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Print Only Footer */}
              <div className="hidden print:block mt-12 pt-8 border-t border-gray-200">
                <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 flex items-start gap-4">
                  <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-1" />
                  <div>
                    <h4 className="text-sm font-bold text-amber-900 mb-1">Discrepancy Disclaimer</h4>
                    <p className="text-xs text-amber-800 leading-relaxed">
                      This calculator is for informational purposes only and provides estimated dates based on general interpretations of the Career Advancement Scheme (CAS) rules under the 5th, 6th, and 7th Pay Commissions. Actual promotion dates and eligibility are subject to official verification by the respective competent authorities, fulfillment of all specific conditions, and prevailing government resolutions (GRs). Any discrepancies between this tool and official government rules shall be resolved in favor of the official rules.
                    </p>
                  </div>
                </div>
                <div className="mt-12 text-center space-y-2">
                  <p className="text-[10px] text-gray-400 uppercase tracking-[0.3em] font-bold">
                    Academic Excellence Through Precision
                  </p>
                  <p className="text-[9px] text-gray-300 uppercase tracking-[0.1em]">
                    © 2026 CAS Promotion Calculator • Dr Kawita Thakur & Dr Nitin Phadkule
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </div>

        {/* Disclaimer */}
        <footer className="mt-24 pb-12 border-t border-gray-100 print:hidden">
          <div className="max-w-4xl mx-auto px-6 pt-12">
            <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm flex flex-col md:flex-row items-start gap-8">
              <div className="p-4 bg-amber-50 rounded-2xl shrink-0">
                <AlertTriangle className="w-8 h-8 text-amber-500" />
              </div>
              <div className="space-y-3">
                <h4 className="text-lg font-serif font-bold text-gray-900 tracking-tight">Discrepancy Disclaimer</h4>
                <p className="text-sm text-gray-500 leading-relaxed font-light">
                  This calculator is for informational purposes only and provides estimated dates based on general interpretations of the Career Advancement Scheme (CAS) rules under the 5th, 6th, and 7th Pay Commissions. Actual promotion dates and eligibility are subject to official verification by the respective competent authorities, fulfillment of all specific conditions, and prevailing government resolutions (GRs). Any discrepancies between this tool and official government rules shall be resolved in favor of the official rules.
                </p>
              </div>
            </div>
            
            <div className="mt-16 text-center space-y-4">
              <div className="flex items-center justify-center gap-4 text-gray-300">
                <div className="h-px w-12 bg-gray-100" />
                <Award className="w-5 h-5 opacity-20" />
                <div className="h-px w-12 bg-gray-100" />
              </div>
              <p className="text-[10px] text-gray-400 uppercase tracking-[0.4em] font-black">
                CAS Promotion Calculator
              </p>
              <p className="text-[9px] text-gray-300 uppercase tracking-[0.15em] font-medium">
                Built for Academic Excellence • 2026
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
