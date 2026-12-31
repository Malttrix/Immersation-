import { hydrateArticle, articleIsPublic } from "./lib/article-studio";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  Compass,
  Layers,
  Sparkles,
  Workflow,
  TrendingUp,
  Activity,
  Cpu,
  Coins,
  ArrowUpRight,
  ArrowRight,
  Mail,
  CheckCircle,
  Menu,
  X,
  Volume2,
  VolumeX,
  FileText,
  User,
  ShoppingBag,
  CreditCard,
  Lock,
  Unlock,
  Trash2,
  ShieldCheck,
  Database,
  Settings,
  Check, ChevronDown,
  BookOpen
} from "lucide-react";
import {
  navigationLinks,
  productBooks,
  footerContent
} from "./data";
import { supabase, isSupabaseConfigured, isNexoraAuth, NEXORA_REDIRECT } from "./lib/supabase";
import { defaultArticles } from "./articlesData";
import { subscribeToSendfox } from "./lib/sendfox";
import { track } from "./lib/track";
import { View, resolvePath, pathForView, browserShouldHandle } from "./lib/routes";
import HomeView from "./components/HomeView";
import SupportView from "./components/SupportView";
import PageHero, { NextPage, hasNextPage } from "./components/fx/PageHero";
import Ridge from "./components/fx/Ridge";
import { useScrollFX } from "./components/fx/useScrollFX";
import { reducedMotion } from "./components/fx/InkLandscape";
import AboutView from "./components/AboutView";
import PrivacyView from "./components/PrivacyView";
import TermsView from "./components/TermsView";
import NewsletterView from "./components/NewsletterView";
import MindfulnessPillarView from "./components/MindfulnessPillarView";
import AIPillarView from "./components/AIPillarView";
import WealthPillarView from "./components/WealthPillarView";
import ArticlesView from "./components/ArticlesView";
import ReadingRoomView from "./components/ReadingRoomView";
import ListeningRoomView from "./components/ListeningRoomView";
import DigitalPublishingView from "./components/DigitalPublishingView";
import EditorialIntelligenceView from "./components/EditorialIntelligenceView";
import AIToolkitsView from "./components/AIToolkitsView";
import AudioExperiencesView from "./components/AudioExperiencesView";
import WealthFrameworksView from "./components/WealthFrameworksView";
import PillarsView from "./components/PillarsView";
import { secureFetch, loadLibrary } from "./lib/security-api";
import { adminAccessFromResponse, requiresAdminRecheckReset, type AdminAccessState } from "./lib/admin-access";
import SEOHead from "./components/SEOHead";

const AdminDashboard = lazy(() => import("./components/AdminDashboard"));

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private droneOscs: OscillatorNode[] = [];
  private droneGains: GainNode[] = [];
  private masterGain: GainNode | null = null;
  private isDronePlaying = false;

  private initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playChime() {
    this.initContext();
    if (!this.ctx) return;
    
    const now = this.ctx.currentTime;
    
    // Pentatonic calm wind chime notes
    const frequencies = [783.99, 987.77, 1174.66, 1318.51, 1567.98];
    const gains = [0.10, 0.07, 0.05, 0.04, 0.03];
    
    frequencies.forEach((freq, index) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq + (index * 4), now + 1.5);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(gains[index], now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0 + index * 0.5);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now);
      osc.stop(now + 4.5);
    });
    
    // Grounding bass note (low G)
    const lowFreqs = [196.00, 293.66];
    lowFreqs.forEach((freq) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now);
      osc.stop(now + 2.5);
    });
  }

  toggleAmbient(state: boolean) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    if (state && !this.isDronePlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.20, now + 1.5);

      const freqs = [98.00, 146.83, 196.00, 246.94, 293.66];
      const vols = [0.05, 0.04, 0.03, 0.02, 0.02];

      this.droneOscs = [];
      this.droneGains = [];

      freqs.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq + (Math.sin(idx) * 0.5), now + 10);
        
        gain.gain.setValueAtTime(vols[idx], now);
        
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.12 + (idx * 0.03);
        lfoGain.gain.value = vols[idx] * 0.35;
        
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        
        lfo.start(now);
        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        this.droneOscs.push(osc);
        this.droneGains.push(gain);
      });

      this.isDronePlaying = true;
    } else if (!state && this.isDronePlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 1.5);

      const currentOscs = [...this.droneOscs];
      setTimeout(() => {
        if (!this.isDronePlaying) {
          currentOscs.forEach(o => {
            try { o.stop(); } catch(e){}
          });
        }
      }, 1600);

      this.droneOscs = [];
      this.droneGains = [];
      this.isDronePlaying = false;
    }
  }
}

const initialLocation = resolvePath(typeof window === "undefined" ? "/" : window.location.pathname);

/** The local, reviewed wording wins over older product text still stored in the database. */
const mergeProduct = (p: any) => {
  const local: any = productBooks.find(b => b.id === p.id);
  return { ...local, ...p, ...(local ? { description: local.description, tagline: local.tagline } : {}) };
};

const ensureBilingualHelper = (field: any, defaultEn = "", defaultZh = "") => {
  if (typeof field === "string") {
    return { en: field, zh: field };
  }
  if (field && typeof field === "object") {
    return {
      en: field.en || defaultEn,
      zh: field.zh || defaultZh
    };
  }
  return { en: defaultEn, zh: defaultZh };
};

const defaultCoverPalettes = [
  { coverColor: "bg-[#1A2F24]", borderColor: "border-[#1A2F24]", textColor: "text-[#F4F1EB]", accentColor: "text-[#B69A6B]" },
  { coverColor: "bg-[#8B5A44]", borderColor: "border-[#8B5A44]", textColor: "text-[#F4F1EB]", accentColor: "text-[#E8DDCF]" },
  { coverColor: "bg-[#1C1C1C]", borderColor: "border-[#1C1C1C]", textColor: "text-[#F4F1EB]", accentColor: "text-[#B69A6B]" },
  { coverColor: "bg-[#2D3A32]", borderColor: "border-[#2D3A32]", textColor: "text-[#F4F1EB]", accentColor: "text-[#E8DDCF]" },
  { coverColor: "bg-[#3D2D20]", borderColor: "border-[#3D2D20]", textColor: "text-[#F4F1EB]", accentColor: "text-[#B69A6B]" },
];

const sanitizeBooks = (items: any[]): any[] => {
  const seen = new Set<string>();
  const uniqueItems: any[] = [];
  (items || []).forEach((b, idx) => {
    if (!b) return;
    const identifier = b.id || `generated-book-id-${Math.random()}`;
    if (!seen.has(identifier)) {
      seen.add(identifier);
      const palette = defaultCoverPalettes[idx % defaultCoverPalettes.length];
      const coverImg = b.cover || b.coverImageUrl || b.cover_image_url || "";
      let rawFlip = (
        (typeof b.html5FlipbookUrl === "string" ? b.html5FlipbookUrl.trim() : "") ||
        (typeof b.flipbookUrl === "string" ? b.flipbookUrl.trim() : "") ||
        (typeof b.html5_flipbook_url === "string" ? b.html5_flipbook_url.trim() : "") ||
        (typeof b.flipbook_url === "string" ? b.flipbook_url.trim() : "") ||
        (typeof b.format === "object" && b.format?.html5FlipbookUrl ? String(b.format.html5FlipbookUrl).trim() : "") ||
        (typeof b.format === "object" && b.format?.flipbookUrl ? String(b.format.flipbookUrl).trim() : "") ||
        ""
      );
      let sanitizedFlipbookUrl = rawFlip;
      if (sanitizedFlipbookUrl.toLowerCase().endsWith(".pdf")) {
        sanitizedFlipbookUrl = "";
      }
      if (sanitizedFlipbookUrl.startsWith("http://")) {
        sanitizedFlipbookUrl = sanitizedFlipbookUrl.replace("http://", "https://");
      }
      uniqueItems.push({
        ...b,
        id: identifier,
        title: ensureBilingualHelper(b.title, "Untitled Product", "未命名产品"),
        description: ensureBilingualHelper(b.description, "", ""),
        tagline: ensureBilingualHelper(b.tagline || b.description, "", ""),
        format: ensureBilingualHelper(b.format, "eBook", "电子书"),
        badge: ensureBilingualHelper(b.badge, "In preparation", "筹备中"),
        pillar: ensureBilingualHelper(b.pillar, "Body", "身体"),
        coverColor: b.coverColor || palette.coverColor,
        borderColor: b.borderColor || palette.borderColor,
        textColor: b.textColor || palette.textColor,
        accentColor: b.accentColor || palette.accentColor,
        cover: coverImg,
        coverImageUrl: coverImg,
        html5FlipbookUrl: sanitizedFlipbookUrl,
        flipbookUrl: sanitizedFlipbookUrl,
      });
    }
  });
  return uniqueItems;
};

const sanitizeArticles = (items: any[]): any[] => {
  const seen = new Set<string>();
  const uniqueItems: any[] = [];
  (items || []).map(hydrateArticle).forEach(a => {
    if (!a) return;
    const identifier = a.id || a.slug || `generated-art-id-${Math.random()}`;
    if (!seen.has(identifier)) {
      seen.add(identifier);
      uniqueItems.push({
        ...a,
        id: identifier,
        title: ensureBilingualHelper(a.title, "Untitled Essay", "无题文章"),
        excerpt: ensureBilingualHelper(a.excerpt || a.description, "", ""),
        description: ensureBilingualHelper(a.description || a.excerpt, "", ""),
        content: ensureBilingualHelper(a.content, "", ""),
        date: ensureBilingualHelper(a.date, "", ""),
        readTime: ensureBilingualHelper(a.readTime, "", ""),
        category: ensureBilingualHelper(a.category, "General", "常规"),
      });
    }
  });
  return uniqueItems;
};

const sanitizeNewsletters = (items: any[]): any[] => {
  const seen = new Set<string>();
  const uniqueItems: any[] = [];
  (items || []).forEach(n => {
    if (!n) return;
    const identifier = n.id || n.issue || `generated-nl-id-${Math.random()}`;
    if (!seen.has(identifier)) {
      seen.add(identifier);
      uniqueItems.push({
        ...n,
        id: identifier,
        title: ensureBilingualHelper(n.title, "Untitled Issue", "未命名特刊"),
        excerpt: ensureBilingualHelper(n.excerpt || n.description, "", ""),
        category: ensureBilingualHelper(n.category, "Newsletter", "新闻信"),
        readTime: ensureBilingualHelper(n.readTime, "5 MIN READ", "阅读时间 5 分钟"),
        content: ensureBilingualHelper(n.content, "", ""),
      });
    }
  });
  return uniqueItems;
};

