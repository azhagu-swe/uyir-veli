import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import plantsData from '../data/plants.json';
import rulesData from '../data/rules.json';
import { generateBioFencePlan } from './engine/recommend.ts';
import { useOnlineStatus } from './hooks/useOnlineStatus.ts';
import { usePWAInstall } from './hooks/usePWAInstall.ts';
import { getDictionary } from './i18n/index.ts';
import type {
  Language,
  PerimeterUnit,
  PlantSpecies,
  RecommendationResult,
  RulesConfig,
  SecondaryBenefit,
  SoilType,
  ThinaiInput,
  ThreatType,
  UserInput,
  WaterAvailability,
} from './types/index.ts';
import { Header, type AppScreen } from './ui/components/Header.tsx';
import { PrintReport } from './ui/components/PrintReport.tsx';
import { DashboardScreen } from './ui/screens/DashboardScreen.tsx';
import { HomeScreen } from './ui/screens/HomeScreen.tsx';
import { WizardScreen } from './ui/screens/WizardScreen.tsx';

const CANONICAL_PLANTS = plantsData as PlantSpecies[];
const CANONICAL_RULES = rulesData as RulesConfig;

const DEFAULT_INPUT: UserInput = {
  thinai: 'Kurinji',
  soil: 'Gravelly',
  water: 'Moderate',
  threats: ['Elephants', 'Wild_Boar'],
  benefits: ['Medicinal'],
  perimeter: {
    value: 835,
    unit: 'feet',
  },
};

const STORAGE_LANG_KEY = 'uyir-veli:lang';
const STORAGE_INPUT_KEY = 'uyir-veli:input';

const VALID_THINAIS = new Set<ThinaiInput>([
  'Kurinji',
  'Mullai',
  'Marutham',
  'Neithal',
  'Paalai',
  'Unknown',
]);
const VALID_SOILS = new Set<SoilType>([
  'Red_Soil',
  'Black_Soil',
  'Alluvial_Clay',
  'Sandy_Saline',
  'Gravelly',
]);
const VALID_WATER = new Set<WaterAvailability>([
  'Zero_Rainfed',
  'Low',
  'Moderate',
  'High_Waterlogged',
]);
const VALID_THREATS = new Set<ThreatType>([
  'Elephants',
  'Wild_Boar',
  'Cattle_Goats',
  'Small_Animals_Birds',
  'Wind_Erosion',
  'Fire',
  'Insect_Pests',
  'Trespassers',
]);
const VALID_BENEFITS = new Set<SecondaryBenefit>([
  'Fodder',
  'Timber_Income',
  'Fruit_Edible',
  'Green_Manure',
  'Medicinal',
  'Bee_Forage',
  'Fuelwood',
  'Zero_Maintenance',
]);

function loadInitialLang(): Language {
  if (typeof window === 'undefined') return 'ta';
  try {
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'en' || saved === 'ta') return saved;
  } catch {
    // Ignore storage access failures in restricted browsing modes
  }
  return 'ta';
}

function parseSharedInputFromUrl(): UserInput | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const thinai = params.get('thinai') as ThinaiInput | null;
  const soil = params.get('soil') as SoilType | null;
  const water = params.get('water') as WaterAvailability | null;
  if (
    !thinai ||
    !soil ||
    !water ||
    !VALID_THINAIS.has(thinai) ||
    !VALID_SOILS.has(soil) ||
    !VALID_WATER.has(water)
  ) {
    return null;
  }

  const threats = (params.get('threats') ?? '')
    .split(',')
    .filter((item): item is ThreatType => VALID_THREATS.has(item as ThreatType));
  if (threats.length === 0) return null;

  const benefits = (params.get('benefits') ?? '')
    .split(',')
    .filter((item): item is SecondaryBenefit =>
      VALID_BENEFITS.has(item as SecondaryBenefit)
    );
  const rawVal = Number(params.get('p'));
  const rawUnit = params.get('u') as PerimeterUnit | null;
  const unit: PerimeterUnit = rawUnit === 'meters' ? 'meters' : 'feet';
  const value = Number.isFinite(rawVal) && rawVal > 0 ? rawVal : 835;

  return {
    thinai,
    soil,
    water,
    threats,
    benefits,
    perimeter: { value, unit },
  };
}

function loadSavedInput(): UserInput {
  if (typeof window === 'undefined') return DEFAULT_INPUT;
  try {
    const raw = window.localStorage.getItem(STORAGE_INPUT_KEY);
    if (!raw) return DEFAULT_INPUT;
    const parsed = JSON.parse(raw) as Partial<UserInput>;
    if (
      parsed &&
      parsed.thinai &&
      VALID_THINAIS.has(parsed.thinai) &&
      parsed.soil &&
      VALID_SOILS.has(parsed.soil) &&
      parsed.water &&
      VALID_WATER.has(parsed.water) &&
      Array.isArray(parsed.threats) &&
      Array.isArray(parsed.benefits) &&
      parsed.perimeter &&
      typeof parsed.perimeter.value === 'number' &&
      (parsed.perimeter.unit === 'feet' || parsed.perimeter.unit === 'meters')
    ) {
      return parsed as UserInput;
    }
  } catch {
    // Fallback to default input if storage is corrupted
  }
  return DEFAULT_INPUT;
}

