// Long-form content shown beneath each calculator. Rendered by
// CalculatorContent in the client AND serialized by the prerender script so
// crawlers see the prose even before JavaScript hydrates.
//
// Keep this file plain data — no imports beyond types — so it can be consumed
// by the Node build step as well as the React app.

import type { Locale } from "@/lib/i18n";
import type { RouteSlug } from "@/config/seo";
import { buildCurrencyContent } from "./currencyPairs";
import { boardRateContentTable } from "../lib/fdBoardRates";
import { zakatStatesContentRows } from "../lib/zakatPendapatan";

export interface ContentSection {
  heading: string;
  /** Plain text or simple HTML strings. Each entry renders as a <p>. */
  paragraphs: string[];
}

export interface ContentExample {
  title: string;
  given: string[];
  result: string;
}

export interface ContentFaqItem {
  question: string;
  answer: string;
}

export interface ContentRateTable {
  heading: string;
  columns: string[];
  rows: string[][];
  /** Optional caption shown above the table. */
  caption?: string;
  /** Optional footnote shown below the table. */
  note?: string;
}

export interface CalculatorContent {
  intro: string;
  howItWorks: ContentSection;
  formula?: ContentSection;
  rateTable?: ContentRateTable;
  examples?: ContentExample[];
  faq: ContentFaqItem[];
  /** Slugs of related calculators (linked at the bottom of each page). */
  related: RouteSlug[];
  /** Last reviewed date (ISO) — surfaced as "Updated …" for trust. */
  lastReviewed?: string;
}

// A locale may be missing (the Indonesian ASB page has none): pages without
// content render the calculator alone, and the SEO gate keeps them noindex.
type ContentMap = Partial<Record<RouteSlug, Partial<Record<Locale, CalculatorContent>>>>;