export default function App() {
  const [lang, setLang] = useState<"en" | "zh">("en");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const [books, setBooks] = useState<any[]>(() => sanitizeBooks([...productBooks]));

  useEffect(() => {
    secureFetch('/api/products').then(r => r.ok ? r.json() : null).then(data => {
      if (data?.products) setBooks(sanitizeBooks(data.products.map(mergeProduct)));
    }).catch(() => {});
  }, []);
  const [articles, setArticles] = useState<any[]>(() => {
    let initial = [...defaultArticles];
    try {
      const saved = localStorage.getItem("immersation_articles");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          initial = initial.map((defArt: any) => {
            const defSlug = defArt.slug || defArt.id;
            const localArt = parsed.find(a => (a.slug || a.id) === defSlug);
            if (localArt) {
              const defTime = new Date(defArt.updatedAt || 0).getTime();
              const localTime = new Date(localArt.updatedAt || 0).getTime();
              // Prefer local if it's newer or equal, allowing edits to persist
              return localTime >= defTime ? { ...defArt, ...localArt } : defArt;
            }
            return defArt;
          });

          // Add locally created articles
          const initialSlugs = new Set(initial.map(a => a.slug || a.id));
          parsed.forEach((localArt: any) => {
            const localSlug = localArt.slug || localArt.id;
            if (localSlug && !initialSlugs.has(localSlug)) {
              initial.push(localArt);
            }
          });
        }
      }
    } catch (e) {
      console.error("Error parsing articles from localStorage", e);
    }
    return sanitizeArticles(initial);
  });

  const visibleArticles = articles.filter(a=>articleIsPublic(a));

  useEffect(() => {
    localStorage.setItem("immersation_articles", JSON.stringify(articles));
  }, [articles]);

  // Fetch articles from Supabase to ensure live sync
  useEffect(() => {
    // 2. Fetch from Supabase if configured
    let articlesSubscription: any = null;
    if (supabase) {
      const fetchSupabaseArticles = () => {
        console.log("fetchSupabaseArticles called");
        supabase.from('articles').select('*').then(({ data, error }) => {
          if (!error && data) {
            // When Supabase is connected, it becomes the ABSOLUTE source of truth.
            // Ignore defaultArticles/localStorage to ensure exact sync with live site.
            const sanitizedData = sanitizeArticles(data);
            
            // Sort by date (descending)
            sanitizedData.sort((a, b) => {
              const dateA = a.date?.en ? new Date(a.date.en).getTime() : 0;
              const dateB = b.date?.en ? new Date(b.date.en).getTime() : 0;
              return dateB - dateA;
            });
            
            setArticles(sanitizedData);
          }
        });
      };
      
      fetchSupabaseArticles();
      
      articlesSubscription = supabase
        .channel('public:articles')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'articles' }, (payload) => {
          console.log("Supabase Realtime: articles table changed", payload);
          fetchSupabaseArticles();
        })
        .subscribe();
    }
    
    return () => {
      if (articlesSubscription && supabase) {
        supabase.removeChannel(articlesSubscription);
      }
    };
  }, []);
  const [newsletterIssues, setNewsletterIssues] = useState<any[]>(() => {
    const saved = localStorage.getItem("immersation_newsletters_v2");
    try {
      const parsed = saved ? JSON.parse(saved) : [];
      return sanitizeNewsletters(Array.isArray(parsed) ? parsed : []);
    } catch (e) {
      console.error("Error parsing newsletters from localStorage", e);
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem("immersation_newsletters_v2", JSON.stringify(newsletterIssues));
  }, [newsletterIssues]);

  // Fetch newsletters from Supabase
  useEffect(() => {
    if (supabase) {
      supabase.from('newsletters').select('*').then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          // Sort by date (descending)
          const merged = [...data].sort((a, b) => {
            const dateA = a.date ? new Date(a.date).getTime() : 0;
            const dateB = b.date ? new Date(b.date).getTime() : 0;
            return dateB - dateA;
          });
          setNewsletterIssues(sanitizeNewsletters(merged));
        }
      });
    }
  }, []);

  const [activeArticleSlug, setActiveArticleSlug] = useState<string | null>(initialLocation.slug);
  const [activeView, setActiveView] = useState<View>(initialLocation.view);
  /** Set for addresses such as /refund-policy that open one section of a longer page. */
  const [activeSection, setActiveSection] = useState<string | null>(initialLocation.section);
  const [lastNonRoomView, setLastNonRoomView] = useState<any>("home");

  useEffect(() => {
    if (activeView !== "reading-room" && activeView !== "listening-room") {
      setLastNonRoomView(activeView);
    }
  }, [activeView]);
  const [selectedReadingBookId, setSelectedReadingBookId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // Cart & Account States
  const [accountOpen, setAccountOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<any[]>([]);
  // Only the server can put a product on sale (SALES_OPEN_PRODUCTS). Nothing else opens the cart.
  const salesOpen = books.some(b => b.on_sale === true);
  const buyBook = (bookId: string) => {
    const book = books.find(b => b.id === bookId && b.on_sale === true);
    if (!book) return;
    setCartItems(prev => prev.some(i => i.id === book.id) ? prev : [...prev, book]);
    setCheckoutStep("cart");
    setCartOpen(true);
    audioEngineRef.current?.playChime();
  };
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminAccessState, setAdminAccessState] = useState<AdminAccessState>("checking");
  const verifiedAdminUserId = useRef<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Google Auth & Admin States
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleEmailInput, setGoogleEmailInput] = useState("");
  const [googleAuthError, setGoogleAuthError] = useState("");
  const [adminTab, setAdminTab] = useState<"overview" | "members" | "books" | "transactions" | "library">("overview");

  const [systemMembers, setSystemMembers] = useState<any[]>(() => {
    const saved = localStorage.getItem("immersation_members");
    if (saved) return JSON.parse(saved);
    return [
    { email: "dreammyhomee@gmail.com", role: "System Administrator", joined: "2026-05-01", status: "Active", regMethod: "Google Account" },
    { email: "support@immersation.com", role: "Active Thought Leader", joined: "2026-05-15", status: "Active", regMethod: "Google Account" },
    { email: "guest.thinker@gmail.com", role: "Active Thought Leader", joined: "2026-06-12", status: "Active", regMethod: "Google Account" },
    { email: "john.doe@gmail.com", role: "Active Thought Leader", joined: "2026-07-02", status: "Active", regMethod: "Google Account" }
  ];
  });
  useEffect(() => {
    localStorage.setItem("immersation_members", JSON.stringify(systemMembers));
  }, [systemMembers]);

  const [systemTransactions, setSystemTransactions] = useState<any[]>([]);
  const [unlockedBookIds, setUnlockedBookIds] = useState<string[]>([]);
  const checkoutAttempt = useRef<{ signature: string; key: string } | null>(null);
  const checkoutBusy = useRef(false);
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "processing" | "success">("cart");
  const [orderReceipt, setOrderReceipt] = useState<any[]>([]);

  const [isRedirectingToStripe, setIsRedirectingToStripe] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    let generation = 0;
    const refresh = async () => {
      const current = ++generation;
      setUnlockedBookIds([]);
      setSystemTransactions([]);
      let session;
      try {
        if (supabase) {
          const result = await supabase.auth.getSession();
          if (result.error) throw result.error;
          session = result.data.session;
        } else session = null;
      } catch {
        if (current === generation) {
          verifiedAdminUserId.current = null;
          setIsAdmin(false);
          setAdminAccessState("unavailable");
        }
        return;
      }
      if (current !== generation) return;
      const userId = session?.user.id ?? null;
      if (requiresAdminRecheckReset(verifiedAdminUserId.current, userId)) {
        verifiedAdminUserId.current = null;
        setIsAdmin(false);
        setAdminAccessState(userId ? "checking" : "denied");
      }
      setUserEmail(session?.user.email || null);
      if (session) { setShowGoogleModal(false); setIsSigningIn(false); }
      let adminResponse: Response | null = null;
      try {
        adminResponse = session ? await secureFetch('/api/admin/me') : null;
      } catch {
        if (current === generation) {
          verifiedAdminUserId.current = null;
          setIsAdmin(false);
          setAdminAccessState("unavailable");
        }
        return;
      }
      if (current !== generation) return;
      const authorized = !!adminResponse?.ok;
      verifiedAdminUserId.current = authorized ? userId : null;
      setIsAdmin(authorized);
      setAdminAccessState(adminAccessFromResponse(!!session, adminResponse?.status ?? null));
      if (session) await secureFetch('/api/claim-purchases', { method: 'POST' }).catch(() => {});
      const library = await loadLibrary().catch(() => []);
      if (current !== generation) return;
      setUnlockedBookIds(library);
      if (adminResponse?.ok && supabase) {
        const { data } = await supabase.from('products').select('*').not('id','like','\\_\\_%');
        if (current === generation && data) setBooks(sanitizeBooks(data));
      } else {
        const catalog = await secureFetch('/api/products').then(r => r.ok ? r.json() : null).catch(() => null);
        if (current === generation && catalog?.products) setBooks(sanitizeBooks(catalog.products.map(mergeProduct)));
      }
      if (adminResponse?.ok) {
        const response = await secureFetch('/api/admin/orders');
        const data = await response.json();
        if (current === generation && response.ok) setSystemTransactions((data.orders || []).map((o: any) => ({
          id: o.id, email: o.customer_email, item: o.commerce_order_items.map((i: any) => i.title).join(', '),
          amount: o.amount / 100, currency: o.currency, date: o.paid_at || o.created_at,
          status: o.status === 'paid' ? 'Paid' : o.status, refundedAmount: o.refunded_amount / 100
        })));
      }
    };
    void refresh();
    const subscription = supabase?.auth.onAuthStateChange((_event, session) => {
      generation++;
      if (requiresAdminRecheckReset(verifiedAdminUserId.current, session?.user.id ?? null)) {
        verifiedAdminUserId.current = null;
        setIsAdmin(false);
        setAdminAccessState(session ? "checking" : "denied");
      }
      setTimeout(() => void refresh(), 0);
    }).data.subscription;
    const onMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data?.type === 'OAUTH_AUTH_SUCCESS') void refresh();
    };
    window.addEventListener('message', onMessage);
    // Remove obsolete client credentials and fabricated purchase evidence, never read them as authority.
    ['immersation_unlocked_books','immersation_transactions','immersation_api_settings','sendfox_api_key','immersation_user_email','immersation_login_type','immersation_books'].forEach(k => localStorage.removeItem(k));
    return () => { generation++; subscription?.unsubscribe(); window.removeEventListener('message', onMessage); };
  }, []);

  useEffect(() => {
    if (!window.opener || !supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) { window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, window.location.origin); window.close(); }
    });
    return () => subscription.unsubscribe();
  }, []);

  // Nexora desktop opens Google sign-in in Chrome and hands the one-time code back to this window.
  useEffect(() => {
    if (!isNexoraAuth || !supabase) return;
    let mounted = true, busy = false;
    const onAuth = async (event: Event) => {
      const code = (event as CustomEvent).detail?.code ?? (event as CustomEvent).detail;
      if (busy || typeof code !== "string" || !/^[A-Za-z0-9_-]{16,160}$/.test(code)) return;
      busy = true;
      try {
        const { error } = await supabase!.auth.exchangeCodeForSession(code);
        if (error && mounted) setGoogleAuthError("Sign-in could not be completed. Start again from this Nexora window.");
      } catch {
        if (mounted) setGoogleAuthError("Sign-in could not be completed. Start again from this Nexora window.");
      } finally { busy = false; if (mounted) setIsSigningIn(false); }
    };
    const onUnavailable = () => { setIsSigningIn(false); setGoogleAuthError("Could not open Chrome. Check that Google Chrome is installed, then try again."); };
    window.addEventListener("nexora:immersation-auth", onAuth);
    window.addEventListener("nexora:immersation-auth-unavailable", onUnavailable);
    return () => { mounted = false; window.removeEventListener("nexora:immersation-auth", onAuth); window.removeEventListener("nexora:immersation-auth-unavailable", onUnavailable); };
  }, []);

  // Check for OAuth error in URL on mount
  useEffect(() => {
    
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const error = hashParams.get('error');
    const errorDescription = hashParams.get('error_description');
    
    if (error) {
      alert(`OAuth Error: ${errorDescription || error}\n\nPlease check your Supabase Redirect URLs configuration. Ensure that ${window.location.origin} is explicitly listed as a Redirect URL.`);
      window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
    }
  }, []);

  // Verify Stripe checkout session (either on mount or in-app)
  const verifyAndCompleteSession = async (sessionId: string) => {
    setCheckoutStep("processing");
    setCartOpen(true);

    try {
      const res = await secureFetch(`/api/verify-session?session_id=${encodeURIComponent(sessionId)}`);
      const data = await res.json();
      if (data.paid && data.books) {
        setUnlockedBookIds(await loadLibrary());
        // Reconstruct cart items or receipt items
        const allAvailableBooks = books && books.length > 0 ? books : productBooks;
        let items = data.books.map((id: string) => 
          allAvailableBooks.find((b: any) => b.id === id)
        ).filter(Boolean);

        if (items.length === 0 && cartItems.length > 0) {
          items = [...cartItems];
        }
        
        setOrderReceipt(items);
        setCheckoutStep("success");
        setCartItems([]); // Clear cart upon success

        // Clean URL query parameters
        const cleanUrl = window.location.origin + window.location.pathname + window.location.hash;
        window.history.replaceState({}, document.title, cleanUrl);

        if (audioEngineRef.current) audioEngineRef.current.playChime();
      } else {
        setCheckoutStep("cart");
        setPaymentError(data.message || (data.status === 'expired' ? 'Checkout expired. Please start again.' : data.status === 'failed' ? 'Payment was declined or failed. Please try again.' : 'Payment confirmation is pending. Refresh this page to check again; do not pay again.'));

      }
    } catch (err) {
      console.error("Error verifying Stripe session:", err);
      setCheckoutStep("cart");
      setPaymentError("Connection interrupted. Refresh to check payment confirmation; do not pay again.");
    }
  };

  // Verify Stripe checkout session on mount (redirected back from Stripe)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkoutSuccess = params.get("checkout_success");
    const sessionId = params.get("session_id");

    if (checkoutSuccess && sessionId) {
      verifyAndCompleteSession(sessionId);
    } else if (params.get("checkout_canceled") === "true") {
      checkoutAttempt.current = null;
      setPaymentError("Payment canceled. Your cart is ready when you are.");
      setCheckoutStep("cart");
      setCartOpen(true);
      // Clean URL query parameters
      const cleanUrl = window.location.origin + window.location.pathname + window.location.hash;
      window.history.replaceState({}, document.title, cleanUrl);
    }
  }, [lang]);

  const handleStripeCheckout = async () => {
    if (checkoutBusy.current) return;
    checkoutBusy.current = true;
    setPaymentError(null);
    const signature = JSON.stringify(cartItems.map(i => i.id).sort());
    if (!checkoutAttempt.current || checkoutAttempt.current.signature !== signature) {
      checkoutAttempt.current = { signature, key: crypto.randomUUID() };
    }
    track("checkout_start", { item: cartItems.map(i => i.id).join("_") });
    setIsRedirectingToStripe(true);
    setCheckoutStep("processing");
    if (audioEngineRef.current) audioEngineRef.current.playChime();

    try {
      const context = await secureFetch('/api/checkout-context');
      if (!context.ok) throw new Error((await context.json()).message || 'Secure checkout is temporarily unavailable.');
      const response = await secureFetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": checkoutAttempt.current.key,
        },
        body: JSON.stringify({
          items: cartItems.map(i => ({ productId: i.id, quantity: 1 })),
        }),
      });

      const data = await response.json();
      if (response.ok && data.url && new URL(data.url).hostname === "checkout.stripe.com") {
        // For real Stripe hosted checkout:
        // Check if running inside an iframe (e.g. AI Studio preview)
        const isIframe = window.top !== window;
        if (isIframe) {
          // Stripe hosted checkout page blocks loading inside iframes for PCI compliance (showing a skeleton/blank page).
          // Open Stripe Checkout in a new window/tab so payment loads cleanly
          const opened = window.open(data.url, "_blank");
          if (!opened) {
            // If popup blocker intercepted window.open, fall back to top navigation
            try {
              window.top!.location.href = data.url;
            } catch (e) {
              window.location.href = data.url;
            }
          } else {
            setCheckoutStep("cart");
          }
        } else {
          window.location.href = data.url;
        }
      } else {
        if (data.code === "CHECKOUT_CLOSED") checkoutAttempt.current = null;
        throw new Error(data.message || "Secure checkout is temporarily unavailable.");
      }
    } catch (error: any) {
      console.error("Stripe Checkout Error:", error);
      setPaymentError(lang === "en" 
        ? `Could not connect to payment gateway: ${error.message}` 
        : `支付网关连接失败: ${error.message}`);
      setCheckoutStep("cart");
    } finally {
      checkoutBusy.current = false;
      setIsRedirectingToStripe(false);
    }
  };

  // Reset checkout step when cart closes
  useEffect(() => {
    if (!cartOpen) {
      setCheckoutStep("cart");
    }
  }, [cartOpen]);

  useEffect(() => {
    track("page_view");
    if (activeView === "digital-publishing" || activeView === "ai-toolkits" || activeView === "wealth-frameworks" || activeView === "audio-experiences") track("product_view", { item: activeView });
    if (activeView === "reading-room") track("sample_open", { item: selectedReadingBookId || "library" });
  }, [activeView, activeArticleSlug]);

  // An essay counts as read when the reader has passed its midpoint and stayed at least 20 seconds.
  useEffect(() => {
    if (activeView !== "articles" || !activeArticleSlug) return;
    track("essay_open", { item: activeArticleSlug });
    const opened = Date.now();
    const check = () => {
      const body = document.querySelector(".prose-immersation, .journal-reading-main");
      if (!body || Date.now() - opened < 20000) return;
      const box = body.getBoundingClientRect();
      if (box.top + box.height / 2 > window.innerHeight * 0.6) return;
      track("essay_read", { item: activeArticleSlug });
      stop();
    };
    const timer = window.setInterval(check, 2000);
    const stop = () => window.clearInterval(timer);
    return stop;
  }, [activeView, activeArticleSlug]);

  const audioEngineRef = useRef<AmbientAudioEngine | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /** Every in-app move goes through here. It accepts an address or a view name. */
  const handleNavigation = (target: string) => {
    const [address, hash] = target.replace(/^#(?=.)/, "/").split("#");
    const next = resolvePath(address || window.location.pathname);
    const apply = () => {
      setMobileMenuOpen(false);
      setActiveView(next.view);
      setActiveArticleSlug(next.slug);
      setActiveSection(next.section || hash || null);
      if (next.view === "reading-room") setSelectedReadingBookId(null);
    };
    const same = next.view === activeView && next.slug === activeArticleSlug;
    if (window.location.pathname !== next.path) window.history.pushState({}, "", next.path + (hash ? `#${hash}` : ""));
    if (same) {
      apply();
      if (!next.section && !hash) window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      return;
    }
    const swap = () => {
      flushSync(apply);
      const section = (next.section || hash) && document.getElementById(next.section || hash);
      if (section) section.scrollIntoView({ behavior: "instant" as ScrollBehavior }); else window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    const doc = document as any;
    if (doc.startViewTransition && !reducedMotion() && next.view !== "admin") doc.startViewTransition(swap); else swap();
  };

  // One listener serves every link on the site. Links keep real addresses, so keyboard use,
  // new tabs and copied links work, and a plain click changes page without a reload.
  const navigateRef = useRef(handleNavigation);
  navigateRef.current = handleNavigation;
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || browserShouldHandle(event) || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname.startsWith("/api/") || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return;
      if (url.pathname === window.location.pathname && url.hash) return; // in-page anchor
      event.preventDefault();
      navigateRef.current(url.pathname + url.hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Views changed from inside a component still get the right address.
  useEffect(() => {
    if (resolvePath(window.location.pathname).view === activeView && resolvePath(window.location.pathname).slug === activeArticleSlug) return;
    window.history.pushState({}, "", pathForView(activeView, activeArticleSlug));
  }, [activeView, activeArticleSlug]);

  useEffect(() => {
    if (!activeSection) return;
    const timer = window.setTimeout(() => document.getElementById(activeSection)?.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" }), 120);
    return () => window.clearTimeout(timer);
  }, [activeSection, activeView]);

  useEffect(() => { document.documentElement.lang = lang === "en" ? "en" : "zh-Hans"; }, [lang]);

  // Listen to browser Back/Forward navigation (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const next = resolvePath(window.location.pathname);
      setActiveView(next.view);
      setActiveArticleSlug(next.slug);
      setActiveSection(next.section);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    audioEngineRef.current = new AmbientAudioEngine();

    return () => {
      audioEngineRef.current?.toggleAmbient(false);
    };
  }, []);

  const handleToggleAmbient = () => {
    if (!audioEngineRef.current) return;
    const newState = !ambientOn;
    setAmbientOn(newState);
    audioEngineRef.current.toggleAmbient(newState);
    audioEngineRef.current.playChime();
  };

  const mainContainerRef = useRef<HTMLDivElement>(null);
  useScrollFX(mainContainerRef, activeView + (activeArticleSlug || ""));

  const handleSubscribe = (email: string, tags: string[]) => subscribeToSendfox(email, { tags }, true);

  return (
    <div id="immersation-app" ref={mainContainerRef} className="relative bg-[#F4F1EB] min-h-screen overflow-x-clip selection:bg-[#1A2F24] selection:text-[#F4F1EB] antialiased">
      {/* Dynamic SEO Head Manager */}
      <SEOHead activeView={activeView} activeArticleSlug={activeArticleSlug} articles={visibleArticles} lang={lang} />

      {/* Paper Grain Pattern Overlay - Establishes brand texture */}
      <div className="paper-grain" id="bg-grain"></div>

      <a href="#main-content" className="skip-link">{lang === "en" ? "Skip to content" : "跳到正文"}</a>

      {/* Slide-over Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-[100] overflow-hidden animate-fade-in" id="cart-drawer-overlay">
          {/* Backdrop blur */}
          <div 
            className="absolute inset-0 bg-[#1C1C1C]/40 backdrop-blur-sm transition-opacity duration-500"
            onClick={() => setCartOpen(false)}
          ></div>
          
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-[#F4F1EB] border-l border-[#D8D2C6] flex flex-col shadow-2xl relative animate-slide-in">
              {/* Header */}
              <div className="px-6 py-6 border-b border-[#D8D2C6]/50 flex items-center justify-between">
                <h3 className="font-serif text-xl font-normal text-[#1A2F24] tracking-tight">
                  {lang === "en" ? "Your Cart" : "我的购物车"}
                </h3>
                <button 
                  onClick={() => setCartOpen(false)}
                  className="text-[#1C1C1C]/60 hover:text-[#8B5A44] transition-colors p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {paymentError && <div role="alert" className="mx-6 mt-4 p-3 border border-amber-300 bg-amber-50 text-sm">{paymentError}</div>}
              {/* Content */}
              <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col justify-between">
                {checkoutStep === "success" ? (
                  <div className="text-center my-auto flex flex-col items-center justify-center py-8 animate-fade-in" id="checkout-success-view">
                    <CheckCircle className="w-16 h-16 text-[#1A2F24] mb-6 stroke-[1.25]" />
                    <h4 className="font-serif text-2xl font-normal text-[#1A2F24] tracking-tight mb-3">
                      {lang === "en" ? "Order Confirmed" : "订购成功"}
                    </h4>
                    <p className="font-sans text-xs text-[#1C1C1C]/60 max-w-sm mx-auto mb-6 leading-relaxed">
                      {lang === "en" 
                        ? "Thank you for your trust. Your personal intelligence library has been upgraded successfully."
                        : "感谢您的信任。您的个人智识图书馆已成功加载已购项目。"}
                    </p>

                    {/* Receipt Details card */}
                    <div className="w-full bg-[#E8DDCF]/35 border border-[#D8D2C6] rounded-sm p-5 text-left mb-8" id="checkout-receipt-details">
                      <span className="text-[8px] font-mono tracking-widest text-[#8B5A44] block mb-3 uppercase">
                        {lang === "en" ? "TRANSACTION RECEIPT" : "交易账单"}
                      </span>
                      <div className="space-y-2 mb-4">
                        {orderReceipt.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <span className="font-serif text-[#1C1C1C]/80 truncate max-w-[220px]">
                              {typeof item.title === "object" && item.title !== null ? (item.title[lang] || item.title.en || item.title.zh) : (item.title || "")}
                            </span>
                            <span className="font-mono text-[#8B5A44] font-semibold">
                              ${(item.price || 19.00).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="border-t border-[#D8D2C6]/50 pt-3 flex justify-between items-center text-xs font-semibold text-[#1A2F24]">
                        <span>{lang === "en" ? "Total Paid" : "实付总额"}</span>
                        <span className="font-mono">
                          ${orderReceipt.reduce((acc, item) => acc + (item.price || 19.00), 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="mt-4 pt-3 border-t border-[#D8D2C6]/20 text-[10px] text-[#1C1C1C]/40 space-y-1">
                        <div>
                          <span className="font-medium">User Account:</span> {userEmail}
                        </div>
                        <div>
                          <span className="font-medium">Order Reference:</span> IMM-{Math.floor(100000 + Math.random() * 900000)}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setCartOpen(false);
                        setAccountOpen(true);
                      }}
                      className="w-full bg-[#1A2F24] hover:bg-[#8B5A44] text-[#F4F1EB] font-display text-xs font-semibold uppercase tracking-[0.2em] py-4 rounded-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 group"
                    >
                      <span>{lang === "en" ? "Open Digital Library" : "进入数字图书馆"}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                ) : checkoutStep === "processing" ? (
                  <div className="text-center my-auto flex flex-col items-center justify-center py-12 animate-pulse" id="checkout-processing-view">
                    {/* Glowing rotating spinner */}
                    <div className="relative w-16 h-16 mb-8 flex items-center justify-center">
                      <div className="absolute inset-0 border-[3px] border-[#8B5A44]/20 rounded-full"></div>
                      <div className="absolute inset-0 border-[3px] border-t-[#8B5A44] rounded-full animate-spin"></div>
                      <div className="w-6 h-6 bg-[#1A2F24] rounded-full opacity-10 animate-ping"></div>
                    </div>
                    <h4 className="font-serif text-lg font-normal text-[#1A2F24] tracking-tight mb-2">
                      {lang === "en" ? "Processing Secure Payment..." : "正在处理安全支付..."}
                    </h4>
                    <p className="font-sans text-xs text-[#1C1C1C]/50 max-w-xs mx-auto leading-relaxed mb-6">
                      {lang === "en" 
                        ? "Encrypting payment details & upgrading mind ledger..." 
                        : "正在加密结算数据并同步您的心智资产库..."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep("cart")}
                      className="text-[10px] font-display uppercase tracking-widest text-[#8B5A44] hover:underline cursor-pointer px-4 py-2 border border-[#8B5A44]/30 rounded-sm"
                    >
                      {lang === "en" ? "Cancel & Return to Cart" : "取消并返回购物车"}
                    </button>
                  </div>
                ) : cartItems.length === 0 ? (
                  <div className="text-center my-auto flex flex-col items-center justify-center py-12 animate-fade-in" id="checkout-empty-view">
                    <ShoppingBag className="w-12 h-12 text-[#8B5A44]/30 stroke-[1] mb-6" />
                    <p className="font-serif text-base text-[#1C1C1C]/80 mb-2 font-medium">
                      {lang === "en" ? "Your cart is currently empty." : "您的购物车目前为空。"}
                    </p>
                    <p className="font-sans text-xs text-[#1C1C1C]/50 max-w-xs mx-auto mb-8 leading-relaxed">
                      {lang === "en" 
                        ? "Select a digital volume to begin building your Personal Intelligence system." 
                        : "请选择一部数字出版著作，开始构建您的个人智能系统。"}
                    </p>
                    <button
                      onClick={() => {
                        setCartOpen(false);
                        handleNavigation("#products");
                      }}
                      className="bg-[#1A2F24] hover:bg-[#8B5A44] text-[#F4F1EB] font-display text-xs font-semibold uppercase tracking-[0.2em] px-8 py-3 rounded-sm transition-brand shadow-sm cursor-pointer"
                    >
                      {lang === "en" ? "Browse Products" : "浏览精选产品"}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col h-full justify-between animate-fade-in" id="checkout-cart-view">
                    <div className="flex-1 overflow-y-auto">
                      <span className="text-[9px] font-display tracking-widest text-[#8B5A44] uppercase font-bold block mb-4">
                        {lang === "en" ? "SELECTED VOLUMES" : "已选智识著作"}
                      </span>
                      <div className="space-y-4 pr-1">
                        {cartItems.map((item) => (
                          <div 
                            key={item.id} 
                            className="flex items-center gap-4 bg-white/50 border border-[#D8D2C6]/60 p-4 rounded-sm relative group hover:border-[#8B5A44]/50 transition-colors"
                          >
                            <div className="w-10 h-13 bg-[#1A2F24] text-white rounded-xs flex items-center justify-center shadow-sm flex-shrink-0 font-serif text-[10px] font-bold">
                              VOL
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="font-serif text-sm font-semibold text-[#1A2F24] truncate">
                                {typeof item.title === "object" && item.title !== null ? (item.title[lang] || item.title.en || item.title.zh) : (item.title || "")}
                              </h5>
                              <p className="font-sans text-[10px] text-[#1C1C1C]/50 mt-1">
                                {typeof item.format === "object" && item.format !== null ? item.format[lang] : (item.format || "Digital Volume")}
                              </p>
                              <div className="font-mono text-xs font-semibold text-[#8B5A44] mt-1.5">
                                ${(item.price || 19.00).toFixed(2)}
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setCartItems(prev => prev.filter(i => i.id !== item.id));
                              }}
                              className="text-[#1C1C1C]/40 hover:text-red-600 p-1.5 cursor-pointer rounded-full hover:bg-red-50 transition-colors"
                              title={lang === "en" ? "Remove item" : "移除项目"}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Footer / Summary block */}
                    <div className="border-t border-[#D8D2C6]/50 pt-6 mt-6">
                      <div className="space-y-2 mb-6">
                        <div className="flex justify-between text-xs text-[#1C1C1C]/60">
                          <span>{lang === "en" ? "Subtotal" : "商品小计"}</span>
                          <span className="font-mono">${cartItems.reduce((acc, item) => acc + (item.price || 19.00), 0).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xs text-[#1C1C1C]/60">
                          <span>{lang === "en" ? "Tax" : "增值税"}</span>
                          <span className="font-mono">$0.00</span>
                        </div>
                        <div className="border-t border-[#D8D2C6]/30 my-2 pt-2 flex justify-between text-sm font-semibold text-[#1A2F24]">
                          <span>{lang === "en" ? "Total Due" : "应付总额"}</span>
                          <span className="font-mono text-[#8B5A44]">${cartItems.reduce((acc, item) => acc + (item.price || 19.00), 0).toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Security badge */}
                      <div className="flex items-center gap-2 bg-[#1A2F24]/5 border border-[#1A2F24]/10 rounded-sm p-3 mb-4 text-[#1A2F24]">
                        <ShieldCheck className="w-4 h-4 text-[#8B5A44]" />
                        <span className="text-[10px] font-sans">
                          {lang === "en" 
                            ? "Payment details are entered on Stripe"
                            : "支付信息将在 Stripe 页面中填写"}
                        </span>
                      </div>

                      {/* Primary Live Stripe Checkout Button */}
                      <button
                        onClick={handleStripeCheckout}
                        className="w-full bg-[#1A2F24] hover:bg-[#8B5A44] text-[#F4F1EB] font-display text-xs font-semibold uppercase tracking-[0.2em] py-4 rounded-sm transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                        disabled={isRedirectingToStripe}
                        id="btn-stripe-checkout"
                      >
                        {isRedirectingToStripe ? (
                          <div className="flex items-center gap-2">
                            <span className="w-4 h-4 border-2 border-[#F4F1EB] border-t-transparent rounded-full animate-spin"></span>
                            <span>{lang === "en" ? "Connecting Stripe..." : "正在连接 Stripe..."}</span>
                          </div>
                        ) : (
                          <>
                            <span>{lang === "en" ? "Proceed to Secure Payment" : "前往安全支付"}</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                      
                      {/* Live Security & Payment Methods Trust Card */}
                      <div className="mt-4 p-3.5 bg-[#E8DDCF]/35 border border-[#D8D2C6]/70 rounded-sm text-left">
                        <div className="flex items-center justify-between text-[10px] text-[#1A2F24] font-medium mb-1.5">
                          <span className="flex items-center gap-1.5 font-display uppercase tracking-wider text-[9px] text-[#8B5A44]">
                            <Lock className="w-3.5 h-3.5 text-[#8B5A44]" />
                            <span>{lang === "en" ? "Direct Stripe Gateway" : "Stripe 官方安全网关"}</span>
                          </span>
                          <span className="font-mono text-[9px] text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-1.5 py-0.5 rounded-xs">
                            {lang === "en" ? "HOSTED CHECKOUT" : "托管结账页面"}
                          </span>
                        </div>
                        <p className="font-sans text-[11px] text-[#1C1C1C]/75 leading-relaxed mb-2.5">
                          {lang === "en"
                            ? "Checkout availability is checked when you continue. Available payment methods appear on Stripe’s secure page."
                            : "继续操作时将检查结账服务。可用支付方式会在 Stripe 安全页面中显示，付款确认后授予访问权限。"}
                        </p>
                        <div className="flex items-center justify-between text-[9px] font-mono text-stone-500 pt-2 border-t border-[#D8D2C6]/40">
                          <span>{lang === "en" ? "Accepted:" : "支持方式:"}</span>
                          <span className="text-stone-700 font-semibold tracking-wider">Shown at checkout</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over My Account Drawer */}
      {accountOpen && (
        <div className="fixed inset-0 z-[100] overflow-hidden animate-fade-in" id="account-drawer-overlay">
          {/* Backdrop blur */}
          <div 
            className="absolute inset-0 bg-[#1C1C1C]/40 backdrop-blur-sm transition-opacity duration-500"
            onClick={() => setAccountOpen(false)}
          ></div>
          
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-[#F4F1EB] border-l border-[#D8D2C6] flex flex-col shadow-2xl relative animate-slide-in">
              {/* Header */}
              <div className="px-6 py-6 border-b border-[#D8D2C6]/50 flex items-center justify-between">
                <h3 className="font-serif text-xl font-normal text-[#1A2F24] tracking-tight">
                  {lang === "en" ? "My Account" : "我的账户"}
                </h3>
                <button 
                  onClick={() => setAccountOpen(false)}
                  className="text-[#1C1C1C]/60 hover:text-[#8B5A44] transition-colors p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-between">
                {!userEmail ? (
                  <div className="my-auto flex flex-col justify-center">
                    <div className="text-center mb-8">
                      <User className="w-12 h-12 text-[#8B5A44]/30 stroke-[1] mx-auto mb-4" />
                      <h4 className="font-serif text-lg font-normal text-[#1A2F24] tracking-tight">
                        {lang === "en" ? "Access Your Digital Library" : "访问您的数字图书馆"}
                      </h4>
                      <p className="font-sans text-xs text-[#1C1C1C]/50 mt-2 max-w-xs mx-auto leading-relaxed">
                        {lang === "en" 
                          ? "Sign in using Google to securely unlock your purchased digital volumes and guides." 
                          : "使用 Google 账号安全登录，以解锁您已购的数字著作与指南。"}
                      </p>
                    </div>

                    <button 
                      onClick={() => {
                        setShowGoogleModal(true);
                      }}
                      disabled={isSigningIn}
                      className="w-full flex items-center justify-center bg-white border border-[#D8D2C6] hover:border-[#8B5A44] hover:bg-white/90 text-[#1C1C1C] font-display text-xs font-semibold uppercase tracking-[0.15em] py-4 rounded-sm transition-all shadow-sm hover:shadow-md cursor-pointer disabled:opacity-50"
                      id="btn-google-signin"
                    >
                      {isSigningIn ? (
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-[#8B5A44] border-t-transparent rounded-full animate-spin"></span>
                          <span>{lang === "en" ? "Connecting..." : "连接中..."}</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center">
                          <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                          </svg>
                          <span>{lang === "en" ? "Continue with Google" : "使用 Google 账号继续"}</span>
                        </div>
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col h-full justify-between">
                    <div className="flex flex-col">
                      {/* Signed-in profile details */}
                      <div className="border-b border-[#D8D2C6]/50 pb-6 mb-6 text-left">
                        <span className="text-[9px] font-display uppercase tracking-widest text-[#8B5A44] block mb-1">
                          {isAdmin
                            ? (lang === "en" ? "SYSTEM ADMINISTRATOR" : "系统超级管理员")
                            : (lang === "en" ? "ACTIVE THOUGHT LEADER" : "活跃思想领袖")}
                        </span>
                        <h4 className="font-serif text-lg font-normal text-[#1A2F24] truncate">
                          {userEmail}
                        </h4>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`w-2 h-2 rounded-full animate-pulse ${isAdmin ? "bg-red-600" : "bg-[#8B5A44]"}`}></span>
                          <span className="text-[10px] font-display uppercase tracking-wider text-[#1C1C1C]/60">
                            {isAdmin
                              ? (lang === "en" ? "Membership: Top-Tier Sovereign Admin" : "会员身份：终极主权系统管理员")
                              : (lang === "en" ? "Membership: Founding Thinker" : "会员身份：创始思想者")}
                          </span>
                        </div>
                      </div>

                      {/* Admin Tab Selector */}
                      {isAdmin && (
                        <div className="flex border-b border-[#D8D2C6]/30 mb-6 font-display text-[9px] tracking-widest uppercase font-bold">
                          <button
                            type="button"
                            onClick={() => setAdminTab("overview")}
                            className={`flex-1 pb-3 text-center transition-all border-b-2 flex items-center justify-center gap-1.5 ${
                              adminTab !== "library"
                                ? "border-[#8B5A44] text-[#8B5A44]"
                                : "border-transparent text-stone-400 hover:text-stone-600"
                            }`}
                          >
                            <Settings className="w-3.5 h-3.5" />
                            <span>{lang === "en" ? "Admin Console" : "管理控制台"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setAdminTab("library")}
                            className={`flex-1 pb-3 text-center transition-all border-b-2 flex items-center justify-center gap-1.5 ${
                              adminTab === "library"
                                ? "border-[#8B5A44] text-[#8B5A44]"
                                : "border-transparent text-stone-400 hover:text-stone-600"
                            }`}
                          >
                            <Database className="w-3.5 h-3.5" />
                            <span>{lang === "en" ? "My Library" : "数字图书馆"}</span>
                          </button>
                        </div>
                      )}

                      {/* View rendering based on adminTab */}
                      {isAdmin && adminTab !== "library" ? (
                        <div className="space-y-4 animate-fade-in text-left">
                          <button
                            type="button"
                            onClick={() => {
                              setAccountOpen(false);
                              setActiveView("admin");
                              if (audioEngineRef.current) audioEngineRef.current.playChime();
                            }}
                            className="w-full bg-[#8B5A44] hover:bg-[#1A2F24] text-[#F4F1EB] font-display text-[10px] font-bold uppercase tracking-[0.15em] py-3 rounded-xs transition-colors flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg cursor-pointer"
                          >
                            <Database className="w-3.5 h-3.5" />
                            <span>{lang === "en" ? "Launch Executive Dashboard" : "启动全维度决策控制台"}</span>
                          </button>

                          {/* Inner Admin Navigation */}
                          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-[#D8D2C6]/20 font-display text-[9px] uppercase tracking-wider font-bold">
                            <button
                              type="button"
                              onClick={() => setAdminTab("overview")}
                              className={`px-2 py-1 rounded-xs transition-colors ${adminTab === "overview" ? "bg-[#1A2F24]/10 text-[#1A2F24]" : "text-stone-400 hover:text-[#1C1C1C]"}`}
                            >
                              {lang === "en" ? "Overview" : "系统配置"}
                            </button>
                            <span className="text-stone-300">|</span>
                            <button
                              type="button"
                              onClick={() => setAdminTab("members")}
                              className={`px-2 py-1 rounded-xs transition-colors ${adminTab === "members" ? "bg-[#1A2F24]/10 text-[#1A2F24]" : "text-stone-400 hover:text-[#1C1C1C]"}`}
                            >
                              {lang === "en" ? "Members" : "成员列表"}
                            </button>
                            <span className="text-stone-300">|</span>
                            <button
                              type="button"
                              onClick={() => setAdminTab("transactions")}
                              className={`px-2 py-1 rounded-xs transition-colors ${adminTab === "transactions" ? "bg-[#1A2F24]/10 text-[#1A2F24]" : "text-stone-400 hover:text-[#1C1C1C]"}`}
                            >
                              {lang === "en" ? "Transactions" : "账单流水"}
                            </button>
                          </div>

                          {/* Overview Content */}
                          {adminTab === "overview" && (
                            <div className="space-y-4 animate-fade-in text-left">
                              {/* Stat Cards */}
                              <div className="grid grid-cols-2 gap-3">
                                <div className="bg-[#1A2F24]/5 border border-[#D8D2C6]/40 p-3 rounded-sm">
                                  <span className="text-[9px] font-display text-stone-500 uppercase tracking-wider block">{lang === "en" ? "Unrefunded payments (latest 200)" : "未退款付款（最近 200 笔）"}</span>
                                  <span className="text-sm font-mono font-bold text-[#8B5A44] block mt-0.5">
                                    ${systemTransactions.filter(tx => tx.status === "Paid").reduce((acc, tx) => acc + tx.amount, 0).toFixed(2)}
                                  </span>
                                </div>
                                <div className="bg-[#1A2F24]/5 border border-[#D8D2C6]/40 p-3 rounded-sm">
                                  <span className="text-[9px] font-display text-stone-500 uppercase tracking-wider block">{lang === "en" ? "Members" : "注册思想者"}</span>
                                  <span className="text-sm font-serif font-semibold text-[#1A2F24] block mt-0.5">
                                    {systemMembers.length} {lang === "en" ? "Users" : "人"}
                                  </span>
                                </div>
                              </div>

                              <div className="border border-[#D8D2C6] rounded-sm p-4 text-xs">
                                {lang === 'en' ? 'Stripe mode is controlled by protected deployment settings. Open the dashboard for payment diagnostics.' : 'Stripe 模式由安全的部署环境配置控制。请在管理面板查看支付诊断。'}
                              </div>

                              {/* Book Control */}
                              <div className="bg-[#E8DDCF]/25 border border-[#D8D2C6]/50 rounded-sm p-4 space-y-3 text-left">
                                <span className="text-[10px] font-bold text-[#8B5A44] uppercase tracking-wider block">
                                  {lang === "en" ? "Global Asset Access Controls" : "全数字资产授权面板"}
                                </span>
                                <p className="text-[9px] text-stone-500 leading-normal">
                                  {lang === "en" ? "Grant or revoke library assets on this System Administrator account instantly." : "在此管理员账户上一键授权或恢复初始智识图书馆库藏。"}
                                </p>
                                <div className="flex gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      loadLibrary().then(setUnlockedBookIds);
                                      if (audioEngineRef.current) audioEngineRef.current.playChime();
                                    }}
                                    className="flex-1 bg-[#1A2F24] hover:bg-[#8B5A44] text-[#F4F1EB] text-[9px] font-display uppercase tracking-wider py-2 rounded-xs transition-colors"
                                  >
                                    {lang === "en" ? "Refresh Access" : "刷新权限"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      loadLibrary().then(setUnlockedBookIds);
                                      if (audioEngineRef.current) audioEngineRef.current.playChime();
                                    }}
                                    className="flex-1 bg-white hover:bg-stone-50 text-red-700 border border-red-200 text-[9px] font-display uppercase tracking-wider py-2 rounded-xs transition-colors"
                                  >
                                    {lang === "en" ? "Reload Library" : "刷新书库"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Members Content */}
                          {adminTab === "members" && (
                            <div className="space-y-3 animate-fade-in text-left">
                              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">
                                {lang === "en" ? "Registered Thinkers Directory" : "智枢阁注册成员目录"}
                              </span>
                              <div className="max-h-[220px] overflow-y-auto border border-[#D8D2C6]/30 rounded-sm bg-white/30">
                                <table className="w-full text-[10px] text-left">
                                  <thead className="bg-[#E8DDCF]/50 font-display uppercase tracking-wider text-stone-600 border-b border-[#D8D2C6]/40">
                                    <tr>
                                      <th className="p-2 font-semibold">{lang === "en" ? "Google Email" : "邮箱地址"}</th>
                                      <th className="p-2 font-semibold">{lang === "en" ? "Role" : "系统角色"}</th>
                                      <th className="p-2 font-semibold text-center">{lang === "en" ? "Action" : "操作"}</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[#D8D2C6]/20 font-mono">
                                    {systemMembers.map((m, idx) => (
                                      <tr key={idx} className="hover:bg-white/50">
                                        <td className="p-2 text-stone-800 font-sans truncate max-w-[120px]">{m.email === "dreammyhomee@gmail.com" ? "support@immersation.com" : m.email}</td>
                                        <td className="p-2 text-[8px]">
                                          <span className={`px-1.5 py-0.5 rounded-xs font-sans font-semibold uppercase ${m.email === "dreammyhomee@gmail.com" ? "bg-red-50 text-red-700 border border-red-200" : "bg-[#1A2F24]/10 text-[#1A2F24]"}`}>
                                            {m.email === "dreammyhomee@gmail.com" ? "ADMIN" : "MEMBER"}
                                          </span>
                                        </td>
                                        <td className="p-2 text-center font-sans">
                                          {m.email !== "dreammyhomee@gmail.com" ? (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setSystemMembers(systemMembers.filter(member => member.email !== m.email));
                                              }}
                                              className="text-red-600 hover:underline cursor-pointer"
                                            >
                                              {lang === "en" ? "Revoke" : "解散"}
                                            </button>
                                          ) : (
                                            <span className="text-stone-400">-</span>
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                              <form 
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  const formData = new FormData(e.currentTarget);
                                  const email = formData.get("newEmail") as string;
                                  if (email && !systemMembers.some(m => m.email === email)) {
                                    setSystemMembers([...systemMembers, { email, role: "Active Thought Leader", joined: "2026-07-08", status: "Active" }]);
                                    e.currentTarget.reset();
                                    if (audioEngineRef.current) audioEngineRef.current.playChime();
                                  }
                                }}
                                className="flex gap-2 mt-2"
                              >
                                <input
                                  type="email"
                                  name="newEmail"
                                  required
                                  placeholder={lang === "en" ? "new.thinker@gmail.com" : "追加模拟注册邮箱..."}
                                  className="flex-1 bg-white border border-[#D8D2C6] rounded-xs px-2.5 py-1.5 text-[11px] font-sans focus:outline-none focus:border-[#8B5A44]"
                                />
                                <button
                                  type="submit"
                                  className="bg-[#1A2F24] text-[#F4F1EB] px-3 py-1.5 text-[9px] font-display uppercase tracking-wider rounded-xs hover:bg-[#8B5A44]"
                                >
                                  {lang === "en" ? "Add" : "追加"}
                                </button>
                              </form>
                            </div>
                          )}

                          {/* Transactions Content */}
                          {adminTab === "transactions" && (
                            <div className="space-y-3 animate-fade-in text-left">
                              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">
                                {lang === "en" ? "Platform Ledger Entries" : "平台数字交易流水分支系统"}
                              </span>
                              <div className="max-h-[220px] overflow-y-auto border border-[#D8D2C6]/30 rounded-sm bg-white/30">
                                <table className="w-full text-[10px] text-left">
                                  <thead className="bg-[#E8DDCF]/50 font-display uppercase tracking-wider text-stone-600 border-b border-[#D8D2C6]/40">
                                    <tr>
                                      <th className="p-2 font-semibold">TXID</th>
                                      <th className="p-2 font-semibold">{lang === "en" ? "Email" : "账单账户"}</th>
                                      <th className="p-2 font-semibold">{lang === "en" ? "Amount" : "实付"}</th>
                                      <th className="p-2 font-semibold">{lang === "en" ? "Date" : "日期"}</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[#D8D2C6]/20 font-mono">
                                    {systemTransactions.map((tx, idx) => (
                                      <tr key={idx} className="hover:bg-white/50">
                                        <td className="p-2 text-stone-400">{tx.id}</td>
                                        <td className="p-2 text-stone-800 font-sans truncate max-w-[120px]">{tx.email === "dreammyhomee@gmail.com" ? "support@immersation.com" : tx.email}</td>
                                        <td className="p-2 text-[#8B5A44] font-semibold">${tx.amount.toFixed(2)}</td>
                                        <td className="p-2 text-stone-500">{tx.date}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div>
                          <h5 className="text-[10px] font-display font-bold uppercase tracking-wider text-[#1C1C1C]/60 mb-4 text-left">
                            {lang === "en" ? "Your Digital Library" : "您的数字图书馆"}
                          </h5>
                          <div className="flex flex-col gap-3">
                            {books.map((book) => {
                              const isUnlocked = unlockedBookIds.includes(book.id) || Number(book.price || 0) === 0;
                              return (
                                <div 
                                  key={book.id}
                                  onClick={() => {
                                    if (isUnlocked) {
                                      setAccountOpen(false);
                                      setSelectedReadingBookId(book.id);
                                      setActiveView("reading-room");
                                      window.scrollTo({ top: 0, behavior: "smooth" });
                                    } else buyBook(book.id);
                                  }}
                                  className={`flex items-center gap-4 p-3 border rounded-sm cursor-pointer transition-all group ${
                                    isUnlocked 
                                      ? "bg-white/40 hover:bg-white/80 border-[#D8D2C6]/50 hover:border-[#8B5A44]/50" 
                                      : "bg-[#1C1C1C]/5 border-[#D8D2C6]/30 hover:border-[#8B5A44]/40 opacity-90"
                                  }`}
                                >
                                  <div className={`w-8 h-10 ${book.coverColor} rounded-xs flex items-center justify-center flex-shrink-0 shadow-sm relative`}>
                                    <span className="text-[8px] font-mono text-[#F4F1EB]/80 font-bold">VOL</span>
                                    {!isUnlocked && (
                                      <div className="absolute inset-0 bg-black/45 rounded-xs flex items-center justify-center">
                                        <Lock className="w-3 h-3 text-white/90" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0 text-left">
                                    <h6 className="font-serif text-xs font-normal text-[#1A2F24] truncate group-hover:text-[#8B5A44]">
                                      {typeof book?.title === "object" && book?.title !== null ? (book.title[lang] || book.title.en || book.title.zh) : (book?.title || "")}
                                    </h6>
                                    <p className="text-[9px] font-sans truncate flex items-center gap-1 mt-0.5">
                                      {isUnlocked ? (
                                        <span className="text-green-700 font-medium">
                                          {lang === "en" ? "Access Enabled" : "可直接阅读"}
                                        </span>
                                      ) : (
                                        <span className="text-[#8B5A44] font-medium flex items-center gap-0.5">
                                          <Lock className="w-2.5 h-2.5 inline" />
                                          {lang === "en" ? `Unlock ($${(book.price || 19.00).toFixed(2)})` : `付费解锁 ($${(book.price || 19.00).toFixed(2)})`}
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                  <ArrowUpRight className="w-3 h-3 text-[#1C1C1C]/30 group-hover:text-[#8B5A44] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Sign out */}
                    <div className="mt-8 border-t border-[#D8D2C6]/50 pt-6">
                      <button 
                        onClick={async () => {
                          if (supabase) {
                            try {
                              await supabase.auth.signOut();
                            } catch (e) {
                              console.warn("Supabase signOut error skipped:", e);
                            }
                          }
                          localStorage.removeItem("immersation_user_email");
                          localStorage.removeItem("immersation_login_type");
                          setUserEmail(null);
                          setAdminTab("library");
                          if (audioEngineRef.current) audioEngineRef.current.playChime();
                        }}
                        className="w-full border border-[#D8D2C6] hover:border-[#8B5A44] text-[#1C1C1C]/70 hover:text-[#8B5A44] font-display text-[10px] font-bold uppercase tracking-[0.2em] py-3 rounded-sm transition-colors bg-transparent cursor-pointer"
                      >
                        {lang === "en" ? "Sign Out" : "退出登录"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Minimalist Header (Seamlessly overlaps with transparent background at scroll top) */}
      {activeView !== "reading-room" && activeView !== "listening-room" && activeView !== "admin" && (
        <header id="main-header" className={`site-header ${scrolled || mobileMenuOpen ? "is-solid" : ""}`}>
          <div className="site-header-inner">
            <a href="/" className="site-logo" id="logo-anchor">
              <img src="https://cms.immersation.com/wp-content/uploads/2026/07/IMMERSATION-LOGO-scaled.png" alt="Immersation" width="190" height="48" referrerPolicy="no-referrer" onError={e => e.currentTarget.parentElement?.classList.add("no-img")} />
              <img src="https://cms.immersation.com/wp-content/uploads/2026/07/IMMERSATION-LOGO-Light-scaled.png" alt="" className="logo-light" width="190" height="48" referrerPolicy="no-referrer" onError={e => e.currentTarget.parentElement?.classList.add("no-img")} />
              <span aria-hidden="true">Immersation</span>
            </a>
            <nav className="site-nav" id="desktop-nav" aria-label={lang === "en" ? "Main" : "主导航"}>
              {navigationLinks.map(link => {
                const current = pathForView(activeView).startsWith(link.href) || link.children?.some(c => c.href === pathForView(activeView));
                return (
                  <div key={link.href} className="site-nav-item">
                    <a href={link.href} aria-current={pathForView(activeView, activeArticleSlug) === link.href ? "page" : undefined} className={current ? "is-current" : ""}>
                      {link.label[lang]}{link.children && <ChevronDown aria-hidden="true" />}
                    </a>
                    {link.children && <div className="site-nav-menu"><div>{link.children.map(c => <a key={c.href} href={c.href}>{c.label[lang]}</a>)}</div></div>}
                  </div>
                );
              })}
            </nav>
            <div className="site-tools" id="desktop-utilities">
              <button type="button" className="site-lang" onClick={() => setLang(lang === "en" ? "zh" : "en")} lang={lang === "en" ? "zh-Hans" : "en"} id="btn-lang">{lang === "en" ? "中文" : "English"}</button>
              <button type="button" onClick={() => { setAccountOpen(true); audioEngineRef.current?.playChime(); }} id="btn-my-account"><User aria-hidden="true" /><span>{userEmail ? (lang === "en" ? "Account" : "账户") : (lang === "en" ? "Sign in" : "登录")}</span></button>
              {(salesOpen || cartItems.length > 0) && <button type="button" onClick={() => { setCheckoutStep("cart"); setCartOpen(true); }} id="btn-cart"><ShoppingBag aria-hidden="true" /><span>{lang === "en" ? "Cart" : "购物车"} ({cartItems.length})</span></button>}
              <button type="button" className="site-menu-button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-expanded={mobileMenuOpen} aria-controls="mobile-menu-drawer" aria-label={lang === "en" ? "Menu" : "菜单"} id="btn-mobile-menu">{mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
            </div>
          </div>
          {mobileMenuOpen && (
            <nav className="site-mobile" id="mobile-menu-drawer" aria-label={lang === "en" ? "Menu" : "菜单"}>
              {navigationLinks.map(link => (
                <div key={link.href}>
                  <a href={link.href}>{link.label[lang]}</a>
                  {link.children && <div>{link.children.map(c => <a key={c.href} href={c.href}>{c.label[lang]}</a>)}</div>}
                </div>
              ))}
              <div><a href="/support">{lang === "en" ? "Support" : "支持"}</a></div>
            </nav>
          )}
        </header>

      )}

      <div id="main-content" tabIndex={-1} className={activeView === "home" || activeView === "admin" || activeView.endsWith("-room") ? "" : "inner-page"}>
      {!(activeView === "articles" && activeArticleSlug) && <PageHero key={activeView} view={activeView} lang={lang} />}
      {activeView === "home" ? (
        <>
          <HomeView lang={lang} articles={visibleArticles} onSubscribe={handleSubscribe} />
        </>
      ) : activeView === "about" ? (
        <AboutView 
          lang={lang} 
          onBackToHome={() => setActiveView("home")} 
          onPlayChime={() => audioEngineRef.current?.playChime()} 
        />
      ) : activeView === "privacy" ? (
        <PrivacyView 
          lang={lang} 
          onBackToHome={() => setActiveView("home")} 
          onPlayChime={() => audioEngineRef.current?.playChime()} 
        />
      ) : activeView === "support" ? (
        <SupportView lang={lang} />
      ) : activeView === "newsletter" ? (
        <NewsletterView 
          lang={lang} 
          onBackToHome={() => setActiveView("home")} 
          onPlayChime={() => audioEngineRef.current?.playChime()} 
          newsletterIssues={newsletterIssues.length > 0 ? newsletterIssues : undefined}
        />
      ) : activeView === "pillar-mindfulness" ? (
        <MindfulnessPillarView 
          lang={lang} 
          articles={visibleArticles}
          onBackToHome={() => setActiveView("home")} 
          onPlayChime={() => audioEngineRef.current?.playChime()} 
          onNavigateToNewsletter={() => {
            setActiveView("newsletter");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onNavigateToArticle={(slug) => handleNavigation(pathForView("articles", slug))}
        />
      ) : activeView === "pillar-ai" ? (
        <AIPillarView 
          lang={lang} 
          articles={visibleArticles}
          onBackToHome={() => setActiveView("home")} 
          onPlayChime={() => audioEngineRef.current?.playChime()} 
          onNavigateToNewsletter={() => {
            setActiveView("newsletter");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onNavigateToArticle={(slug) => handleNavigation(pathForView("articles", slug))}
        />
      ) : activeView === "pillar-wealth" ? (
        <WealthPillarView 
          lang={lang} 
          articles={visibleArticles}
          onBackToHome={() => setActiveView("home")} 
          onPlayChime={() => audioEngineRef.current?.playChime()} 
          onNavigateToNewsletter={() => {
            setActiveView("newsletter");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onNavigateToArticle={(slug) => handleNavigation(pathForView("articles", slug))}
        />
      ) : activeView === "pillars" ? (
        <PillarsView
          lang={lang}
          onBackToHome={() => {
            setActiveView("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onNavigateToPillar={(pillar) => {
            if (pillar === "mindfulness") {
              setActiveView("pillar-mindfulness");
            } else if (pillar === "ai") {
              setActiveView("pillar-ai");
            } else if (pillar === "wealth") {
              setActiveView("pillar-wealth");
            }
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onPlayChime={() => audioEngineRef.current?.playChime()}
          onNavigateToNewsletter={() => {
            setActiveView("newsletter");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      ) : activeView === "articles" ? (
        <ArticlesView
          lang={lang}
          onBackToHome={() => {
            setActiveView("home");
            window.history.pushState({}, "", "/");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onPlayChime={() => audioEngineRef.current?.playChime()}
          activeArticleSlug={activeArticleSlug}
          onNavigateToArticle={(slug) => handleNavigation(pathForView("articles", slug))}
          articles={visibleArticles}
        />
      ) : activeView === "reading-room" ? (
        <ReadingRoomView
          lang={lang}
          selectedBookId={selectedReadingBookId}
          unlockedBookIds={unlockedBookIds}
          booksData={books.map(mergeProduct)}
          onUnlockBook={buyBook}
          onBackToHome={() => {
            setActiveView(lastNonRoomView);
            setSelectedReadingBookId(null);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onPlayChime={() => audioEngineRef.current?.playChime()}
        />
      ) : activeView === "listening-room" ? (
        <ListeningRoomView
          lang={lang}
          onBackToHome={() => {
            setActiveView(lastNonRoomView);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onPlayChime={() => audioEngineRef.current?.playChime()}
        />
      ) : activeView === "digital-publishing" ? (
        <DigitalPublishingView
          lang={lang}
          books={books.map(mergeProduct)}
          onBackToHome={() => {
            setActiveView("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onPlayChime={() => audioEngineRef.current?.playChime()}
          onNavigateToReadingRoom={(bookId) => {
            track("book_card_click", { item: bookId, source: "digital_publishing" });
            setActiveView("reading-room");
            setSelectedReadingBookId(bookId);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      ) : activeView === "editorial-intelligence" ? (
        <EditorialIntelligenceView
          lang={lang}
          articles={visibleArticles}
          newsletterIssues={newsletterIssues}
          onBackToHome={() => {
            setActiveView("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onPlayChime={() => audioEngineRef.current?.playChime()}
          onNavigateToNewsletter={() => {
            setActiveView("newsletter");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onNavigateToArticles={(slug) => {
            if (slug) {
              handleNavigation(pathForView("articles", slug));
            } else {
              handleNavigation("/articles");
            }
          }}
        />
      ) : activeView === "ai-toolkits" ? (
        <AIToolkitsView
          lang={lang}
          onBackToHome={() => {
            setActiveView("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onPlayChime={() => audioEngineRef.current?.playChime()}
        />
      ) : activeView === "audio-experiences" ? (
        <AudioExperiencesView
          lang={lang}
          onBackToHome={() => {
            setActiveView("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onPlayChime={() => audioEngineRef.current?.playChime()}
          onNavigateToListeningRoom={() => {
            setActiveView("listening-room");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      ) : activeView === "wealth-frameworks" ? (
        <WealthFrameworksView
          lang={lang}
          onBackToHome={() => {
            setActiveView("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onPlayChime={() => audioEngineRef.current?.playChime()}
        />
      ) : activeView === "admin" ? (
        isAdmin ? (
          <Suspense fallback={<p className="min-h-screen grid place-items-center">Loading…</p>}><AdminDashboard
            lang={lang}
            userEmail={userEmail}
            systemMembers={systemMembers}
            setSystemMembers={setSystemMembers}
            systemTransactions={systemTransactions}
            setSystemTransactions={setSystemTransactions}
            books={books}
            setBooks={setBooks}
            articles={articles}
            setArticles={setArticles}
            newsletterIssues={newsletterIssues}
            setNewsletterIssues={setNewsletterIssues}
            onClose={() => {
              setActiveView("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          /></Suspense>
        ) : adminAccessState === "checking" || adminAccessState === "unavailable" ? (
          <div className="min-h-screen bg-[#F4F1EB] flex flex-col items-center justify-center p-6 text-center" role="status" aria-live="polite">
            <p className="text-sm text-stone-600">{adminAccessState === "checking"
              ? (lang === "en" ? "Checking administrator access…" : "正在验证管理员权限…")
              : (lang === "en" ? "Unable to verify administrator access. Please refresh and try again." : "无法验证管理员权限，请刷新后重试。")}</p>
          </div>
        ) : (
          <div className="min-h-screen bg-[#F4F1EB] flex flex-col items-center justify-center p-6 text-center">
            <Lock className="w-16 h-16 text-[#8B5A44] mb-4" />
            <h1 className="font-serif text-3xl font-semibold text-[#1A2F24] mb-2">
              {lang === "en" ? "Access Denied" : "访问受限"}
            </h1>
            <p className="text-sm text-stone-600 max-w-md mb-6">
              {lang === "en" 
                ? "This console is reserved for authorized administrators. Please sign in with an administrator account."
                : "此控制台仅供授权管理员访问。请使用管理员账户登录。"}
            </p>
            <button
              onClick={() => {
                setActiveView("home");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="bg-[#1A2F24] hover:bg-[#8B5A44] text-[#F4F1EB] font-display text-xs font-semibold uppercase tracking-widest px-6 py-3 rounded-xs transition-colors cursor-pointer"
            >
              {lang === "en" ? "Return to Library" : "返回数字图书馆"}
            </button>
          </div>
        )
      ) : (
        <TermsView 
          lang={lang} 
          onBackToHome={() => setActiveView("home")} 
          onPlayChime={() => audioEngineRef.current?.playChime()} 
        />
      )}

      {hasNextPage(activeView, activeArticleSlug) && <NextPage view={activeView} lang={lang} />}
      </div>

      {/* Footer (Replicating Deep Cypress block layout from image_7c5c07.jpg) */}
      {activeView !== "admin" && activeView !== "reading-room" && activeView !== "listening-room" && (
        <footer id="main-footer" className={`site-footer ${activeView === "home" || hasNextPage(activeView, activeArticleSlug) ? "over-night" : ""}`}>
          <Ridge seed={83} color="#1A2F24" className="site-footer-ridge" />
          <div className="ix-wrap site-footer-grid">
            <div className="site-logo-foot">
              <img onError={e => { e.currentTarget.style.display = "none"; }} src="https://cms.immersation.com/wp-content/uploads/2026/07/IMMERSATION-LOGO-Light-scaled.png" alt="Immersation｜智枢阁" width="190" height="48" loading="lazy" referrerPolicy="no-referrer" />
              <p>{footerContent.subSlogan[lang]}</p>
              <small>{footerContent.affiliation[lang]}</small>
            </div>
            {footerContent.columns.map(column => (
              <nav key={column.title.en} aria-label={column.title[lang]}>
                <h2>{column.title[lang]}</h2>
                <ul>{column.links.map(link => <li key={link.href}><a href={link.href}>{link.label[lang]}</a></li>)}</ul>
              </nav>
            ))}
          </div>
          <div className="ix-wrap site-footer-end">
            <span>© 2026 Immersation｜智枢阁</span>
            <button type="button" onClick={() => setLang(lang === "en" ? "zh" : "en")} lang={lang === "en" ? "zh-Hans" : "en"}>{lang === "en" ? "中文" : "English"}</button>
          </div>
        </footer>

      )}

      {showGoogleModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200] flex items-center justify-center p-4 animate-fade-in" id="google-auth-modal">
          <div className="bg-white text-stone-900 w-full max-w-[420px] rounded-lg shadow-2xl p-8 border border-stone-200 font-sans text-left flex flex-col justify-between min-h-[500px] relative animate-scale-in">
            {/* Close button */}
            <button
              onClick={() => {
                setShowGoogleModal(false);
                setGoogleAuthError("");
              }}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 p-1.5 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Google Logo */}
            <div className="flex flex-col items-center text-center mt-4">
              <svg className="w-8 h-8 mb-4" viewBox="0 0 24 24" width="32" height="32" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
              </svg>
              <h3 className="text-xl font-normal text-stone-800 tracking-tight">
                {lang === "en" ? "Sign in with Google" : "使用 Google 账号登录"}
              </h3>
              <p className="text-xs text-stone-500 mt-1.5">
                {lang === "en" ? "to continue to Immersation" : "继续前往 Immersation（智枢阁）"}
              </p>
            </div>

            {/* Email form & choices */}
            <div className="my-6 space-y-4">
              {/* Error indicator */}
              {googleAuthError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-sm">
                  {googleAuthError}
                </div>
              )}

              {/* Supabase OAuth Integration */}
              {isSupabaseConfigured ? (
                <button
                  type="button"
                  onClick={async () => {
                    if (supabase) {
                      setIsSigningIn(true);
                      setGoogleAuthError("");
                      if (isNexoraAuth) {
                        try {
                          const { data, error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: NEXORA_REDIRECT, skipBrowserRedirect: true } });
                          if (error || !data?.url) setGoogleAuthError("Could not start Google sign-in. Try again from this Nexora window.");
                          else { const url = new URL(data.url); url.searchParams.delete("skip_http_redirect"); setGoogleAuthError(""); window.location.assign(url.href); }
                        } finally { setIsSigningIn(false); }
                        return;
                      }
                      const inIframe = window.self !== window.top;
                      
                      if (inIframe) {
                        alert(lang === "en" 
                          ? "Note: Google Sign-In requires top-level navigation. Since you are previewing inside the AI Studio iframe, the callback might result in a 404 page. For full testing, please use your live deployed website." 
                          : "注意：Google 登录需要在顶层窗口进行。由于您正在 AI Studio 预览版中测试，回调可能会跳转到 404 页面。请在您真实部署的网站上进行完整测试。");
                      }
                      
                      const { data, error } = await supabase.auth.signInWithOAuth({
                        provider: "google",
                        options: {
                          redirectTo: window.location.origin,
                          skipBrowserRedirect: true, // Always use popup for cleaner SPA experience
                        },
                      });
                      if (error) {
                        setGoogleAuthError(error.message);
                        setIsSigningIn(false);
                      } else if (data?.url) {
                        // Open the authorization URL in a popup window
                        const width = 600;
                        const height = 700;
                        const left = window.screen.width / 2 - width / 2;
                        const top = window.screen.height / 2 - height / 2;
                        
                        const authWindow = window.open(
                          data.url,
                          "google_oauth_popup",
                          `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes,status=yes`
                        );
                        
                        if (!authWindow) {
                          // Fallback to a direct redirect if popup is blocked
                          window.location.href = data.url;
                        } else {
                          // Stop spinner if popup opened successfully, modal will close when message received
                          setIsSigningIn(false);
                        }
                      }
                    }
                  }}
                  className="w-full flex items-center justify-center gap-3 bg-white border border-stone-200 hover:border-[#8B5A44] font-sans text-xs font-semibold py-3 px-4 rounded-sm tracking-wide transition-all shadow-sm hover:shadow-md cursor-pointer mb-2"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                  </svg>
                  <span className="text-[#1a73e8]">{isNexoraAuth ? (lang === "en" ? "Sign in with Google in Chrome" : "在 Chrome 中使用 Google 登录") : (lang === "en" ? "Continue with Google" : "使用 Google 继续")}</span>
                </button>
              ) : <p>Secure sign-in is temporarily unavailable.</p>}
              {isNexoraAuth ? <p className="font-sans text-xs text-stone-600 mt-3">{lang === "en" ? "Finish sign-in in Chrome and allow it to reopen Nexora. Immersation will check your admin access there." : "在 Chrome 完成登录并允许返回 Nexora，Immersation 将核验你的管理员权限。"}</p> : <>
              <input type="email" value={googleEmailInput} onChange={e => setGoogleEmailInput(e.target.value)} placeholder="Email for a secure sign-in link" className="w-full border p-3" />
              <button disabled={!supabase || isSigningIn} onClick={async () => {
                if (!supabase) return;
                setIsSigningIn(true);
                const { error } = await supabase.auth.signInWithOtp({ email: googleEmailInput, options: { emailRedirectTo: window.location.origin } });
                setGoogleAuthError(error ? 'Unable to send sign-in link. Please try again.' : 'Check your email for your secure sign-in link.');
                setIsSigningIn(false);
              }} className="w-full border p-3">Send secure sign-in link</button>
              </>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
