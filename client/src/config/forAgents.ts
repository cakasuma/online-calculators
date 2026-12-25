// Copy for /for-agents: the page that sells the embeddable calculators to
// property agents, financial planners and takaful agents. Used by the page
// itself, the prerender step and the word count that decides indexing.

import type { Locale } from "@/lib/i18n";

export const PARTNER_PRICE_RM = 49;

export interface ForAgentsCopy {
  title: string;
  lead: string;
  sections: { heading: string; paragraphs: string[] }[];
  plans: { name: string; price: string; points: string[] }[];
  steps: string[];
  faq: { question: string; answer: string }[];
  demoHeading: string;
  demoNote: string;
  snippetHeading: string;
  snippetHelp: string;
  copy: string;
  copied: string;
  form: {
    heading: string;
    intro: string;
    name: string;
    email: string;
    whatsapp: string;
    agency: string;
    website: string;
    role: string;
    roles: { value: string; label: string }[];
    widget: string;
    submit: string;
    success: string;
    error: string;
    privacy: string;
  };
}

const en: ForAgentsCopy = {
  title: "Free home loan and ASB calculators for your website",
  lead:
    "Put a Malaysian home loan or ASB dividend calculator on your listing page, blog or link-in-bio in two minutes. Buyers work out their monthly instalment and upfront cash on your page, and with the partner plan they send you their numbers on WhatsApp.",
  sections: [
    {
      heading: "Who it's for",
      paragraphs: [
        "Property agents (REN and REA) who want buyers to stay on their listing page instead of leaving for a bank's site, financial planners and takaful agents who talk to clients about ASB, savings and home financing, and developers' sales teams who need a quick affordability check during a viewing.",
      ],
    },
    {
      heading: "What the calculator shows",
      paragraphs: [
        "The home loan calculator takes the property price, loan margin, interest rate and tenure, and shows the monthly instalment, the loan amount, the down payment, the cash needed upfront (down payment plus stamp duty, legal and valuation fees) and a rough guide to the net income banks look for. It applies the first-home stamp duty exemption for Malaysian citizens buying at up to RM500,000.",
        "The ASB calculator takes today's balance and a monthly top-up and shows the year's dividend on the average monthly minimum balance, the way ASNB pays it, using the latest declared rate.",
        "Both use the same engines as the full calculators on HelloKalku, which are covered by automated tests and checked against official sources. They run in Bahasa Malaysia or English and work on phones.",
      ],
    },
  ],
  plans: [
    {
      name: "Free",
      price: "RM0",
      points: [
        "Home loan or ASB calculator on any page",
        "Bahasa Malaysia or English",
        "Shows a small \"Calculator by HelloKalku\" link",
      ],
    },
    {
      name: "Partner",
      price: `RM${PARTNER_PRICE_RM} a month`,
      points: [
        "Your name on the calculator",
        "A WhatsApp button so buyers can send you their price, loan and monthly instalment",
        "A monthly count of how many people used your calculator",
        "Set up for you, month to month, stop any time",
      ],
    },
  ],
  steps: [
    "Copy the two lines below.",
    "Paste them into your website, blog post or landing page where HTML is allowed.",
    "The calculator appears and resizes itself. Nothing else to install.",
  ],
  faq: [
    {
      question: "Does it slow my page down or track my visitors?",
      answer:
        "The script is small and loads after your page. It sets no cookies on your site. HelloKalku counts how many times the calculator is opened and used, and on which website, so partners can see their numbers; it never sees what a visitor types into your other forms.",
    },
    {
      question: "Can I use it on WordPress, Wix or a link-in-bio page?",
      answer:
        "Yes, on any page that accepts custom HTML: a WordPress Custom HTML block, a Wix HTML embed, or a landing page builder. Some link-in-bio tools don't allow scripts; there you can link to the full calculator instead.",
    },
    {
      question: "Are the numbers a loan offer?",
      answer:
        "No. They are estimates to help a buyer plan. The bank's own assessment, rate and fees decide the real figures, and the calculator says so.",
    },
    {
      question: "How do I pay for the partner plan?",
      answer:
        "Send the form below. We reply on WhatsApp or email with the details and set up your name and WhatsApp button once you've paid. There is no contract.",
    },
  ],
  demoHeading: "Try it: this is what your visitors see",
  demoNote: "Shown with the partner plan: your name and a WhatsApp button. The free version has neither.",
  snippetHeading: "Free embed code",
  snippetHelp: "Pick a calculator and a language, then copy the code.",
  copy: "Copy code",
  copied: "Copied",
  form: {
    heading: "Get the partner plan",
    intro: `Leave your details and we'll set up your name and WhatsApp button. RM${PARTNER_PRICE_RM} a month, no contract.`,
    name: "Your name",
    email: "Email",
    whatsapp: "Business WhatsApp number",
    agency: "Agency or company",
    website: "Your website or page link",
    role: "You are a",
    roles: [
      { value: "property-agent", label: "Property agent (REN/REA)" },
      { value: "financial-planner", label: "Financial planner" },
      { value: "takaful-agent", label: "Takaful or insurance agent" },
      { value: "developer", label: "Developer sales team" },
      { value: "other", label: "Other" },
    ],
    widget: "Calculator",
    submit: "Send",
    success: "Thanks, we've got your details and will contact you soon.",
    error: "That didn't go through. Check your email address and try again.",
    privacy: "We use these details only to contact you about the partner plan.",
  },
};