export const calculatorContent: ContentMap = {
  ...buildCurrencyContent(),
  carloan: {
    en: {
      intro:
        "Estimate the monthly instalment on a Malaysian car loan and the true cost of borrowing. Car loans here are hire purchase agreements, and the rules changed on 1 June 2026: the Hire-Purchase (Amendment) Act abolished the flat rate and the Rule of 78 for new agreements, which now price on a reducing balance and must disclose an effective interest rate and a repayment schedule. Agreements signed before that date keep their original flat-rate terms, so this calculator models both.",
      howItWorks: {
        heading: "How the car loan calculator works",
        paragraphs: [
          "The amount financed is the vehicle price minus your down payment (usually at least 10%).",
          "For a new agreement, interest is charged only on what you still owe. The balance falls every month, so the interest portion of each instalment falls with it and the effective rate stays close to the headline rate.",
          "For an agreement signed before 1 June 2026, the flat rate applies: interest is charged on the full amount financed for every year of the tenure, regardless of how much you have repaid. That is why the effective cost works out at roughly double the headline flat rate.",
          "Choose which agreement you have. The calculator labels the rate accordingly, because the same number means very different money under the two bases.",
        ],
      },
      formula: {
        heading: "How each basis is calculated",
        paragraphs: [
          "Reducing balance (new agreements): instalment = P · r · (1 + r)^N / ((1 + r)^N − 1), where P = amount financed, r = monthly rate, N = total months.",
          "Flat rate (pre-June-2026 agreements): total interest = P · f · Y, and instalment = (P + total interest) ÷ (Y × 12).",
          "Rule of 78 rebate on early settlement of a flat-rate agreement = total interest · n(n + 1) ÷ N(N + 1), where n = complete months still to run.",
        ],
      },
      examples: [
        {
          title: "RM90,000 car, 10% down, 9 years — what a flat quote really cost",
          given: ["Amount financed: RM81,000", "Quoted: 3% flat p.a.", "Tenure: 9 years (108 months)"],
          result: "RM952.50/month and RM21,870 of interest, at an effective rate of about 5.9% — nearly double the 3% headline. A 3% flat quote was never a 3% loan, which is the practice the 2026 amendment ended.",
        },
      ],
      faq: [
        {
          question: "Why is the effective rate higher than the advertised flat rate?",
          answer: "Because a flat rate charges interest on the full original loan for the whole tenure, even though your outstanding balance falls each month. The effective (reducing-balance) rate reflects what you truly pay and is usually close to double the flat rate.",
        },
        {
          question: "How much down payment do I need for a car in Malaysia?",
          answer: "Banks typically finance up to 90% of the price, so you generally need at least a 10% down payment. A larger down payment lowers the amount financed and the total interest.",
        },
        {
          question: "Can I save money by paying off a hire purchase early?",
          answer: "On a new agreement, yes — interest stops accruing on principal you have repaid, so you only pay for the time you borrowed. On a pre-June-2026 agreement the Rule of 78 still applies, and because it front-loads interest the rebate is smaller than a reducing balance would have given. Banks have voluntarily agreed to offer goodwill discounts on early settlement of those older loans to close that gap, so it is worth asking. Switch the calculator to your agreement type to see both figures.",
        },
      ],
      related: ["housing", "salary", "tax"],
      lastReviewed: "2026-06-23",
    },
    ms: {
      intro:
        "Anggarkan ansuran bulanan pinjaman kereta di Malaysia dan kos sebenar pinjaman. Pinjaman kereta di sini ialah perjanjian sewa beli, dan peraturannya berubah pada 1 Jun 2026: Akta Sewa Beli (Pindaan) memansuhkan kadar rata dan Rule of 78 bagi perjanjian baharu, yang kini dikira atas baki berkurangan serta wajib mendedahkan kadar faedah berkesan dan jadual bayaran balik. Perjanjian sebelum tarikh itu kekal pada terma kadar rata asal, jadi kalkulator ini memodelkan kedua-duanya.",
      howItWorks: {
        heading: "Cara kalkulator pinjaman kereta berfungsi",
        paragraphs: [
          "Jumlah dibiayai ialah harga kenderaan tolak bayaran pendahuluan (biasanya sekurang-kurangnya 10%).",
          "Jumlah faedah ialah kadar rata atas jumlah penuh dibiayai bagi setiap tahun tempoh: jumlah × kadar rata × tahun. Ia tidak berkurangan apabila baki dibayar.",
          "Ansuran bulanan ialah jumlah perlu dibayar (jumlah dibiayai + faedah) dibahagi sama rata sepanjang tempoh.",
        ],
      },
      faq: [
        {
          question: "Mengapa kadar berkesan lebih tinggi daripada kadar rata yang diiklankan?",
          answer: "Kerana kadar rata mengenakan faedah atas pinjaman asal penuh sepanjang tempoh walaupun baki anda berkurangan setiap bulan. Kadar berkesan mencerminkan bayaran sebenar dan biasanya hampir dua kali ganda kadar rata.",
        },
        {
          question: "Berapa bayaran pendahuluan diperlukan untuk kereta di Malaysia?",
          answer: "Bank biasanya membiayai sehingga 90% harga, jadi anda biasanya perlu sekurang-kurangnya 10% bayaran pendahuluan. Bayaran pendahuluan lebih besar mengurangkan jumlah dibiayai dan faedah.",
        },
      ],
      related: ["housing", "salary", "tax"],
      lastReviewed: "2026-06-23",
    },
    id: {
      intro:
        "Perkirakan cicilan bulanan kredit mobil di Malaysia dan biaya pinjaman sebenarnya. Kredit mobil di sini adalah perjanjian sewa beli, dan aturannya berubah pada 1 Juni 2026: UU Sewa Beli (Amandemen) menghapus tarif flat dan Rule of 78 untuk perjanjian baru, yang kini dihitung atas saldo menurun serta wajib mengungkapkan suku bunga efektif dan jadwal pembayaran. Perjanjian sebelum tanggal itu tetap pada ketentuan tarif flat aslinya, jadi kalkulator ini memodelkan keduanya.",
      howItWorks: {
        heading: "Cara kalkulator kredit mobil bekerja",
        paragraphs: [
          "Jumlah dibiayai adalah harga kendaraan dikurangi uang muka (biasanya minimal 10%).",
          "Total bunga adalah suku bunga flat atas jumlah penuh dibiayai untuk setiap tahun tenor: jumlah × suku bunga flat × tahun. Tidak berkurang saat saldo dibayar.",
          "Cicilan bulanan adalah total yang harus dibayar (jumlah dibiayai + bunga) dibagi rata selama tenor.",
        ],
      },
      faq: [
        {
          question: "Mengapa tarif efektif lebih tinggi dari suku bunga flat yang diiklankan?",
          answer: "Karena suku bunga flat mengenakan bunga atas pinjaman awal penuh selama tenor meskipun saldo Anda turun setiap bulan. Tarif efektif mencerminkan pembayaran sebenarnya dan biasanya hampir dua kali lipat suku bunga flat.",
        },
        {
          question: "Berapa uang muka yang dibutuhkan untuk mobil di Malaysia?",
          answer: "Bank biasanya membiayai hingga 90% harga, jadi Anda umumnya butuh minimal 10% uang muka. Uang muka lebih besar menurunkan jumlah dibiayai dan total bunga.",
        },
      ],
      related: ["housing", "salary", "tax"],
      lastReviewed: "2026-06-23",
    },
  },
  fd: {
    en: {
      intro:
        "Work out the interest and maturity value of a Malaysian fixed deposit (FD). Banks pay simple interest pro-rated to the tenure, paid at maturity — nothing compounds inside a tenure. Compounding happens only when you renew and roll the interest into the new placement, once per tenure. The calculator also models breaking the deposit early and checks the maturity value against the PIDM protection limit. FD interest from licensed banks is tax-exempt for individuals.",
      howItWorks: {
        heading: "How the fixed deposit calculator works",
        paragraphs: [
          "Simple interest is your principal multiplied by the annual rate and the fraction of a year you hold the deposit: principal × rate × (months ÷ 12).",
          "The maturity value is principal plus that interest, paid out when the FD matures.",
          "Nothing compounds during a tenure. If you renew the deposit, the interest earned is rolled into the new principal and earns interest in the next cycle — so compounding happens once per completed tenure, not monthly. A single placement earns no compounding bonus at all.",
          "Because of that, a shorter tenure rolled over repeatedly compounds more often than a long one, which is why the calculator reports an effective annual return alongside the headline rate.",
          "Breaking the deposit early is costly. Common bank practice pays nothing at all before three completed months, and about half the contracted rate after that, on completed months only. Terms vary between banks.",
          "PIDM protects RM250,000 per depositor per member bank, and the limit counts principal and interest together — so a placement that starts under the cap can mature above it. Conventional and Islamic deposits are protected separately.",
        ],
      },
      formula: {
        heading: "Fixed deposit formulas",
        paragraphs: [
          "Simple maturity = P × (1 + r × months ÷ 12).",
          "Value after n renewals = P × (1 + r × months ÷ 12)^n, where P = principal, r = annual rate (÷100) and months is the tenure of one placement.",
          "Early withdrawal interest = P × (r ÷ 2) × completed months ÷ 12, and zero before three completed months.",
        ],
      },
      rateTable: boardRateContentTable("en"),
      examples: [
        {
          title: "RM10,000 at 3.5% p.a. for 12 months",
          given: ["Principal: RM10,000", "Rate: 3.5% p.a.", "Tenure: 12 months"],
          result: "Simple interest of RM350 → RM10,350 at maturity, and no compounding bonus, because a single placement does not compound. Renew it for a second 12-month term and the interest rolls in: RM10,712.25, or RM12.25 more than simple interest over the same two years. Break it at month 6 instead and you would receive RM10,087.50 — half the rate on completed months only, giving up RM262.50.",
        },
      ],
      faq: [
        {
          question: "Is fixed deposit interest taxable in Malaysia?",
          answer: "Interest earned on deposits with licensed banks and finance companies is tax-exempt for resident individuals, so you keep the full amount shown.",
        },
        {
          question: "Should I pick a long or short tenure?",
          answer: "Longer tenures often carry slightly higher rates but lock up your money for longer. Many savers ladder several FDs across different tenures so some matures regularly while still earning competitive rates.",
        },
        {
          question: "What happens if I withdraw before maturity?",
          answer: "Early withdrawal usually means you forfeit some or all of the interest for that placement, depending on the bank's terms. The principal is protected and insured by PIDM up to RM250,000 per depositor per bank.",
        },
      ],
      related: ["epf", "salary", "tax"],
      lastReviewed: "2026-06-23",
    },
    ms: {
      intro:
        "Kira faedah dan nilai matang simpanan tetap (FD) Malaysia. Bank membayar faedah mudah berkadar dengan tempoh, dibayar pada tarikh matang — tiada apa berkompaun dalam satu tempoh. Kompaun hanya berlaku apabila anda membaharui dan menggulung faedah ke dalam penempatan baharu, sekali setiap tempoh. Kalkulator ini juga memodelkan pemecahan awal dan menyemak nilai matang terhadap had perlindungan PIDM. Faedah FD daripada bank berlesen dikecualikan cukai untuk individu.",
      howItWorks: {
        heading: "Cara kalkulator simpanan tetap berfungsi",
        paragraphs: [
          "Faedah mudah ialah pokok didarab kadar tahunan dan pecahan tahun anda menyimpan: pokok × kadar × (bulan ÷ 12).",
          "Nilai matang ialah pokok campur faedah, dibayar apabila FD matang.",
          "Tiada apa berkompaun dalam satu tempoh. Jika anda membaharui, faedah digulung ke dalam pokok baharu dan memperoleh faedah pada kitaran seterusnya — jadi kompaun berlaku sekali setiap tempoh, bukan setiap bulan. Satu penempatan tunggal tidak memperoleh bonus kompaun langsung.",
        ],
      },
      rateTable: boardRateContentTable("ms"),
      faq: [
        {
          question: "Adakah faedah simpanan tetap dikenakan cukai di Malaysia?",
          answer: "Faedah daripada simpanan di bank dan syarikat kewangan berlesen dikecualikan cukai untuk individu pemastautin, jadi anda menyimpan jumlah penuh yang ditunjukkan.",
        },
        {
          question: "Patutkah saya pilih tempoh panjang atau pendek?",
          answer: "Tempoh lebih panjang selalunya memberi kadar lebih tinggi tetapi mengunci wang anda lebih lama. Ramai penyimpan membuat 'ladder' beberapa FD pada tempoh berbeza supaya ada yang matang secara berkala.",
        },
      ],
      related: ["epf", "salary", "tax"],
      lastReviewed: "2026-06-23",
    },
    id: {
      intro:
        "Hitung bunga dan nilai jatuh tempo deposito (FD) Malaysia. Bank membayar bunga sederhana sesuai proporsi tenor, dibayar saat jatuh tempo — tidak ada yang berbunga majemuk di dalam satu tenor. Bunga majemuk hanya terjadi saat Anda memperpanjang dan menggulung bunga ke penempatan baru, sekali per tenor. Kalkulator ini juga memodelkan pencairan dini dan memeriksa nilai jatuh tempo terhadap batas perlindungan PIDM. Bunga deposito dari bank berlisensi bebas pajak untuk individu.",
      howItWorks: {
        heading: "Cara kalkulator deposito bekerja",
        paragraphs: [
          "Bunga sederhana adalah pokok dikali tarif tahunan dan fraksi tahun Anda menyimpan: pokok × tarif × (bulan ÷ 12).",
          "Nilai jatuh tempo adalah pokok ditambah bunga itu, dibayar saat deposito jatuh tempo.",
          "Tidak ada yang berbunga majemuk di dalam satu tenor. Jika Anda memperpanjang, bunga digulung ke pokok baru dan memperoleh bunga pada siklus berikutnya — jadi bunga majemuk terjadi sekali per tenor, bukan tiap bulan. Satu penempatan tunggal tidak memperoleh bonus majemuk sama sekali.",
        ],
      },
      rateTable: boardRateContentTable("id"),
      faq: [
        {
          question: "Apakah bunga deposito kena pajak di Malaysia?",
          answer: "Bunga dari simpanan di bank dan perusahaan keuangan berlisensi bebas pajak untuk individu penduduk, jadi Anda menyimpan jumlah penuh yang ditampilkan.",
        },
        {
          question: "Sebaiknya pilih tenor panjang atau pendek?",
          answer: "Tenor lebih panjang sering memberi tarif sedikit lebih tinggi tetapi mengunci dana Anda lebih lama. Banyak penabung membuat 'ladder' beberapa deposito pada tenor berbeda agar ada yang jatuh tempo secara berkala.",
        },
      ],
      related: ["epf", "salary", "tax"],
      lastReviewed: "2026-06-23",
    },
  },
  asb: {
    en: {
      intro:
        "Work out your Amanah Saham Bumiputera (ASB) income distribution for 2026. ASNB declared 6.00 sen per unit for the financial year ending 31 December 2026, announced on 17 December 2026 and up from 5.75 sen in 2025. Because an ASB unit is fixed at RM1, 6.00 sen per unit means 6% a year, but it is paid on your average minimum monthly balance, not on your year-end balance. Enter the lowest balance you held in each month, or your opening balance and a fixed monthly top-up, and the calculator shows the ringgit you will see credited as new units on 1 January 2027.",
      howItWorks: {
        heading: "How the ASB dividend calculator works",
        paragraphs: [
          "ASNB looks at the lowest balance in your ASB account in each of the 12 months of the year, adds those 12 minimums together and divides by 12. That average minimum monthly balance is multiplied by the distribution rate.",
          "Money you add during a month only raises the minimum from the following month, because the month's lowest point is the balance before your deposit. A top-up in December therefore earns nothing for that year, and a withdrawal lowers the minimum for the month it happens in.",
          "ASNB limits purchases to 300,000 units per person. The calculator still counts any balance above that, such as reinvested distributions, and flags those months.",
          "Class B unitholders, who chose the zakat al-mustaghallat option, have 2.57% of the distribution deducted as zakat, which works out to about 5.85 sen per unit for 2026. Class A receives the full 6.00 sen.",
          "The distribution is reinvested as additional units on 1 January, so it starts earning in the new year straight away.",
        ],
      },
      formula: {
        heading: "ASB distribution formula",
        paragraphs: [
          "Average minimum balance = (minimum in January + minimum in February + … + minimum in December) ÷ 12.",
          "Distribution = average minimum balance × sen per unit ÷ 100.",
          "Class B net distribution = distribution × (1 − 0.0257).",
        ],
      },
      examples: [
        {
          title: "RM10,000 held all year",
          given: ["Every monthly minimum: RM10,000", "Rate: 6.00 sen per unit"],
          result: "Average minimum balance RM10,000, so the 2026 distribution is RM600, credited as 600 new units on 1 January 2027.",
        },
        {
          title: "RM20,000 on 1 January plus RM500 every month",
          given: ["Opening balance: RM20,000", "Monthly top-up: RM500", "Rate: 6.00 sen per unit"],
          result: "Monthly minimums run from RM20,000 in January to RM25,500 in December, an average of RM22,750, so the distribution is RM1,365. A Class B holder receives RM1,329.92 after RM35.08 zakat.",
        },
        {
          title: "RM50,000 deposited in the middle of June",
          given: ["Balance before the deposit: RM0", "Deposit: RM50,000 on 15 June", "Rate: 6.00 sen per unit"],
          result: "June's minimum is still RM0, so only July to December count: 6 × RM50,000 ÷ 12 = RM25,000 average, a distribution of RM1,500 rather than the RM3,000 a full year would earn.",
        },
      ],
      faq: [
        {
          question: "What is the ASB dividend for 2026?",
          answer: "ASNB declared a total income distribution of 6.00 sen per unit for the financial year ending 31 December 2026, the highest in seven years. It was 5.75 sen in both 2024 and 2025.",
        },
        {
          question: "When is the 2026 ASB dividend credited?",
          answer: "It is credited automatically as additional units on 1 January 2027. You do not need to apply.",
        },
        {
          question: "Why is my dividend lower than 6% of my balance?",
          answer: "ASB pays on the average of your 12 monthly minimum balances. Money added late in the year, or a withdrawal during the year, lowers that average below your year-end balance.",
        },
        {
          question: "Is the ASB dividend taxable?",
          answer: "LHDN said in March 2026 that ASNB distributions, including ASB, are not taxable dividend income: they are outside the 2% dividend tax and do not need to be declared in your tax return.",
        },
      ],
      related: ["fd", "epf", "zakat"],
      lastReviewed: "2026-12-21",
    },
    ms: {
      intro:
        "Kira agihan pendapatan Amanah Saham Bumiputera (ASB) anda untuk tahun 2026. ASNB mengumumkan 6.00 sen seunit bagi tahun kewangan berakhir 31 Disember 2026 pada 17 Disember 2026, naik daripada 5.75 sen pada 2025. Oleh sebab harga seunit ASB tetap RM1, 6.00 sen seunit bermakna 6% setahun, tetapi ia dibayar atas purata baki minimum bulanan anda, bukan atas baki pada akhir tahun. Masukkan baki paling rendah anda bagi setiap bulan, atau baki awal tahun dan simpanan bulanan tetap, dan kalkulator ini menunjukkan jumlah ringgit yang akan dikreditkan sebagai unit baharu pada 1 Januari 2027.",
      howItWorks: {
        heading: "Cara kalkulator dividen ASB berfungsi",
        paragraphs: [
          "ASNB melihat baki paling rendah dalam akaun ASB anda bagi setiap bulan dalam setahun, menjumlahkan 12 baki minimum itu dan membahagikannya dengan 12. Purata baki minimum bulanan itu didarab dengan kadar agihan.",
          "Wang yang anda masukkan pada pertengahan bulan hanya menaikkan baki minimum mulai bulan berikutnya, kerana baki paling rendah bulan itu ialah baki sebelum simpanan dibuat. Simpanan pada bulan Disember tidak menambah dividen tahun itu, dan pengeluaran menurunkan baki minimum bagi bulan pengeluaran dibuat.",
          "ASNB mengehadkan belian kepada 300,000 unit seorang. Kalkulator ini tetap mengira baki melebihi had itu, seperti agihan yang dilabur semula, dan menandakan bulan tersebut.",
          "Pemegang unit Kelas B, yang memilih kaedah zakat al-mustaghallat, dipotong 2.57% daripada agihan sebagai zakat, iaitu kira-kira 5.85 sen seunit bagi 2026. Kelas A menerima 6.00 sen sepenuhnya.",
          "Agihan dilaburkan semula sebagai unit tambahan pada 1 Januari, jadi ia terus menjana pulangan pada tahun baharu.",
        ],
      },
      formula: {
        heading: "Formula agihan ASB",
        paragraphs: [
          "Purata baki minimum = (baki minimum Januari + baki minimum Februari + … + baki minimum Disember) ÷ 12.",
          "Agihan = purata baki minimum × sen seunit ÷ 100.",
          "Agihan bersih Kelas B = agihan × (1 − 0.0257).",
        ],
      },
      examples: [
        {
          title: "RM10,000 disimpan sepanjang tahun",
          given: ["Baki minimum setiap bulan: RM10,000", "Kadar: 6.00 sen seunit"],
          result: "Purata baki minimum RM10,000, jadi agihan 2026 ialah RM600, dikreditkan sebagai 600 unit baharu pada 1 Januari 2027.",
        },
        {
          title: "RM20,000 pada 1 Januari dan RM500 setiap bulan",
          given: ["Baki awal: RM20,000", "Simpanan bulanan: RM500", "Kadar: 6.00 sen seunit"],
          result: "Baki minimum bulanan bermula RM20,000 pada Januari hingga RM25,500 pada Disember, purata RM22,750, jadi agihan ialah RM1,365. Pemegang Kelas B menerima RM1,329.92 selepas zakat RM35.08.",
        },
        {
          title: "RM50,000 dimasukkan pada pertengahan Jun",
          given: ["Baki sebelum simpanan: RM0", "Simpanan: RM50,000 pada 15 Jun", "Kadar: 6.00 sen seunit"],
          result: "Baki minimum Jun masih RM0, jadi hanya Julai hingga Disember dikira: 6 × RM50,000 ÷ 12 = purata RM25,000, agihan RM1,500 dan bukan RM3,000 seperti simpanan setahun penuh.",
        },
      ],
      faq: [
        {
          question: "Berapakah dividen ASB 2026?",
          answer: "ASNB mengumumkan jumlah agihan pendapatan 6.00 sen seunit bagi tahun kewangan berakhir 31 Disember 2026, tertinggi dalam tempoh tujuh tahun. Kadar bagi 2024 dan 2025 ialah 5.75 sen.",
        },
        {
          question: "Bilakah dividen ASB 2026 dikreditkan?",
          answer: "Ia dikreditkan secara automatik sebagai unit tambahan pada 1 Januari 2027. Anda tidak perlu memohon.",
        },
        {
          question: "Kenapa dividen saya kurang daripada 6% baki saya?",
          answer: "ASB membayar atas purata 12 baki minimum bulanan. Wang yang dimasukkan lewat dalam tahun itu, atau pengeluaran sepanjang tahun, menurunkan purata tersebut di bawah baki akhir tahun anda.",
        },
        {
          question: "Adakah dividen ASB dikenakan cukai?",
          answer: "LHDN menjelaskan pada Mac 2026 bahawa agihan ASNB, termasuk ASB, bukan pendapatan dividen bercukai: ia tidak tertakluk kepada cukai dividen 2% dan tidak perlu diisytiharkan dalam borang cukai anda.",
        },
      ],
      related: ["fd", "epf", "zakat"],
      lastReviewed: "2026-12-21",
    },
  },
  yearend: {
    en: {
      intro:
        "A tax relief only counts for the year you pay, so anything paid on or before 31 December 2026 lowers your YA 2026 tax, which you file in e-Filing from March 2027. Seven reliefs can still be used in the last days of the year: lifestyle (RM2,500), sports (RM1,000), the new domestic tourism relief (RM1,000), a medical check-up (RM1,000 inside the medical relief), a Private Retirement Scheme contribution (RM3,000), an SSPN deposit for your child (RM8,000) and an EV charger, CCTV or food waste machine for your home (RM2,500). Zakat paid before 31 December comes off your tax ringgit for ringgit. Enter your income and what you plan to pay, and the planner shows the tax you save.",
      howItWorks: {
        heading: "How the year-end tax relief planner works",
        paragraphs: [
          "The planner takes your 2026 income, subtracts the reliefs you already claim (RM9,000 personal relief and RM4,000 EPF by default) and works out your tax on LHDN's YA 2026 bands. It then subtracts the extra reliefs you plan to pay for, each capped at its YA 2026 limit, and works out the tax again. The difference is what you save.",
          "A relief saves you your top tax rate on each ringgit. At RM72,000 a year your top band is 11%, so RM1,000 of lifestyle spending saves RM110. At RM120,000 the top band is 25%, so the same RM1,000 saves RM250. Below RM5,000 of chargeable income there is no tax to save.",
          "If your chargeable income is RM35,000 or less you also get the RM400 individual rebate, or RM800 if you claim spouse relief, which the planner keeps in both sums. Zakat paid to your state zakat body is a rebate, not a relief: it cuts your tax by the full amount, but it never produces a refund.",
          "Only spend on things you would buy anyway. Relief makes a purchase cheaper by your tax rate; it does not make it free. Keep every receipt in your own name for seven years, because LHDN can ask for them.",
        ],
      },
      rateTable: {
        heading: "Reliefs you can still use before 31 December 2026",
        columns: ["Relief", "YA 2026 limit", "What counts"],
        rows: [
          ["Lifestyle", "RM2,500", "Books, smartphone, computer or tablet, internet bills, self-improvement courses"],
          ["Sports", "RM1,000", "Gym membership, sports equipment, court or facility rental, competition fees"],
          ["Domestic tourism", "RM1,000", "Entrance fees to tourist attractions, arts or cultural programmes in Malaysia; hotels don't count"],
          ["Medical check-up", "RM1,000", "Full check-up, screening tests, self-test devices or mental health consultation, inside the RM10,000 medical relief"],
          ["Private Retirement Scheme", "RM3,000", "Your own contribution to an approved PRS fund"],
          ["SSPN", "RM8,000", "Net deposit for your child this year: deposits minus withdrawals"],
          ["EV charger, CCTV, food waste machine", "RM2,500", "Buying and installing at your home"],
        ],
        note: "Limits from LHDN's YA 2026 relief list, as summarised in PwC's 2026/2027 Malaysian Tax Booklet. Zakat is a separate rebate with no limit other than the tax you owe.",
      },
      examples: [
        {
          title: "RM72,000 salary, lifestyle and sports",
          given: ["Income: RM72,000", "Reliefs already claimed: RM13,000", "New phone RM2,500 and gym RM1,000 before 31 December"],
          result: "Chargeable income falls from RM59,000 to RM55,500, and tax falls from RM2,490 to RM2,105: a saving of RM385.",
        },
        {
          title: "Adding PRS and zakat",
          given: ["Same as above", "PRS contribution: RM3,000", "Zakat paid: RM500"],
          result: "Tax after the three reliefs is RM1,775, and RM500 of zakat brings it to RM1,275: RM1,215 less than doing nothing.",
        },
        {
          title: "RM45,000 income with the RM400 rebate",
          given: ["Income: RM45,000", "Reliefs already claimed: RM13,000", "Lifestyle spending: RM2,500"],
          result: "Tax falls from RM110 to RM35 after the RM400 individual rebate, a saving of RM75.",
        },
      ],
      faq: [
        {
          question: "Is 31 December really the deadline for YA 2026 reliefs?",
          answer: "Yes. YA 2026 covers income and spending from 1 January to 31 December 2026. A payment on 1 January 2027 counts for YA 2027 instead.",
        },
        {
          question: "Does the domestic tourism relief cover hotels?",
          answer: "No. The RM1,000 relief for YA 2026 covers entrance fees to tourist attractions and fees for arts or cultural programmes. Hotel stays were only covered by the earlier 2020 to 2022 relief.",
        },
        {
          question: "Is it better to pay zakat or spend on a relief?",
          answer: "RM1 of zakat cuts RM1 of tax, while RM1 of relief only saves your top tax rate, between 0% and 30%. If you owe zakat anyway, paying it before 31 December is the strongest tax move.",
        },
        {
          question: "Do I send the receipts with my e-Filing?",
          answer: "No. You enter the totals in e-Filing and keep the receipts yourself for seven years. LHDN may ask to see them in an audit.",
        },
      ],
      related: ["tax", "zakat", "salary"],
      lastReviewed: "2026-12-25",
    },
    ms: {
      intro:
        "Pelepasan cukai hanya dikira bagi tahun bayaran dibuat, jadi apa sahaja yang dibayar pada atau sebelum 31 Disember 2026 mengurangkan cukai Tahun Taksiran (TT) 2026, yang difailkan melalui e-Filing mulai Mac 2027. Tujuh pelepasan masih boleh digunakan pada hari-hari terakhir tahun ini: gaya hidup (RM2,500), sukan (RM1,000), pelepasan baharu pelancongan domestik (RM1,000), pemeriksaan kesihatan (RM1,000 dalam pelepasan perubatan), caruman Skim Persaraan Swasta (RM3,000), simpanan SSPN untuk anak (RM8,000) dan pengecas EV, CCTV atau mesin sisa makanan untuk rumah (RM2,500). Zakat yang dibayar sebelum 31 Disember ditolak terus daripada cukai, ringgit demi ringgit. Masukkan pendapatan anda dan apa yang ingin dibayar, dan perancang ini menunjukkan cukai yang dijimatkan.",
      howItWorks: {
        heading: "Cara perancang pelepasan cukai hujung tahun berfungsi",
        paragraphs: [
          "Perancang ini mengambil pendapatan 2026 anda, menolak pelepasan yang sudah dituntut (pelepasan individu RM9,000 dan KWSP RM4,000 secara lalai) dan mengira cukai mengikut kadar LHDN bagi TT 2026. Kemudian ia menolak pelepasan tambahan yang ingin anda bayar, setiap satu dihadkan pada had TT 2026, dan mengira cukai sekali lagi. Bezanya ialah jumlah yang dijimatkan.",
          "Pelepasan menjimatkan kadar cukai tertinggi anda bagi setiap ringgit. Pada RM72,000 setahun, kadar tertinggi anda ialah 11%, jadi perbelanjaan gaya hidup RM1,000 menjimatkan RM110. Pada RM120,000 kadar tertinggi ialah 25%, jadi RM1,000 yang sama menjimatkan RM250. Di bawah RM5,000 pendapatan bercukai, tiada cukai untuk dijimatkan.",
          "Jika pendapatan bercukai anda RM35,000 atau kurang, anda juga mendapat rebat individu RM400, atau RM800 jika anda menuntut pelepasan pasangan, yang dikekalkan dalam kedua-dua kiraan. Zakat kepada pusat zakat negeri ialah rebat, bukan pelepasan: ia mengurangkan cukai sepenuhnya, tetapi tidak menghasilkan bayaran balik.",
          "Belanja hanya untuk barang yang memang anda perlukan. Pelepasan menjadikan sesuatu pembelian lebih murah mengikut kadar cukai anda, bukan percuma. Simpan setiap resit atas nama anda selama tujuh tahun, kerana LHDN boleh memintanya.",
        ],
      },
      rateTable: {
        heading: "Pelepasan yang masih boleh digunakan sebelum 31 Disember 2026",
        columns: ["Pelepasan", "Had TT 2026", "Apa yang layak"],
        rows: [
          ["Gaya hidup", "RM2,500", "Buku, telefon pintar, komputer atau tablet, bil internet, kursus peningkatan diri"],
          ["Sukan", "RM1,000", "Keahlian gim, peralatan sukan, sewa gelanggang atau fasiliti, yuran pertandingan"],
          ["Pelancongan domestik", "RM1,000", "Yuran masuk tarikan pelancongan, program seni atau budaya di Malaysia; hotel tidak dikira"],
          ["Pemeriksaan kesihatan", "RM1,000", "Pemeriksaan penuh, ujian saringan, alat ujian kendiri atau konsultasi kesihatan mental, dalam pelepasan perubatan RM10,000"],
          ["Skim Persaraan Swasta", "RM3,000", "Caruman anda sendiri ke dana PRS yang diluluskan"],
          ["SSPN", "RM8,000", "Simpanan bersih untuk anak tahun ini: simpanan tolak pengeluaran"],
          ["Pengecas EV, CCTV, mesin sisa makanan", "RM2,500", "Pembelian dan pemasangan di rumah anda"],
        ],
        note: "Had mengikut senarai pelepasan LHDN bagi TT 2026, seperti dirumuskan dalam Buku Panduan Cukai Malaysia 2026/2027 PwC. Zakat ialah rebat berasingan, terhad kepada cukai yang perlu dibayar.",
      },
      examples: [
        {
          title: "Gaji RM72,000, gaya hidup dan sukan",
          given: ["Pendapatan: RM72,000", "Pelepasan sedia ada: RM13,000", "Telefon baharu RM2,500 dan gim RM1,000 sebelum 31 Disember"],
          result: "Pendapatan bercukai turun daripada RM59,000 kepada RM55,500, dan cukai turun daripada RM2,490 kepada RM2,105: jimat RM385.",
        },
        {
          title: "Tambah PRS dan zakat",
          given: ["Sama seperti di atas", "Caruman PRS: RM3,000", "Zakat dibayar: RM500"],
          result: "Cukai selepas tiga pelepasan ialah RM1,775, dan zakat RM500 menjadikannya RM1,275: RM1,215 kurang berbanding tidak berbuat apa-apa.",
        },
        {
          title: "Pendapatan RM45,000 dengan rebat RM400",
          given: ["Pendapatan: RM45,000", "Pelepasan sedia ada: RM13,000", "Perbelanjaan gaya hidup: RM2,500"],
          result: "Cukai turun daripada RM110 kepada RM35 selepas rebat individu RM400, jimat RM75.",
        },
      ],
      faq: [
        {
          question: "Adakah 31 Disember benar-benar tarikh akhir pelepasan TT 2026?",
          answer: "Ya. TT 2026 meliputi pendapatan dan perbelanjaan dari 1 Januari hingga 31 Disember 2026. Bayaran pada 1 Januari 2027 dikira bagi TT 2027.",
        },
        {
          question: "Adakah pelepasan pelancongan domestik meliputi hotel?",
          answer: "Tidak. Pelepasan RM1,000 bagi TT 2026 meliputi yuran masuk tarikan pelancongan dan yuran program seni atau budaya. Penginapan hotel hanya diliputi oleh pelepasan terdahulu bagi 2020 hingga 2022.",
        },
        {
          question: "Mana lebih baik, bayar zakat atau belanja untuk pelepasan?",
          answer: "RM1 zakat mengurangkan RM1 cukai, manakala RM1 pelepasan hanya menjimatkan kadar cukai tertinggi anda, antara 0% dan 30%. Jika anda memang wajib berzakat, membayarnya sebelum 31 Disember ialah langkah cukai paling berkesan.",
        },
        {
          question: "Perlukah saya hantar resit bersama e-Filing?",
          answer: "Tidak. Anda masukkan jumlah dalam e-Filing dan simpan resit sendiri selama tujuh tahun. LHDN boleh memintanya semasa audit.",
        },
      ],
      related: ["tax", "zakat", "salary"],
      lastReviewed: "2026-12-25",
    },
  },
  bonus: {
    en: {
      intro:
        "Work out how much of your bonus you actually keep. A bonus paid in 2027 is generally taxed as 2027 income, so it falls under the Budget 2027 schedule: personal relief rises from RM9,000 to RM12,000, the RM70,001 to RM100,000 band drops from 19% to 18%, and the RM100,001 to RM150,000 band drops from 25% to 24%. Enter your monthly salary and the bonus, and the calculator takes off 11% EPF and the extra income tax the bonus adds for the year, which your employer collects as PCB. Bonuses don't attract SOCSO, EIS or Lindung 24 Jam, so those don't come off.",
      howItWorks: {
        heading: "How the bonus calculator works",
        paragraphs: [
          "First it works out your tax for 2027 on salary alone: twelve months of salary, less RM12,000 personal relief, EPF relief up to RM4,000, SOCSO and EIS relief up to RM350 and any other reliefs you enter. Then it works out the tax again with the bonus added. The difference is the extra tax the bonus costs you.",
          "EPF is taken from the bonus at your rate, 11% for most employees under 60. If your salary's EPF already uses up the RM4,000 EPF relief, which happens at about RM3,030 a month, the EPF on the bonus doesn't lower your tax any further.",
          "A bonus is taxed at the top rate your income reaches, not at your average rate. That is why a two-month bonus can lose a bigger share to tax than your salary does. Your employer deducts this as PCB, mostly in the bonus month, and your e-Filing in 2028 settles the exact figure.",
          "The figures use the Budget 2027 schedule passed by the Dewan Rakyat on 30 November 2026. LHDN publishes the 2027 PCB tables separately, so the amount on your payslip may differ by a few ringgit.",
        ],
      },
      rateTable: {
        heading: "Income tax bands for 2027 (YA 2027)",
        columns: ["Chargeable income", "Rate"],
        rows: [
          ["First RM5,000", "0%"],
          ["RM5,001 to RM20,000", "1%"],
          ["RM20,001 to RM35,000", "3%"],
          ["RM35,001 to RM50,000", "6%"],
          ["RM50,001 to RM70,000", "11%"],
          ["RM70,001 to RM100,000", "18% (19% in 2026)"],
          ["RM100,001 to RM150,000", "24% (25% in 2026)"],
          ["RM150,001 to RM400,000", "25%"],
          ["RM400,001 to RM600,000", "26%"],
          ["RM600,001 to RM1,000,000", "28%"],
          ["Above RM1,000,000", "30% (above RM2 million in 2026)"],
        ],
        note: "Budget 2027 schedule for resident individuals, as passed by the Dewan Rakyat on 30 November 2026. A RM400 rebate still applies at RM35,000 chargeable income or less.",
      },
      examples: [
        {
          title: "RM5,000 salary, two-month bonus",
          given: ["Monthly salary: RM5,000", "Bonus: RM10,000", "EPF: 11%"],
          result: "EPF takes RM1,100 and the extra tax for the year is RM782.50, so you keep RM8,117.50, about 81% of the bonus.",
        },
        {
          title: "RM8,000 salary, two-month bonus",
          given: ["Monthly salary: RM8,000", "Bonus: RM16,000", "EPF: 11%"],
          result: "EPF takes RM1,760 and the extra tax is RM2,880, leaving RM11,360. The top of the bonus is taxed at 18%, which was 19% in 2026.",
        },
        {
          title: "RM3,000 salary, one-month bonus",
          given: ["Monthly salary: RM3,000", "Bonus: RM3,000", "EPF: 11%"],
          result: "Income stays low enough that the RM400 rebate cancels the tax, so only EPF of RM330 comes off and you keep RM2,670.",
        },
      ],
      faq: [
        {
          question: "Is SOCSO or EIS deducted from my bonus?",
          answer: "No. SOCSO, EIS and Lindung 24 Jam are charged on monthly wages, and an annual bonus is not counted as wages for them. EPF is deducted from the bonus.",
        },
        {
          question: "Why was so much PCB taken from my bonus?",
          answer: "Your employer works out the tax on your whole year with the bonus added and takes most of the difference in the bonus month. Because the bonus sits at your top tax band, its share of tax is higher than on your regular salary.",
        },
        {
          question: "Does my employer pay EPF on my bonus too?",
          answer: "Yes. The employer's share is 13% if the month's wages, bonus included, are RM5,000 or less, and 12% above that. It goes to your EPF account, not your pocket, so it is not part of the take-home figure.",
        },
        {
          question: "Can I lower the tax on my bonus?",
          answer: "Reliefs you claim for 2027, such as PRS, SSPN, lifestyle and medical insurance, lower the tax on your top band, which is where the bonus sits. Enter them as other reliefs to see the effect.",
        },
      ],
      related: ["salary", "tax", "savings"],
      lastReviewed: "2026-12-25",
    },
    ms: {
      intro:
        "Kira berapa banyak bonus yang benar-benar anda bawa pulang. Bonus yang dibayar pada 2027 secara amnya dikira sebagai pendapatan 2027, jadi ia tertakluk kepada jadual Belanjawan 2027: pelepasan individu naik daripada RM9,000 kepada RM12,000, kadar bagi RM70,001 hingga RM100,000 turun daripada 19% kepada 18%, dan kadar bagi RM100,001 hingga RM150,000 turun daripada 25% kepada 24%. Masukkan gaji bulanan dan jumlah bonus, dan kalkulator ini menolak KWSP 11% serta cukai tambahan yang dibawa oleh bonus untuk tahun itu, yang dipotong majikan sebagai PCB. Bonus tidak dikenakan PERKESO, SIP atau Lindung 24 Jam, jadi potongan itu tidak terlibat.",
      howItWorks: {
        heading: "Cara kalkulator bonus berfungsi",
        paragraphs: [
          "Mula-mula ia mengira cukai 2027 anda atas gaji sahaja: gaji dua belas bulan, ditolak pelepasan individu RM12,000, pelepasan KWSP sehingga RM4,000, pelepasan PERKESO dan SIP sehingga RM350 serta pelepasan lain yang anda masukkan. Kemudian ia mengira cukai sekali lagi dengan bonus ditambah. Bezanya ialah cukai tambahan akibat bonus.",
          "KWSP dipotong daripada bonus mengikut kadar anda, 11% bagi kebanyakan pekerja bawah 60 tahun. Jika KWSP daripada gaji sudah memenuhi pelepasan KWSP RM4,000, iaitu pada gaji kira-kira RM3,030 sebulan, KWSP atas bonus tidak lagi mengurangkan cukai anda.",
          "Bonus dikenakan cukai pada kadar tertinggi yang dicapai pendapatan anda, bukan pada kadar purata. Sebab itu bonus dua bulan boleh kehilangan bahagian cukai yang lebih besar berbanding gaji biasa. Majikan memotongnya sebagai PCB, kebanyakannya pada bulan bonus, dan e-Filing anda pada 2028 menentukan angka sebenar.",
          "Angka ini menggunakan jadual Belanjawan 2027 yang diluluskan Dewan Rakyat pada 30 November 2026. LHDN menerbitkan jadual PCB 2027 secara berasingan, jadi jumlah dalam slip gaji mungkin berbeza beberapa ringgit.",
        ],
      },
      rateTable: {
        heading: "Kadar cukai pendapatan 2027 (TT 2027)",
        columns: ["Pendapatan bercukai", "Kadar"],
        rows: [
          ["RM5,000 pertama", "0%"],
          ["RM5,001 hingga RM20,000", "1%"],
          ["RM20,001 hingga RM35,000", "3%"],
          ["RM35,001 hingga RM50,000", "6%"],
          ["RM50,001 hingga RM70,000", "11%"],
          ["RM70,001 hingga RM100,000", "18% (19% pada 2026)"],
          ["RM100,001 hingga RM150,000", "24% (25% pada 2026)"],
          ["RM150,001 hingga RM400,000", "25%"],
          ["RM400,001 hingga RM600,000", "26%"],
          ["RM600,001 hingga RM1,000,000", "28%"],
          ["Melebihi RM1,000,000", "30% (melebihi RM2 juta pada 2026)"],
        ],
        note: "Jadual Belanjawan 2027 bagi individu pemastautin, seperti diluluskan Dewan Rakyat pada 30 November 2026. Rebat RM400 masih terpakai bagi pendapatan bercukai RM35,000 atau kurang.",
      },
      examples: [
        {
          title: "Gaji RM5,000, bonus dua bulan",
          given: ["Gaji bulanan: RM5,000", "Bonus: RM10,000", "KWSP: 11%"],
          result: "KWSP memotong RM1,100 dan cukai tambahan setahun ialah RM782.50, jadi anda membawa pulang RM8,117.50, kira-kira 81% daripada bonus.",
        },
        {
          title: "Gaji RM8,000, bonus dua bulan",
          given: ["Gaji bulanan: RM8,000", "Bonus: RM16,000", "KWSP: 11%"],
          result: "KWSP memotong RM1,760 dan cukai tambahan ialah RM2,880, berbaki RM11,360. Bahagian atas bonus dikenakan 18%, berbanding 19% pada 2026.",
        },
        {
          title: "Gaji RM3,000, bonus sebulan",
          given: ["Gaji bulanan: RM3,000", "Bonus: RM3,000", "KWSP: 11%"],
          result: "Pendapatan cukup rendah sehingga rebat RM400 menghapuskan cukai, jadi hanya KWSP RM330 dipotong dan anda membawa pulang RM2,670.",
        },
      ],
      faq: [
        {
          question: "Adakah PERKESO atau SIP dipotong daripada bonus?",
          answer: "Tidak. PERKESO, SIP dan Lindung 24 Jam dikenakan atas gaji bulanan, dan bonus tahunan tidak dikira sebagai gaji bagi caruman itu. KWSP dipotong daripada bonus.",
        },
        {
          question: "Kenapa PCB atas bonus saya begitu tinggi?",
          answer: "Majikan mengira cukai setahun penuh dengan bonus ditambah dan memotong sebahagian besar perbezaannya pada bulan bonus. Oleh sebab bonus berada pada kadar cukai tertinggi anda, bahagian cukainya lebih tinggi berbanding gaji biasa.",
        },
        {
          question: "Adakah majikan juga mencarum KWSP atas bonus?",
          answer: "Ya. Caruman majikan ialah 13% jika gaji bulan itu, termasuk bonus, RM5,000 atau kurang, dan 12% jika melebihi. Ia masuk ke akaun KWSP anda, bukan ke poket, jadi tidak termasuk dalam angka bawa pulang.",
        },
        {
          question: "Bolehkah saya kurangkan cukai atas bonus?",
          answer: "Pelepasan yang anda tuntut bagi 2027, seperti PRS, SSPN, gaya hidup dan insurans perubatan, mengurangkan cukai pada kadar tertinggi anda, iaitu tempat bonus berada. Masukkannya sebagai pelepasan lain untuk melihat kesannya.",
        },
      ],
      related: ["salary", "tax", "savings"],
      lastReviewed: "2026-12-25",
    },
  },
  zakatincome: {
    en: {
      intro:
        "Work out zakat on your salary the way your own state counts it. Each of Malaysia's 14 state zakat bodies sets its own nisab, the yearly income at which zakat on income becomes due, and most let you choose between 2.5% of your gross income and 2.5% of your income after basic household needs. Pick your state, enter your monthly salary and any other income, and the calculator shows the zakat for the year, the monthly amount for a salary deduction, and whether you reach the nisab. Many people settle their zakat before Ramadan, which is expected to begin around 8 February 2027, subject to the official announcement.",
      howItWorks: {
        heading: "How zakat on income is worked out",
        paragraphs: [
          "Your yearly income is your monthly gross salary times twelve, plus bonuses, side income, rental and similar earnings. Under the gross method, often called tanpa tolakan, zakat is 2.5% of that whole amount, as long as it reaches your state's nisab. This is the basis in the 2003 ruling of the National Fatwa Council's Muzakarah that PPZ-MAIWP cites on its site.",
          "Under the net method, dengan tolakan, you first take off what your state allows for basic needs: an amount for yourself, for each spouse and child, your EPF contribution, support you give your parents and, in some states, Tabung Haji savings, medical and education costs. Zakat is 2.5% of what is left, again only if that reaches the nisab.",
          "The nisab is the value of 85 grams of gold. Some states fix one figure for the year, such as PPZ-MAIWP's RM33,996 for 2026. Others follow the current gold price and change it during the year. Where a state shows no ringgit figure we could read, the calculator uses 85 grams at today's gold price, and you can type in your state's figure instead.",
          "The figures in the table below were read on each state body's own website on 31 December 2026. No state had published its 2027 nisab by then, so these are the latest figures each body showed. When a state publishes its 2027 nisab, the table is updated. Your state zakat body's own assessment always decides what you pay.",
        ],
      },
      rateTable: {
        heading: "Nisab and methods by state",
        caption: "Read on each state zakat body's own site on 31 December 2026. A method marked not stated means we couldn't confirm it on a page we could read, not that the state rejects it.",
        columns: ["State", "Zakat body", "Latest nisab", "Methods"],
        rows: zakatStatesContentRows("en"),
        note: "Deduction amounts published by the states: Johor allows RM9,000 for yourself, RM3,000 per wife and RM1,000 per child; Melaka RM8,000, RM5,000 and RM1,000 with EPF at 11%; Negeri Sembilan RM4,000 per wife and RM2,000 per child (RM8,000 at university, RM6,000 for an OKU child); Penang RM3,000 for one wife and RM1,000 per child. Kedah and Perlis show amounts only in worked examples.",
      },
      examples: [
        {
          title: "Selangor, gross method",
          given: ["Monthly gross salary: RM5,000", "No other income", "Nisab: RM38,748"],
          result: "Yearly income is RM60,000, above the nisab, so zakat is RM1,500 for the year, or RM125 a month by salary deduction.",
        },
        {
          title: "Johor, net method, married with two children",
          given: ["Monthly gross salary: RM6,000", "Deductions: self RM9,000, wife RM3,000, two children RM2,000, EPF RM7,920", "Nisab: RM45,259.18"],
          result: "RM72,000 less RM21,920 of deductions leaves RM50,080, above the nisab, so zakat is RM1,252 for the year, about RM104.33 a month.",
        },
        {
          title: "Federal Territories, below the nisab",
          given: ["Monthly gross salary: RM2,500", "Nisab: RM33,996"],
          result: "Yearly income is RM30,000, RM3,996 below the nisab, so zakat on income isn't due. You can still give sedekah.",
        },
      ],
      faq: [
        {
          question: "Should I use the gross or the net method?",
          answer: "Both are accepted by most state bodies. The gross method is simpler and gives a higher amount. The net method takes off basic needs your state allows first. If you are unsure, your state zakat body's own calculator or counter can advise you.",
        },
        {
          question: "Is zakat on my income a tax rebate?",
          answer: "Yes. Under section 6A(3) of the Income Tax Act 1967, zakat paid to your state's religious authority, with its receipt, is a rebate against your income tax for that year, up to the tax you owe. Any amount above your tax is not refunded or carried forward.",
        },
        {
          question: "Has the 2027 nisab been announced?",
          answer: "Not as of 31 December 2026 for any state we checked. States that fix a yearly figure usually announce it early in the year, and states that follow the gold price update it as the price moves. We update this page as they publish.",
        },
        {
          question: "Can I pay monthly instead of once a year?",
          answer: "Yes. Most state bodies run a salary deduction scheme (Skim Potongan Gaji) through your employer, and you can also pay online each month. The monthly figure above is the yearly zakat divided by twelve.",
        },
        {
          question: "Which state do I pay to?",
          answer: "Usually the state where you live or work. If your employer runs a salary deduction, it goes to the state body the employer has registered with. Ask your HR or your state body if you have moved.",
        },
      ],
      related: ["zakat", "tax", "salary"],
      lastReviewed: "2026-12-31",
    },
    ms: {
      intro:
        "Kira zakat atas gaji anda mengikut cara negeri anda sendiri mengiranya. Setiap satu daripada 14 badan zakat negeri di Malaysia menetapkan nisabnya sendiri, iaitu jumlah pendapatan setahun yang mewajibkan zakat pendapatan, dan kebanyakannya membenarkan anda memilih antara 2.5% daripada pendapatan kasar atau 2.5% daripada pendapatan selepas keperluan asas isi rumah. Pilih negeri anda, masukkan gaji bulanan dan pendapatan lain, dan kalkulator ini menunjukkan zakat setahun, jumlah bulanan untuk potongan gaji, dan sama ada anda mencapai nisab. Ramai yang menjelaskan zakat sebelum Ramadan, yang dijangka bermula sekitar 8 Februari 2027, tertakluk kepada pengumuman rasmi.",
      howItWorks: {
        heading: "Cara zakat pendapatan dikira",
        paragraphs: [
          "Pendapatan setahun anda ialah gaji kasar bulanan darab dua belas, ditambah bonus, pendapatan sampingan, sewa dan pendapatan seumpamanya. Dengan kaedah kasar, atau tanpa tolakan, zakat ialah 2.5% daripada keseluruhan jumlah itu, asalkan ia mencapai nisab negeri anda. Inilah asas dalam keputusan Muzakarah Jawatankuasa Fatwa Kebangsaan tahun 2003 yang dipetik oleh PPZ-MAIWP di lamannya.",
          "Dengan kaedah bersih, atau dengan tolakan, anda terlebih dahulu menolak apa yang dibenarkan negeri anda bagi keperluan asas: amaun untuk diri sendiri, setiap pasangan dan anak, caruman KWSP, pemberian kepada ibu bapa dan, di sesetengah negeri, simpanan Tabung Haji, kos perubatan dan pendidikan. Zakat ialah 2.5% daripada bakinya, juga hanya jika baki itu mencapai nisab.",
          "Nisab ialah nilai 85 gram emas. Sesetengah negeri menetapkan satu angka bagi setahun, seperti RM33,996 oleh PPZ-MAIWP bagi 2026. Negeri lain mengikut harga emas semasa dan mengubahnya sepanjang tahun. Jika negeri tidak memaparkan angka ringgit yang dapat kami baca, kalkulator menggunakan 85 gram pada harga emas hari ini, dan anda boleh memasukkan angka negeri anda.",
          "Angka dalam jadual di bawah dibaca di laman rasmi setiap badan zakat negeri pada 31 Disember 2026. Belum ada negeri yang menerbitkan nisab 2027 pada tarikh itu, jadi ini ialah angka terkini yang dipaparkan setiap badan. Jadual dikemas kini apabila negeri menerbitkan nisab 2027. Taksiran badan zakat negeri anda sendiri yang menentukan jumlah sebenar.",
        ],
      },
      rateTable: {
        heading: "Nisab dan kaedah mengikut negeri",
        caption: "Dibaca di laman rasmi setiap badan zakat negeri pada 31 Disember 2026. Kaedah bertanda tidak dinyatakan bermaksud kami tidak dapat mengesahkannya di laman yang dapat dibaca, bukan bermaksud negeri itu menolaknya.",
        columns: ["Negeri", "Badan zakat", "Nisab terkini", "Kaedah"],
        rows: zakatStatesContentRows("ms"),
        note: "Amaun tolakan yang diterbitkan negeri: Johor membenarkan RM9,000 untuk diri, RM3,000 seorang isteri dan RM1,000 seorang anak; Melaka RM8,000, RM5,000 dan RM1,000 dengan KWSP 11%; Negeri Sembilan RM4,000 seorang isteri dan RM2,000 seorang anak (RM8,000 di IPT, RM6,000 bagi anak OKU); Pulau Pinang RM3,000 bagi seorang isteri dan RM1,000 seorang anak. Kedah dan Perlis memaparkan amaun dalam contoh pengiraan sahaja.",
      },
      examples: [
        {
          title: "Selangor, kaedah kasar",
          given: ["Gaji kasar bulanan: RM5,000", "Tiada pendapatan lain", "Nisab: RM38,748"],
          result: "Pendapatan setahun RM60,000, melebihi nisab, jadi zakat ialah RM1,500 setahun, atau RM125 sebulan melalui potongan gaji.",
        },
        {
          title: "Johor, kaedah bersih, berkahwin dengan dua anak",
          given: ["Gaji kasar bulanan: RM6,000", "Tolakan: diri RM9,000, isteri RM3,000, dua anak RM2,000, KWSP RM7,920", "Nisab: RM45,259.18"],
          result: "RM72,000 ditolak RM21,920 berbaki RM50,080, melebihi nisab, jadi zakat ialah RM1,252 setahun, kira-kira RM104.33 sebulan.",
        },
        {
          title: "Wilayah Persekutuan, di bawah nisab",
          given: ["Gaji kasar bulanan: RM2,500", "Nisab: RM33,996"],
          result: "Pendapatan setahun RM30,000, iaitu RM3,996 di bawah nisab, jadi zakat pendapatan tidak wajib. Anda masih boleh bersedekah.",
        },
      ],
      faq: [
        {
          question: "Patutkah saya guna kaedah kasar atau bersih?",
          answer: "Kedua-duanya diterima oleh kebanyakan badan zakat negeri. Kaedah kasar lebih mudah dan memberi jumlah lebih tinggi. Kaedah bersih menolak dahulu keperluan asas yang dibenarkan negeri anda. Jika tidak pasti, kalkulator atau kaunter badan zakat negeri anda boleh membantu.",
        },
        {
          question: "Adakah zakat pendapatan menjadi rebat cukai?",
          answer: "Ya. Di bawah seksyen 6A(3) Akta Cukai Pendapatan 1967, zakat yang dibayar kepada pihak berkuasa agama negeri, dengan resitnya, menjadi rebat cukai pendapatan bagi tahun itu, sehingga jumlah cukai anda. Lebihan melebihi cukai tidak dikembalikan atau dibawa ke hadapan.",
        },
        {
          question: "Sudahkah nisab 2027 diumumkan?",
          answer: "Belum bagi mana-mana negeri yang kami semak setakat 31 Disember 2026. Negeri yang menetapkan angka tahunan biasanya mengumumkannya awal tahun, dan negeri yang mengikut harga emas mengemas kininya mengikut perubahan harga. Kami mengemas kini halaman ini apabila negeri menerbitkannya.",
        },
        {
          question: "Bolehkah saya bayar setiap bulan dan bukan sekali setahun?",
          answer: "Boleh. Kebanyakan badan zakat negeri mempunyai Skim Potongan Gaji melalui majikan, dan anda juga boleh membayar dalam talian setiap bulan. Angka bulanan di atas ialah zakat setahun dibahagi dua belas.",
        },
        {
          question: "Kepada negeri mana saya perlu bayar?",
          answer: "Biasanya negeri tempat anda tinggal atau bekerja. Jika majikan membuat potongan gaji, ia pergi kepada badan zakat negeri yang didaftarkan majikan. Tanya bahagian sumber manusia atau badan zakat negeri jika anda telah berpindah.",
        },
      ],
      related: ["zakat", "tax", "salary"],
      lastReviewed: "2026-12-31",
    },
  },
  savings: {
    en: {
      intro:
        "Pick a savings goal for 2027, such as an emergency fund, a wedding, a car down payment or Hari Raya, and the calculator shows how much to put away each month to reach it. It counts what you have already saved and the return your money earns on the way, from a savings account with no return, a 12-month fixed deposit at the best bank board rate we track, or ASB at its 2026 rate of 6.00 sen per unit. Change the months to see how a longer runway lowers the monthly amount.",
      howItWorks: {
        heading: "How the savings goal calculator works",
        paragraphs: [
          "The calculator assumes you deposit the same amount at the end of every month and that returns compound monthly at the annual rate you choose. It first grows what you have already saved to the end date, then works out the monthly deposit that covers the rest of the goal, rounded up to the next sen so you don't fall short.",
          "With no return, the monthly amount is simply the gap divided by the months. A return lowers it a little: on a RM12,000 goal over 12 months, 3.5% a year cuts the monthly deposit from RM1,000 to about RM984, because the early deposits earn returns for longer.",
          "Over a year the return matters far less than the habit. A standing instruction from your salary account on payday, into a separate account you don't spend from, does more for the goal than chasing an extra 0.5%.",
          "Fixed deposit rates are the walk-in board rates printed by Maybank, CIMB, AmBank and Hong Leong Bank, checked on 21 December 2026. Promotional rates are often higher but change weekly. ASB is open to Malaysian Bumiputera only, and its past dividend is not a promise for 2027.",
        ],
      },
      formula: {
        heading: "Savings goal formula",
        paragraphs: [
          "Monthly rate r = annual rate ÷ 12. Months n. What you have saved grows to saved × (1 + r)^n.",
          "Monthly deposit = (goal − saved × (1 + r)^n) × r ÷ ((1 + r)^n − 1). With no return, monthly deposit = (goal − saved) ÷ n.",
        ],
      },
      examples: [
        {
          title: "RM10,000 emergency fund in 12 months, in a savings account",
          given: ["Goal: RM10,000", "Already saved: RM0", "Return: 0%"],
          result: "Put away RM833.34 a month, about RM192 a week.",
        },
        {
          title: "RM12,000 in 12 months at 3.5%",
          given: ["Goal: RM12,000", "Already saved: RM0", "Return: 3.5% a year"],
          result: "Put away RM984.06 a month: RM11,808.72 from you and about RM191 in returns.",
        },
        {
          title: "Halfway there already",
          given: ["Goal: RM10,000", "Already saved: RM5,000", "Months: 10", "Return: 0%"],
          result: "Put away RM500 a month to close the RM5,000 gap.",
        },
      ],
      faq: [
        {
          question: "How much should I keep as an emergency fund?",
          answer: "A common rule is three to six months of essential spending: rent or loan, food, transport, bills and insurance. Start with one month if six feels far away, and raise the goal once you reach it.",
        },
        {
          question: "Should I use a fixed deposit or ASB for my goal?",
          answer: "A fixed deposit locks the rate for its tenure and is protected by PIDM up to RM250,000 per bank. ASB has paid 5.75 to 6.00 sen in recent years but its dividend is declared each December and is not guaranteed. For money you need on a set date, certainty usually matters more than a higher expected return.",
        },
        {
          question: "What if I can't afford the monthly amount?",
          answer: "Add months rather than giving up the goal. Moving a RM10,000 goal from 12 to 18 months lowers the monthly deposit from about RM833 to about RM556.",
        },
      ],
      related: ["fd", "asb", "salary"],
      lastReviewed: "2026-12-25",
    },
    ms: {
      intro:
        "Pilih satu matlamat simpanan bagi 2027, seperti dana kecemasan, majlis perkahwinan, wang pendahuluan kereta atau persiapan Hari Raya, dan kalkulator ini menunjukkan berapa yang perlu disimpan setiap bulan untuk mencapainya. Ia mengambil kira simpanan sedia ada dan pulangan yang diperoleh sepanjang tempoh, sama ada akaun simpanan tanpa pulangan, simpanan tetap 12 bulan pada kadar papan bank terbaik yang kami pantau, atau ASB pada kadar 2026 iaitu 6.00 sen seunit. Ubah bilangan bulan untuk melihat bagaimana tempoh yang lebih panjang mengurangkan jumlah bulanan.",
      howItWorks: {
        heading: "Cara kalkulator matlamat simpanan berfungsi",
        paragraphs: [
          "Kalkulator ini menganggap anda menyimpan jumlah yang sama pada akhir setiap bulan dan pulangan dikompaun bulanan pada kadar tahunan yang dipilih. Ia terlebih dahulu mengira nilai simpanan sedia ada pada tarikh akhir, kemudian mengira simpanan bulanan untuk menampung baki matlamat, dibundarkan ke sen berikutnya supaya anda tidak terkurang.",
          "Tanpa pulangan, jumlah bulanan ialah baki matlamat dibahagi bilangan bulan. Pulangan menurunkannya sedikit: bagi matlamat RM12,000 dalam 12 bulan, kadar 3.5% setahun menurunkan simpanan bulanan daripada RM1,000 kepada kira-kira RM984, kerana simpanan awal menjana pulangan lebih lama.",
          "Dalam tempoh setahun, tabiat jauh lebih penting daripada kadar pulangan. Arahan tetap dari akaun gaji pada hari gaji, ke akaun berasingan yang tidak digunakan untuk berbelanja, lebih membantu berbanding mengejar tambahan 0.5%.",
          "Kadar simpanan tetap ialah kadar papan untuk pelanggan biasa yang diterbitkan oleh Maybank, CIMB, AmBank dan Hong Leong Bank, disemak pada 21 Disember 2026. Kadar promosi selalunya lebih tinggi tetapi berubah setiap minggu. ASB terbuka kepada Bumiputera Malaysia sahaja, dan dividen lalu bukan jaminan bagi 2027.",
        ],
      },
      formula: {
        heading: "Formula matlamat simpanan",
        paragraphs: [
          "Kadar bulanan r = kadar tahunan ÷ 12. Bilangan bulan n. Simpanan sedia ada berkembang menjadi simpanan × (1 + r)^n.",
          "Simpanan bulanan = (matlamat − simpanan × (1 + r)^n) × r ÷ ((1 + r)^n − 1). Tanpa pulangan, simpanan bulanan = (matlamat − simpanan) ÷ n.",
        ],
      },
      examples: [
        {
          title: "Dana kecemasan RM10,000 dalam 12 bulan, dalam akaun simpanan",
          given: ["Matlamat: RM10,000", "Simpanan sedia ada: RM0", "Pulangan: 0%"],
          result: "Simpan RM833.34 sebulan, kira-kira RM192 seminggu.",
        },
        {
          title: "RM12,000 dalam 12 bulan pada 3.5%",
          given: ["Matlamat: RM12,000", "Simpanan sedia ada: RM0", "Pulangan: 3.5% setahun"],
          result: "Simpan RM984.06 sebulan: RM11,808.72 daripada anda dan kira-kira RM191 pulangan.",
        },
        {
          title: "Sudah separuh jalan",
          given: ["Matlamat: RM10,000", "Simpanan sedia ada: RM5,000", "Tempoh: 10 bulan", "Pulangan: 0%"],
          result: "Simpan RM500 sebulan untuk menutup baki RM5,000.",
        },
      ],
      faq: [
        {
          question: "Berapa banyak dana kecemasan yang patut disimpan?",
          answer: "Panduan biasa ialah tiga hingga enam bulan perbelanjaan asas: sewa atau pinjaman, makanan, pengangkutan, bil dan insurans. Mulakan dengan sebulan jika enam bulan terasa jauh, dan naikkan matlamat apabila sudah tercapai.",
        },
        {
          question: "Patutkah saya guna simpanan tetap atau ASB untuk matlamat ini?",
          answer: "Simpanan tetap mengunci kadar sepanjang tempoh dan dilindungi PIDM sehingga RM250,000 bagi setiap bank. ASB membayar 5.75 hingga 6.00 sen sejak beberapa tahun lalu, tetapi dividennya diumumkan setiap Disember dan tidak dijamin. Bagi wang yang diperlukan pada tarikh tertentu, kepastian biasanya lebih penting daripada jangkaan pulangan yang lebih tinggi.",
        },
        {
          question: "Bagaimana jika saya tidak mampu jumlah bulanan itu?",
          answer: "Tambah bilangan bulan dan jangan lepaskan matlamat. Memanjangkan matlamat RM10,000 daripada 12 kepada 18 bulan menurunkan simpanan bulanan daripada kira-kira RM833 kepada kira-kira RM556.",
        },
      ],
      related: ["fd", "asb", "salary"],
      lastReviewed: "2026-12-25",
    },
  },
  salary: {
    en: {
      intro:
        "Estimate your Malaysia monthly take-home pay after EPF, SOCSO, EIS, and PCB. This calculator uses 2026 statutory rates for residents, non-residents, Malaysian citizens, and foreign workers, and accounts for annual bonuses when computing the monthly PCB withholding.",
      howItWorks: {
        heading: "How the Malaysia salary calculator works",
        paragraphs: [
          "Your gross monthly salary is the starting point. From that figure, four statutory deductions are taken before you receive your net pay: EPF (Employees Provident Fund / KWSP), SOCSO (Social Security Organisation / PERKESO), EIS (Employment Insurance System), and PCB (Potongan Cukai Bulanan, the monthly income tax withholding).",
          "EPF is split between you and your employer. For employees aged below 60, the standard employee rate is 11% of monthly wages while employers contribute 12% (or 13% for wages of RM5,000 and below). The employee rate dropped temporarily during COVID-era policies but has now returned to 11% as the default; you can choose to contribute more on a voluntary basis.",
          "SOCSO and EIS are tiered contributions capped at a wage ceiling. SOCSO covers occupational injury and invalidity (Schemes I and II), while EIS provides income replacement for retrenched workers for up to six months. The combined employee share is typically below 1% of monthly wages, but the employer share is meaningful and shown separately in your payslip.",
          "PCB is the trickiest line. Each month, your employer estimates how much income tax you will owe for the full calendar year — based on your year-to-date gross income, EPF, and any reliefs you have declared on Form TP1 — then divides that estimate so it is spread evenly across the remaining months. When you file your return in April–May, the actual tax is reconciled against the PCB already paid; over-withholding is refunded.",
          "Residents (in Malaysia for at least 182 days in a calendar year) are taxed on a progressive scale from 0% to 30%. Non-residents and short-term visitors are taxed at a flat 30% on Malaysian-sourced employment income, with no access to most reliefs and rebates.",
        ],
      },
      formula: {
        heading: "Salary deduction formulas",
        paragraphs: [
          "Net monthly take-home = Gross salary − EPF − SOCSO − EIS − PCB.",
          "EPF (employee, default) = 11% × gross monthly wage, rounded up to the nearest ringgit. Since the restructure of 11 May 2024, the combined employer and employee contribution feeds three accounts: Akaun Persaraan (75%), Akaun Sejahtera (15%) and Akaun Fleksibel (10%).",
          "PERKESO's contribution wage ceiling is RM 6,000. SOCSO and EIS follow the PERKESO wage-band table: wages are grouped in RM100 bands and the contribution is calculated on the band midpoint (employee SOCSO = 0.5%, employer 1.75%). At RM 3,000 the employee pays RM 14.75, at RM 5,000 RM 24.75, and at the RM 6,000 ceiling RM 29.75 (employer RM 104.15).",
          "EIS (employee) is 0.2% of the band midpoint: RM 5.90 at RM 3,000, RM 9.90 at RM 5,000 and RM 11.90 at the RM 6,000 ceiling. The employer contributes a matching amount. From 1 June 2026, SKBBK (Lindung 24 Jam) adds a further 0.75% employee deduction on wages up to RM 6,000, a maximum of RM 45 per month (RM 37.50 at RM 5,000); it has been voluntary for Malaysian employees since 9 July 2026, so the calculator includes it by default and you can untick it if you opted out. It stays mandatory for foreign workers.",
          "PCB (resident) = MAX(0, lookup(annualised taxable income − reliefs, progressive brackets) − previously-paid PCB − zakat paid through payroll) ÷ months remaining in the year. Non-resident PCB = 30% × monthly chargeable income.",
        ],
      },
      rateTable: {
        heading: "Malaysia resident income tax brackets (2026)",
        columns: ["Chargeable income (RM)", "Marginal rate", "Tax on band (RM)"],
        rows: [
          ["0 – 5,000", "0%", "0"],
          ["5,001 – 20,000", "1%", "150"],
          ["20,001 – 35,000", "3%", "450"],
          ["35,001 – 50,000", "6%", "900"],
          ["50,001 – 70,000", "11%", "2,200"],
          ["70,001 – 100,000", "19%", "5,700"],
          ["100,001 – 400,000", "25%", "75,000"],
          ["400,001 – 600,000", "26%", "52,000"],
          ["600,001 – 2,000,000", "28%", "392,000"],
          ["Above 2,000,000", "30%", "—"],
        ],
        note: "Tax is computed cumulatively across all bands. Reliefs (EPF, life insurance, lifestyle, SSPN, medical, etc.) reduce chargeable income before this table is applied.",
      },
      examples: [
        {
          title: "Example 1 — RM 6,000 salary, Malaysian resident, no dependants",
          given: [
            "Monthly gross: RM 6,000",
            "EPF rate: 11%",
            "Annual bonus: RM 0",
            "Other declared relief beyond EPF: RM 0",
          ],
          result:
            "Using this calculator's assumptions: EPF RM 660/month, SOCSO RM 29.75, EIS RM 11.90, SKBBK RM 45.00, and estimated monthly tax RM 204.29. Estimated take-home pay: RM 5,049.06 (RM 5,094.06 without SKBBK). Actual PCB varies with payroll timing and declared reliefs.",
        },
        {
          title: "Example 2 — RM 12,000 salary + RM 12,000 annual bonus",
          given: [
            "Monthly gross: RM 12,000",
            "EPF rate: 11%",
            "Annual bonus paid in December: RM 12,000",
          ],
          result:
            "Annualised income RM 156,000 lands in the 25% marginal bracket. Monthly take-home settles around RM 9,300–9,500; the December bonus month has a higher PCB because the entire bonus is taxed at the marginal rate in that period.",
        },
        {
          title: "Example 3 — RM 8,000 salary, non-resident",
          given: ["Monthly gross: RM 8,000", "Resident status: Non-resident", "EPF: not contributing"],
          result:
            "PCB = 30% × RM 8,000 = RM 2,400. Estimated take-home ~RM 5,600 before any employer-side deductions. A non-resident who is a Malaysian citizen still pays SOCSO and EIS; a foreign worker does not pay employee SOCSO or EIS (see the foreign worker FAQ).",
        },
      ],
      faq: [
        {
          question: "Is the take-home pay shown my final salary?",
          answer:
            "No — it is an estimate. PCB is reconciled annually when you file taxes (Form BE for employees with employment income only, Form B for those with business income). Reliefs, rebates, and zakat payments can lower your final tax bill, often resulting in a small refund.",
        },
        {
          question: "What is the difference between PCB and income tax?",
          answer:
            "PCB is the monthly amount your employer withholds and remits to LHDN on your behalf. Your final income tax is what the law actually requires you to pay, calculated when you file your annual tax return. PCB is a pre-payment toward that final amount.",
        },
        {
          question: "Do foreign workers contribute to EPF?",
          answer:
            "Yes. From October 2025 wages, EPF is mandatory for foreign workers at 2% employee and 2% employer (employees can contribute more voluntarily). Foreign workers do not pay employee SOCSO or EIS, but Lindung 24 Jam (0.75%) is still mandatory for them; the employer covers them under the employment injury scheme only (about 1.25% of wages). Switch the calculator to foreign worker mode to see this. Always confirm your situation with KWSP and PERKESO.",
        },
        {
          question: "How are bonuses taxed in Malaysia?",
          answer:
            "Bonuses are added to your annual taxable income and taxed at your marginal rate. In the month a bonus is paid, your employer applies a specific PCB formula that may make that month's deduction look unusually large, but the annual total is unchanged. A larger bonus simply pushes part of your annual income into the next higher bracket.",
        },
        {
          question: "What if I am a non-resident for tax purposes?",
          answer:
            "Non-residents (in Malaysia for fewer than 182 days in a calendar year) are taxed at a flat 30% on Malaysian-sourced employment income, with no access to most reliefs and rebates. Tax treaties may offer relief if you are taxed in your home country on the same income.",
        },
        {
          question: "Can I lower my PCB by submitting reliefs to my employer?",
          answer:
            "Yes — fill out Form TP1 to declare reliefs (life insurance, medical, lifestyle, SSPN, EPF beyond the default, etc.) and Form TP3 to declare zakat paid. Your employer will reduce subsequent PCB withholdings accordingly, improving your monthly cash flow.",
        },
        {
          question: "Does this calculator include the EPF i-Saraan / voluntary contribution?",
          answer:
            "No. The calculator uses the statutory employee rate (default 11%). Voluntary contributions through i-Saraan or self-top-ups are separate and may qualify for additional tax relief up to the applicable cap.",
        },
        {
          question: "What about SOCSO and EIS for company directors?",
          answer:
            "Owners and directors who draw a salary through PAYE are typically subject to SOCSO and EIS like other employees. Sole-proprietors and partners are not — but they can opt in via the Self-Employment Social Security Scheme (SKSPS).",
        },
      ],
      related: ["zakat", "faraid", "wasiat"],
      lastReviewed: "2026-01-01",
    },
    
    ms: {
      intro:
        "Anggaran gaji bersih bulanan Malaysia selepas potongan wajib. Kalkulator ini menerapkan EPF, SOCSO, EIS, dan PCB (pemotongan cukai bulanan) berdasarkan kadar 2026.",
      howItWorks: {
        heading: "Cara kerja kalkulator gaji Malaysia",
        paragraphs: [
          "Gaji kotor bulanan adalah titik awal. Daripada sana, kontribusi wajib dipotong: EPF, SOCSO, EIS, dan PCB.",
          "Karyawan di bawah 60 tahun secara default berkontribusi 11% ke EPF; Anda boleh menyesuaikan ke 7% atau tahap sukarela lebih tinggi.",
          "PERKESO menetapkan had gaji caruman RM6,000. Pada had ini, caruman SOCSO pekerja ialah RM29.75 dan majikan RM104.15. Kalkulator mengikut jadual julat gaji PERKESO: gaji dikumpulkan dalam julat RM100 dan caruman dikira pada titik tengah julat (SOCSO pekerja 0.5%). Pada RM3,000 pekerja membayar RM14.75, pada RM5,000 RM24.75.",
          "Caruman SIP pekerja ialah 0.2% daripada titik tengah julat: RM5.90 pada RM3,000, RM9.90 pada RM5,000 dan RM11.90 pada had RM6,000. Mulai 1 Jun 2026, SKBBK (Lindung 24 Jam) menambah potongan pekerja 0.75% ke atas gaji sehingga RM6,000, maksimum RM45 sebulan; sejak 9 Julai 2026 ia sukarela bagi pekerja Malaysia, jadi kalkulator memasukkannya secara lalai dan boleh dinyahtanda jika anda memilih keluar. Ia kekal wajib bagi pekerja asing.",
          "PCB dikira dengan menyetahunkan pendapatan kotor, menerapkan keringanan cukai yang berlaku, mencari kurung cukai progresif untuk pemastautin, lalu membaginya 12.",
        ],
      },
      formula: {
        heading: "Rumus potongan gaji",
        paragraphs: [
          "Gaji bersih = Gaji kotor − EPF − SOCSO − EIS − PCB.",
          "EPF (karyawan, default) = 11% × gaji kotor bulanan.",
          "SOCSO pekerja = 0.5% × titik tengah julat gaji, maksimum RM29.75; SIP pekerja = 0.2%, maksimum RM11.90; SKBBK = 0.75% × gaji (had RM6,000). Pekerja asing: EPF wajib 2% + 2%, SKBBK wajib, dan tiada SOCSO/SIP pekerja.",
          "PCB (pemastautin) = lookup(pendapatan tahunan kena cukai, kurung progresif) ÷ 12.",
        ],
      },
      examples: [
        {
          title: "Contoh — Gaji RM6,000 sebulan",
          given: ["Gaji kasar: RM6,000", "EPF pekerja: 11%", "Bonus tahunan dan pelepasan tambahan: RM0"],
          result: "EPF RM660, SOCSO RM29.75, SIP RM11.90, SKBBK RM45.00, anggaran cukai bulanan RM204.29 dan anggaran gaji bersih RM5,049.06 (RM5,094.06 tanpa SKBBK). PCB sebenar bergantung pada kaedah gaji dan pelepasan yang diisytiharkan.",
        },
      ],
      faq: [
        {
          question: "Apakah hasilnya adalah gaji final saya?",
          answer:
            "Ini perkiraan. PCB direkonsiliasi saat Anda mengisi SPT tahunan; keringanan, rabat, dan pembayaran zakat boleh menurunkan cukai akhir Anda.",
        },
        {
          question: "Apa beda PCB dan cukai pendapatan?",
          answer:
            "PCB adalah jumlah bulanan yang dipotong majikan dan disetor ke LHDN; cukai final dikira saat pelaporan tahunan, dan PCB adalah pembayaran di muka untuk itu.",
        },
      ],
      related: ["zakat", "scientific", "faraid"],
      lastReviewed: "2026-01-01",
    },
    id: {
      intro:
        "Estimasi gaji bersih bulanan Malaysia setelah potongan wajib. Kalkulator ini menerapkan EPF, SOCSO, EIS, dan PCB (pemotongan pajak bulanan) berdasarkan tarif 2026.",
      howItWorks: {
        heading: "Cara kerja kalkulator gaji Malaysia",
        paragraphs: [
          "Gaji kotor bulanan adalah titik awal. Dari sana, kontribusi wajib dipotong: EPF, SOCSO, EIS, dan PCB.",
          "Karyawan di bawah 60 tahun secara default berkontribusi 11% ke EPF; Anda dapat menyesuaikan ke 7% atau tingkat sukarela lebih tinggi.",
          "PERKESO menetapkan batas upah iuran RM6.000. Pada batas ini, iuran SOCSO karyawan adalah RM29,75 dan pemberi kerja RM104,15. Kalkulator mengikuti tabel rentang upah PERKESO: upah dikelompokkan per RM100 dan iuran dihitung pada titik tengah rentang (SOCSO karyawan 0,5%). Pada RM3.000 karyawan membayar RM14,75, pada RM5.000 RM24,75.",
          "Iuran EIS karyawan adalah 0,2% dari titik tengah rentang: RM5,90 pada RM3.000, RM9,90 pada RM5.000, dan RM11,90 pada batas RM6.000. Mulai 1 Juni 2026, SKBBK (Lindung 24 Jam) menambah potongan karyawan 0,75% dari upah hingga RM6.000, maksimum RM45 per bulan; sejak 9 Juli 2026 sifatnya sukarela bagi pekerja Malaysia, jadi kalkulator memasukkannya secara default dan dapat dihapus centang jika Anda memilih keluar. Tetap wajib bagi pekerja asing.",
          "PCB dihitung dengan menyetahunkan pendapatan kotor, menerapkan keringanan pajak yang berlaku, mencari kurung pajak progresif untuk penduduk, lalu membaginya 12.",
        ],
      },
      formula: {
        heading: "Rumus potongan gaji",
        paragraphs: [
          "Gaji bersih = Gaji kotor − EPF − SOCSO − EIS − PCB.",
          "EPF (karyawan, default) = 11% × gaji kotor bulanan.",
          "SOCSO karyawan = 0,5% × titik tengah rentang upah, maksimum RM29,75; EIS karyawan = 0,2%, maksimum RM11,90; SKBBK = 0,75% × upah (batas RM6.000). Pekerja asing (termasuk dari Indonesia): EPF wajib 2% + 2%, SKBBK wajib, dan tidak ada SOCSO/EIS karyawan.",
          "PCB (penduduk) = lookup(pendapatan tahunan kena pajak, kurung progresif) ÷ 12.",
        ],
      },
      examples: [
        {
          title: "Contoh — Gaji RM6.000 per bulan",
          given: ["Gaji kotor: RM6.000", "EPF karyawan: 11%", "Bonus tahunan dan potongan tambahan: RM0"],
          result: "EPF RM660, SOCSO RM29,75, EIS RM11,90, SKBBK RM45,00, perkiraan pajak bulanan RM204,29, dan perkiraan gaji bersih RM5.049,06 (RM5.094,06 tanpa SKBBK). PCB sebenarnya bergantung pada metode penggajian dan potongan yang dilaporkan.",
        },
      ],
      faq: [
        {
          question: "Apakah hasilnya adalah gaji final saya?",
          answer:
            "Ini perkiraan. PCB direkonsiliasi saat Anda mengisi SPT tahunan; keringanan, rabat, dan pembayaran zakat dapat menurunkan pajak akhir Anda.",
        },
        {
          question: "Apa beda PCB dan pajak penghasilan?",
          answer:
            "PCB adalah jumlah bulanan yang dipotong majikan dan disetor ke LHDN; pajak final dihitung saat pelaporan tahunan, dan PCB adalah pembayaran di muka untuk itu.",
        },
      ],
      related: ["zakat", "scientific", "faraid"],
      lastReviewed: "2026-01-01",
    },
  },

  epf: {
    en: {
      intro:
        "Project your KWSP (Kumpulan Wang Simpanan Pekerja) balance at retirement using your current savings, monthly salary, expected annual salary growth, and EPF dividend history. Compare your projected balance against the EPF Basic Savings target and estimate a monthly retirement income using the 4% safe-withdrawal rate.",
      howItWorks: {
        heading: "How the EPF retirement projection works",
        paragraphs: [
          "The projection starts from your current EPF balance and simulates each remaining year until your chosen retirement age. Each year it adds your employee contribution (default 11% of gross salary), your employer contribution (12% for salaries above RM 5,000; 13% for RM 5,000 and below), any voluntary top-ups (e.g. i-Saraan), and any bonus-month contributions, then credits dividends on the end-of-year balance.",
          "EPF dividends compound annually. The calculator defaults to 6.0%, just under the 6.30% declared for 2024 and the 6.15% for 2025. Because dividends are declared on the total balance rather than new contributions alone, even a half-percentage-point change meaningfully shifts the 20- or 30-year projection.",
          "Your salary is assumed to grow by the percentage you enter each year. A 3%–5% annual growth rate is typical for most Malaysian employees; adjust downward if you are near the peak of your earning years or upward if you expect rapid career progression.",
          "Since 11 May 2024, new contributions are split across three accounts: Akaun Persaraan (75%), locked until 55; Akaun Sejahtera (15%), for housing, education and health; and Akaun Fleksibel (10%), withdrawable at any time. The calculator projects all three, so you can see how much of the total is genuinely locked away for retirement rather than reachable before then. The three accounts consolidate into Akaun 55 once you reach 55.",
          "The Basic Savings target is the KWSP benchmark designed to fund 20 years of retirement at the poverty line — RM 270,000 at age 55 (early withdrawal) and RM 390,000 at age 60 (full withdrawal) by 2028. The gap analysis shows whether your projected balance is on track to meet this target.",
        ],
      },
      formula: {
        heading: "Projection formula",
        paragraphs: [
          "End balance (year n) = Begin balance + Contributions + Voluntary + Bonus contributions + Dividends.",
          "Contributions = Salary × (employee rate + employer rate) × 12.",
          "Bonus contributions = (Salary × bonus months) × (employee rate + employer rate).",
          "Dividends = End balance (before dividends) × dividend rate.",
          "Monthly retirement income (4% rule) = Projected balance × 4% ÷ 12.",
        ],
      },
      rateTable: {
        heading: "KWSP employer contribution rates (2026)",
        caption:
          "Employer rates depend on the employee's monthly salary and whether the employee is below or above 60 years old.",
        columns: ["Monthly salary", "Age below 60 — employer rate", "Age 60 & above — employer rate"],
        rows: [
          ["RM 5,000 and below", "13%", "4%"],
          ["Above RM 5,000", "12%", "4%"],
        ],
        note: "The employer rate for employees aged 60 to 75 was cut to a flat 4% with effect from the January 2019 wage, and the employee side became voluntary (0% by default). Contributions stop entirely at 75. Members below 60 may voluntarily contribute more than 11%. Since 1 October 2025, EPF is mandatory for non-citizens under 75 at 2% from the employer and 2% from the employee.",
      },
      examples: [
        {
          title: "Example 1 — 30-year-old, RM 5,000/month, RM 30,000 current balance",
          given: [
            "Current age: 30, retirement age: 60 (30-year horizon)",
            "Monthly salary: RM 5,000, salary growth: 3% per year",
            "Current EPF balance: RM 30,000",
            "Dividend rate: 5.5%, employee rate: 11%, employer rate: 13%",
            "No bonus, no voluntary contributions",
          ],
          result:
            "Projected balance at 60: approximately RM 728,000 — well above the RM 390,000 Basic Savings target. Estimated monthly retirement income at 4% SWR: ~RM 2,430.",
        },
        {
          title: "Example 2 — 45-year-old, RM 8,000/month, RM 120,000 current balance",
          given: [
            "Current age: 45, retirement age: 60 (15-year horizon)",
            "Monthly salary: RM 8,000, salary growth: 2% per year",
            "Current EPF balance: RM 120,000",
            "Dividend rate: 5.5%, employee rate: 11%, employer rate: 12%",
            "Annual bonus: 1 month",
          ],
          result:
            "Projected balance at 60: approximately RM 560,000 — above the RM 390,000 target. Estimated monthly retirement income at 4% SWR: ~RM 1,867.",
        },
      ],
      faq: [
        {
          question: "What is the EPF Basic Savings target?",
          answer:
            "The Basic Savings target is KWSP's minimum recommended balance tied to retirement age: RM 270,000 at age 55 and RM 390,000 at age 60 (updated targets for 2028 under KWSP's Retirement Income Adequacy framework). It is designed to cover approximately 20 years of minimum living expenses. Falling short does not mean you cannot retire — it is a benchmark, not a hard cutoff.",
        },
        {
          question: "What is the 4% safe-withdrawal rate?",
          answer:
            "The 4% rule is a guideline from retirement research (the Trinity Study) suggesting that withdrawing 4% of your portfolio annually has historically allowed the balance to last 30 years. Applied to an EPF balance: RM 400,000 × 4% = RM 16,000 per year, or RM 1,333 per month. This is a rough estimate — the EPF pays dividends rather than market returns, so actual sustainability depends on payout rates.",
        },
        {
          question: "Should I use 55 or 60 as my retirement age?",
          answer:
            "Age 55 unlocks partial EPF withdrawals, and the three accounts consolidate into Akaun 55 at that point. Full flexible withdrawal is available at age 60. If you plan to work until 60, use 60 for a more accurate projection. The Basic Savings target for age 55 is lower than the age-60 figure because the remaining five years of contributions are counted separately.",
        },
        {
          question: "How accurate is the dividend rate assumption?",
          answer:
            "KWSP declared 6.30% for 2024 and 6.15% for 2025, for both Simpanan Konvensional and Simpanan Shariah. The 6.0% default is slightly below both, which keeps the projection on the conservative side. Small differences compound heavily over a 20-30 year horizon, so it is worth modelling a pessimistic (5%) and an optimistic (6.5%) scenario as well.",
        },
        {
          question: "Are voluntary contributions (i-Saraan) worth it?",
          answer:
            "Voluntary top-ups via i-Saraan earn the same EPF dividend rate and are tax-deductible under Malaysian income tax. For self-employed individuals or those wanting to accelerate savings, i-Saraan contributions can significantly boost the projected balance, especially when started early. The annual tax relief limit for EPF (including voluntary) is RM 4,000.",
        },
      ],
      related: ["salary", "zakat", "normal"],
      lastReviewed: "2026-01-01",
    },

    ms: {
      intro:
        "Unjurkan baki KWSP anda pada umur persaraan menggunakan simpanan semasa, gaji bulanan, pertumbuhan gaji tahunan, dan kadar dividen EPF. Bandingkan baki yang diunjurkan dengan sasaran Simpanan Asas EPF dan anggarkan pendapatan persaraan bulanan.",
      howItWorks: {
        heading: "Cara unjuran persaraan EPF berfungsi",
        paragraphs: [
          "Unjuran bermula dari baki EPF semasa anda dan mensimulasi setiap tahun yang tinggal sehingga umur persaraan yang anda pilih. Setiap tahun, sumbangan pekerja, majikan, sukarela, dan bonus ditambah, kemudian dividen dikreditkan pada baki akhir tahun.",
          "Gaji anda diasumsikan tumbuh mengikut peratusan yang anda masukkan setiap tahun. Kadar pertumbuhan 3%–5% setahun adalah lazim untuk kebanyakan pekerja Malaysia.",
          "Sasaran Simpanan Asas adalah penanda aras KWSP: RM 270,000 pada umur 55 dan RM 390,000 pada umur 60 menjelang 2028.",
        ],
      },
      formula: {
        heading: "Formula unjuran",
        paragraphs: [
          "Baki akhir (tahun n) = Baki mula + Sumbangan + Sukarela + Sumbangan bonus + Dividen.",
          "Pendapatan persaraan bulanan (kadar 4%) = Baki yang diunjurkan × 4% ÷ 12.",
        ],
      },
      faq: [
        {
          question: "Apakah Sasaran Simpanan Asas EPF?",
          answer:
            "Sasaran Simpanan Asas ialah baki minimum yang disyorkan KWSP: RM 270,000 pada umur 55 dan RM 390,000 pada umur 60. Ia direka untuk menampung kira-kira 20 tahun sara hidup minimum.",
        },
        {
          question: "Adakah sumbangan sukarela (i-Saraan) berbaloi?",
          answer:
            "Ya. Tambahan i-Saraan mendapat kadar dividen EPF yang sama dan layak untuk pelepasan cukai sehingga RM 4,000 setahun (termasuk caruman biasa EPF).",
        },
      ],
      related: ["salary", "zakat", "normal"],
      lastReviewed: "2026-01-01",
    },

    id: {
      intro:
        "Proyeksikan saldo KWSP Anda pada usia pensiun menggunakan tabungan saat ini, gaji bulanan, pertumbuhan gaji tahunan, dan riwayat dividen EPF. Bandingkan saldo yang diproyeksikan dengan target Basic Savings EPF dan estimasikan pendapatan pensiun bulanan.",
      howItWorks: {
        heading: "Cara proyeksi pensiun EPF bekerja",
        paragraphs: [
          "Proyeksi dimulai dari saldo EPF Anda saat ini dan mensimulasikan setiap tahun yang tersisa hingga usia pensiun yang Anda pilih. Setiap tahun, kontribusi karyawan, majikan, sukarela, dan bonus ditambahkan, lalu dividen dikreditkan pada saldo akhir tahun.",
          "Gaji Anda diasumsikan tumbuh sesuai persentase yang Anda masukkan setiap tahun. Tingkat pertumbuhan 3%–5% per tahun adalah tipikal untuk kebanyakan karyawan Malaysia.",
          "Target Basic Savings adalah tolok ukur KWSP: RM 270.000 pada usia 55 dan RM 390.000 pada usia 60 menjelang 2028.",
        ],
      },
      formula: {
        heading: "Rumus proyeksi",
        paragraphs: [
          "Saldo akhir (tahun n) = Saldo awal + Kontribusi + Sukarela + Kontribusi bonus + Dividen.",
          "Pendapatan pensiun bulanan (aturan 4%) = Saldo yang diproyeksikan × 4% ÷ 12.",
        ],
      },
      faq: [
        {
          question: "Apa itu target Basic Savings EPF?",
          answer:
            "Target Basic Savings adalah saldo minimum yang direkomendasikan KWSP: RM 270.000 pada usia 55 dan RM 390.000 pada usia 60. Dirancang untuk menanggung sekitar 20 tahun biaya hidup minimum.",
        },
        {
          question: "Apakah kontribusi sukarela (i-Saraan) layak dilakukan?",
          answer:
            "Ya. Tambahan i-Saraan mendapat tarif dividen EPF yang sama dan memenuhi syarat untuk potongan pajak hingga RM 4.000 per tahun (termasuk kontribusi EPF biasa).",
        },
      ],
      related: ["salary", "zakat", "normal"],
      lastReviewed: "2026-01-01",
    },
  },

  zakat: {
    en: {
      intro:
        "Calculate your annual zakat harta (wealth zakat) across cash, savings, gold, silver, investment portfolios, and business assets. The calculator applies the standard 2.5% rate against your net zakatable wealth and compares the total against the prevailing nisab so you instantly see whether zakat is due.",
      howItWorks: {
        heading: "How zakat is calculated",
        paragraphs: [
          "Zakat al-mal (wealth zakat) is obligatory on wealth that has been held for at least one full Islamic (lunar) year — called the hawl — and that exceeds the nisab threshold. The rate that applies to most asset classes is 2.5%.",
          "The nisab is pegged to the market value of 85 grams of pure gold, which is the basis Malaysian state zakat authorities use for zakat harta (the older 595-gram silver threshold is not used). Malaysian state zakat authorities such as Lembaga Zakat Selangor (LZS), Pusat Pungutan Zakat (PPZ) MAIWP in the Federal Territories, and Zakat Pulau Pinang publish the current nisab in ringgit each year, updated as gold prices move.",
          "From the total of your zakatable assets, you may deduct allowable liabilities. These are typically short-term debts due within the hawl: an outstanding credit-card balance, a personal loan instalment, family maintenance arrears, and similar. Long-term liabilities such as a 20-year housing loan are usually deducted only by the instalment due within the year, not the full principal.",
          "Once the net zakatable wealth is computed, compare it against the nisab. If it is below the nisab, no zakat is due for that hawl. If it equals or exceeds the nisab, the entire net amount (not just the portion above the threshold) is multiplied by 2.5%.",
          "Some specific asset classes have their own rules. Zakat on agricultural produce uses 5% or 10% depending on irrigation. Zakat on business inventory follows the standard 2.5% but is computed on net working capital. EPF balances become zakatable upon withdrawal, with state authorities differing slightly on the exact mechanism (paying once upfront vs. annually after withdrawal).",
        ],
      },
      formula: {
        heading: "Zakat formula",
        paragraphs: [
          "Zakat due = 2.5% × (Zakatable assets − Allowable liabilities), if (Zakatable assets − Allowable liabilities) ≥ Nisab.",
          "Zakatable assets include: cash on hand, current and savings account balances, fixed deposits, gold and silver above personal-use thresholds, business inventory and receivables, investment-grade unit trusts, shares held for trading, ASB / ASM units, and similar.",
          "Excluded (not zakatable): primary residence, the vehicle you use daily, personal jewellery worn within the customary limit (uruf), which each state sets differently, tools of your trade, and household furnishings.",
          "Net wealth that falls below nisab is exempt — even by a single ringgit. Wealth slightly above nisab is fully zakatable.",
        ],
      },
      rateTable: {
        heading: "Zakat rates by asset class",
        columns: ["Asset class", "Rate", "Notes"],
        rows: [
          ["Cash, savings, fixed deposit", "2.5%", "On the lowest balance held for one full hawl, or the balance at year-end (state-dependent)."],
          ["Gold (investment)", "2.5%", "On value once total weight exceeds the personal-use threshold."],
          ["Silver", "2.5%", "Same 2.5% rate; valued at the current silver price. The nisab itself is based on gold."],
          ["Business inventory & receivables", "2.5%", "Net of trade payables. Computed at year-end stocktake."],
          ["ASB / ASM / unit trusts", "2.5%", "On market value; some state councils accept a simplified method."],
          ["Agricultural produce", "5% – 10%", "10% rain-fed; 5% irrigated. Only certain staples (e.g. rice)."],
          ["Livestock", "Tiered", "Camel, cattle, sheep — fixed-quantity rules from classical fiqh."],
          ["EPF / pension lump sums", "2.5%", "Typically zakatable upon withdrawal; rules vary by state."],
        ],
        note: "Always confirm with your state zakat authority for the exact computation and nisab in any given year.",
      },
      examples: [
        {
          title: "Example 1 — Mid-career professional",
          given: [
            "Cash & savings: RM 80,000",
            "ASB / unit trusts: RM 30,000",
            "Gold (investment): RM 10,000",
            "Short-term debts: RM 5,000",
            "Nisab (assumed, 85 g of gold): RM 42,000",
          ],
          result:
            "Net zakatable wealth = RM 115,000, which is above the nisab. Zakat due = 2.5% × RM 115,000 = RM 2,875.",
        },
        {
          title: "Example 2 — Young saver below nisab",
          given: [
            "Cash & savings: RM 18,000",
            "Gold: RM 2,000",
            "Nisab (assumed, 85 g of gold): RM 42,000",
          ],
          result:
            "Net wealth = RM 20,000, below the RM 42,000 nisab. No zakat is due this hawl; the wealth is tracked again next year.",
        },
        {
          title: "Example 3 — Business owner",
          given: [
            "Inventory at year-end: RM 250,000",
            "Trade receivables: RM 40,000",
            "Trade payables: RM 60,000",
            "Cash (business): RM 30,000",
          ],
          result:
            "Net zakatable working capital = 250,000 + 40,000 + 30,000 − 60,000 = RM 260,000. Zakat = 2.5% × RM 260,000 = RM 6,500.",
        },
      ],
      faq: [
        {
          question: "What is nisab?",
          answer:
            "Nisab is the minimum threshold of wealth above which zakat becomes obligatory. It is most commonly tied to the market value of 85 grams of pure gold. Malaysian state zakat authorities publish the prevailing nisab each year.",
        },
        {
          question: "Is my house or car included in zakatable assets?",
          answer:
            "No. Personal-use assets such as your primary residence, daily-use vehicle, household furnishings, and personal jewellery within customary limits are excluded. A second house held for rental income is treated differently — the rental cash flow is zakatable, but the property itself usually is not.",
        },
        {
          question: "When do I pay zakat?",
          answer:
            "Once your zakatable wealth has remained above the nisab for one full Islamic (hijri) year (the hawl). Most muzakki choose a fixed anniversary date — for example, the start of Ramadan or a calendar date — and reconcile annually.",
        },
        {
          question: "Can I pay zakat to multiple recipients?",
          answer:
            "Yes — the Qur'an specifies eight asnaf (recipient) categories. In Malaysia, most zakat is paid through state zakat authorities (such as LZS in Selangor and PPZ-MAIWP in the Federal Territories), which distribute on your behalf to all eight asnaf in the prescribed proportions.",
        },
        {
          question: "Is zakat deductible from income tax?",
          answer:
            "Yes — zakat paid to a recognised institution is a rebate against income tax payable in Malaysia, not just a relief. The rebate equals the zakat paid, capped at your tax liability for the year, so it can entirely offset your tax bill.",
        },
        {
          question: "How is EPF zakat handled?",
          answer:
            "Most state authorities require zakat on EPF only at the point of withdrawal — either as a one-off 2.5% on the lump sum (preferred by many councils) or annually thereafter on the remaining balance. Some muzakki pay annually on EPF balances even before withdrawal; check with your state authority.",
        },
        {
          question: "What if I have shared assets with a spouse?",
          answer:
            "Each spouse computes zakat on their own share of jointly-held assets. Joint bank accounts are typically split 50/50 unless documented otherwise; pre-marital assets remain individually owned for zakat purposes.",
        },
      ],
      related: ["salary", "faraid", "wasiat"],
      lastReviewed: "2026-01-01",
    },
    
    ms: {
      intro:
        "Kira anggaran zakat harta tahunan anda bagi wang tunai, simpanan bank, simpanan tetap, emas, perak, saham dan pelaburan, perniagaan serta hasil sewaan. Kalkulator ini menggunakan kadar 2.5% ke atas harta bersih yang wajib dizakat dan membandingkannya dengan nisab 85 gram emas, iaitu asas yang digunakan oleh pusat zakat negeri di Malaysia, supaya anda nampak sama ada zakat sudah wajib atau belum.",
      howItWorks: {
        heading: "Cara zakat harta dikira",
        paragraphs: [
          "Zakat harta wajib apabila tiga syarat dipenuhi: harta itu milik sempurna anda, nilainya mencapai nisab, dan ia telah dimiliki selama satu tahun hijrah (haul). Kadar bagi kebanyakan jenis harta ialah 2.5%.",
          "Nisab zakat harta di Malaysia ditetapkan berdasarkan nilai 85 gram emas. Pusat zakat negeri seperti Lembaga Zakat Selangor (LZS), Pusat Pungutan Zakat (PPZ) MAIWP di Wilayah Persekutuan dan Zakat Pulau Pinang mengumumkan nilai nisab dalam ringgit dan mengemas kininya mengikut harga emas. Kalkulator ini mengambil harga emas semasa untuk menganggar nisab; anda boleh menukar harga itu jika pusat zakat negeri anda menggunakan angka lain.",
          "Jumlahkan semua harta yang wajib dizakat, kemudian tolak hutang jangka pendek yang perlu dibayar dalam tempoh haul, seperti baki kad kredit atau hutang perniagaan yang sudah matang. Pinjaman jangka panjang seperti pinjaman perumahan biasanya hanya ditolak setakat ansuran yang jatuh tempo dalam tahun itu.",
          "Jika harta bersih kurang daripada nisab, tiada zakat untuk haul tersebut. Jika ia sama atau melebihi nisab, keseluruhan harta bersih (bukan hanya lebihan atas nisab) didarab dengan 2.5%.",
          "Kaedah terperinci berbeza sedikit antara negeri, contohnya cara mengira zakat simpanan (baki terendah atau baki akhir haul), had uruf barang kemas yang dipakai, dan zakat KWSP. Gunakan keputusan kalkulator sebagai anggaran, kemudian sahkan dengan pusat zakat negeri tempat anda bermastautin.",
        ],
      },
      formula: {
        heading: "Formula zakat harta",
        paragraphs: [
          "Nisab = 85 gram × harga emas semasa segram.",
          "Harta bersih = (tunai + simpanan + emas dan perak + pelaburan + aset perniagaan) − hutang jangka pendek yang layak ditolak.",
          "Zakat = 2.5% × harta bersih, jika harta bersih ≥ nisab dan haul sudah cukup. Jika tidak, zakat = RM0.",
        ],
      },
      examples: [
        {
          title: "Contoh 1: simpanan dan emas melebihi nisab",
          given: [
            "Andaian harga emas: RM500 segram, jadi nisab = 85 × RM500 = RM42,500",
            "Simpanan bank dan simpanan tetap: RM48,000",
            "Emas jongkong: 20 gram × RM500 = RM10,000",
            "Baki kad kredit: RM2,000",
          ],
          result:
            "Harta bersih = RM48,000 + RM10,000 − RM2,000 = RM56,000, iaitu melebihi nisab. Zakat = 2.5% × RM56,000 = RM1,400.",
        },
        {
          title: "Contoh 2: harta di bawah nisab",
          given: [
            "Andaian nisab: RM42,500",
            "Simpanan dan pelaburan: RM30,000",
          ],
          result:
            "Harta bersih RM30,000 kurang daripada nisab, jadi tiada zakat harta untuk haul ini. Harta itu dinilai semula pada haul berikutnya.",
        },
      ],
      faq: [
        {
          question: "Apakah itu nisab zakat?",
          answer:
            "Nisab ialah nilai minimum harta yang mewajibkan zakat. Di Malaysia, nisab zakat harta bersamaan nilai 85 gram emas, jadi angkanya berubah apabila harga emas berubah. Pusat zakat negeri menerbitkan nisab semasa dalam ringgit.",
        },
        {
          question: "Adakah rumah dan kereta saya perlu dizakatkan?",
          answer:
            "Tidak. Rumah yang didiami, kereta untuk kegunaan harian, perabot dan barang keperluan peribadi tidak dikenakan zakat harta. Jika anda menyewakan rumah kedua, hasil sewaan yang disimpan boleh menjadi harta wajib zakat.",
        },
        {
          question: "Bagaimana dengan barang kemas emas yang dipakai?",
          answer:
            "Barang kemas yang dipakai dalam had uruf (kebiasaan setempat) dikecualikan, manakala emas yang disimpan atau melebihi had uruf perlu dizakatkan. Had uruf ditetapkan oleh setiap negeri dan berbeza antara negeri, jadi semak dengan pusat zakat negeri anda.",
        },
        {
          question: "Bila zakat KWSP perlu dibayar?",
          answer:
            "Kebanyakan pusat zakat negeri mengira zakat KWSP apabila wang itu dikeluarkan, sama ada sekali gus 2.5% daripada jumlah pengeluaran atau mengikut kaedah lain yang ditetapkan negeri. Peraturannya tidak seragam, jadi rujuk pusat zakat negeri anda sebelum membayar.",
        },
        {
          question: "Adakah zakat boleh mengurangkan cukai pendapatan?",
          answer:
            "Ya. Bagi individu, zakat yang dibayar kepada pihak berkuasa agama negeri diberi rebat cukai di bawah seksyen 6A(3) Akta Cukai Pendapatan 1967, iaitu ia ditolak terus daripada cukai yang perlu dibayar, terhad kepada jumlah cukai anda. Simpan resit zakat untuk tuntutan semasa mengisi borang BE.",
        },
        {
          question: "Apakah beza zakat harta dan zakat pendapatan?",
          answer:
            "Zakat pendapatan dikenakan ke atas gaji dan pendapatan lain, dan banyak negeri membenarkan ia dibayar secara bulanan melalui potongan gaji. Zakat harta pula dikira atas simpanan dan aset yang cukup haul. Kalkulator ini mengira zakat harta; jika anda sudah membayar zakat pendapatan, semak dengan pusat zakat negeri bagaimana ia diambil kira.",
        },
      ],
      related: ["salary", "faraid", "wasiat"],
      lastReviewed: "2026-12-21",
    },
    id: {
      intro:
        "Hitung zakat harta tahunan untuk tabungan, emas, perak, investasi, dan aset usaha berdasarkan panduan nisab Malaysia terkini.",
      howItWorks: {
        heading: "Cara zakat dihitung",
        paragraphs: [
          "Zakat wajib atas harta yang telah dimiliki selama satu tahun hijriah (haul) dan melebihi nisab. Tarif standar adalah 2,5%.",
          "Nisab biasanya dikaitkan dengan nilai 85 gram emas murni.",
          "Dari total aset wajib zakat, kurangi kewajiban jangka pendek untuk memperoleh kekayaan bersih wajib zakat.",
        ],
      },
      faq: [
        {
          question: "Apa itu nisab?",
          answer:
            "Nisab adalah batas minimum kekayaan yang membuat zakat wajib. Umumnya dipatok pada nilai 85 gram emas murni.",
        },
      ],
      related: ["salary", "faraid", "wasiat"],
      lastReviewed: "2026-01-01",
    },
  },

  faraid: {
    en: {
      intro:
        "Faraid is the Islamic system for distributing a deceased Muslim's estate among heirs. This calculator applies standard Sunni jurisprudence — as practised in Malaysia by Syariah courts — to the most common family configurations. Enter the surviving heirs and the estate value to see each heir's fixed share, any residual (asabah), and the final ringgit amount per person.",
      howItWorks: {
        heading: "How faraid distribution works",
        paragraphs: [
          "Before faraid is applied, four pre-distribution items must be settled from the estate, in this order: (1) funeral and burial expenses; (2) outstanding debts owed by the deceased — including unpaid zakat, kifarah, mahar, and conventional debts; (3) valid wasiat to non-heirs, capped at one-third of the residue; and (4) any harta sepencarian (jointly-acquired marital property) due to the surviving spouse.",
          "Whatever remains after these deductions is the net distributable estate. Faraid then divides this net estate among two classes of heirs: Quranic heirs (ashab al-furud), whose shares are explicitly fixed by the Qur'an, and residuary heirs (asabah), who receive whatever surplus is left after the Quranic shares are paid out.",
          "If the Quranic shares sum to less than the whole net estate, the residual passes to the male agnatic line — typically sons (and through them, grandsons), then the father, then brothers, then paternal uncles. If there are no asabah, the surplus reverts (radd) back to the Quranic heirs in proportion to their shares, with the spouse usually excluded from this reversion.",
          "Two special doctrines occasionally apply. Awl (proportional reduction) is used when the sum of fixed shares exceeds one — every share is scaled down so the total adds up to one. Hajb (exclusion) blocks distant heirs in favour of closer ones — for example, a grandson is excluded if the deceased's son is alive.",
          "The calculator handles these standard cases, but it is a planning aid only. Complex situations — non-Muslim heirs, adopted children, conflicting paternity, missing or unborn heirs, harta sepencarian disputes — should be referred to a Malaysian Syariah Court or qualified Syariah lawyer.",
        ],
      },
      formula: {
        heading: "Common fixed shares",
        paragraphs: [
          "Husband: 1/4 (when the deceased wife has surviving descendants) or 1/2 (no surviving descendants).",
          "Wife / wives: 1/8 (with surviving descendants) or 1/4 (without), divided equally if multiple wives.",
          "Daughter: 1/2 if she is the only daughter and there is no son; 2/3 split among two or more daughters with no son; ta'sib (residuary) at the rate of half a son's share when sons exist.",
          "Son: residuary heir — receives twice the share of any daughter and inherits the entire residual if alone.",
          "Mother: 1/6 if the deceased has children or two or more siblings; 1/3 otherwise (subject to the Umariyyatan adjustment when spouse + both parents are the only heirs).",
          "Father: 1/6 as a fixed share if the deceased has a son or son-of-son; residuary heir otherwise, with the right to a fixed 1/6 in addition to any residual when daughters but no sons survive.",
          "Full sister: 1/2 (one only, no son/daughter/father), 2/3 (two+, same conditions), or residuary alongside brothers (kalalah cases).",
          "Half-siblings (uterine): 1/6 (one) or 1/3 split (two+), only when the deceased has no descendants or father.",
        ],
      },
      rateTable: {
        heading: "Quick reference — Quranic shares",
        columns: ["Heir", "Share with descendants", "Share without descendants"],
        rows: [
          ["Husband", "1/4", "1/2"],
          ["Wife (one or several, combined)", "1/8", "1/4"],
          ["Daughter (one, no son)", "1/2", "1/2"],
          ["Daughters (two+, no son)", "2/3 combined", "2/3 combined"],
          ["Mother", "1/6", "1/3 (or special cases)"],
          ["Father", "1/6 + residual if no son", "Residual"],
          ["Full sister (one, no son or father)", "Residuary if there are only daughters; excluded by a son", "1/2"],
          ["Full sisters (two+, no son or father)", "Residuary if there are only daughters; excluded by a son", "2/3 combined"],
        ],
        note: "Shares can be adjusted by awl (proportional reduction) or radd (return) depending on the heir combination.",
      },
      examples: [
        {
          title: "Example 1 — Husband, mother, two daughters",
          given: [
            "Estate (net): RM 600,000",
            "Surviving heirs: husband, mother, two daughters",
          ],
          result:
            "Husband 1/4 = RM 150,000; Mother 1/6 = RM 100,000; Two daughters 2/3 split equally = RM 200,000 each. Total: RM 650,000. Awl reduces shares proportionally so the total = RM 600,000.",
        },
        {
          title: "Example 2 — Wife, one son, one daughter",
          given: [
            "Estate (net): RM 900,000",
            "Surviving heirs: wife, one son, one daughter",
          ],
          result:
            "Wife 1/8 = RM 112,500. Remaining RM 787,500 split between son and daughter in 2:1 ratio: son RM 525,000, daughter RM 262,500.",
        },
      ],
      faq: [
        {
          question: "Does faraid override a will (wasiat)?",
          answer:
            "For the bulk of the estate, yes. A Muslim may bequeath at most one-third of the estate by wasiat, and that one-third generally cannot go to existing Quranic heirs unless all other adult heirs consent after death. The remaining two-thirds (and the entire estate if no wasiat is made) is distributed by faraid.",
        },
        {
          question: "What about jointly-owned property and harta sepencarian?",
          answer:
            "Harta sepencarian (jointly-acquired marital property) is settled separately by the Syariah Court before faraid is applied. The surviving spouse's share of harta sepencarian is removed from the estate first, and only the deceased's portion enters the faraid distribution.",
        },
        {
          question: "Is this calculator a legal opinion?",
          answer:
            "No. It is a planning aid based on standard Sunni rules as commonly applied in Malaysia. Complex family situations — non-Muslim heirs, adopted children, missing persons, contested paternity, foreign assets — should be confirmed with a qualified Syariah lawyer or the Mahkamah Tinggi Syariah.",
        },
        {
          question: "How are EPF, insurance, and Tabung Haji handled?",
          answer:
            "EPF and Tabung Haji balances are part of the faraid estate. A Muslim EPF nominee acts as a trustee (wasi) who must distribute the money by faraid, not as its owner. For insurance and takaful, it depends on the nomination form: a nominee named as a hibah recipient receives the payout as their own, while a nominee named as a wasi must distribute it by faraid. Tabung Haji and similar agencies may release funds directly to the nominee for administrative simplicity, but the funds remain part of the faraid estate.",
        },
        {
          question: "Do adopted children inherit by faraid?",
          answer:
            "Adopted children (anak angkat) do not inherit through faraid because Islamic law does not recognise legal adoption as creating an inheritance relationship. They may, however, receive up to one-third of the estate through wasiat or via hibah (gifts made during the deceased's lifetime).",
        },
        {
          question: "What happens to debts the deceased owed?",
          answer:
            "All debts must be settled from the estate before any distribution. This includes unpaid zakat, mahar, kifarah, and conventional debts. If the estate cannot cover the debts, heirs are not personally liable, but they receive nothing until creditors are repaid.",
        },
        {
          question: "Can non-Muslims inherit from a Muslim?",
          answer:
            "Direct inheritance by faraid requires the heir to also be Muslim. A non-Muslim spouse or child does not inherit by faraid, but the deceased may leave them up to one-third by wasiat. Some Malaysian practitioners also use hibah ruqba and other mechanisms to provide for non-Muslim family members.",
        },
      ],
      related: ["wasiat", "zakat", "salary"],
      lastReviewed: "2026-01-01",
    },
    
    ms: {
      intro:
        "Faraid ialah sistem pembahagian harta pusaka orang Islam kepada waris mengikut bahagian yang ditetapkan dalam al-Quran dan sunnah. Kalkulator ini menggunakan kaedah Sunni yang lazim diamalkan di Malaysia. Masukkan nilai harta, hutang dan wasiat, kemudian pilih waris yang masih hidup untuk melihat bahagian tetap setiap waris, baki untuk asabah, waris yang terhalang dan jumlah dalam ringgit bagi setiap orang.",
      howItWorks: {
        heading: "Cara pembahagian faraid",
        paragraphs: [
          "Sebelum harta difaraidkan, beberapa perkara mesti diselesaikan dahulu daripada harta si mati, mengikut susunan ini: kos pengurusan jenazah; hutang si mati, termasuk zakat, nazar dan hutang kepada pihak lain; wasiat yang sah kepada bukan waris, terhad kepada satu pertiga daripada baki harta; dan tuntutan harta sepencarian oleh pasangan yang masih hidup jika ada.",
          "Baki selepas semua potongan itu dipanggil harta pusaka bersih. Harta ini dibahagikan kepada dua golongan waris: ashab al-furud, iaitu waris yang bahagiannya ditetapkan (seperti 1/2, 1/4, 1/8, 2/3, 1/3 dan 1/6), dan asabah, iaitu waris lelaki sebelah bapa yang menerima baki selepas bahagian tetap dibayar.",
          "Hajb (halangan) berlaku apabila waris yang lebih dekat menghalang waris yang lebih jauh. Contohnya, anak lelaki menghalang cucu dan adik-beradik, dan bapa menghalang datuk serta adik-beradik. Kalkulator menyenaraikan waris yang terhalang berserta sebabnya.",
          "Jika jumlah bahagian tetap melebihi satu, kaedah aul digunakan: setiap bahagian dikurangkan secara berkadar supaya jumlahnya tepat satu. Jika tiada asabah dan masih ada baki, kalkulator menunjukkan baki itu sebagai belum diagihkan, kerana amalan radd atau penyerahan kepada Baitulmal bergantung pada keputusan Mahkamah Syariah dan negeri.",
          "Di Malaysia, Mahkamah Syariah mengeluarkan Sijil Faraid yang menyatakan bahagian setiap waris. Pentadbiran harta pula dibuat melalui Pejabat Pusaka Kecil (harta pusaka bernilai sehingga RM5 juta yang mengandungi tanah), Amanah Raya Berhad atau Mahkamah Tinggi Sivil, bergantung pada jenis dan nilai harta.",
        ],
      },
      formula: {
        heading: "Bahagian tetap yang lazim",
        paragraphs: [
          "Suami: 1/2 jika si mati tiada anak atau cucu; 1/4 jika ada.",
          "Isteri: 1/4 jika si mati tiada anak atau cucu; 1/8 jika ada. Jika lebih daripada seorang isteri, bahagian itu dikongsi sama rata.",
          "Anak perempuan: 1/2 jika seorang dan tiada anak lelaki; 2/3 dikongsi jika dua orang atau lebih. Jika ada anak lelaki, mereka menjadi asabah dengan nisbah lelaki dua bahagian, perempuan satu bahagian.",
          "Ibu: 1/6 jika si mati ada anak atau cucu, atau dua orang adik-beradik atau lebih; 1/3 jika tiada. Dalam kes Umariyyatain (pasangan, ibu dan bapa sahaja), ibu menerima 1/3 daripada baki selepas bahagian pasangan.",
          "Bapa: 1/6 jika si mati ada anak lelaki atau cucu lelaki; 1/6 serta baki jika hanya ada anak perempuan; asabah jika tiada anak.",
          "Saudara perempuan seibu sebapa: 1/2 jika seorang dan 2/3 jika dua atau lebih, dengan syarat tiada anak, cucu atau bapa. Jika si mati hanya meninggalkan anak perempuan (tiada anak lelaki dan tiada bapa), dia menjadi asabah dan menerima baki.",
        ],
      },
      rateTable: {
        heading: "Rujukan pantas bahagian waris",
        columns: ["Waris", "Jika ada anak atau cucu", "Jika tiada anak atau cucu"],
        rows: [
          ["Suami", "1/4", "1/2"],
          ["Isteri (seorang atau lebih, dikongsi)", "1/8", "1/4"],
          ["Ibu", "1/6", "1/3 (atau 1/3 baki dalam Umariyyatain)"],
          ["Bapa", "1/6, atau 1/6 + baki jika hanya anak perempuan", "Asabah (baki)"],
          ["Seorang anak perempuan, tiada anak lelaki", "1/2", "Tidak berkenaan"],
          ["Dua anak perempuan atau lebih, tiada anak lelaki", "2/3 dikongsi", "Tidak berkenaan"],
        ],
        note: "Bahagian boleh berubah kerana aul atau halangan (hajb). Sahkan kes sebenar dengan Mahkamah Syariah.",
      },
      examples: [
        {
          title: "Contoh 1: isteri, seorang anak lelaki dan seorang anak perempuan",
          given: ["Harta pusaka bersih: RM900,000", "Waris: isteri, seorang anak lelaki, seorang anak perempuan"],
          result:
            "Isteri 1/8 = RM112,500. Baki RM787,500 dibahagi 2:1, jadi anak lelaki RM525,000 dan anak perempuan RM262,500.",
        },
        {
          title: "Contoh 2: suami, ibu dan bapa (Umariyyatain)",
          given: ["Harta pusaka bersih: RM300,000", "Waris: suami, ibu dan bapa, tiada anak"],
          result:
            "Suami 1/2 = RM150,000. Ibu menerima 1/3 daripada baki RM150,000, iaitu RM50,000. Bapa menerima baki RM100,000 sebagai asabah.",
        },
        {
          title: "Contoh 3: suami, ibu dan dua anak perempuan (aul)",
          given: ["Harta pusaka bersih: RM260,000", "Waris: suami, ibu, dua anak perempuan"],
          result:
            "Bahagian asal 1/4 + 1/6 + 2/3 berjumlah 13/12, lebih daripada satu, jadi aul digunakan. Suami RM60,000, ibu RM40,000, dan setiap anak perempuan RM80,000.",
        },
      ],
      faq: [
        {
          question: "Adakah faraid mengatasi wasiat?",
          answer:
            "Wasiat hanya sah sehingga satu pertiga harta bersih dan untuk bukan waris. Wasiat kepada waris atau melebihi satu pertiga hanya boleh dilaksanakan jika semua waris lain bersetuju selepas kematian. Baki harta, atau keseluruhan harta jika tiada wasiat, dibahagi mengikut faraid.",
        },
        {
          question: "Bagaimana dengan harta sepencarian?",
          answer:
            "Harta sepencarian ialah harta yang diperoleh bersama sepanjang perkahwinan. Pasangan yang masih hidup boleh menuntut bahagiannya di Mahkamah Syariah sebelum faraid dibuat, dan hanya bahagian si mati dimasukkan ke dalam pembahagian faraid.",
        },
        {
          question: "Adakah KWSP dan polisi insurans termasuk dalam faraid?",
          answer:
            "Wang KWSP ialah harta pusaka. Penama KWSP yang beragama Islam bertindak sebagai wasi (pemegang amanah) dan perlu mengagihkannya mengikut faraid. Bagi polisi insurans atau takaful, penama boleh dilantik sebagai penerima hibah (wang menjadi miliknya) atau sebagai wasi, bergantung pada borang penamaan yang anda isi.",
        },
        {
          question: "Adakah anak angkat menerima harta melalui faraid?",
          answer:
            "Tidak. Anak angkat bukan waris dalam faraid. Mereka boleh diberi sehingga satu pertiga harta melalui wasiat, atau melalui hibah semasa anda masih hidup.",
        },
        {
          question: "Bolehkah waris bukan Islam menerima harta?",
          answer:
            "Waris bukan Islam tidak mewarisi melalui faraid. Si mati boleh mewasiatkan sehingga satu pertiga harta kepada mereka, atau memberi hibah semasa hidup.",
        },
        {
          question: "Adakah keputusan kalkulator ini fatwa atau nasihat undang-undang?",
          answer:
            "Tidak. Ia alat perancangan berdasarkan kaedah Sunni yang lazim. Kes yang rumit, seperti waris hilang, anak dalam kandungan, pertikaian harta sepencarian atau harta di luar negara, perlu disahkan dengan Mahkamah Syariah atau peguam syarie.",
        },
      ],
      related: ["wasiat", "zakat", "salary"],
      lastReviewed: "2026-12-21",
    },
    id: {
      intro:
        "Faraid adalah sistem Islam untuk membagi harta peninggalan seorang Muslim kepada ahli waris. Kalkulator ini menerapkan kaidah Sunni yang umum.",
      howItWorks: {
        heading: "Cara pembagian faraid",
        paragraphs: [
          "Setelah biaya pemakaman, utang, dan wasiat sah (maksimum sepertiga untuk non-ahli waris) diselesaikan, sisanya dibagi kepada ahli waris.",
          "Bagian setiap ahli waris ditetapkan oleh Al-Qur'an atau menjadi sisa (asabah) bagi kerabat laki-laki tertentu.",
        ],
      },
      faq: [
        {
          question: "Apakah faraid mengabaikan wasiat?",
          answer:
            "Wasiat hanya berlaku untuk maksimum sepertiga harta dan tidak boleh kepada ahli waris kecuali ahli waris lain setuju. Sisa harta dibagi menurut faraid.",
        },
      ],
      related: ["wasiat", "zakat", "salary"],
      lastReviewed: "2026-01-01",
    },
  },

  wasiat: {
    en: {
      intro:
        "Wasiat is an Islamic will. In Malaysia, a Muslim may bequeath up to one-third of the net estate to non-heirs through wasiat; the remaining two-thirds (and the wasiat itself, if invalid) is distributed under faraid. This guide walks you through a practical, end-to-end workflow — from listing assets to lodging the document with a trust corporation.",
      howItWorks: {
        heading: "Building your wasiat",
        paragraphs: [
          "Step 1 — Take stock of your estate. List every asset in your name: residential property, second properties, EPF and Tabung Haji balances, current and savings accounts, ASB / ASM / unit trust holdings, shares, life insurance and takaful policies, vehicles, business interests, and any sizeable personal effects. Then list any debts: housing loan, car loan, personal loans, credit cards, and unpaid zakat or mahar.",
          "Step 2 — Identify your wasi (executors). The wasi is the person you appoint to administer your estate: pay debts, lodge probate, distribute assets to faraid heirs, and execute your one-third bequests. Choose at least two wasis for redundancy; ensure they understand Shariah, are trustworthy, and ideally live in Malaysia for ease of court attendance.",
          "Step 3 — Decide on your one-third bequests. A Muslim may bequeath up to one-third of the net estate (after debts) to anyone who is not a Quranic heir — non-Muslim family members, adopted children, friends, charities, waqf endowments, or specific causes. Document the recipients and amounts clearly. Bequests to existing Quranic heirs are usually invalid unless all other adult heirs consent after your death.",
          "Step 4 — Address harta sepencarian (jointly-acquired marital property). If you and your spouse jointly built up assets during the marriage, the surviving spouse can claim their share separately before faraid applies. Documenting your understanding in the wasiat helps avoid disputes.",
          "Step 5 — Lodge and store. Sign the wasiat in front of two adult Muslim male witnesses (or one male and two female witnesses under standard Shariah practice). Store the original with a registered trust corporation such as Amanah Raya or As-Salihin, a Syariah-qualified lawyer, or your state Mufti's office. Tell your wasi where it is kept.",
          "Step 6 — Review every 3–5 years or after major life events: marriage, divorce, the birth of a child, a major asset purchase or sale, the death of a wasi or beneficiary, and significant changes in your financial position.",
        ],
      },
      formula: {
        heading: "The one-third rule",
        paragraphs: [
          "Maximum wasiat to non-heirs = 1/3 × (estate value − debts − funeral expenses).",
          "If the bequest exceeds one-third, the excess is void unless the heirs unanimously consent after the death.",
          "Quranic heirs can only inherit through wasiat in addition to their faraid share if every other adult heir consents.",
        ],
      },
      faq: [
        {
          question: "Can I bequeath more than one-third to non-heirs?",
          answer:
            "Only if all adult Quranic heirs consent after your death — and that consent is rarely guaranteed. Otherwise the cap is strictly one-third; any excess is void and reverts to the faraid pool.",
        },
        {
          question: "Is EPF distributed via faraid or my nominee?",
          answer:
            "An EPF nominee in Malaysia is treated as a trustee (wasi), not the absolute owner. The EPF balance is released to the nominee for administrative simplicity, but they are obliged to distribute it according to faraid rules. Naming a child as nominee does not give that child sole ownership of the EPF.",
        },
        {
          question: "Do I need a Syariah lawyer to write a wasiat?",
          answer:
            "Not strictly — but it is strongly recommended for any estate above RM 500,000 or with complex assets (businesses, foreign property, multiple wives). Registered trust corporations such as Amanah Raya or As-Salihin offer wasiat drafting services from a few hundred ringgit upward, with the option of also acting as your wasi.",
        },
        {
          question: "What is the difference between wasiat, hibah, and waqf?",
          answer:
            "Wasiat takes effect after death and is capped at one-third for non-heirs. Hibah is a gift made during your lifetime — it leaves the estate immediately, but the recipient takes ownership before you die. Waqf is a perpetual endowment for charitable or religious purposes; the underlying asset is locked, and only its returns are distributed.",
        },
        {
          question: "What happens if I die without a wasiat?",
          answer:
            "Your entire net estate is distributed by faraid, with no allocation to non-Muslim family members, adopted children, friends, or charities. The probate process is also slower and more expensive because the court must determine all heirs and there is no executor named.",
        },
        {
          question: "Are foreign assets covered by my Malaysian wasiat?",
          answer:
            "Movable assets (bank accounts, investments) are generally administered under Malaysian law. Immovable assets (land, real estate) are governed by the law of the country where they sit. A separate will may be required for property in other jurisdictions.",
        },
        {
          question: "Can I name a non-Muslim as wasi?",
          answer:
            "Most Malaysian Syariah courts prefer a Muslim wasi to ensure the distribution follows faraid correctly. A non-Muslim co-executor (for example, a corporate trustee) is sometimes accepted, particularly for complex estates.",
        },
      ],
      related: ["faraid", "zakat", "salary"],
      lastReviewed: "2026-01-01",
    },
    
    ms: {
      intro:
        "Wasiat ialah pesanan seseorang tentang hartanya yang berkuat kuasa selepas dia meninggal dunia. Di Malaysia, orang Islam boleh mewasiatkan sehingga satu pertiga daripada harta bersih kepada bukan waris, manakala baki dua pertiga dibahagi mengikut faraid. Panduan ini membawa anda melalui langkah praktikal, daripada menyenaraikan harta hingga menyimpan dokumen wasiat dengan selamat.",
      howItWorks: {
        heading: "Langkah menyediakan wasiat",
        paragraphs: [
          "Langkah 1: senaraikan harta dan hutang. Catat semua harta atas nama anda, seperti rumah, tanah, simpanan bank, KWSP, Tabung Haji, ASB dan unit amanah, saham, kenderaan, polisi takaful dan kepentingan perniagaan. Kemudian senaraikan hutang seperti pinjaman perumahan, pinjaman kereta, kad kredit dan zakat yang belum dibayar.",
          "Langkah 2: lantik wasi. Wasi ialah orang atau syarikat amanah yang akan mentadbir harta anda, membayar hutang, memohon perintah pentadbiran dan mengagihkan harta kepada waris. Pilih orang yang amanah dan faham hukum syarak, dan pertimbangkan wasi gantian sekiranya wasi utama tidak dapat bertindak.",
          "Langkah 3: tentukan wasiat satu pertiga. Anda boleh mewasiatkan sehingga satu pertiga harta bersih kepada sesiapa yang bukan waris, contohnya anak angkat, ahli keluarga bukan Islam, sahabat, badan kebajikan atau wakaf. Nyatakan penerima dan jumlah dengan jelas.",
          "Langkah 4: nyatakan harta sepencarian dan hibah. Jika anda dan pasangan membina harta bersama, catatkan pemahaman anda tentang harta sepencarian untuk mengelakkan pertikaian. Hibah yang sudah diberikan semasa hidup juga patut direkodkan.",
          "Langkah 5: tandatangan dan simpan. Tandatangan wasiat di hadapan saksi yang memenuhi syarat, dan simpan dokumen asal dengan syarikat amanah seperti Amanah Raya Berhad atau As-Salihin Trustee, peguam syarie, atau pihak yang ditetapkan oleh negeri anda. Beritahu wasi dan keluarga di mana wasiat disimpan.",
          "Langkah 6: semak semula wasiat setiap tiga hingga lima tahun, atau selepas perubahan besar seperti perkahwinan, penceraian, kelahiran anak, pembelian atau penjualan harta besar, atau kematian wasi atau penerima.",
        ],
      },
      formula: {
        heading: "Peraturan satu pertiga",
        paragraphs: [
          "Had wasiat kepada bukan waris = 1/3 × (nilai harta − hutang − kos pengurusan jenazah).",
          "Bahagian wasiat yang melebihi satu pertiga tidak boleh dilaksanakan kecuali semua waris bersetuju selepas kematian.",
          "Wasiat kepada waris faraid hanya boleh dilaksanakan jika semua waris lain bersetuju.",
        ],
      },
      examples: [
        {
          title: "Contoh: had wasiat bagi harta RM600,000",
          given: ["Jumlah harta: RM600,000", "Hutang dan kos pengurusan jenazah: RM60,000"],
          result:
            "Harta bersih = RM540,000. Had wasiat kepada bukan waris = 1/3 × RM540,000 = RM180,000. Baki RM360,000 dibahagi kepada waris mengikut faraid.",
        },
      ],
      faq: [
        {
          question: "Bolehkah saya mewasiatkan lebih daripada satu pertiga?",
          answer:
            "Hanya jika semua waris bersetuju selepas anda meninggal dunia, dan persetujuan itu tidak boleh dijamin. Jika tiada persetujuan, bahagian yang melebihi satu pertiga terbatal dan kembali kepada harta faraid.",
        },
        {
          question: "Apakah beza wasiat, hibah dan wakaf?",
          answer:
            "Wasiat berkuat kuasa selepas kematian dan terhad kepada satu pertiga untuk bukan waris. Hibah ialah pemberian semasa hidup, dan harta berpindah milik kepada penerima ketika itu. Wakaf pula menyerahkan harta secara kekal untuk tujuan kebajikan atau agama, dan hanya manfaatnya yang digunakan.",
        },
        {
          question: "Apakah wasiat wajibah?",
          answer:
            "Enakmen wasiat orang Islam di Selangor, Negeri Sembilan dan Melaka memperuntukkan wasiat wajibah bagi cucu daripada anak lelaki yang meninggal dunia lebih awal daripada datuk atau nenek mereka. Cucu ini boleh menerima bahagian melalui wasiat wajibah walaupun mereka terhalang dalam faraid. Semak peruntukan di negeri anda.",
        },
        {
          question: "Apa berlaku jika saya meninggal tanpa wasiat?",
          answer:
            "Seluruh harta bersih dibahagi mengikut faraid, dan tiada bahagian untuk anak angkat, ahli keluarga bukan Islam atau badan kebajikan. Waris juga perlu memohon untuk melantik pentadbir harta, dan proses ini biasanya lebih lama kerana tiada wasi yang dinamakan.",
        },
        {
          question: "Adakah saya perlu peguam syarie untuk menulis wasiat?",
          answer:
            "Tidak semestinya, tetapi ia sangat digalakkan jika harta anda besar atau rumit, contohnya perniagaan, harta di luar negara atau lebih daripada seorang isteri. Syarikat amanah juga menawarkan perkhidmatan penulisan wasiat dan boleh bertindak sebagai wasi.",
        },
        {
          question: "Bagaimana dengan KWSP dan takaful?",
          answer:
            "Penama KWSP yang beragama Islam bertindak sebagai wasi dan perlu mengagihkan wang itu mengikut faraid. Bagi takaful atau insurans, penama boleh menjadi penerima hibah atau wasi bergantung pada borang penamaan. Pastikan penamaan anda selari dengan wasiat.",
        },
      ],
      related: ["faraid", "zakat", "salary"],
      lastReviewed: "2026-12-21",
    },
    id: {
      intro:
        "Wasiat adalah wasiat Islam. Di Malaysia, seorang Muslim dapat mewasiatkan maksimum sepertiga hartanya kepada non-ahli waris; sisanya dibagi dengan faraid.",
      howItWorks: {
        heading: "Menyusun wasiat",
        paragraphs: [
          "Daftarkan aset Anda dan utang yang harus diselesaikan.",
          "Tetapkan wasi (pelaksana wasiat) — disarankan dua orang atau lebih.",
          "Tentukan wasiat hingga sepertiga untuk non-ahli waris, sedekah, atau wakaf.",
          "Simpan wasiat di perusahaan amanah atau pengacara syariah.",
        ],
      },
      faq: [
        {
          question: "Bisakah saya mewasiatkan lebih dari sepertiga?",
          answer: "Hanya jika seluruh ahli waris dewasa setuju setelah Anda wafat.",
        },
      ],
      related: ["faraid", "zakat", "salary"],
      lastReviewed: "2026-01-01",
    },
  },

  normal: {
    en: {
      intro:
        "A fast, free basic calculator for everyday sums: addition, subtraction, multiplication, division and percentages, with keyboard support, a calculation history kept only on your device, and dark mode. It is built for quick checks such as splitting a bill, adding up receipts or working out a discount, without opening a spreadsheet.",
      howItWorks: {
        heading: "Tips for using the basic calculator",
        paragraphs: [
          "Type directly with your keyboard. The number keys 0–9, the operators +, −, * and /, the decimal point (a comma also works), Enter or = to calculate, and Backspace to delete the last digit all work. Escape does the same as C and clears the whole calculation.",
          "The calculator works out the whole line you typed when you press =, using the usual order of operations: multiplication and division before addition and subtraction. So 2 + 3 × 4 = 14.",
          "The % key divides the number on the display by 100. To take 10% of RM200, enter 200 × 10 % and press =, which gives 20.",
          "Each finished calculation is saved to the history panel, which you open from the clock icon at the top of the page. History is kept in your browser's local storage on this device, up to the latest 100 entries, and you can delete single entries or clear it all.",
        ],
      },
      formula: {
        heading: "How the keys behave",
        paragraphs: [
          "+, −, × and ÷ work on whole numbers and decimals, with × and ÷ applied before + and −.",
          "± switches the number on the display between positive and negative.",
          "Dividing by zero shows Error. Press C or any digit to start again.",
          "Results are rounded to at most 10 decimal places, which hides tiny floating-point leftovers such as 0.1 + 0.2 showing 0.30000000000000004.",
        ],
      },
      faq: [
        {
          question: "Why does 2 + 3 × 4 give 14?",
          answer:
            "The calculator follows the standard order of operations, so 3 × 4 is worked out first and then 2 is added. If you want the left-to-right answer of 20, press = after 2 + 3 and then multiply the result by 4.",
        },
        {
          question: "Does my history sync across devices?",
          answer:
            "No. History is stored only in your browser's local storage on this device. There is no account, and the entries are removed if you clear the history or your browser data.",
        },
        {
          question: "How accurate is the arithmetic?",
          answer:
            "Calculations use standard double-precision numbers and the result is rounded to 10 decimal places. That is more than enough for everyday money and measurement sums. For accounting work that needs exact cents across thousands of lines, use a spreadsheet or accounting software.",
        },
        {
          question: "Can I copy a result?",
          answer:
            "Yes. Select the number on the display and copy it with Cmd+C or Ctrl+C, or long-press it on a phone.",
        },
        {
          question: "Does the calculator work offline?",
          answer:
            "Once the page has loaded, every calculation runs in your browser, so a dropped connection does not stop it working. Bookmark the page to come back quickly.",
        },
      ],
      related: ["scientific", "salary", "zakat"],
      lastReviewed: "2026-12-21",
    },

    ms: {
      intro:
        "Kalkulator asas percuma untuk kiraan harian: tambah, tolak, darab, bahagi dan peratus, dengan sokongan papan kekunci, sejarah kiraan yang disimpan pada peranti anda sahaja, dan mod gelap. Ia sesuai untuk semakan pantas seperti membahagi bil makan, menjumlahkan resit atau mengira diskaun tanpa perlu membuka hamparan.",
      howItWorks: {
        heading: "Tip menggunakan kalkulator asas",
        paragraphs: [
          "Anda boleh menaip terus dengan papan kekunci. Kekunci nombor 0 hingga 9, operator +, −, * dan /, titik perpuluhan (koma juga diterima), Enter atau = untuk mengira, dan Backspace untuk memadam digit terakhir semuanya berfungsi. Kekunci Escape sama seperti C, iaitu memadam keseluruhan kiraan.",
          "Apabila anda menekan =, kalkulator mengira keseluruhan baris yang ditaip mengikut susunan operasi biasa: darab dan bahagi dikira dahulu, kemudian tambah dan tolak. Jadi 2 + 3 × 4 = 14.",
          "Kekunci % membahagi nombor pada paparan dengan 100. Untuk mengira 10% daripada RM200, masukkan 200 × 10 % dan tekan =, hasilnya 20.",
          "Setiap kiraan yang selesai disimpan dalam panel sejarah, yang boleh dibuka melalui ikon jam di bahagian atas halaman. Sejarah disimpan dalam storan tempatan pelayar pada peranti ini, sehingga 100 entri terkini, dan anda boleh memadam satu entri atau mengosongkan semuanya.",
        ],
      },
      formula: {
        heading: "Cara kekunci berfungsi",
        paragraphs: [
          "+, −, × dan ÷ boleh digunakan untuk nombor bulat dan perpuluhan, dengan × dan ÷ dikira sebelum + dan −.",
          "± menukar nombor pada paparan antara positif dan negatif.",
          "Bahagi dengan sifar memaparkan Error. Tekan C atau mana-mana digit untuk mula semula.",
          "Hasil dibundarkan kepada paling banyak 10 tempat perpuluhan, supaya baki kecil seperti 0.1 + 0.2 = 0.30000000000000004 tidak dipaparkan.",
        ],
      },
      examples: [
        {
          title: "Contoh: bahagi bil makan dan kira diskaun",
          given: ["Bil makan RM186.40 untuk 4 orang", "Harga baju RM120 dengan diskaun 15%"],
          result:
            "186.40 ÷ 4 = 46.6, jadi setiap orang membayar RM46.60. Untuk diskaun, 120 × 15 % = 18, maka harga selepas diskaun ialah 120 − 18 = RM102.",
        },
      ],
      faq: [
        {
          question: "Mengapa 2 + 3 × 4 memberi 14?",
          answer:
            "Kalkulator mengikut susunan operasi standard, jadi 3 × 4 dikira dahulu sebelum ditambah 2. Jika anda mahukan jawapan kiri ke kanan iaitu 20, tekan = selepas 2 + 3, kemudian darab hasilnya dengan 4.",
        },
        {
          question: "Adakah sejarah kiraan disegerakkan antara peranti?",
          answer:
            "Tidak. Sejarah hanya disimpan dalam storan tempatan pelayar pada peranti ini. Tiada akaun diperlukan, dan entri akan hilang jika anda mengosongkan sejarah atau data pelayar.",
        },
        {
          question: "Sejauh mana ketepatan kiraannya?",
          answer:
            "Kiraan menggunakan nombor ketepatan ganda standard dan hasilnya dibundarkan kepada 10 tempat perpuluhan. Ini lebih daripada cukup untuk kiraan wang dan ukuran harian. Untuk kerja perakaunan yang melibatkan ribuan baris, gunakan hamparan atau perisian perakaunan.",
        },
        {
          question: "Bolehkah saya menyalin hasil kiraan?",
          answer:
            "Boleh. Pilih nombor pada paparan dan salin dengan Cmd+C atau Ctrl+C, atau tekan lama pada telefon.",
        },
        {
          question: "Adakah kalkulator ini berfungsi tanpa internet?",
          answer:
            "Selepas halaman dimuatkan, semua kiraan dijalankan dalam pelayar anda, jadi ia terus berfungsi walaupun sambungan terputus. Tandakan halaman ini supaya mudah dibuka semula.",
        },
      ],
      related: ["scientific", "salary", "zakat"],
      lastReviewed: "2026-12-21",
    },
    id: {
      intro:
        "Kalkulator dasar gratis untuk hitungan sehari-hari: tambah, kurang, kali, bagi, dan persen, dengan dukungan keyboard, riwayat hitungan yang disimpan hanya di perangkat Anda, dan mode gelap. Cocok untuk pengecekan cepat seperti membagi tagihan makan, menjumlahkan struk belanja, atau menghitung diskon tanpa membuka spreadsheet.",
      howItWorks: {
        heading: "Tips menggunakan kalkulator dasar",
        paragraphs: [
          "Anda bisa mengetik langsung dengan keyboard. Tombol angka 0 sampai 9, operator +, −, * dan /, titik desimal (koma juga diterima), Enter atau = untuk menghitung, dan Backspace untuk menghapus digit terakhir semuanya berfungsi. Tombol Escape sama dengan C, yaitu menghapus seluruh hitungan.",
          "Saat Anda menekan =, kalkulator menghitung seluruh baris yang diketik dengan urutan operasi biasa: kali dan bagi lebih dulu, lalu tambah dan kurang. Jadi 2 + 3 × 4 = 14.",
          "Tombol % membagi angka di layar dengan 100. Untuk menghitung 10% dari 200, masukkan 200 × 10 % lalu tekan =, hasilnya 20.",
          "Setiap hitungan yang selesai disimpan di panel riwayat, yang dibuka lewat ikon jam di bagian atas halaman. Riwayat disimpan di penyimpanan lokal browser pada perangkat ini, hingga 100 entri terbaru, dan Anda bisa menghapus satu entri atau mengosongkan semuanya.",
        ],
      },
      formula: {
        heading: "Cara kerja tombol",
        paragraphs: [
          "+, −, × dan ÷ bisa dipakai untuk bilangan bulat dan desimal, dengan × dan ÷ dihitung sebelum + dan −.",
          "± mengubah angka di layar antara positif dan negatif.",
          "Pembagian dengan nol menampilkan Error. Tekan C atau angka apa saja untuk mulai lagi.",
          "Hasil dibulatkan menjadi paling banyak 10 angka desimal, sehingga sisa kecil seperti 0.1 + 0.2 = 0.30000000000000004 tidak ditampilkan.",
        ],
      },
      examples: [
        {
          title: "Contoh: membagi tagihan dan menghitung diskon",
          given: ["Tagihan makan 186.40 untuk 4 orang", "Harga baju 120 dengan diskon 15%"],
          result:
            "186.40 ÷ 4 = 46.6, jadi tiap orang membayar 46.60. Untuk diskon, 120 × 15 % = 18, sehingga harga setelah diskon adalah 120 − 18 = 102.",
        },
      ],
      faq: [
        {
          question: "Mengapa 2 + 3 × 4 hasilnya 14?",
          answer:
            "Kalkulator mengikuti urutan operasi standar, jadi 3 × 4 dihitung lebih dulu lalu ditambah 2. Jika Anda ingin hasil dari kiri ke kanan yaitu 20, tekan = setelah 2 + 3, lalu kalikan hasilnya dengan 4.",
        },
        {
          question: "Apakah riwayat tersinkron antarperangkat?",
          answer:
            "Tidak. Riwayat hanya disimpan di penyimpanan lokal browser pada perangkat ini. Tidak perlu akun, dan entri akan hilang jika Anda mengosongkan riwayat atau data browser.",
        },
        {
          question: "Seberapa akurat hitungannya?",
          answer:
            "Hitungan memakai angka presisi ganda standar dan hasilnya dibulatkan menjadi 10 angka desimal. Ini lebih dari cukup untuk hitungan uang dan ukuran sehari-hari. Untuk pekerjaan akuntansi dengan ribuan baris, gunakan spreadsheet atau software akuntansi.",
        },
        {
          question: "Bisakah saya menyalin hasilnya?",
          answer:
            "Bisa. Pilih angka di layar lalu salin dengan Cmd+C atau Ctrl+C, atau tekan lama di ponsel.",
        },
        {
          question: "Apakah kalkulator ini bisa dipakai tanpa internet?",
          answer:
            "Setelah halaman dimuat, semua hitungan berjalan di browser Anda, jadi tetap berfungsi walaupun koneksi terputus. Simpan halaman ini sebagai bookmark agar mudah dibuka lagi.",
        },
      ],
      related: ["scientific", "salary", "zakat"],
      lastReviewed: "2026-12-21",
    },
  },

  scientific: {
    en: {
      intro:
        "A free online scientific calculator with trigonometry (sin, cos, tan and their inverses), logarithms (log and ln), powers, square roots, reciprocals, absolute value, factorials, percentages and the constants π and e. It has degree and radian modes, follows the standard order of operations with brackets, and keeps a history of your calculations on your device.",
      howItWorks: {
        heading: "Function reference",
        paragraphs: [
          "Trigonometric functions (sin, cos, tan, asin, acos, atan) work in degrees or radians. Pick DEG or RAD before you start: leaving the calculator on the wrong mode is the most common reason for an unexpected answer. To use a function, press it, enter the number, close the bracket with ) and press =. For example sin 30 ) = gives 0.5 in degree mode.",
          "log is the base-10 logarithm and ln is the natural logarithm (base e). For any other base, use the change-of-base rule: log_b(x) = log(x) ÷ log(b).",
          "x² squares the number on the display, 1/x gives its reciprocal, |x| its absolute value and n! its factorial. xʸ raises one number to the power of the next, so 2 xʸ 10 = gives 1024. √ works like the trig functions: press it, enter the number, then ) and =.",
          "Brackets and the order of operations work as in school maths: brackets first, then powers, then multiplication and division, then addition and subtraction.",
          "π (about 3.14159265) and e (about 2.71828183) are available as buttons. Every finished calculation is saved to the history panel in your browser's local storage, up to the latest 100 entries.",
        ],
      },
      formula: {
        heading: "Identities worth remembering",
        paragraphs: [
          "Pythagorean identity: sin²(θ) + cos²(θ) = 1.",
          "Logarithm rules: log(ab) = log(a) + log(b); log(aⁿ) = n × log(a); log_b(x) = ln(x) ÷ ln(b).",
          "Exponent rules: aᵐ × aⁿ = aᵐ⁺ⁿ; (aᵐ)ⁿ = aᵐⁿ; a⁰ = 1 for any non-zero a.",
          "Roots as powers: the nth root of x is x^(1/n), so the cube root of 27 is 27 xʸ ( 1 ÷ 3 ) = 3.",
        ],
      },
      faq: [
        {
          question: "Why do I get a different result for sin(30)?",
          answer:
            "Check the angle mode. sin(30°) = 0.5 in degree mode, but sin(30 radians) ≈ −0.988, because 30 radians is about 1719°.",
        },
        {
          question: "Does the calculator handle complex numbers?",
          answer:
            "No. It works with real numbers only, so the square root or log of a negative number returns an error. For complex maths, use a computer algebra tool such as Wolfram Alpha or SymPy.",
        },
        {
          question: "How do I compute log base 2?",
          answer:
            "Use the change-of-base rule: log₂(x) = log(x) ÷ log(2). For example, log₂(8) = 0.9031 ÷ 0.3010 = 3.",
        },
        {
          question: "What is the largest factorial I can compute?",
          answer:
            "170! (about 7.26 × 10³⁰⁶) is the largest. Anything bigger is too large for the number format and shows as infinity. Factorials only work on whole numbers from 0 upwards.",
        },
        {
          question: "Can I reuse an earlier result?",
          answer:
            "After you press =, the result stays on the display and the next operator you press continues from it. Earlier results are listed in the history panel, which you open from the clock icon at the top of the page.",
        },
        {
          question: "How precise are the results?",
          answer:
            "Results are rounded to 10 decimal places. That is why sin(180°) shows 0 rather than a tiny leftover such as 1.2 × 10⁻¹⁶ from floating-point maths.",
        },
      ],
      related: ["normal", "salary", "zakat"],
      lastReviewed: "2026-12-21",
    },

    ms: {
      intro:
        "Kalkulator saintifik dalam talian percuma dengan fungsi trigonometri (sin, cos, tan dan songsangnya), logaritma (log dan ln), kuasa, punca kuasa dua, salingan, nilai mutlak, faktorial, peratus serta pemalar π dan e. Ia mempunyai mod darjah dan radian, mengikut susunan operasi standard dengan kurungan, dan menyimpan sejarah kiraan pada peranti anda. Sesuai untuk pelajar SPM, STPM dan universiti yang perlu menyemak jawapan Matematik Tambahan atau Fizik.",
      howItWorks: {
        heading: "Rujukan fungsi",
        paragraphs: [
          "Fungsi trigonometri (sin, cos, tan, asin, acos, atan) boleh digunakan dalam darjah atau radian. Pilih DEG atau RAD sebelum mula, kerana mod sudut yang salah ialah punca paling biasa jawapan tidak dijangka. Untuk menggunakan fungsi, tekan fungsi itu, masukkan nombor, tutup kurungan dengan ) dan tekan =. Contohnya sin 30 ) = memberi 0.5 dalam mod darjah.",
          "log ialah logaritma asas 10 dan ln ialah logaritma asli (asas e). Untuk asas lain, gunakan petua tukar asas: log_b(x) = log(x) ÷ log(b).",
          "x² menguasaduakan nombor pada paparan, 1/x memberi salingannya, |x| nilai mutlaknya dan n! faktorialnya. xʸ menaikkan satu nombor kepada kuasa nombor seterusnya, jadi 2 xʸ 10 = memberi 1024. √ digunakan seperti fungsi trigonometri: tekan √, masukkan nombor, kemudian ) dan =.",
          "Kurungan dan susunan operasi mengikut matematik sekolah: kurungan dahulu, kemudian kuasa, diikuti darab dan bahagi, dan akhir sekali tambah dan tolak.",
          "π (lebih kurang 3.14159265) dan e (lebih kurang 2.71828183) tersedia sebagai butang. Setiap kiraan yang selesai disimpan dalam panel sejarah di storan tempatan pelayar, sehingga 100 entri terkini.",
        ],
      },
      formula: {
        heading: "Identiti yang berguna",
        paragraphs: [
          "Identiti Pythagoras: sin²(θ) + kos²(θ) = 1.",
          "Hukum logaritma: log(ab) = log(a) + log(b); log(aⁿ) = n × log(a); log_b(x) = ln(x) ÷ ln(b).",
          "Hukum indeks: aᵐ × aⁿ = aᵐ⁺ⁿ; (aᵐ)ⁿ = aᵐⁿ; a⁰ = 1 bagi sebarang a bukan sifar.",
          "Punca kuasa sebagai indeks: punca kuasa n bagi x ialah x^(1/n), jadi punca kuasa tiga bagi 27 ialah 27 xʸ ( 1 ÷ 3 ) = 3.",
        ],
      },
      examples: [
        {
          title: "Contoh: tinggi bangunan menggunakan tan",
          given: ["Jarak dari kaki bangunan: 50 m", "Sudut dongakan ke puncak: 35°", "Mod: DEG"],
          result:
            "Tinggi = 50 × tan(35°) = 50 × 0.7002 ≈ 35.01 m. Pada kalkulator: 50 × tan 35 ) =.",
        },
        {
          title: "Contoh: faedah kompaun dengan xʸ",
          given: ["Simpanan RM10,000", "Kadar 4% setahun, dikompaun tahunan", "Tempoh 5 tahun"],
          result:
            "Nilai akhir = 10000 × 1.04⁵. Pada kalkulator: 10000 × 1.04 xʸ 5 = memberi lebih kurang RM12,166.53.",
        },
      ],
      faq: [
        {
          question: "Mengapa sin(30) memberi jawapan berbeza?",
          answer:
            "Semak mod sudut. sin(30°) = 0.5 dalam mod darjah, tetapi sin(30 radian) ≈ −0.988, kerana 30 radian bersamaan lebih kurang 1719°.",
        },
        {
          question: "Adakah kalkulator ini menyokong nombor kompleks?",
          answer:
            "Tidak. Ia hanya menggunakan nombor nyata, jadi punca kuasa dua atau logaritma bagi nombor negatif akan memberi ralat.",
        },
        {
          question: "Bagaimana mengira log asas 2?",
          answer:
            "Gunakan petua tukar asas: log₂(x) = log(x) ÷ log(2). Contohnya, log₂(8) = 0.9031 ÷ 0.3010 = 3.",
        },
        {
          question: "Berapakah faktorial terbesar yang boleh dikira?",
          answer:
            "170! (lebih kurang 7.26 × 10³⁰⁶) ialah yang terbesar. Nombor yang lebih besar dipaparkan sebagai infiniti. Faktorial hanya untuk nombor bulat 0 dan ke atas.",
        },
        {
          question: "Bolehkah saya menggunakan semula jawapan sebelum ini?",
          answer:
            "Selepas menekan =, jawapan kekal pada paparan dan operator seterusnya akan meneruskan kiraan daripadanya. Jawapan terdahulu disenaraikan dalam panel sejarah yang dibuka melalui ikon jam di bahagian atas halaman.",
        },
        {
          question: "Berapa tepat hasil kiraannya?",
          answer:
            "Hasil dibundarkan kepada 10 tempat perpuluhan. Sebab itu sin(180°) dipaparkan sebagai 0 dan bukan baki kecil seperti 1.2 × 10⁻¹⁶.",
        },
      ],
      related: ["normal", "salary", "zakat"],
      lastReviewed: "2026-12-21",
    },
    id: {
      intro:
        "Kalkulator ilmiah online gratis dengan fungsi trigonometri (sin, cos, tan dan inversnya), logaritma (log dan ln), pangkat, akar kuadrat, kebalikan, nilai mutlak, faktorial, persen, serta konstanta π dan e. Tersedia mode derajat dan radian, mengikuti urutan operasi standar dengan kurung, dan menyimpan riwayat hitungan di perangkat Anda. Cocok untuk siswa dan mahasiswa yang ingin mengecek jawaban matematika atau fisika.",
      howItWorks: {
        heading: "Referensi fungsi",
        paragraphs: [
          "Fungsi trigonometri (sin, cos, tan, asin, acos, atan) bisa dipakai dalam derajat atau radian. Pilih DEG atau RAD sebelum mulai, karena mode sudut yang salah adalah penyebab paling umum hasil yang tidak terduga. Untuk memakai fungsi, tekan fungsinya, masukkan angka, tutup kurung dengan ) lalu tekan =. Contohnya sin 30 ) = menghasilkan 0.5 dalam mode derajat.",
          "log adalah logaritma basis 10 dan ln adalah logaritma natural (basis e). Untuk basis lain, gunakan aturan ganti basis: log_b(x) = log(x) ÷ log(b).",
          "x² mengkuadratkan angka di layar, 1/x memberi kebalikannya, |x| nilai mutlaknya, dan n! faktorialnya. xʸ memangkatkan satu angka dengan angka berikutnya, jadi 2 xʸ 10 = menghasilkan 1024. √ dipakai seperti fungsi trigonometri: tekan √, masukkan angka, lalu ) dan =.",
          "Kurung dan urutan operasi mengikuti matematika sekolah: kurung lebih dulu, lalu pangkat, kemudian kali dan bagi, dan terakhir tambah dan kurang.",
          "π (sekitar 3.14159265) dan e (sekitar 2.71828183) tersedia sebagai tombol. Setiap hitungan yang selesai disimpan di panel riwayat pada penyimpanan lokal browser, hingga 100 entri terbaru.",
        ],
      },
      formula: {
        heading: "Identitas yang berguna",
        paragraphs: [
          "Identitas Pythagoras: sin²(θ) + cos²(θ) = 1.",
          "Sifat logaritma: log(ab) = log(a) + log(b); log(aⁿ) = n × log(a); log_b(x) = ln(x) ÷ ln(b).",
          "Sifat eksponen: aᵐ × aⁿ = aᵐ⁺ⁿ; (aᵐ)ⁿ = aᵐⁿ; a⁰ = 1 untuk setiap a yang bukan nol.",
          "Akar sebagai pangkat: akar pangkat n dari x adalah x^(1/n), jadi akar pangkat tiga dari 27 adalah 27 xʸ ( 1 ÷ 3 ) = 3.",
        ],
      },
      examples: [
        {
          title: "Contoh: tinggi gedung dengan tan",
          given: ["Jarak dari kaki gedung: 50 m", "Sudut elevasi ke puncak: 35°", "Mode: DEG"],
          result:
            "Tinggi = 50 × tan(35°) = 50 × 0.7002 ≈ 35.01 m. Di kalkulator: 50 × tan 35 ) =.",
        },
        {
          title: "Contoh: bunga majemuk dengan xʸ",
          given: ["Tabungan 10.000", "Bunga 4% per tahun, dimajemukkan tahunan", "Jangka waktu 5 tahun"],
          result:
            "Nilai akhir = 10000 × 1.04⁵. Di kalkulator: 10000 × 1.04 xʸ 5 = menghasilkan sekitar 12.166,53.",
        },
      ],
      faq: [
        {
          question: "Mengapa sin(30) hasilnya berbeda?",
          answer:
            "Periksa mode sudut. sin(30°) = 0.5 dalam mode derajat, tetapi sin(30 radian) ≈ −0.988, karena 30 radian sama dengan sekitar 1719°.",
        },
        {
          question: "Apakah kalkulator ini mendukung bilangan kompleks?",
          answer:
            "Tidak. Kalkulator hanya memakai bilangan real, jadi akar kuadrat atau logaritma dari bilangan negatif akan menghasilkan error.",
        },
        {
          question: "Bagaimana menghitung log basis 2?",
          answer:
            "Gunakan aturan ganti basis: log₂(x) = log(x) ÷ log(2). Misalnya, log₂(8) = 0.9031 ÷ 0.3010 = 3.",
        },
        {
          question: "Berapa faktorial terbesar yang bisa dihitung?",
          answer:
            "170! (sekitar 7.26 × 10³⁰⁶) adalah yang terbesar. Angka yang lebih besar ditampilkan sebagai tak hingga. Faktorial hanya untuk bilangan bulat 0 ke atas.",
        },
        {
          question: "Bisakah saya memakai lagi hasil sebelumnya?",
          answer:
            "Setelah menekan =, hasil tetap di layar dan operator berikutnya akan melanjutkan hitungan dari situ. Hasil sebelumnya tercantum di panel riwayat yang dibuka lewat ikon jam di bagian atas halaman.",
        },
        {
          question: "Seberapa presisi hasilnya?",
          answer:
            "Hasil dibulatkan menjadi 10 angka desimal. Karena itu sin(180°) ditampilkan 0, bukan sisa kecil seperti 1.2 × 10⁻¹⁶.",
        },
      ],
      related: ["normal", "salary", "zakat"],
      lastReviewed: "2026-12-21",
    },
  },

  housing: {
    en: {
      intro:
        "Estimate the monthly repayment on a Malaysian home loan and, just as importantly, the cash you need upfront — down payment, stamp duty on the Memorandum of Transfer (MOT), stamp duty on the loan agreement, legal fees, valuation, and MRTA. The calculator uses the 2026 ad-valorem stamp duty tiers and the standard legal-fee scale, and lets you model a developer rebate and absorbed fees.",
      howItWorks: {
        heading: "How the housing loan calculator works",
        paragraphs: [
          "You enter the margin of finance — the share of the price the bank lends, quoted as 90% or 80% the way banks and buyers talk about it. The loan amount follows from that, and the down payment is whatever is left. Dropping the margin from 90% to 80% shrinks the loan, the loan agreement stamp duty and the monthly instalment, and raises the cash you need on completion day.",
          "The monthly installment is then computed with the standard amortization formula using that loan amount, the annual interest rate, and the tenure in months.",
          "MOT stamp duty is charged on the property price in tiers: 1% on the first RM100,000, 2% from RM100,001–500,000, 3% from RM500,001–1,000,000, and 4% above RM1,000,000.",
          "Loan agreement stamp duty is a flat 0.5% of the loan amount. Legal fees follow the Solicitors' Remuneration Order scale and are charged on both the Sale & Purchase Agreement and the loan agreement.",
          "Malaysian citizens buying their first home at RM500,000 or below qualify for full stamp duty exemption on both the MOT and the loan agreement. Budget 2026 extended this to 31 December 2027. Permanent residents pay the normal tiers but do not qualify for the exemption, and from 1 January 2026 non-citizens and foreign companies pay a flat 8% on the transfer instead of the tiers.",
          "On a new launch the developer often absorbs the legal fees and some or all of the MOT stamp duty, and quotes a rebate off the price. The MOT contribution is entered as the share the developer covers, because it is frequently partial rather than a clean waiver — a developer meeting half of a non-citizen's 8% duty leaves an effective 4%. Set those, and the net cash required falls accordingly; with a large enough rebate it reaches zero, which is what a \"zero down payment\" package really means. The rebate offsets your cash only: the bank still finances against the full price, and duty and legal fees are still assessed on it.",
          "An MRTA or MLTA premium can be paid upfront or rolled into the loan. Financing it raises the amount borrowed and therefore the monthly instalment. Any extra monthly payment goes straight to principal, which is why even a small amount shortens a 35-year loan by years.",
        ],
      },
      formula: {
        heading: "Monthly installment formula",
        paragraphs: [
          "M = P · r · (1 + r)^n / ((1 + r)^n − 1)",
          "P = loan amount, r = monthly interest rate (annual rate ÷ 12 ÷ 100), n = number of months (years × 12).",
        ],
      },
      rateTable: {
        heading: "MOT stamp duty tiers (2026)",
        columns: ["Property price band", "Rate"],
        rows: [
          ["First RM100,000", "1%"],
          ["RM100,001 – RM500,000", "2%"],
          ["RM500,001 – RM1,000,000", "3%"],
          ["Above RM1,000,000", "4%"],
        ],
        note: "Loan agreement stamp duty is a separate flat 0.5% of the loan amount. Non-citizens and foreign companies pay a flat 8% on the transfer instead of these tiers.",
      },
      examples: [
        {
          title: "RM500,000 home, 10% down, 35 years at 4%",
          given: ["Loan amount: RM450,000", "Down payment: RM50,000", "Interest rate: 4% p.a."],
          result: "≈ RM1,993/month, with roughly RM76,000 needed upfront (down payment + stamp duty + legal fees + valuation + disbursements) for a Malaysian citizen who is not a first-home buyer.",
        },
      ],
      faq: [
        {
          question: "How much down payment do I need for a house in Malaysia?",
          answer: "Most banks finance up to 90% of the property value for your first two homes, so you typically need a 10% down payment plus the stamp duty and legal fees on top.",
        },
        {
          question: "Is stamp duty really waived for first-home buyers?",
          answer: "Yes — for eligible Malaysian citizens buying their first home, properties priced at RM500,000 or below receive full stamp duty exemption on both the transfer (MOT) and the loan agreement, worth about RM11,250 on a RM500,000 home. Budget 2026 extended it to 31 December 2027. Above RM500,000 there is no relief: the 75% remission that once applied to the RM500,001–RM1,000,000 band lapsed at the end of 2023.",
        },
        {
          question: "Does this include MRTA or fire insurance?",
          answer: "MRTA is included if you enter a premium — you can pay it upfront or finance it into the loan. Home and fire insurance are quoted separately by your insurer and are not included, so budget for those on top.",
        },
      ],
      related: ["salary", "tax", "epf"],
      lastReviewed: "2026-06-15",
    },
    ms: {
      intro:
        "Anggarkan ansuran bulanan pinjaman rumah di Malaysia dan, yang sama penting, tunai pendahuluan yang diperlukan — bayaran pendahuluan, duti setem Memorandum Pindah Milik (MOT), duti setem perjanjian pinjaman, yuran guaman, penilaian, dan MRTA. Kalkulator ini menggunakan kadar duti setem 2026 dan skala yuran guaman standard, serta membolehkan anda memodelkan rebat pemaju dan yuran yang ditanggung pemaju.",
      howItWorks: {
        heading: "Cara kalkulator pinjaman perumahan berfungsi",
        paragraphs: [
          "Ansuran bulanan dikira dengan formula amortisasi standard menggunakan jumlah pinjaman (harga tolak bayaran pendahuluan), kadar faedah tahunan, dan tempoh dalam bulan.",
          "Duti setem MOT dikenakan secara berperingkat: 1% bagi RM100,000 pertama, 2% (RM100,001–500,000), 3% (RM500,001–1,000,000), dan 4% melebihi RM1,000,000.",
          "Duti setem perjanjian pinjaman ialah 0.5% rata daripada jumlah pinjaman. Pembeli rumah pertama bagi hartanah RM500,000 ke bawah layak mendapat pengecualian penuh.",
        ],
      },
      faq: [
        {
          question: "Berapa bayaran pendahuluan diperlukan untuk rumah di Malaysia?",
          answer: "Kebanyakan bank membiayai sehingga 90% nilai hartanah untuk dua rumah pertama, jadi anda biasanya perlu 10% bayaran pendahuluan berserta duti setem dan yuran guaman.",
        },
        {
          question: "Adakah duti setem benar-benar dikecualikan untuk rumah pertama?",
          answer: "Ya — bagi pembeli rumah pertama yang layak, hartanah RM500,000 ke bawah mendapat pengecualian penuh duti setem MOT dan perjanjian pinjaman. Sahkan terma tahun semasa dengan peguam anda.",
        },
      ],
      related: ["salary", "tax", "epf"],
      lastReviewed: "2026-06-15",
    },
    id: {
      intro:
        "Perkirakan cicilan bulanan pinjaman rumah di Malaysia dan, yang sama pentingnya, uang muka yang dibutuhkan — uang muka, bea meterai Memorandum Pengalihan (MOT), bea meterai perjanjian pinjaman, biaya hukum, penilaian, dan MRTA. Kalkulator ini menggunakan tarif bea meterai 2026 dan skala biaya hukum standar, serta memungkinkan Anda memodelkan rabat pengembang dan biaya yang ditanggung pengembang.",
      howItWorks: {
        heading: "Cara kalkulator pinjaman rumah bekerja",
        paragraphs: [
          "Cicilan bulanan dihitung dengan rumus amortisasi standar menggunakan jumlah pinjaman (harga dikurangi uang muka), suku bunga tahunan, dan tenor dalam bulan.",
          "Bea meterai MOT dikenakan bertingkat: 1% untuk RM100.000 pertama, 2% (RM100.001–500.000), 3% (RM500.001–1.000.000), dan 4% di atas RM1.000.000.",
          "Bea meterai perjanjian pinjaman adalah 0,5% rata dari jumlah pinjaman. Pembeli rumah pertama dengan properti RM500.000 ke bawah mendapat pembebasan penuh.",
        ],
      },
      faq: [
        {
          question: "Berapa uang muka untuk rumah di Malaysia?",
          answer: "Kebanyakan bank membiayai hingga 90% nilai properti untuk dua rumah pertama, jadi Anda biasanya butuh 10% uang muka plus bea meterai dan biaya hukum.",
        },
      ],
      related: ["salary", "tax", "epf"],
      lastReviewed: "2026-06-15",
    },
  },

  tax: {
    en: {
      intro:
        "Estimate your Malaysian personal income tax for Year of Assessment 2026. Enter your annual income and the reliefs you can claim — EPF, life insurance, medical, parents' medical, SSPN, PRS, SOCSO/EIS, lifestyle, sports, childcare, and child and spouse relief — plus any zakat paid, and the calculator returns your chargeable income, tax before and after rebates, total tax payable, effective rate, and an approximate monthly PCB.",
      howItWorks: {
        heading: "How the income tax calculator works",
        paragraphs: [
          "A personal relief of RM9,000 is applied automatically, then your other reliefs are added — each capped at its own statutory limit, independently of the others — and subtracted from your annual income to give chargeable income.",
          "Child relief is tiered rather than flat: RM2,000 for a child under 18, RM8,000 for a child aged 18 and over in tertiary education at diploma level or above, RM8,000 for an unmarried disabled child, and RM16,000 for a disabled child in higher education.",
          "Zakat is a rebate, not a relief. That makes it far more valuable than a relief of the same size: RM1 of relief only saves you your marginal rate, while RM1 of zakat cancels RM1 of tax outright. It cannot create a refund, so it is capped at the tax still standing.",
          "Tax is computed on chargeable income using the resident progressive bands for YA 2026. A rebate of RM400 applies when chargeable income is RM35,000 or less, with an extra RM400 if spouse relief is claimed.",
          "The effective rate is total tax payable divided by your annual income, and the monthly PCB is the annual tax spread across 12 months.",
        ],
      },
      rateTable: {
        heading: "Resident tax bands (YA 2026)",
        columns: ["Chargeable income (RM)", "Rate on band"],
        rows: [
          ["0 – 5,000", "0%"],
          ["5,001 – 20,000", "1%"],
          ["20,001 – 35,000", "3%"],
          ["35,001 – 50,000", "6%"],
          ["50,001 – 70,000", "11%"],
          ["70,001 – 100,000", "19%"],
          ["100,001 – 400,000", "25%"],
          ["400,001 – 600,000", "26%"],
          ["600,001 – 2,000,000", "28%"],
          ["Above 2,000,000", "30%"],
        ],
        note: "Tax is progressive — each rate applies only to income within that band.",
      },
      examples: [
        {
          title: "RM72,000 income with RM15,500 of reliefs",
          given: [
            "Annual income: RM72,000",
            "Reliefs: RM9,000 personal + RM4,000 EPF + RM2,500 lifestyle",
            "No spouse or child relief",
          ],
          result: "Chargeable income RM56,500 → tax of RM2,215 for the year (≈ RM185/month), an effective rate of about 3.08%.",
        },
      ],
      faq: [
        {
          question: "Who needs to file income tax in Malaysia?",
          answer: "Generally, residents earning more than RM34,000 a year after EPF deduction must register and file with LHDN. Filing for YA 2026 is typically done in early 2027.",
        },
        {
          question: "Is this the same as PCB / MTD?",
          answer: "PCB (Potongan Cukai Berjadual / Monthly Tax Deduction) is the monthly withholding by your employer. The monthly figure here is an annual-tax-over-12 estimate, which is close but not identical to the official PCB schedule.",
        },
        {
          question: "Which reliefs are capped?",
          answer: "Every relief has its own independent cap, and they do not pool. EPF is capped at RM4,000 and life insurance/takaful separately at RM3,000 — these are often quoted together as \"RM7,000\", but unused life insurance headroom cannot absorb EPF beyond RM4,000. Lifestyle is RM2,500 with a separate RM1,000 for sports, medical RM10,000, SSPN RM8,000, PRS RM3,000, and SOCSO/EIS RM350. The calculator applies each cap for you and shows which ones you have maxed out.",
        },
      ],
      related: ["salary", "epf", "housing"],
      lastReviewed: "2026-06-15",
    },
    ms: {
      intro:
        "Anggarkan cukai pendapatan peribadi Malaysia anda untuk Tahun Taksiran 2026. Masukkan pendapatan tahunan dan pelepasan yang boleh dituntut — KWSP, insurans hayat, perubatan, perubatan ibu bapa, SSPN, PRS, PERKESO/SIP, gaya hidup, sukan, taska, serta pelepasan anak dan pasangan — dan zakat yang dibayar, dan kalkulator memaparkan pendapatan bercukai, cukai sebelum dan selepas rebat, jumlah cukai kena dibayar, kadar berkesan, dan anggaran PCB bulanan.",
      howItWorks: {
        heading: "Cara kalkulator cukai pendapatan berfungsi",
        paragraphs: [
          "Pelepasan diri RM9,000 dikira secara automatik, kemudian pelepasan lain ditambah (setiap satu dihadkan) dan ditolak daripada pendapatan tahunan untuk mendapat pendapatan bercukai.",
          "Pelepasan anak berperingkat: RM2,000 bagi anak bawah 18 tahun, RM8,000 bagi anak 18 tahun ke atas yang belajar sepenuh masa di peringkat diploma atau lebih tinggi, RM8,000 bagi anak kurang upaya yang belum berkahwin, dan RM16,000 bagi anak kurang upaya di institusi pengajian tinggi.",
          "Zakat ialah rebat, bukan pelepasan. RM1 pelepasan hanya menjimatkan kadar cukai marginal anda, tetapi RM1 zakat menolak RM1 cukai secara terus. Zakat tidak boleh menghasilkan bayaran balik, jadi ia dihadkan kepada baki cukai yang masih perlu dibayar.",
          "Cukai dikira atas pendapatan bercukai menggunakan kadar berperingkat pemastautin TT 2026. Rebat RM400 dikenakan apabila pendapatan bercukai RM35,000 atau kurang, dan RM400 lagi jika pelepasan pasangan dituntut.",
          "Kadar berkesan ialah jumlah cukai dibahagi dengan pendapatan tahunan anda. Anggaran PCB bulanan ialah cukai tahunan dibahagi 12 bulan.",
        ],
      },
      rateTable: {
        heading: "Kadar cukai pemastautin (TT 2026)",
        columns: ["Pendapatan bercukai (RM)", "Kadar bagi jalur"],
        rows: [
          ["0 – 5,000", "0%"],
          ["5,001 – 20,000", "1%"],
          ["20,001 – 35,000", "3%"],
          ["35,001 – 50,000", "6%"],
          ["50,001 – 70,000", "11%"],
          ["70,001 – 100,000", "19%"],
          ["100,001 – 400,000", "25%"],
          ["400,001 – 600,000", "26%"],
          ["600,001 – 2,000,000", "28%"],
          ["Melebihi 2,000,000", "30%"],
        ],
        note: "Cukai adalah berperingkat: setiap kadar hanya dikenakan pada pendapatan dalam jalur tersebut.",
      },
      examples: [
        {
          title: "Pendapatan RM72,000 dengan pelepasan RM15,500",
          given: [
            "Pendapatan tahunan: RM72,000",
            "Pelepasan: RM9,000 diri + RM4,000 KWSP + RM2,500 gaya hidup",
            "Tiada pelepasan pasangan atau anak",
          ],
          result: "Pendapatan bercukai RM56,500 → cukai RM2,215 setahun (≈ RM185 sebulan), kadar berkesan kira-kira 3.08%.",
        },
      ],
      faq: [
        {
          question: "Siapa perlu memfailkan cukai pendapatan di Malaysia?",
          answer: "Secara amnya, pemastautin yang berpendapatan lebih RM34,000 setahun selepas potongan KWSP perlu mendaftar dan memfailkan dengan LHDN. Pemfailan bagi TT 2026 biasanya dibuat pada awal 2027.",
        },
        {
          question: "Adakah ini sama dengan PCB?",
          answer: "PCB (Potongan Cukai Berjadual) ialah potongan bulanan oleh majikan anda. Angka bulanan di sini ialah cukai tahunan dibahagi 12, yang hampir tetapi tidak sama dengan jadual PCB rasmi LHDN.",
        },
        {
          question: "Pelepasan mana yang ada had?",
          answer: "Setiap pelepasan mempunyai had sendiri dan tidak boleh digabungkan. KWSP dihadkan RM4,000 dan insurans hayat atau takaful RM3,000 secara berasingan. Gaya hidup RM2,500 dengan RM1,000 berasingan untuk sukan, perubatan RM10,000, SSPN RM8,000, PRS RM3,000, dan PERKESO/SIP RM350. Kalkulator mengenakan setiap had untuk anda.",
        },
      ],
      related: ["salary", "epf", "housing"],
      lastReviewed: "2026-06-15",
    },
    id: {
      intro:
        "Perkirakan pajak penghasilan pribadi Malaysia Anda untuk Tahun Penilaian 2026. Masukkan penghasilan tahunan dan keringanan yang dapat diklaim — EPF, asuransi jiwa, medis, medis orang tua, SSPN, PRS, SOCSO/EIS, gaya hidup, olahraga, penitipan anak, serta keringanan anak dan pasangan — dan zakat yang dibayar, dan kalkulator menampilkan penghasilan kena pajak, pajak sebelum dan sesudah rebat, total pajak terutang, tarif efektif, dan perkiraan PCB bulanan.",
      howItWorks: {
        heading: "Cara kalkulator pajak penghasilan bekerja",
        paragraphs: [
          "Keringanan pribadi RM9.000 diterapkan otomatis, lalu keringanan lain ditambahkan (masing-masing dibatasi) dan dikurangkan dari penghasilan tahunan untuk mendapat penghasilan kena pajak.",
          "Pajak dihitung atas penghasilan kena pajak memakai tarif progresif penduduk TP 2026. Rebat RM400 berlaku jika penghasilan kena pajak RM35.000 atau kurang.",
        ],
      },
      faq: [
        {
          question: "Siapa yang wajib lapor pajak di Malaysia?",
          answer: "Umumnya, penduduk dengan penghasilan lebih dari RM34.000 per tahun setelah potongan EPF wajib mendaftar dan melapor ke LHDN.",
        },
      ],
      related: ["salary", "epf", "housing"],
      lastReviewed: "2026-06-15",
    },
  },

  bmi: {
    en: {
      intro:
        "Calculate your Body Mass Index (BMI) and see which category you fall into under Malaysia's national clinical guideline, the healthy weight range for your height, your Basal Metabolic Rate (BMR), and the daily calories you need to maintain your weight (TDEE). Malaysia uses lower BMI thresholds than the international chart, so the answer here may differ from other calculators.",
      howItWorks: {
        heading: "How the BMI calculator works",
        paragraphs: [
          "BMI is your weight in kilograms divided by your height in metres squared. Malaysia's Clinical Practice Guidelines for the Management of Obesity (2nd edition, 2023), issued by the Ministry of Health with the Malaysian Endocrine and Metabolic Society, set pre-obesity at a BMI of 23 and obesity above 27.5.",
          "Those thresholds are lower than the international 25 and 30 because the international chart was drawn from a Caucasian reference population. Asians — including Malaysia's Malay, Chinese and Indian populations — carry more body fat at the same BMI and develop diabetes and cardiovascular disease at lower values, so the risk begins earlier. The calculator applies the Malaysian figures and tells you when the international chart would have said something different.",
          "BMR is estimated with the Mifflin-St Jeor equation, which uses your weight, height, age, and sex. TDEE then multiplies BMR by an activity factor from 1.2 (sedentary) to 1.9 (very active).",
          "The healthy weight range is the weight that would put your BMI between 18.5 and 23 at your current height — the upper bound is the Malaysian pre-obesity cut-off, not the international one.",
          "BMI categories apply to adults only. For anyone under 18 the guideline directs that the WHO BMI-for-age chart be used instead, because a healthy BMI changes with a child's age and sex. The calculator shows the BMI figure for a child but withholds the category rather than applying an adult threshold that does not fit.",
        ],
      },
      formula: {
        heading: "Formulas used",
        paragraphs: [
          "BMI = weight(kg) ÷ height(m)²",
          "BMR (male) = 10·kg + 6.25·cm − 5·age + 5",
          "BMR (female) = 10·kg + 6.25·cm − 5·age − 161",
          "TDEE = BMR × activity factor",
        ],
      },
      rateTable: {
        heading: "BMI categories for Malaysian adults (MOH CPG 2023)",
        caption:
          "Applies to adults aged 18 and over. Under-18s should be assessed with the WHO BMI-for-age chart.",
        columns: ["BMI", "Category", "International chart would say"],
        rows: [
          ["Below 18.5", "Underweight", "Underweight"],
          ["18.5 – 22.9", "Normal weight", "Normal weight"],
          ["23.0 – 27.5", "Pre-obese (overweight)", "Normal up to 25, then overweight"],
          ["Above 27.5", "Obese", "Overweight until 30, then obese"],
        ],
      },
      faq: [
        {
          question: "Is BMI accurate for everyone?",
          answer: "BMI is a quick screening tool, not a diagnosis. It does not distinguish muscle from fat, so very muscular people may read as overweight. It is also less precise across some ethnic groups — use it as a guide alongside other measures.",
        },
        {
          question: "What is the difference between BMR and TDEE?",
          answer: "BMR is the energy your body burns at complete rest. TDEE adds the calories you burn through daily activity and exercise — it is the number to aim for if you want to maintain your current weight.",
        },
        {
          question: "How do I lose or gain weight from my TDEE?",
          answer: "Eating roughly 300–500 kcal below your TDEE supports gradual weight loss; eating above it supports weight gain. Sustainable changes beat extreme deficits.",
        },
      ],
      related: ["salary", "normal", "epf"],
      lastReviewed: "2026-06-15",
    },
    ms: {
      intro:
        "Kira Indeks Jisim Badan (BMI) anda dan lihat kategori WHO yang sepadan, julat berat sihat untuk tinggi anda, Kadar Metabolik Asas (BMR), dan kalori harian yang diperlukan untuk mengekalkan berat anda (TDEE).",
      howItWorks: {
        heading: "Cara kalkulator BMI berfungsi",
        paragraphs: [
          "BMI ialah berat dalam kilogram dibahagi dengan kuasa dua tinggi dalam meter. Garis Panduan Amalan Klinikal Pengurusan Obesiti Malaysia (edisi ke-2, 2023), terbitan Kementerian Kesihatan bersama Persatuan Endokrin dan Metabolik Malaysia, menetapkan pra-obesiti pada BMI 23 dan obesiti melebihi 27.5.",
          "Nilai ini lebih rendah daripada 25 dan 30 antarabangsa kerana carta antarabangsa dibina daripada populasi rujukan Kaukasia. Orang Asia mempunyai lebih lemak badan pada BMI yang sama dan menghidap diabetes serta penyakit kardiovaskular pada nilai lebih rendah. Kalkulator ini menggunakan angka Malaysia dan memberitahu anda apabila carta antarabangsa memberi jawapan berbeza.",
          "BMR dianggar dengan persamaan Mifflin-St Jeor menggunakan berat, tinggi, umur, dan jantina. TDEE mendarabkan BMR dengan faktor aktiviti dari 1.2 hingga 1.9.",
        ],
      },
      rateTable: {
        heading: "Kategori BMI dewasa Malaysia (CPG KKM 2023)",
        columns: ["BMI", "Kategori"],
        rows: [
          ["Bawah 18.5", "Kurang berat"],
          ["18.5 – 22.9", "Berat normal"],
          ["23.0 – 27.5", "Pra-obes (berlebihan berat)"],
          ["Melebihi 27.5", "Obes"],
        ],
      },
      faq: [
        {
          question: "Adakah BMI tepat untuk semua orang?",
          answer: "BMI ialah alat saringan pantas, bukan diagnosis. Ia tidak membezakan otot daripada lemak, jadi orang yang sangat berotot mungkin terbaca berlebihan berat.",
        },
      ],
      related: ["salary", "normal", "epf"],
      lastReviewed: "2026-06-15",
    },
    id: {
      intro:
        "Hitung Indeks Massa Tubuh (BMI) Anda dan lihat kategori WHO yang sesuai, rentang berat sehat untuk tinggi Anda, Laju Metabolisme Basal (BMR), dan kalori harian yang dibutuhkan untuk mempertahankan berat Anda (TDEE).",
      howItWorks: {
        heading: "Cara kalkulator BMI bekerja",
        paragraphs: [
          "BMI adalah berat dalam kilogram dibagi kuadrat tinggi dalam meter. Pedoman Praktik Klinis Penanganan Obesitas Malaysia (edisi ke-2, 2023), terbitan Kementerian Kesehatan bersama Malaysian Endocrine and Metabolic Society, menetapkan pra-obesitas pada BMI 23 dan obesitas di atas 27,5.",
          "Ambang ini lebih rendah dari 25 dan 30 internasional karena bagan internasional disusun dari populasi rujukan Kaukasia. Orang Asia memiliki lebih banyak lemak tubuh pada BMI yang sama dan mengalami diabetes serta penyakit kardiovaskular pada nilai lebih rendah. Kalkulator ini memakai angka Malaysia dan memberi tahu Anda bila bagan internasional memberi jawaban berbeda.",
          "BMR diperkirakan dengan persamaan Mifflin-St Jeor menggunakan berat, tinggi, usia, dan jenis kelamin. TDEE mengalikan BMR dengan faktor aktivitas dari 1.2 hingga 1.9.",
        ],
      },
      rateTable: {
        heading: "Kategori BMI dewasa Malaysia (CPG KKM 2023)",
        columns: ["BMI", "Kategori"],
        rows: [
          ["Di bawah 18.5", "Berat kurang"],
          ["18.5 – 22.9", "Berat normal"],
          ["23,0 – 27,5", "Pra-obesitas (kelebihan berat)"],
          ["Di atas 27,5", "Obesitas"],
        ],
      },
      faq: [
        {
          question: "Apakah BMI akurat untuk semua orang?",
          answer: "BMI adalah alat skrining cepat, bukan diagnosis. Ia tidak membedakan otot dari lemak, jadi orang yang sangat berotot bisa terbaca kelebihan berat.",
        },
      ],
      related: ["salary", "normal", "epf"],
      lastReviewed: "2026-06-15",
    },
  },
};

export function getCalculatorContent(
  slug: RouteSlug,
  locale: Locale,
): CalculatorContent | undefined {
  return calculatorContent[slug]?.[locale];
}