export default function App() {
  const sharedUrlInput = useMemo(() => parseSharedInputFromUrl(), []);
  const isAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [lang, setLang] = useState<Language>(loadInitialLang);
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [screen, setScreen] = useState<AppScreen>(() => {
    if (sharedUrlInput || isAutostart) return 'dashboard';
    return 'home';
  });

  const [userInput, setUserInput] = useState<UserInput>(() =>
    sharedUrlInput ? sharedUrlInput : loadSavedInput()
  );
  const [plan, setPlan] = useState<RecommendationResult | null>(() => {
    if (sharedUrlInput) {
      return generateBioFencePlan(
        sharedUrlInput,
        CANONICAL_PLANTS,
        CANONICAL_RULES
      );
    }
    if (isAutostart) {
      return generateBioFencePlan(
        DEFAULT_INPUT,
        CANONICAL_PLANTS,
        CANONICAL_RULES
      );
    }
    return null;
  });

  const isOnline = useOnlineStatus();
  const { swReady } = usePWAInstall();
  const t = useMemo(() => getDictionary(lang), [lang]);
  const hasPlanRef = useRef(!!plan);
  hasPlanRef.current = !!plan;

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore storage failures
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_INPUT_KEY, JSON.stringify(userInput));
    } catch {
      // Ignore storage failures
    }
  }, [userInput]);

  const navigateWithHistory = useCallback((nextScreen: AppScreen) => {
    setScreen(nextScreen);
    if (typeof window !== 'undefined') {
      window.history.pushState({ screen: nextScreen }, '');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.history.replaceState({ screen }, '');

    const handlePopState = (event: PopStateEvent) => {
      const target = (event.state as { screen?: AppScreen } | null)?.screen;
      if (target === 'dashboard' && !hasPlanRef.current) {
        setScreen('wizard');
        return;
      }
      if (target === 'home' || target === 'wizard' || target === 'dashboard') {
        setScreen(target);
      } else {
        setScreen('home');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
    // Register once on mount; read latest plan availability via ref
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectThinai = (thinai: ThinaiInput) => {
    setUserInput((prev) => {
      if (thinai === 'Unknown') {
        return {
          ...prev,
          thinai: 'Unknown',
          soil: 'Red_Soil',
          water: 'Low',
        };
      }
      const meta = CANONICAL_RULES.thinais[thinai];
      return {
        ...prev,
        thinai,
        soil: meta.default_soil,
        water: meta.default_water,
      };
    });
    setWizardStep(1);
    navigateWithHistory('wizard');
  };

  const handleGeneratePlan = () => {
    const generated = generateBioFencePlan(
      userInput,
      CANONICAL_PLANTS,
      CANONICAL_RULES
    );
    setPlan(generated);
    navigateWithHistory('dashboard');
  };

  const handleStartOver = () => {
    setUserInput({
      thinai: 'Unknown',
      soil: 'Red_Soil',
      water: 'Low',
      threats: [],
      benefits: [],
      perimeter: { value: 835, unit: 'feet' },
    });
    setPlan(null);
    setWizardStep(1);
    navigateWithHistory('home');
  };

  const handleNavigate = (target: AppScreen) => {
    if (target === 'dashboard' && !plan) return;
    navigateWithHistory(target);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-stone-900">
      <Header
        lang={lang}
        onLangChange={setLang}
        screen={screen}
        hasPlan={!!plan}
        onNavigate={handleNavigate}
        isOnline={isOnline}
        swReady={swReady}
        t={t}
      />

      <div className="flex-1">
        {screen === 'home' && (
          <HomeScreen
            lang={lang}
            rules={CANONICAL_RULES}
            t={t}
            onSelectThinai={handleSelectThinai}
          />
        )}

        {screen === 'wizard' && (
          <WizardScreen
            lang={lang}
            rules={CANONICAL_RULES}
            t={t}
            step={wizardStep}
            onStepChange={setWizardStep}
            value={userInput}
            onChange={setUserInput}
            onBackHome={() => handleNavigate('home')}
            onGenerate={handleGeneratePlan}
          />
        )}

        {screen === 'dashboard' && plan && (
          <>
            <DashboardScreen
              lang={lang}
              t={t}
              input={userInput}
              result={plan}
              rules={CANONICAL_RULES}
              onEditInputs={() => handleNavigate('wizard')}
              onStartOver={handleStartOver}
            />
            <PrintReport
              lang={lang}
              t={t}
              input={userInput}
              result={plan}
              rules={CANONICAL_RULES}
            />
          </>
        )}
      </div>

      <footer className="no-print border-t border-stone-200 bg-white mt-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
          <span>
            {t.app.title} ({t.app.subtitle}) ·{' '}
            {CANONICAL_PLANTS.length}{' '}
            {lang === 'ta'
              ? 'சரிபார்க்கப்பட்ட தமிழகத் தாவரங்கள்'
              : 'verified Tamil Nadu species'}
          </span>
          <span>MIT License · Botanical Dataset CC BY-SA 4.0</span>
        </div>
      </footer>
    </div>
  );
}