const ms: ForAgentsCopy = {
  title: "Kalkulator pinjaman rumah dan ASB percuma untuk laman web anda",
  lead:
    "Letak kalkulator pinjaman rumah atau dividen ASB di halaman listing, blog atau link-in-bio anda dalam dua minit. Pembeli kira ansuran bulanan dan tunai awal terus di halaman anda, dan dengan pelan rakan kongsi mereka hantar angka itu kepada anda di WhatsApp.",
  sections: [
    {
      heading: "Untuk siapa",
      paragraphs: [
        "Ejen hartanah (REN dan REA) yang mahu pembeli kekal di halaman listing dan tidak lari ke laman bank, perancang kewangan dan ejen takaful yang berbincang dengan pelanggan tentang ASB, simpanan dan pembiayaan rumah, serta pasukan jualan pemaju yang perlukan semakan kemampuan pantas semasa lawatan rumah.",
      ],
    },
    {
      heading: "Apa yang kalkulator tunjukkan",
      paragraphs: [
        "Kalkulator pinjaman rumah mengambil harga rumah, margin pinjaman, kadar faedah dan tempoh, lalu menunjukkan ansuran bulanan, jumlah pinjaman, bayaran pendahuluan, tunai yang diperlukan di awal (bayaran pendahuluan serta duti setem, yuran guaman dan penilaian) dan panduan kasar pendapatan bersih yang bank cari. Pengecualian duti setem rumah pertama untuk warganegara Malaysia sehingga RM500,000 diambil kira.",
        "Kalkulator ASB mengambil baki sekarang dan tambahan bulanan, lalu menunjukkan dividen tahun ini atas purata baki minimum bulanan, sama seperti cara ASNB membayar, menggunakan kadar terkini yang diumumkan.",
        "Kedua-duanya menggunakan enjin yang sama dengan kalkulator penuh di HelloKalku, yang diuji secara automatik dan disemak dengan sumber rasmi. Ia boleh dipaparkan dalam Bahasa Malaysia atau Inggeris dan berfungsi di telefon.",
      ],
    },
  ],
  plans: [
    {
      name: "Percuma",
      price: "RM0",
      points: [
        "Kalkulator pinjaman rumah atau ASB di mana-mana halaman",
        "Bahasa Malaysia atau Inggeris",
        "Memaparkan pautan kecil \"Kalkulator oleh HelloKalku\"",
      ],
    },
    {
      name: "Rakan kongsi",
      price: `RM${PARTNER_PRICE_RM} sebulan`,
      points: [
        "Nama anda pada kalkulator",
        "Butang WhatsApp supaya pembeli boleh hantar harga rumah, pinjaman dan ansuran bulanan mereka kepada anda",
        "Laporan bulanan berapa ramai yang guna kalkulator anda",
        "Kami pasangkan untuk anda, bulan ke bulan, berhenti bila-bila masa",
      ],
    },
  ],
  steps: [
    "Salin dua baris kod di bawah.",
    "Tampal di laman web, blog atau landing page anda di tempat yang membenarkan HTML.",
    "Kalkulator muncul dan menyesuaikan saiznya sendiri. Tiada apa lagi perlu dipasang.",
  ],
  faq: [
    {
      question: "Adakah ia memperlahankan halaman atau menjejak pelawat saya?",
      answer:
        "Skripnya kecil dan dimuatkan selepas halaman anda. Ia tidak meletakkan kuki di laman anda. HelloKalku mengira berapa kali kalkulator dibuka dan digunakan, dan di laman web mana, supaya rakan kongsi dapat melihat angka mereka; ia tidak pernah melihat apa yang pelawat taip di borang lain anda.",
    },
    {
      question: "Boleh guna di WordPress, Wix atau link-in-bio?",
      answer:
        "Boleh, di mana-mana halaman yang menerima HTML tersuai: blok Custom HTML WordPress, HTML embed Wix atau pembina landing page. Sesetengah alat link-in-bio tidak membenarkan skrip; di situ anda boleh pautkan ke kalkulator penuh.",
    },
    {
      question: "Adakah angka ini tawaran pinjaman?",
      answer:
        "Tidak. Ia anggaran untuk membantu pembeli merancang. Penilaian, kadar dan yuran bank sendiri yang menentukan angka sebenar, dan kalkulator menyatakannya.",
    },
    {
      question: "Bagaimana saya bayar pelan rakan kongsi?",
      answer:
        "Hantar borang di bawah. Kami balas melalui WhatsApp atau e-mel dengan butiran dan pasangkan nama serta butang WhatsApp anda selepas bayaran. Tiada kontrak.",
    },
  ],
  demoHeading: "Cuba sendiri: inilah yang pelawat anda nampak",
  demoNote: "Dipaparkan dengan pelan rakan kongsi: nama anda dan butang WhatsApp. Versi percuma tiada kedua-duanya.",
  snippetHeading: "Kod embed percuma",
  snippetHelp: "Pilih kalkulator dan bahasa, kemudian salin kod.",
  copy: "Salin kod",
  copied: "Disalin",
  form: {
    heading: "Dapatkan pelan rakan kongsi",
    intro: `Tinggalkan butiran anda dan kami pasangkan nama serta butang WhatsApp anda. RM${PARTNER_PRICE_RM} sebulan, tiada kontrak.`,
    name: "Nama anda",
    email: "E-mel",
    whatsapp: "Nombor WhatsApp perniagaan",
    agency: "Agensi atau syarikat",
    website: "Laman web atau pautan halaman anda",
    role: "Anda seorang",
    roles: [
      { value: "property-agent", label: "Ejen hartanah (REN/REA)" },
      { value: "financial-planner", label: "Perancang kewangan" },
      { value: "takaful-agent", label: "Ejen takaful atau insurans" },
      { value: "developer", label: "Pasukan jualan pemaju" },
      { value: "other", label: "Lain-lain" },
    ],
    widget: "Kalkulator",
    submit: "Hantar",
    success: "Terima kasih, butiran anda sudah diterima dan kami akan hubungi anda tidak lama lagi.",
    error: "Tidak berjaya dihantar. Semak alamat e-mel dan cuba lagi.",
    privacy: "Kami guna butiran ini hanya untuk menghubungi anda tentang pelan rakan kongsi.",
  },
};

/** Indonesian falls back to English: the page is for Malaysian agents and is kept out of the Indonesian index. */
export const forAgentsCopy: Record<Locale, ForAgentsCopy> = { en, ms, id: en };

/** Every word a visitor sees, for the indexing word count and the prerendered page. */
export function forAgentsText(copy: ForAgentsCopy): string[] {
  return [
    copy.title,
    copy.lead,
    ...copy.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ...copy.plans.flatMap((p) => [p.name, p.price, ...p.points]),
    ...copy.steps,
    ...copy.faq.flatMap((f) => [f.question, f.answer]),
  ];
}
