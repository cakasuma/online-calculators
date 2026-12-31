// Per-route SEO metadata. Imported by the app (for runtime <head> updates)
// and by the build-time prerender script (for static HTML emission).
// Keep this module side-effect-free and free of browser-only globals.

import type { Locale } from "@/lib/i18n";
import { buildCurrencyRoutes } from "./currencyPairs";

export const SITE_ORIGIN = "https://hellokalku.com";
export const SITE_NAME = "HelloKalku";
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-default.png`;

export type RouteSlug =
  | "home"
  | "salary"
  | "epf"
  | "housing"
  | "tax"
  | "carloan"
  | "fd"
  | "asb"
  | "yearend"
  | "savings"
  | "bonus"
  /** /zakat-pendapatan: income zakat by state. */
  | "zakatincome"
  | "bmi"
  | "currency"
  /** Per-pair currency converter pages, e.g. "fx-usd-myr". */
  | `fx-${string}`
  | "normal"
  | "scientific"
  | "faraid"
  | "zakat"
  | "wasiat"
  | "blog"
  | "privacy"
  | "terms"
  | "about"
  | "contact"
  /** /for-agents: embeddable calculators sold to agents and planners. */
  | "agents";

export interface RouteSeoCopy {
  title: string;
  description: string;
  keywords?: string;
  /** Used as the <h1> when prerendered content is emitted. */
  heading?: string;
  /** One-line tagline shown beside the heading in prerendered HTML. */
  tagline?: string;
}

export interface RouteSeoEntry {
  slug: RouteSlug;
  /** Path WITHOUT the locale prefix, e.g. "/" or "/salary". */
  path: string;
  copy: Record<Locale, RouteSeoCopy>;
  /** Whether this route should be included in sitemap.xml + prerender. */
  prerender: boolean;
  /** Priority/changefreq hints for sitemap.xml. */
  sitemap?: { priority?: number; changefreq?: string };
}

export const routes: RouteSeoEntry[] = [
  {
    slug: "home",
    path: "/",
    prerender: true,
    sitemap: { priority: 1.0, changefreq: "weekly" },
    copy: {
      en: {
        title: "Malaysia Take-Home Pay Calculator: Salary, Tax & EPF | HelloKalku",
        description:
          "Find your real take-home pay in Malaysia after EPF, SOCSO, EIS, SKBBK and PCB, then plan your income tax and EPF retirement. Also zakat, faraid and loan tools. Free and private.",
        keywords:
          "malaysia take home pay calculator, salary calculator malaysia, pcb calculator, epf calculator, income tax calculator malaysia",
        heading: "What is your real take-home pay in Malaysia?",
        tagline: "Salary, income tax and EPF in one journey, with zakat, faraid and loan tools alongside.",
      },
      
      ms: {
        title: "Kalkulator Gaji Bersih Malaysia: Gaji, Cukai & EPF | HelloKalku",
        description:
          "Ketahui gaji bersih sebenar anda di Malaysia selepas EPF, SOCSO, SIP, SKBBK dan PCB, kemudian rancang cukai pendapatan dan EPF. Juga zakat, faraid dan alat pinjaman. Percuma dan peribadi.",
        keywords:
          "kalkulator gaji bersih malaysia, kalkulator gaji, kalkulator pcb, kalkulator epf, kalkulator cukai pendapatan",
        heading: "Berapa gaji bersih sebenar anda di Malaysia?",
        tagline: "Gaji, cukai pendapatan dan EPF dalam satu perjalanan, bersama alat zakat, faraid dan pinjaman.",
      },
      id: {
        title: "Kalkulator Gaji Bersih Malaysia: Gaji, Pajak & EPF | HelloKalku",
        description:
          "Ketahui gaji bersih sebenarnya di Malaysia setelah EPF, SOCSO, EIS, SKBBK, dan PCB, lalu rencanakan pajak penghasilan dan EPF. Juga zakat, faraid, dan alat pinjaman. Gratis dan privat.",
        keywords:
          "kalkulator gaji bersih malaysia, kalkulator gaji, kalkulator pcb, kalkulator epf, kalkulator pajak penghasilan",
        heading: "Berapa gaji bersih sebenarnya di Malaysia?",
        tagline: "Gaji, pajak penghasilan, dan EPF dalam satu alur, bersama alat zakat, faraid, dan pinjaman.",
      },
    },
  },
  {
    slug: "salary",
    path: "/salary",
    prerender: true,
    sitemap: { priority: 0.9, changefreq: "monthly" },
    copy: {
      en: {
        title: "Malaysia Salary Calculator 2026 (EPF, SOCSO, EIS, PCB) | HelloKalku",
        description:
          "Estimate your Malaysia take-home pay with EPF, SOCSO, EIS, and PCB deductions. Supports residents, non-residents, Malaysians, and foreign workers.",
        keywords:
          "malaysia salary calculator, take home pay malaysia, epf calculator, socso calculator, pcb calculator, income tax malaysia",
        heading: "Malaysia salary calculator",
        tagline: "EPF, SOCSO, EIS, and PCB take-home pay estimator.",
      },
      
      ms: {
        title: "Kalkulator Gaji Malaysia 2026 (EPF, SOCSO, EIS, PCB) | HelloKalku",
        description:
          "Kira gaji bersih Malaysia dengan potongan EPF, SOCSO, EIS, dan PCB. Menyokong pemastautin, non-pemastautin, dan pekerja asing.",
        heading: "Kalkulator gaji Malaysia",
        tagline: "Anggaran gaji bersih dengan EPF, SOCSO, EIS, dan PCB.",
      },
      id: {
        title: "Kalkulator Gaji Bersih Malaysia 2026 (EPF, SOCSO, EIS, PCB) | HelloKalku",
        description:
          "Hitung gaji bersih Malaysia dengan potongan EPF, SOCSO, EIS, dan PCB. Mendukung penduduk, non-penduduk, dan pekerja asing.",
        heading: "Kalkulator gaji Malaysia",
        tagline: "Estimasi gaji bersih dengan EPF, SOCSO, EIS, dan PCB.",
      },
    },
  },
  {
    slug: "epf",
    path: "/epf-retirement",
    prerender: true,
    sitemap: { priority: 0.85, changefreq: "monthly" },
    copy: {
      en: {
        title: "EPF Retirement Calculator Malaysia 2026 (KWSP Basic Savings) | HelloKalku",
        description:
          "Project your KWSP balance at retirement age. Compares against the 2026 EPF Basic Savings target (RM 270k @ 55, RM 390k @ 60) and estimates your monthly retirement income.",
        keywords:
          "epf calculator malaysia, kwsp retirement calculator, basic savings target, ria retirement calculator, epf projection",
        heading: "EPF retirement projection",
        tagline: "Project your KWSP balance and compare against the Basic Savings target.",
      },
      ms: {
        title: "Kalkulator Persaraan EPF Malaysia 2026 (Simpanan Asas KWSP) | HelloKalku",
        description:
          "Unjurkan baki KWSP anda pada umur persaraan. Bandingkan dengan sasaran Simpanan Asas EPF 2026 (RM 270k @ 55, RM 390k @ 60) dan anggarkan pendapatan persaraan bulanan anda.",
        heading: "Unjuran persaraan EPF",
        tagline: "Unjurkan baki KWSP dan bandingkan dengan sasaran Simpanan Asas.",
      },
      id: {
        title: "Kalkulator Pensiun EPF Malaysia 2026 (Simpanan Asas KWSP) | HelloKalku",
        description:
          "Proyeksikan saldo KWSP Anda pada usia pensiun. Bandingkan dengan target Basic Savings EPF 2026 (RM 270k @ 55, RM 390k @ 60) dan perkirakan pendapatan pensiun bulanan Anda.",
        heading: "Proyeksi pensiun EPF",
        tagline: "Proyeksikan saldo KWSP dan bandingkan dengan target Basic Savings.",
      },
    },
  },
  {
    slug: "housing",
    path: "/housing-loan",
    prerender: true,
    sitemap: { priority: 0.9, changefreq: "monthly" },
    copy: {
      en: {
        title: "Housing Loan Calculator Malaysia 2026 (Stamp Duty + Legal Fees) | HelloKalku",
        description:
          "Calculate your Malaysia home loan monthly repayment plus stamp duty (MOT + loan agreement), legal fees, and total upfront cash. Includes first-home buyer exemption.",
        keywords:
          "housing loan calculator malaysia, home loan calculator, stamp duty calculator malaysia, mot stamp duty, legal fees calculator, loan agreement stamp duty",
        heading: "Malaysia housing loan calculator",
        tagline: "Monthly repayment plus stamp duty, legal fees, and upfront cash.",
      },
      ms: {
        title: "Kalkulator Pinjaman Perumahan Malaysia 2026 (Duti Setem + Yuran Guaman) | HelloKalku",
        description:
          "Kira ansuran bulanan pinjaman rumah Malaysia berserta duti setem (MOT + perjanjian pinjaman), yuran guaman, dan jumlah tunai pendahuluan. Termasuk pengecualian pembeli rumah pertama.",
        heading: "Kalkulator pinjaman perumahan Malaysia",
        tagline: "Ansuran bulanan berserta duti setem, yuran guaman, dan tunai pendahuluan.",
      },
      id: {
        title: "Kalkulator KPR Malaysia 2026 (Bea Meterai + Biaya Hukum) | HelloKalku",
        description:
          "Hitung cicilan bulanan pinjaman rumah Malaysia plus bea meterai (MOT + perjanjian pinjaman), biaya hukum, dan total uang muka. Termasuk pembebasan pembeli rumah pertama.",
        heading: "Kalkulator pinjaman rumah Malaysia",
        tagline: "Cicilan bulanan plus bea meterai, biaya hukum, dan uang muka.",
      },
    },
  },
  {
    slug: "tax",
    path: "/income-tax",
    prerender: true,
    sitemap: { priority: 0.9, changefreq: "monthly" },
    copy: {
      en: {
        title: "Income Tax Calculator Malaysia 2026 (Reliefs + Rebate) | HelloKalku",
        description:
          "Estimate your Malaysia personal income tax for YA 2026. Apply EPF, lifestyle, medical, and education reliefs, see your chargeable income, rebate, tax payable, and effective rate.",
        keywords:
          "income tax calculator malaysia, lhdn tax calculator 2026, tax relief malaysia, pcb calculator, chargeable income, tax rebate malaysia",
        heading: "Malaysia income tax calculator 2026",
        tagline: "Reliefs, rebates, chargeable income, and effective tax rate.",
      },
      ms: {
        title: "Kalkulator Cukai Pendapatan Malaysia 2026 (Pelepasan + Rebat) | HelloKalku",
        description:
          "Anggarkan cukai pendapatan peribadi Malaysia untuk TT 2026. Masukkan pelepasan EPF, gaya hidup, perubatan, dan pendidikan, lihat pendapatan bercukai, rebat, cukai kena dibayar, dan kadar berkesan.",
        heading: "Kalkulator cukai pendapatan Malaysia 2026",
        tagline: "Pelepasan, rebat, pendapatan bercukai, dan kadar cukai berkesan.",
      },
      id: {
        title: "Kalkulator Pajak Penghasilan Malaysia 2026 (Keringanan + Rebat) | HelloKalku",
        description:
          "Perkirakan pajak penghasilan pribadi Malaysia untuk TP 2026. Terapkan keringanan EPF, gaya hidup, medis, dan pendidikan, lihat penghasilan kena pajak, rebat, pajak terutang, dan tarif efektif.",
        heading: "Kalkulator pajak penghasilan Malaysia 2026",
        tagline: "Keringanan, rebat, penghasilan kena pajak, dan tarif efektif.",
      },
    },
  },
  {
    slug: "carloan",
    path: "/car-loan",
    prerender: true,
    sitemap: { priority: 0.85, changefreq: "monthly" },
    copy: {
      en: {
        title: "Car Loan Calculator Malaysia (Hire Purchase + Effective Rate) | HelloKalku",
        description:
          "Calculate your Malaysian car loan instalment from the flat hire purchase rate, plus the true reducing-balance effective interest you actually pay. Free, instant, and private.",
        keywords:
          "car loan calculator malaysia, hire purchase calculator, kereta loan calculator, flat rate vs effective rate, monthly car instalment malaysia",
        heading: "Malaysia car loan calculator",
        tagline: "Monthly hire purchase instalment and the true effective interest rate.",
      },
      ms: {
        title: "Kalkulator Pinjaman Kereta Malaysia (Sewa Beli + Kadar Berkesan) | HelloKalku",
        description:
          "Kira ansuran pinjaman kereta Malaysia anda daripada kadar sewa beli rata, berserta faedah berkesan baki berkurangan sebenar yang anda bayar. Percuma, segera, dan peribadi.",
        heading: "Kalkulator pinjaman kereta Malaysia",
        tagline: "Ansuran sewa beli bulanan dan kadar faedah berkesan sebenar.",
      },
      id: {
        title: "Kalkulator Kredit Mobil Malaysia (Sewa Beli + Tarif Efektif) | HelloKalku",
        description:
          "Hitung cicilan kredit mobil Malaysia Anda dari suku bunga flat sewa beli, plus bunga efektif saldo menurun sebenarnya yang Anda bayar. Gratis, instan, dan privat.",
        heading: "Kalkulator kredit mobil Malaysia",
        tagline: "Cicilan sewa beli bulanan dan tarif bunga efektif sebenarnya.",
      },
    },
  },
  {
    slug: "fd",
    path: "/fixed-deposit",
    prerender: true,
    sitemap: { priority: 0.85, changefreq: "monthly" },
    copy: {
      en: {
        title: "Fixed Deposit Calculator Malaysia (FD Interest + Maturity) | HelloKalku",
        description:
          "Work out the interest and maturity value of a Malaysian fixed deposit, and see how much more you earn by letting it auto-renew and compound. FD interest is tax-exempt for individuals.",
        keywords:
          "fixed deposit calculator malaysia, fd calculator, fd interest calculator, fixed deposit maturity, fd rate malaysia, simpanan tetap",
        heading: "Malaysia fixed deposit calculator",
        tagline: "FD interest, maturity value, and auto-renewal compounding.",
      },
      ms: {
        title: "Kalkulator Simpanan Tetap Malaysia (Faedah FD + Matang) | HelloKalku",
        description:
          "Kira faedah dan nilai matang simpanan tetap Malaysia, dan lihat berapa lebih yang anda peroleh jika dibaharui automatik dan dikompaun. Faedah FD dikecualikan cukai untuk individu.",
        heading: "Kalkulator simpanan tetap Malaysia",
        tagline: "Faedah FD, nilai matang, dan pengkompaunan pembaharuan automatik.",
      },
      id: {
        title: "Kalkulator Deposito Malaysia (Bunga FD + Jatuh Tempo) | HelloKalku",
        description:
          "Hitung bunga dan nilai jatuh tempo deposito Malaysia, dan lihat berapa lebih yang Anda peroleh jika diperpanjang otomatis dan majemuk. Bunga deposito bebas pajak untuk individu.",
        heading: "Kalkulator deposito Malaysia",
        tagline: "Bunga FD, nilai jatuh tempo, dan bunga majemuk perpanjangan otomatis.",
      },
    },
  },
  {
    slug: "asb",
    path: "/asb-dividend",
    prerender: true,
    sitemap: { priority: 0.85, changefreq: "monthly" },
    copy: {
      en: {
        title: "ASB Dividend Calculator 2026 (6.00 sen per unit) | HelloKalku",
        description:
          "Work out your ASB dividend for 2026 at 6.00 sen per unit, paid on your average minimum monthly balance and credited on 1 January 2027. Includes Class B zakat and monthly top-ups.",
        keywords:
          "asb dividend calculator, asb dividend 2026, asb 6 sen, amanah saham bumiputera dividend, asb calculator malaysia, dividen asb 2026",
        heading: "ASB dividend calculator 2026",
        tagline: "Your 2026 distribution at 6.00 sen per unit, on your average minimum monthly balance.",
      },
      ms: {
        title: "Kalkulator Dividen ASB 2026 (6.00 Sen Seunit) | HelloKalku",
        description:
          "Kira dividen ASB 2026 anda pada 6.00 sen seunit, berdasarkan purata baki minimum bulanan dan dikreditkan pada 1 Januari 2027. Termasuk zakat Kelas B dan simpanan bulanan.",
        keywords:
          "kalkulator dividen asb, dividen asb 2026, kira dividen asb, asb 6 sen, agihan pendapatan asb, baki minimum bulanan asb",
        heading: "Kalkulator dividen ASB 2026",
        tagline: "Agihan 2026 anda pada 6.00 sen seunit, atas purata baki minimum bulanan.",
      },
      id: {
        title: "Kalkulator Dividen ASB 2026 (6,00 Sen per Unit) | HelloKalku",
        description:
          "Hitung dividen ASB Malaysia tahun 2026 sebesar 6,00 sen per unit, dari rata-rata saldo minimum bulanan, dikreditkan 1 Januari 2027.",
        heading: "Kalkulator dividen ASB 2026",
        tagline: "Distribusi 2026 sebesar 6,00 sen per unit dari rata-rata saldo minimum bulanan.",
      },
    },
  },
  {
    slug: "yearend",
    path: "/year-end-tax-relief",
    prerender: true,
    sitemap: { priority: 0.85, changefreq: "monthly" },
    copy: {
      en: {
        title: "Last-Minute Tax Relief Malaysia 2026: What to Pay Before 31 Dec | HelloKalku",
        description:
          "Seven YA 2026 reliefs you can still use before 31 December 2026: lifestyle, sports, domestic tourism, medical check-up, PRS, SSPN and EV charger, plus zakat. See how much tax each one saves you.",
        keywords:
          "tax relief before 31 december, last minute tax relief malaysia, ya 2026 tax relief, lhdn tax relief 2026, lifestyle relief 2500, prs tax relief, sspn tax relief, domestic tourism tax relief",
        heading: "Last-minute tax relief before 31 December",
        tagline: "What you can still pay this year to cut your YA 2026 tax, and how much it saves.",
      },
      ms: {
        title: "Pelepasan Cukai Saat Akhir 2026: Apa Perlu Dibayar Sebelum 31 Dis | HelloKalku",
        description:
          "Tujuh pelepasan cukai TT 2026 yang masih boleh digunakan sebelum 31 Disember 2026: gaya hidup, sukan, pelancongan domestik, pemeriksaan kesihatan, PRS, SSPN dan pengecas EV, serta zakat. Lihat berapa cukai yang dijimatkan.",
        keywords:
          "pelepasan cukai sebelum 31 disember, pelepasan cukai 2026, pelepasan cukai lhdn ta 2026, pelepasan gaya hidup 2500, pelepasan cukai prs, pelepasan cukai sspn, rebat zakat cukai",
        heading: "Pelepasan cukai saat akhir sebelum 31 Disember",
        tagline: "Apa yang masih boleh dibayar tahun ini untuk mengurangkan cukai TT 2026, dan berapa yang dijimatkan.",
      },
      id: {
        title: "Keringanan Pajak Malaysia Sebelum 31 Desember 2026 | HelloKalku",
        description: "Keringanan pajak Malaysia YA 2026 yang masih bisa dipakai sebelum 31 Desember 2026.",
        heading: "Keringanan pajak Malaysia sebelum 31 Desember",
        tagline: "Apa yang masih bisa dibayar tahun ini untuk mengurangi pajak YA 2026.",
      },
    },
  },
  {
    slug: "bonus",
    path: "/bonus",
    prerender: true,
    sitemap: { priority: 0.85, changefreq: "monthly" },
    copy: {
      en: {
        title: "Bonus Calculator Malaysia 2027: Take-Home After EPF and PCB | HelloKalku",
        description:
          "Work out how much of your 2027 bonus you keep after 11% EPF and the extra income tax, on the Budget 2027 rates with the new RM12,000 personal relief. No SOCSO or EIS on bonuses.",
        keywords:
          "bonus calculator malaysia, bonus tax calculator malaysia, pcb on bonus, bonus after epf and tax, bonus 2027 malaysia, how much tax on bonus malaysia",
        heading: "Bonus calculator 2027",
        tagline: "What your bonus leaves you after EPF and tax, on the Budget 2027 rates.",
      },
      ms: {
        title: "Kalkulator Bonus 2027: Bonus Bersih Selepas KWSP dan PCB | HelloKalku",
        description:
          "Kira berapa bonus 2027 yang anda bawa pulang selepas KWSP 11% dan cukai tambahan, mengikut kadar Belanjawan 2027 dengan pelepasan individu baharu RM12,000. Bonus tidak dikenakan PERKESO atau SIP.",
        keywords:
          "kalkulator bonus, kira bonus bersih, potongan pcb bonus, cukai atas bonus, bonus 2027, kwsp atas bonus, berapa cukai bonus",
        heading: "Kalkulator bonus 2027",
        tagline: "Berapa bonus yang tinggal selepas KWSP dan cukai, mengikut kadar Belanjawan 2027.",
      },
      id: {
        title: "Kalkulator Bonus Malaysia 2027 | HelloKalku",
        description: "Sisa bonus 2027 setelah EPF dan pajak Malaysia, dengan tarif Budget 2027.",
        heading: "Kalkulator bonus Malaysia 2027",
        tagline: "Sisa bonus Anda setelah EPF dan pajak, dengan tarif Budget 2027 Malaysia.",
      },
    },
  },
  {
    slug: "zakatincome",
    path: "/zakat-pendapatan",
    prerender: true,
    sitemap: { priority: 0.85, changefreq: "monthly" },
    copy: {
      en: {
        title: "Zakat on Income Calculator by State 2027: Nisab and Method | HelloKalku",
        description:
          "Work out zakat on your salary for all 14 Malaysian states: LZS, PPZ-MAIWP, MAINJ, LZNK and more. Latest nisab from each state's own site, gross or net method, yearly and monthly amounts.",
        keywords:
          "zakat on income malaysia, income zakat calculator, zakat pendapatan calculator, nisab 2027, zakat selangor calculator, ppz zakat calculator, zakat salary malaysia",
        heading: "Zakat on income by state, 2027",
        tagline: "Your yearly and monthly income zakat with your state's nisab and method, before Ramadan.",
      },
      ms: {
        title: "Kalkulator Zakat Pendapatan Ikut Negeri 2027: Nisab dan Kaedah | HelloKalku",
        description:
          "Kira zakat pendapatan bagi 14 negeri: LZS Selangor, PPZ-MAIWP, MAINJ Johor, LZNK Kedah dan lain-lain. Nisab terkini daripada laman rasmi setiap negeri, kaedah kasar atau bersih, jumlah setahun dan sebulan.",
        keywords:
          "kalkulator zakat pendapatan, kira zakat pendapatan, nisab zakat 2027, zakat pendapatan selangor, zakat pendapatan wilayah, zakat gaji, zakat pendapatan johor, nisab zakat pendapatan",
        heading: "Kalkulator zakat pendapatan ikut negeri 2027",
        tagline: "Zakat pendapatan setahun dan sebulan mengikut nisab dan kaedah negeri anda, sebelum Ramadan.",
      },
      id: {
        title: "Kalkulator Zakat Penghasilan Malaysia per Negara Bagian | HelloKalku",
        description: "Zakat penghasilan dengan nisab dan metode tiap negara bagian Malaysia.",
        heading: "Zakat penghasilan per negara bagian Malaysia",
        tagline: "Zakat penghasilan setahun dan sebulan dengan nisab negara bagian Malaysia.",
      },
    },
  },
  {
    slug: "savings",
    path: "/savings-goal",
    prerender: true,
    sitemap: { priority: 0.8, changefreq: "monthly" },
    copy: {
      en: {
        title: "Savings Goal Calculator Malaysia 2027: How Much to Save a Month | HelloKalku",
        description:
          "Set a New Year savings goal for 2027 and see the monthly amount that reaches it, with returns from a fixed deposit at today's bank board rates or ASB at the 2026 rate of 6.00 sen.",
        keywords:
          "savings goal calculator malaysia, how much to save per month, new year savings goal 2027, savings plan calculator, fd savings calculator, asb savings plan",
        heading: "New Year savings goal calculator",
        tagline: "How much to put away each month to reach your 2027 goal, with FD or ASB returns.",
      },
      ms: {
        title: "Kalkulator Matlamat Simpanan 2027: Berapa Perlu Simpan Sebulan | HelloKalku",
        description:
          "Tetapkan matlamat simpanan Tahun Baharu 2027 dan lihat jumlah bulanan untuk mencapainya, dengan pulangan simpanan tetap pada kadar papan bank terkini atau ASB pada kadar 2026, 6.00 sen.",
        keywords:
          "kalkulator simpanan, berapa perlu simpan sebulan, matlamat simpanan 2027, azam tahun baru simpanan, kalkulator simpanan tetap, simpanan asb bulanan",
        heading: "Kalkulator matlamat simpanan Tahun Baharu",
        tagline: "Berapa perlu disimpan setiap bulan untuk capai matlamat 2027, dengan pulangan FD atau ASB.",
      },
      id: {
        title: "Kalkulator Target Tabungan Tahun Baru 2027 | HelloKalku",
        description: "Berapa yang perlu ditabung tiap bulan untuk mencapai target 2027.",
        heading: "Kalkulator target tabungan tahun baru",
        tagline: "Berapa yang perlu ditabung tiap bulan untuk mencapai target 2027.",
      },
    },
  },
  {
    slug: "bmi",
    path: "/bmi",
    prerender: true,
    sitemap: { priority: 0.85, changefreq: "monthly" },
    copy: {
      en: {
        title: "BMI Calculator (with BMR & Daily Calories) | HelloKalku",
        description:
          "Calculate your Body Mass Index (BMI), healthy weight range, BMR, and daily calorie needs (TDEE) using the Mifflin-St Jeor formula. Free, instant, and private.",
        keywords:
          "bmi calculator, body mass index, bmr calculator, tdee calculator, daily calorie calculator, healthy weight range",
        heading: "BMI calculator with BMR & calories",
        tagline: "BMI, healthy weight range, BMR, and daily calorie needs.",
      },
      ms: {
        title: "Kalkulator BMI (dengan BMR & Kalori Harian) | HelloKalku",
        description:
          "Kira Indeks Jisim Badan (BMI), julat berat sihat, BMR, dan keperluan kalori harian (TDEE) menggunakan formula Mifflin-St Jeor. Percuma, segera, dan peribadi.",
        heading: "Kalkulator BMI dengan BMR & kalori",
        tagline: "BMI, julat berat sihat, BMR, dan keperluan kalori harian.",
      },
      id: {
        title: "Kalkulator Indeks Massa Tubuh (BMI, BMR & Kalori) | HelloKalku",
        description:
          "Hitung Indeks Massa Tubuh (BMI), rentang berat sehat, BMR, dan kebutuhan kalori harian (TDEE) menggunakan rumus Mifflin-St Jeor. Gratis, instan, dan privat.",
        heading: "Kalkulator BMI dengan BMR & kalori",
        tagline: "BMI, rentang berat sehat, BMR, dan kebutuhan kalori harian.",
      },
    },
  },
  {
    slug: "normal",
    path: "/normal",
    prerender: true,
    sitemap: { priority: 0.6, changefreq: "yearly" },
    copy: {
      en: {
        title: "Basic Calculator Online (Free, with History) | HelloKalku",
        description:
          "A fast, free online basic calculator for daily arithmetic. Includes keyboard support, calculation history, and dark mode.",
        heading: "Basic calculator",
        tagline: "Fast arithmetic with history and keyboard support.",
      },
      
      ms: {
        title: "Kalkulator Asas Dalam Talian Percuma (dengan Sejarah) | HelloKalku",
        description:
          "Kalkulator asas percuma untuk tambah, tolak, darab, bahagi dan peratus. Menyokong papan kekunci, sejarah kiraan pada peranti anda dan mod gelap.",
        heading: "Kalkulator asas",
        tagline: "Kiraan harian yang pantas, dengan sejarah dan sokongan papan kekunci.",
      },
      id: {
        title: "Kalkulator Dasar Online Gratis (dengan Riwayat) | HelloKalku",
        description:
          "Kalkulator dasar gratis untuk tambah, kurang, kali, bagi, dan persen. Mendukung keyboard, riwayat hitungan di perangkat Anda, dan mode gelap.",
        heading: "Kalkulator dasar",
        tagline: "Aritmatika cepat dengan riwayat dan dukungan keyboard.",
      },
    },
  },
  {
    slug: "scientific",
    path: "/scientific",
    prerender: true,
    sitemap: { priority: 0.7, changefreq: "yearly" },
    copy: {
      en: {
        title: "Scientific Calculator Online (Trig, Logs, Powers) | HelloKalku",
        description:
          "Free online scientific calculator with trigonometry, logarithms, exponents, factorials, and mathematical constants.",
        keywords:
          "scientific calculator, trigonometry calculator, log calculator, sin cos tan calculator",
        heading: "Scientific calculator",
        tagline: "Trigonometry, logarithms, powers, and constants in one place.",
      },
      
      ms: {
        title: "Kalkulator Saintifik Dalam Talian Percuma | HelloKalku",
        description:
          "Kalkulator saintifik percuma dengan sin, cos, tan, log, ln, kuasa, punca kuasa, faktorial serta pemalar π dan e. Ada mod darjah dan radian.",
        heading: "Kalkulator saintifik",
        tagline: "Trigonometri, logaritma, kuasa dan pemalar dalam satu tempat.",
      },
      id: {
        title: "Kalkulator Ilmiah Online Gratis | HelloKalku",
        description:
          "Kalkulator ilmiah gratis dengan sin, cos, tan, log, ln, pangkat, akar, faktorial, serta konstanta π dan e. Tersedia mode derajat dan radian.",
        heading: "Kalkulator ilmiah",
        tagline: "Trigonometri, logaritma, pangkat, dan konstanta dalam satu tempat.",
      },
    },
  },
  {
    slug: "faraid",
    path: "/faraid",
    prerender: true,
    sitemap: { priority: 0.9, changefreq: "monthly" },
    copy: {
      en: {
        title: "Faraid Calculator (Islamic Inheritance) Malaysia | HelloKalku",
        description:
          "Calculate Islamic inheritance shares (faraid) for spouse, children, parents, and siblings. Step-by-step distribution with explanations.",
        keywords:
          "faraid calculator, islamic inheritance calculator, faraid malaysia, pengiraan faraid",
        heading: "Faraid calculator",
        tagline: "Islamic inheritance distribution made clear.",
      },
      
      ms: {
        title: "Kalkulator Faraid Malaysia (Kira Harta Pusaka) | HelloKalku",
        description:
          "Kira pembahagian harta pusaka mengikut faraid untuk suami, isteri, anak, ibu bapa dan adik-beradik, termasuk aul, Umariyyatain dan waris yang terhalang.",
        heading: "Kalkulator faraid",
        tagline: "Pembahagian harta pusaka Islam yang jelas, langkah demi langkah.",
      },
      id: {
        title: "Kalkulator Faraid (Pembagian Waris Islam) | HelloKalku",
        description:
          "Hitung pembagian waris faraid untuk suami/istri, anak, orang tua, dan saudara berdasarkan kaidah Islam.",
        heading: "Kalkulator faraid",
        tagline: "Pembagian waris Islam yang jelas dan sistematis.",
      },
    },
  },
  {
    slug: "zakat",
    path: "/zakat",
    prerender: true,
    sitemap: { priority: 0.9, changefreq: "monthly" },
    copy: {
      en: {
        title: "Zakat Calculator Malaysia (Nisab 2026) | HelloKalku",
        description:
          "Calculate your annual zakat across cash, savings, gold, silver, investments, and business assets. Uses the latest nisab guidance.",
        keywords:
          "zakat calculator, zakat malaysia, zakat harta, nisab calculator, gold silver zakat",
        heading: "Zakat calculator",
        tagline: "Estimate your annual zakat across all asset classes.",
      },
      
      ms: {
        title: "Kalkulator Zakat Harta Malaysia (Nisab 85g Emas) | HelloKalku",
        description:
          "Kira zakat harta tahunan untuk simpanan, emas, perak, pelaburan dan perniagaan. Nisab dikira daripada nilai 85 gram emas, seperti pusat zakat negeri.",
        heading: "Kalkulator zakat",
        tagline: "Anggaran zakat tahunan untuk semua jenis aset.",
      },
      id: {
        title: "Kalkulator Zakat di Malaysia (Nisab 2026) | HelloKalku",
        description:
          "Hitung zakat tahunan untuk tabungan, emas, perak, investasi, dan aset usaha berdasarkan nisab terkini.",
        heading: "Kalkulator zakat",
        tagline: "Estimasi zakat tahunan untuk semua jenis aset.",
      },
    },
  },
  {
    slug: "wasiat",
    path: "/wasiat",
    prerender: true,
    sitemap: { priority: 0.8, changefreq: "yearly" },
    copy: {
      en: {
        title: "Wasiat (Islamic Will) Guide & Checklist Malaysia | HelloKalku",
        description:
          "Plan an Islamic will (wasiat) step-by-step with a printable checklist covering assets, executors, beneficiaries, and Shariah constraints.",
        heading: "Wasiat planning guide",
        tagline: "A practical Islamic will workflow with checklist and action steps.",
      },
      
      ms: {
        title: "Panduan Wasiat Islam Malaysia & Senarai Semak | HelloKalku",
        description:
          "Sediakan wasiat Islam langkah demi langkah: senarai harta, lantikan wasi, had satu pertiga, hibah, wasiat wajibah dan tempat menyimpan wasiat.",
        heading: "Panduan wasiat",
        tagline: "Aliran kerja wasiat Islam dengan senarai semak dan langkah praktikal.",
      },
      id: {
        title: "Panduan Wasiat Islam & Checklist | HelloKalku",
        description:
          "Susun wasiat Islam langkah demi langkah dengan checklist mencakup aset, wasi, ahli waris, dan ketentuan syariah.",
        heading: "Panduan wasiat",
        tagline: "Alur kerja wasiat Islam dengan checklist dan langkah praktis.",
      },
    },
  },
  {
    slug: "blog",
    path: "/blog",
    prerender: true,
    sitemap: { priority: 0.85, changefreq: "weekly" },
    copy: {
      en: {
        title: "Calculator Guides & Financial Education | HelloKalku",
        description:
          "In-depth guides on Malaysian salary deductions, EPF, income tax, zakat, faraid inheritance, wasiat, and SOCSO. Learn how every number on your payslip and tax form works.",
        keywords:
          "malaysia financial guides, EPF guide, income tax malaysia guide, zakat guide, faraid guide, salary deductions explained",
        heading: "Guides & Financial Education",
        tagline: "In-depth articles on Malaysian finance, Islamic wealth planning, and calculator tools.",
      },
      ms: {
        title: "Panduan Kalkulator & Pendidikan Kewangan | HelloKalku",
        description:
          "Panduan mendalam tentang potongan gaji Malaysia, EPF, cukai pendapatan, zakat, faraid, wasiat, dan SOCSO.",
        heading: "Panduan & Pendidikan Kewangan",
        tagline: "Artikel mendalam tentang kewangan Malaysia dan perancangan kekayaan Islam.",
      },
      id: {
        title: "Panduan Kalkulator & Edukasi Keuangan | HelloKalku",
        description:
          "Panduan mendalam tentang potongan gaji Malaysia, EPF, pajak penghasilan, zakat, faraid, wasiat, dan SOCSO.",
        heading: "Panduan & Edukasi Keuangan",
        tagline: "Artikel mendalam tentang keuangan Malaysia dan perencanaan kekayaan Islam.",
      },
    },
  },
  {
    slug: "privacy",
    path: "/privacy",
    prerender: true,
    sitemap: { priority: 0.2, changefreq: "yearly" },
    copy: {
      en: {
        title: "Privacy Policy | HelloKalku",
        description:
          "How HelloKalku handles privacy, analytics, lead capture, and advertising data across calculator tools.",
        heading: "Privacy policy",
      },
      
      ms: {
        title: "Dasar Privasi | HelloKalku",
        description:
          "Cara HelloKalku menangani privasi, analitik, pengumpulan prospek, dan data iklan.",
        heading: "Dasar privasi",
      },
      id: {
        title: "Kebijakan Privasi | HelloKalku",
        description:
          "Cara HelloKalku menangani privasi, analitik, pengumpulan prospek, dan data iklan.",
        heading: "Kebijakan privasi",
      },
    },
  },
  {
    slug: "terms",
    path: "/terms",
    prerender: true,
    sitemap: { priority: 0.2, changefreq: "yearly" },
    copy: {
      en: {
        title: "Terms of Use | HelloKalku",
        description:
          "HelloKalku terms of use, service scope, disclaimers, and user responsibilities.",
        heading: "Terms of use",
      },
      
      ms: {
        title: "Syarat Penggunaan | HelloKalku",
        description:
          "Syarat penggunaan HelloKalku, skop perkhidmatan, penafian, dan tanggungjawab pengguna.",
        heading: "Syarat penggunaan",
      },
      id: {
        title: "Ketentuan Penggunaan | HelloKalku",
        description:
          "Syarat penggunaan HelloKalku, cakupan layanan, penafian, dan tanggung jawab pengguna.",
        heading: "Syarat penggunaan",
      },
    },
  },
  {
    slug: "agents",
    path: "/for-agents",
    prerender: true,
    sitemap: { priority: 0.6, changefreq: "monthly" },
    copy: {
      en: {
        title: "Free Home Loan and ASB Calculator for Your Website | HelloKalku",
        description: "Embed a Malaysian home loan or ASB dividend calculator on your listing page or blog for free. Partner plan RM49 a month adds your name and a WhatsApp button.",
        heading: "Free home loan and ASB calculators for your website",
      },
      ms: {
        title: "Kalkulator Pinjaman Rumah dan ASB Percuma untuk Laman Web Ejen | HelloKalku",
        description: "Pasang kalkulator pinjaman rumah atau dividen ASB di laman listing atau blog anda secara percuma. Pelan rakan kongsi RM49 sebulan tambah nama dan butang WhatsApp anda.",
        heading: "Kalkulator pinjaman rumah dan ASB percuma untuk laman web anda",
      },
      id: {
        title: "Free Home Loan and ASB Calculator for Your Website | HelloKalku",
        description: "Embed a Malaysian home loan or ASB dividend calculator on your listing page or blog for free.",
        heading: "Free home loan and ASB calculators for your website",
      },
    },
  },
  {
    slug: "about",
    path: "/about",
    prerender: true,
    sitemap: { priority: 0.4, changefreq: "yearly" },
    copy: {
      en: {
        title: "About HelloKalku | Free Malaysian Calculators",
        description: "Learn about HelloKalku, its Malaysia-focused calculators, how results are produced, and the independent site operator.",
        heading: "About HelloKalku",
      },
      ms: {
        title: "Tentang HelloKalku | Kalkulator Malaysia",
        description: "Ketahui tentang kalkulator HelloKalku, cara hasil dikira dan pengendali laman bebas.",
        heading: "Tentang HelloKalku",
      },
      id: {
        title: "Kenali HelloKalku | Kalkulator Malaysia",
        description: "Kenali kalkulator HelloKalku, cara hasil dihitung, dan pengelola situs independen.",
        heading: "Tentang HelloKalku",
      },
    },
  },
  {
    slug: "contact",
    path: "/contact",
    prerender: true,
    sitemap: { priority: 0.3, changefreq: "yearly" },
    copy: {
      en: {
        title: "Contact HelloKalku | Feedback and Support",
        description: "Contact the HelloKalku site operator for calculator corrections, accessibility feedback, and privacy requests.",
        heading: "Contact HelloKalku",
      },
      ms: {
        title: "Hubungi HelloKalku | Maklum Balas dan Bantuan",
        description: "Hubungi pengendali HelloKalku untuk pembetulan kalkulator, maklum balas kebolehcapaian dan permintaan privasi.",
        heading: "Hubungi HelloKalku",
      },
      id: {
        title: "Hubungi HelloKalku | Masukan dan Bantuan",
        description: "Hubungi pengelola HelloKalku untuk koreksi kalkulator, masukan aksesibilitas, dan permintaan privasi.",
        heading: "Hubungi HelloKalku",
      },
    },
  },
  ...buildCurrencyRoutes(),
];

export function findRouteByPath(path: string): RouteSeoEntry | undefined {
  return routes.find((r) => r.path === path);
}

export function findRouteBySlug(slug: RouteSlug): RouteSeoEntry | undefined {
  return routes.find((r) => r.slug === slug);
}

export function canonicalUrl(locale: Locale, path: string): string {
  return `${SITE_ORIGIN}/${locale}${path === "/" ? "" : path}`;
}
