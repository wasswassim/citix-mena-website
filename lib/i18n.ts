import type { ProductId } from "@/lib/products";

export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export const dir = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");

// Mega menu (Wassim, 21 Nov 2026): the drop-down panels under Solutions, Smartboards, Projects and About
// (components/MegaMenu.tsx). Item ids pick the thumbnail or icon; all copy comes from facts already on the site
// (deck ecosystem, product slides, project cards). The sub-pages are "coming soon" for now.
export type MegaKey = "solutions" | "smartboards" | "projects" | "about" | "news";
export type MegaMenuData = {
  feature: { title: string; cta: string };
  columns: { title: string; items: { id: string; label: string; text: string }[] }[];
};

export type Product = {
  name: string;
  tag: string;
  text: string;
  alt: string;
  points: string[];
  specs: { label: string; value: string }[];
};

// Tom product page (26 Nov 2026, app/[lang]/products/tom). Sells what clients get (attention, ad results,
// analytics, technology, impact); specs only in passing (Wassim). Facts come from copy already on the site
// (sales deck, company brief): +53% (eye-tracking, still to be cleared for publication), adaptive creative,
// BluePortal, Citix OS points, cameras and sensors, the Yas Island and Al Mamsha projects. The analytics panel shows
// example figures, labelled as such, until the company sends real ones. The widget list waits for the company's list.
// The real widgets of the company's Figma file "Widgest_Citix_Mena" (29 Nov 2026), shown in the widget coverflow.
export type TomWidgetId = "weatherDay" | "weatherNight" | "heat" | "air" | "landmark" | "seatbelt" | "headlights" | "street";
// the opening story (27 Nov 2026): the AI camera, AI analytics, the heat widget, the ad below it (sales deck slides 10,
// 33, 39, 40, 62: cameras and sensors, data collection, AI that adapts to audience behaviour, widget-synced ads)
type StoryStep = { eyebrow: string; title: string; text: string; list?: string[] };
// a card of the Apple-style carousels (components/MockCarousel.tsx): text on one side, the deck's Tom mockup on the other
type MockCard = { title: string; text: string; alt: string };
// Tom page v3 (Wassim, 29 Nov 2026): the sales deck's own mockup videos (slides 32-48), the Figma widgets, a live map
export type TomPage = {
  meta: { title: string; description: string };
  film: { title: string; lead: string; scroll: string; steps: [StoryStep, StoryStep, StoryStep, StoryStep] };
  // labels shared by the card carousels
  carousel: { play: string; pause: string; replay: string; slide: string; goTo: string };
  // relevant ads (slides 36-37), one card per deck video
  moments: { eyebrow: string; title: string; sub: string; cards: MockCard[] };
  widgets: {
    eyebrow: string;
    title: string;
    sub: string;
    items: Record<TomWidgetId, { name: string; text: string }>;
    more: string;
    prev: string;
    next: string;
  };
  // customised widget integration (slides 47-48)
  custom: { eyebrow: string; title: string; sub: string; note: string; cards: MockCard[] };
  // the ad formats (slide 32), as shares of the screen
  formats: { eyebrow: string; title: string; sub: string; items: { name: string; share: number; text: string; alt: string }[] };
  // BluePortal (slides 44-45): live data, countdowns, live events
  portal: { eyebrow: string; title: string; sub: string; items: { name: string; text: string; alt: string }[] };
  // how a campaign runs (slides 55, 64): the homepage's How we work motion (letter fade-in, steps drawn on scroll)
  // in this page's own black, centred layout
  process: { eyebrow: string; title: string; sub: string; steps: { title: string; text: string }[] };
  attention: { eyebrow: string; label: string; habit: string; note: string };
  zoom: { endTitle: string; endText: string };
  // dynamic creative optimisation (slides 39-42)
  dynamic: { eyebrow: string; title: string; sub: string; cards: MockCard[] };
  analytics: {
    eyebrow: string;
    title: string;
    text: string;
    points: string[];
    // an example Citix OS screen built in code (no screenshot of the real dashboard on file): sidebar, figures, and
    // today's share of planned plays for each running campaign
    panel: {
      title: string;
      example: string;
      nav: string[];
      metrics: { label: string; value: string }[];
      listLabel: string;
      campaigns: { name: string; where: string; played: number }[];
      playedLabel: string;
    };
  };
  // Tom against a standard digital billboard (slide 10), yes or no per feature
  compare: { eyebrow: string; title: string; them: string; us: string; yes: string; no: string; rows: { topic: string; them: boolean; us: boolean }[]; note: string };
  // the networks (slides 23-25) on a live map; pin positions live in components/TomNetworkMap.tsx
  network: {
    eyebrow: string;
    title: string;
    sub: string;
    approx: string;
    back: string;
    toms: string;
    mapLabel: string;
    items: { id: "majaz" | "mamsha" | "yas"; place: string; title: string; text: string }[];
  };
  // the page's calls to action, placed like Apple's product pages (Wassim, 30 Nov 2026): every one leads to the
  // contact section at the bottom with its Call and Email buttons open
  actions: {
    quote: string;
    call: string;
    watch: string;
    video: string;
    videoAlt: string;
    close: string;
    formats: string;
    analytics: string;
    network: string;
  };
  cta: { title: [string, string]; text: string; spec: string };
};

export type Dictionary = {
  siteName: string;
  meta: { title: string; description: string };
  hero: {
    imageAlt: string;
    line1: string;
    line2: string;
    ctaSolutions: string;
    ctaProject: string;
    trusted: string;
  };
  ecosystem: { lead: string; cards: { title: string; text: string }[] };
  facts: { title: string; items: { value: number; suffix: string; label: string }[] };
  about: { title: string; paragraphs: string[]; ctaLine: string; cta: string };
  network: {
    eyebrow: string;
    title: string;
    sub: string;
    hint: string;
    globeLabel: string;
    countries: { id: "uae" | "oman"; name: string; cities: string; stat: string }[];
  };
  products: {
    title: string;
    sub: string;
    cta: string;
    all: string;
    cards: { name: string; tag: string; text: string; alt: string }[];
  };
  collage: {
    meta: { title: string; description: string };
    title: string;
    sub: string;
    open: string;
    close: string;
    prev: string;
    next: string;
    quote: string;
    learn: string;
    items: Record<ProductId, Product>;
  };
  tomPage: TomPage;
  projects: {
    eyebrow: string;
    title: string;
    sub: string;
    hint: string;
    cards: { place: string; title: string; text: string; alt: string }[];
  };
  how: {
    eyebrow: string;
    title: string;
    sub: string;
    stepLabel: string;
    steps: { title: string; text: string }[];
  };
  reach: {
    eyebrow: string;
    title: string;
    lines: string[];
    cta: string;
    pause: string;
    play: string;
    alts: Record<"baloo" | "pillarTraffic" | "tomDay" | "pillarNight" | "jumbo" | "pillarSunset" | "tomNight" | "pillarStation", string>;
  };
  cta: {
    status: string;
    title: [string, string];
    sub: string;
    slogan: string;
    call: string;
    email: string;
    back: string;
    open: string;
    talk: string;
    chooseNote: string;
    eyebrow: string;
    formTitle: string;
    fields: { name: string; company: string; email: string; phone: string; interest: string; message: string };
    optional: string;
    interests: string[];
    choose: string;
    submit: string;
    sentNote: string;
  };
  footer: {
    tagline: string;
    groups: { title: string; links: string[] }[];
    rights: string;
    top: string;
    nav: string;
  };
  header: {
    nav: { solutions: string; smartboards: string; projects: string; about: string; news: string; contact: string };
    getInTouch: string;
    menuOpen: string;
    menuClose: string;
    navLabel: string;
    mega: Record<MegaKey, MegaMenuData>;
  };
  comingSoon: { title: string; body: string; back: string };
  langSwitch: { label: string; href: string };
};

// NOTE: the Arabic copy is a first draft and must be reviewed by a native speaker before launch.
export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    siteName: "CITIX MENA",
    meta: {
      title: "CITIX MENA | Smarter cities. Stronger brands.",
      description:
        "CITIX MENA builds smart street boards and giant 3D screens that give cities live information and give brands attention where people actually are.",
    },
    hero: {
      imageAlt:
        "A CITIX MENA Tom smartboard showing the CITIX X logo, seen in turn by a desert oasis at sunset, in an old Emirati quarter at night and on a city street at blue hour",
      line1: "Smarter Cities.",
      line2: "Stronger Brands.",
      ctaSolutions: "Our Solutions",
      ctaProject: "Latest Project",
      trusted: "Global brands that trust us",
    },
    // From the CITIX Ecosystem slide (company deck). "Propriety" on the slide corrected to "Proprietary".
    ecosystem: {
      lead: "All in one platform:", // hero word flip (Wassim, 17 Nov 2026): the card titles cycle after it
      cards: [
        { title: "Hardware", text: "Self-engineered smartboards and components" },
        { title: "Software", text: "Proprietary solutions" },
        { title: "AI engine", text: "Face detection, ML and computer vision" },
        { title: "Blockchain", text: "Content delivery" },
        { title: "VPN", text: "Content delivery tunnels" },
        { title: "Smart City", text: "Easy-to-integrate informational system" },
      ],
    },
    // Counters from the "Company facts" slide (company deck; employees added by Wassim). Left out on purpose: revenue and EBITDA (financials,
    // need the supervisor's OK before going public), and countries (the network section).
    facts: {
      title: "CITIX MENA in numbers",
      items: [
        { value: 600, suffix: "+", label: "smartboards installed" },
        { value: 360, suffix: "", label: "brands partnered with us" },
        { value: 1000, suffix: "+", label: "marketing campaigns delivered" },
        { value: 50, suffix: "+", label: "smart-city cases" },
        { value: 150, suffix: "", label: "people on our team" },
      ],
    },
    // About statement (Wassim, 15 Nov 2026). Sources: sales deck "About CITIX", "Smart widget system", "Dynamic
    // creative optimization" and the eye-tracking slide (+53% conversion vs standard billboards), brand book mission.
    // Countries are left to the dedicated network section (Wassim); paragraph 2 is written for search and AI
    // answers: product names, what they do, and one sourced figure.
    about: {
      title: "About Us",
      paragraphs: [
        "We are a smart-city and digital out-of-home company that turns street advertising into a living network, where technology, creativity and design work for the city.",
        "Our smartboards and giant 3D screens pair live city widgets with dynamic creative optimization and campaign analytics, delivering 53% higher conversion than standard billboards in a real-traffic eye-tracking study.",
      ],
      ctaLine: "Let’s make tomorrow happen today.",
      cta: "Talk to us",
    },
    // Our network (Wassim, 17 Nov 2026). Source: "Company facts" slide (sales deck slide 4: UAE cities, smartboard
    // count, giant screens, Oman Oil project). 21 Nov 2026: CITIX MENA only (the manager: a separate company from the
    // CITIX group abroad), so only the UAE and Oman. Ids match components/NetworkSection.tsx.
    network: {
      eyebrow: "Our network",
      title: "Where we stand today",
      sub: "Across the UAE and Oman, CITIX MENA smartboards and giant 3D screens already run in the region’s key cities.",
      hint: "Point at a country to find it on the globe.",
      globeLabel: "Globe marking CITIX MENA cities in the UAE and Oman",
      countries: [
        { id: "uae", name: "United Arab Emirates", cities: "Abu Dhabi · Dubai · Sharjah", stat: "40+ smartboards · 2 giant 3D screens · Partner: Abu Dhabi Municipality" },
        { id: "oman", name: "Oman", cities: "Muscat", stat: "Project launched with Oman Oil" },
      ],
    },
    // Our Products (Wassim, 15 Nov 2026). Subtitle = deck slide 6 word for word; card text from the product slides
    // (Tom 13, Jerry 15, Baloo 17, Jumbo 19). Order (Wassim, 17 Nov): big screens first, then Tom and Jerry;
    // it must match MEDIA in components/ProductCards.tsx.
    products: {
      title: "Our Products",
      sub: "The first generation of innovative city gadgets is here to elevate the urban environment and modern advertising.",
      cta: "Discover",
      all: "All products",
      cards: [
        {
          name: "Jumbo",
          tag: "Largest 3D corner screen",
          text: "Around 400 m² of corner screen at a premium mall, built for immersive 3D campaigns that adapt in real time.",
          alt: "Jumbo corner screen on a shopping mall facade, with a 3D perfume bottle floating out of the screen",
        },
        {
          name: "Baloo",
          tag: "Giant 3D corner screen",
          text: "A 32 m² digital spire on the corner of Tejara 1, where 3D content wraps around the building’s edge.",
          alt: "Baloo corner screen on the Tejara 1 building by day, with a red SUV driving out of the screen in 3D",
        },
        {
          name: "Tom",
          tag: "Roadside smartboard",
          text: "A 7 × 2 m roadside totem. Live city widgets on top catch drivers’ eyes, and your ad sits right below.",
          alt: "Tom roadside smartboard against a sunlit wall, with an extreme heat alert above a cold drink ad",
        },
        {
          name: "Jerry",
          tag: "Pedestrian smartboard",
          text: "2.6 m tall and made for walkways, Jerry turns public space into a responsive media channel.",
          alt: "Jerry pedestrian smartboard in a concrete hall, with a weather widget above the ad",
        },
      ],
    },
    // All products page (25 Nov 2026). Intro and card lines from the company's marked-up site file (products slide);
    // texts and facts from that file and the sales deck (slides 12-19). Left out until the company confirms them:
    // Simba's size and the screen totals (the decks disagree), and Shark's and X One's camera and sensor claims.
    collage: {
      meta: {
        title: "Products | CITIX MENA",
        description:
          "Every CITIX MENA product in one place: street smartboards, giant 3D screens, indoor and taxi screens, and the software that runs them.",
      },
      title: "Our Products",
      sub: "Each product performs its own function, but interacts as part of a common network of gadgets.",
      open: "View",
      close: "Close",
      prev: "Previous product",
      next: "Next product",
      quote: "Get a quote",
      learn: "Learn more",
      items: {
        jumbo: {
          name: "Jumbo",
          tag: "Largest 3D corner screen",
          text: "Our largest corner screen, at a premium mall surrounded by high-end brands. Its corner form makes 3D content immersive, and its long side leaves room for cinematic creative.",
          alt: "Jumbo corner screen on a dark building, with the CITIX X and chrome spheres in 3D",
          points: ["Immersive 3D on two faces", "Widgets that sync with the ad", "Adapts to weather and time of day"],
          specs: [
            { label: "Size", value: "10 × 40 m" },
            { label: "Screen", value: "About 400 m²" },
            { label: "Loop", value: "2 min, 8 slots of 15 s" },
          ],
        },
        baloo: {
          name: "Baloo",
          tag: "Giant 3D corner screen",
          text: "A digital spire on the corner of the Tejara 1 building. 3D content wraps around the building’s edge and reaches drivers from several directions at once.",
          alt: "Baloo corner screens on the Tejara 1 building at night, showing the CITIX X",
          points: ["Wraps around the corner", "Faces passing traffic", "Full-screen city widgets"],
          specs: [
            { label: "Size", value: "8 × 4 m per screen" },
            { label: "Screen", value: "32 m²" },
            { label: "Loop", value: "2 min, 8 slots of 15 s" },
          ],
        },
        simba: {
          name: "Simba",
          tag: "Giant 3D screen",
          text: "A large-format screen for 2D and 3D content, placed to face heavy traffic directly and stay in view of thousands of daily commuters.",
          alt: "The whole curved Simba screen at night, showing a purple ad above palm trees",
          points: ["2D and 3D content", "Directly faces heavy traffic", "Built for high-impact storytelling"],
          specs: [{ label: "Loop", value: "2 min, 10 slots of 15 s" }],
        },
        tom: {
          name: "Tom",
          tag: "Roadside smartboard",
          text: "Tom gives drivers relevant information in real time. Live city widgets on top catch the eye, and your ad sits right below.",
          alt: "Tom roadside smartboard in a dark studio, with a weather widget above the ad",
          points: ["Weather, traffic and air quality", "Directions to streets and landmarks", "Ads that change with time and weather"],
          specs: [
            { label: "Size", value: "7 × 2 m" },
            { label: "Loop", value: "2 min, 12 slots of 10 s" },
          ],
        },
        jerry: {
          name: "Jerry",
          tag: "Pedestrian smartboard",
          text: "A smartboard for busy walkways that brings city information, digital advertising and real-time analytics together, at eye level.",
          alt: "Jerry pedestrian smartboard in a dark studio, with a weather widget above the ad",
          points: ["30+ adaptive widgets", "Free Wi-Fi and phone charging", "Optional SOS features"],
          specs: [
            { label: "Size", value: "2.6 × 1 m" },
            { label: "Loop", value: "2 min, 12 slots of 10 s" },
          ],
        },
        pillar: {
          name: "Smart Pillar",
          tag: "For petrol stations",
          text: "Smart Pillar turns petrol stations into digital experience points: useful information for drivers, and a new advertising stream for station owners.",
          alt: "Smart Pillar in a dark studio, with a seatbelt reminder and street directions above the ad",
          points: ["Fuel prices, parking and EV stations", "Station promotions beside brand ads", "Managed from Citix OS"],
          specs: [],
        },
        shark: {
          name: "Shark",
          tag: "For the roof of taxis",
          text: "Shark turns taxi fleets into a moving media network that carries content along every route and into every district.",
          alt: "Shark on the roof of a red car, showing the weather on a sunny street",
          points: ["Geo-targeted campaigns", "Content that adapts in real time", "Weather, traffic and safety widgets"],
          specs: [],
        },
        xone: {
          name: "X One",
          tag: "Indoor smartboard",
          text: "X One links indoor screens into one network that plays in perfect sync and mixes advertising with Smart City widgets.",
          alt: "X One indoor screen hanging from the ceiling, showing a phone advertisement",
          points: ["Screens in perfect sync", "For malls, gyms, pharmacies and retail", "Managed from Citix OS"],
          specs: [],
        },
        smartbox: {
          name: "Smart Box",
          tag: "Connects any screen",
          text: "A compact plug-and-play device that turns an existing digital screen into a smartboard on our network.",
          alt: "Line drawing of the Smart Box device beside a hanging advertising screen",
          points: ["One device per screen", "Smart City widgets and ads", "Campaign management and analytics"],
          specs: [],
        },
        citixos: {
          name: "Citix OS",
          tag: "Software platform",
          text: "Citix OS manages the entire smartboard network: content, data and analytics in one place, with full control and transparency for our partners and advertisers.",
          alt: "Wave of glowing red dots",
          points: ["Choose the widgets and monitor every screen", "Advertisers book locations and schedule creatives", "Live reports and proof of play"],
          specs: [],
        },
      },
    },
    // Projects tunnel (17 Nov 2026). Facts from the sales deck (Sharjah network slides 23-27, Jumbo, Baloo) and
    // the project notes (Yas Island Tom). CITIX MENA projects only (21 Nov 2026). Order must match IMAGES in components/ProjectTunnel.tsx.
    tomPage: {
      meta: {
        title: "Tom smartboard | CITIX MENA",
        description:
          "Tom is our 7 × 2 m roadside smartboard. Live city widgets on top catch drivers’ eyes, your ad sits right below, and every campaign is measured.",
      },
      film: {
        title: "Tom",
        lead: "The roadside smartboard that turns attention into results.",
        scroll: "Scroll",
        steps: [
          {
            eyebrow: "AI camera",
            title: "A camera that reads the street.",
            text: "Every smart decision starts with knowing who is there. Built into Tom’s cap, an AI camera works with the board’s sensors to read what happens in front of the screen, live, so the board knows its audience before it chooses what to show.",
          },
          {
            eyebrow: "AI analytics",
            title: "Interest you can measure.",
            text: "Citix AI turns what the camera sees into campaign data, so you stop guessing what works. Content adapts to audience behaviour in real time, and every campaign comes back with proof of the attention it earned.",
            list: ["The interest each ad draws", "Interactions in front of the screen", "Content that adapts to the audience"],
          },
          {
            eyebrow: "Smart widgets",
            title: "The widget sparks the need.",
            text: "The top of the screen shows live, useful information that catches the eye like a phone notification, and makes people feel something: a need, a question, an urge. Here, an extreme-heat warning makes everyone passing think of something cold.",
          },
          {
            eyebrow: "Relevant ads",
            title: "The ad answers it.",
            text: "Right below, your ad answers that need at the very moment it is felt: here, a cold drink. Widgets and ads sync in real time with the weather, the time of day and events, so your brand arrives as the solution, not as an interruption.",
          },
        ],
      },
      carousel: { play: "Play", pause: "Pause", replay: "Play again", slide: "of", goTo: "Show card" },
      moments: {
        eyebrow: "Ads that fit the moment",
        title: "Your ad, in step with the street.",
        sub: "Relevant ads: your ad runs below a live widget that completes it, so the widget becomes part of your campaign.",
        cards: [
          {
            title: "Thirsty? The shop is 300 m away.",
            text: "A navigation widget points to the nearest supermarket. The cold drink below gives people a reason to go.",
            alt: "Tom with a supermarket navigation widget above a Sprite ad",
          },
          {
            title: "Buckle up, then drive.",
            text: "A seatbelt reminder runs above a car ad, so the safety message and the brand reach drivers together.",
            alt: "Tom with a seatbelt reminder widget above a Mercedes-Benz ad",
          },
          {
            title: "Your bank, and its nearest ATM.",
            text: "The widget gives the distance and the way to the nearest ATM while the bank’s card ad plays below.",
            alt: "Tom with a nearest-ATM widget above an ADIB card ad",
          },
          {
            title: "The gym is 600 m away.",
            text: "A gym widget shows the distance to the next workout. The deodorant ad below does the rest.",
            alt: "Tom with a gym navigation widget above a Rexona ad",
          },
        ],
      },
      widgets: {
        eyebrow: "Smart widgets",
        title: "Information people look for. Attention your brand gets.",
        sub: "Every widget is useful to the street, so people look at Tom again and again, and your ad is right below.",
        items: {
          weatherDay: { name: "Weather by day", text: "Live temperature and conditions, with a tip for the day." },
          weatherNight: { name: "Weather by night", text: "The evening forecast, in the night widget’s colours." },
          heat: { name: "Extreme heat alert", text: "Public safety advice when temperatures climb." },
          air: { name: "Air quality", text: "Today’s air quality level and what it means." },
          landmark: { name: "Landmarks", text: "Distance to the beach, parks and places nearby." },
          seatbelt: { name: "Seatbelt reminder", text: "A road safety message for drivers passing by." },
          headlights: { name: "Headlights reminder", text: "A reminder to switch the lights on after sunset." },
          street: { name: "Navigation", text: "The next street, its distance and the direction to take." },
        },
        more: "We choose the widgets for each screen in Citix OS, to suit its street.",
        prev: "Previous widget",
        next: "Next widget",
      },
      custom: {
        eyebrow: "Custom widget",
        title: "A widget built for your brand.",
        sub: "We design a branded widget inside Tom’s city services, useful to the street and unmistakably yours.",
        note: "A special format for longer campaigns. Each one is designed, built and tested for you.",
        cards: [
          {
            title: "Navigation to your store.",
            text: "A branded navigation widget leads shoppers to the store, with the brand’s campaign right below.",
            alt: "Tom with Yas Mall navigation widgets above a Gucci ad",
          },
          {
            title: "A countdown to your launch.",
            text: "A countdown in the project’s own look runs the days, hours and minutes to the sale.",
            alt: "Tom with an Aldar sale countdown widget above the Al Ghadeer Gardens ad",
          },
        ],
      },
      formats: {
        eyebrow: "Ad formats",
        title: "Choose how much of the screen you take.",
        sub: "Keep the live widgets working above your ad, or take the whole screen for the biggest impact.",
        items: [
          { name: "Standard", share: 50, text: "The bottom half, right below the live widgets.", alt: "Tom with two widgets above an ad on half of the screen" },
          { name: "BlueMagic", share: 65, text: "Two thirds of the screen, with a widget still on top.", alt: "Tom with one widget above an ad on two thirds of the screen" },
          { name: "SpaceCake", share: 100, text: "The whole screen, for a full-screen brand moment.", alt: "Tom with an ad filling the whole screen" },
        ],
      },
      portal: {
        eyebrow: "BluePortal",
        title: "Live data, right on the street.",
        sub: "Real-time figures, countdowns and live events appear on the screen and update as they change.",
        items: [
          { name: "Real-time figures", text: "A live market figure, next to the weather.", alt: "Tom with a weather widget above an Equiti ad showing a live share price change" },
          { name: "Countdowns", text: "The days, hours and minutes to a launch.", alt: "Tom with a launch countdown in a Careem ad" },
          { name: "Live events", text: "The score of the match, as it happens.", alt: "Tom with a live football score above a Hyundai ad" },
        ],
      },
      process: {
        eyebrow: "How a campaign runs",
        title: "From brief to street.",
        sub: "One team takes your campaign from the first idea to the screen, and keeps it on air.",
        steps: [
          { title: "Tell us your goal", text: "We suggest the locations and the format that fit your campaign." },
          { title: "We create with you", text: "Our in-house creative team can design the concept and every version for the screen." },
          { title: "Approval", text: "Artwork carries 50% Arabic text and is approved by the municipality." },
          { title: "On air", text: "Send the final material 7 working days before launch, and your campaign goes live." },
        ],
      },
      attention: {
        eyebrow: "Proven attention",
        label: "higher conversion than standard billboards",
        habit:
          "People already glance at a phone notification, then read what sits below it. Tom’s widgets catch the eye the same way, and the gaze moves down to your ad.",
        note: "Measured in an eye-tracking study in real city traffic. Participants didn’t know what was being tested.",
      },
      zoom: {
        endTitle: "Every street becomes your stage.",
        endText: "Tom gives the city useful information, and gives your brand the attention that comes with it.",
      },
      dynamic: {
        eyebrow: "Dynamic creative",
        title: "One campaign. The right version for every moment.",
        sub: "Prepare several versions of your ad in advance. The screen shows the one that matches the weather, the time of day, the day of the week or a holiday.",
        cards: [
          {
            title: "Extreme heat? Cool down.",
            text: "When temperatures climb, the screen switches to the cold-drink version of the ad, right under the heat alert.",
            alt: "Tom with an extreme heat alert above a Sprite ad",
          },
          {
            title: "Lights on after sunset.",
            text: "By day the car shows its daytime running lights. At night the same ad switches its headlights on, with the night widget.",
            alt: "Two Toms with the same Nissan ad, by day and by night",
          },
          {
            title: "A reminder before the holiday.",
            text: "As a public holiday nears, the bank ad reminds people to send their transfers in time, whatever the weather above.",
            alt: "Two Toms with the same Emirates NBD holiday ad under two different weather widgets",
          },
        ],
      },
      analytics: {
        eyebrow: "Analytics",
        title: "Know what every screen delivers.",
        text: "Built-in cameras and sensors read the street, and Citix OS turns it into live reports for every campaign.",
        points: ["Live reports for every campaign", "Proof of play for every ad", "Locations booked and creatives scheduled online"],
        panel: {
          title: "Campaign report",
          example: "Example data",
          metrics: [
            { label: "Plays today", value: "1,248" },
            { label: "Screens live", value: "2 / 2" },
            { label: "Proof of play", value: "100%" },
          ],
          nav: ["Campaigns", "Screens", "Schedule", "Reports"],
          listLabel: "Today’s plays by campaign",
          campaigns: [
            { name: "Summer drinks", where: "Al Majaz", played: 82 },
            { name: "Bank card launch", where: "Al Mamsha", played: 64 },
            { name: "Road safety", where: "Yas Island", played: 100 },
            { name: "Gym membership", where: "Al Heera Beach", played: 47 },
          ],
          playedLabel: "of today’s plays done",
        },
      },
      compare: {
        eyebrow: "Why Tom",
        title: "More than a screen with ads.",
        them: "Standard digital billboard",
        us: "Digital Smartboards",
        yes: "Yes",
        no: "No",
        rows: [
          { topic: "Your ad on a bright digital screen", them: true, us: true },
          { topic: "A full-screen ad format", them: true, us: true },
          { topic: "Useful city information that draws the eye", them: false, us: true },
          { topic: "Live widgets on the same screen, synced with your ad", them: false, us: true },
          { topic: "City notifications and public safety alerts", them: false, us: true },
          { topic: "Navigation and city-service integrations", them: false, us: true },
          { topic: "Built-in cameras and sensors that measure each campaign", them: false, us: true },
        ],
        note: "A standard digital billboard as most are today: ads only, the same content whatever happens. Some screens add one or two of these features; Tom has all of them built in.",
      },
      network: {
        eyebrow: "Where Tom runs",
        title: "Already on the street",
        sub: "Choose a network to see where Tom stands.",
        approx: "Positions are approximate.",
        back: "All networks",
        toms: "Tom smartboards",
        mapLabel: "Map of the Tom networks in Sharjah and Abu Dhabi",
        items: [
          {
            id: "majaz",
            place: "Sharjah · UAE",
            title: "Al Majaz and Al Heera Beach",
            text: "Busy corridors around Khalid Lagoon and the Al Majaz waterfront, linked to the coastal audience of Al Heera Beach.",
          },
          {
            id: "mamsha",
            place: "Sharjah · UAE",
            title: "Al Mamsha",
            text: "A growing residential community connected with its retail, lifestyle and leisure spots, up to 06 Mall.",
          },
          {
            id: "yas",
            place: "Abu Dhabi · UAE",
            title: "Yas Island",
            text: "The first two Tom smartboards stand at the entrances of Yas Island.",
          },
        ],
      },
      actions: {
        quote: "Get a quote",
        call: "Talk to our team",
        watch: "Watch the video",
        video: "The new Tom, coming soon to Sharjah",
        videoAlt: "Teaser of the new Tom: its camera, the Arabic calligraphy engraved on its side, then the whole board and the CITIX MENA logo",
        close: "Close the video",
        formats: "Ask which format fits your campaign",
        analytics: "Ask for a Citix OS demo",
        network: "Book a location",
      },
      cta: {
        title: ["Put your brand", "on Tom."],
        text: "Tell us your goal, and we’ll suggest the right locations and format.",
        spec: "Tom · 7 × 2 m roadside smartboard",
      },
    },
    projects: {
      eyebrow: "Our projects",
      title: "Already part of the city",
      sub: "From Sharjah’s waterfront to Yas Island, our screens are already on the street and already working for brands.",
      hint: "Scroll to fly through",
      cards: [
        {
          place: "Sharjah · UAE",
          title: "Sharjah network",
          text: "5 key areas and 14 landmarks: waterfront, heritage, education, family and retail destinations.",
          alt: "Sharjah waterfront skyline at dusk, with the Al Qasba wheel lit across the water",
        },
        {
          place: "Abu Dhabi · UAE",
          title: "Jumbo",
          text: "Our largest corner screen, about 400 m², at a premium mall surrounded by high-end brands.",
          alt: "Jumbo corner screen on a shopping mall facade, with a 3D perfume bottle floating out of the screen",
        },
        {
          place: "Sharjah · Network 1",
          title: "Majaz & Heera Beach",
          text: "Two locations linking the busy Majaz corridors with the coastal crowd of Heera Beach.",
          alt: "Map of the Majaz and Heera Beach network with the CITIX MENA screen locations marked",
        },
        {
          place: "Sharjah · Network 2",
          title: "Al Mamsha",
          text: "Two Tom smartboards connecting a growing residential community with its retail and leisure spots.",
          alt: "Map of the Al Mamsha network with the two Tom locations marked",
        },
        {
          place: "Tejara 1 · UAE",
          title: "Baloo",
          text: "Four 8 × 4 m screens wrapping the corner of the Tejara 1 building, right next to a busy highway.",
          alt: "Baloo corner screens on the Tejara 1 building at night, showing the CITIX MENA X",
        },
        {
          place: "Sharjah · Network 3",
          title: "06 Mall",
          text: "Reaching shoppers, families and Al Jurainah residents on the way in and inside the mall.",
          alt: "Map of 06 Mall with its indoor screens and Jerry smartboard marked",
        },
        {
          place: "Abu Dhabi · UAE",
          title: "Tom at Yas Island",
          text: "The first two Tom smartboards stand at the entrances of Yas Island.",
          alt: "Tom roadside smartboard against a sunlit wall, with an extreme heat alert above a cold drink ad",
        },
        {
          place: "Sharjah · Network 4",
          title: "Chamber of Commerce",
          text: "Premium visibility for professionals, decision-makers and commuters on one of Sharjah’s busiest corridors.",
          alt: "Map of the Sharjah Chamber of Commerce network with the CITIX MENA screen locations marked",
        },
      ],
    },
    // How we work (18 Nov 2026): from the sales deck (slides 9-10, 31, 33, 36, 39, 55) and the company profile
    // (p14, p25); AR and BluePortal from the company's marked-up site file (slides 21-22).
    // Step 4's +53% is the deck's eye-tracking figure, still to be cleared for publication.
    how: {
      eyebrow: "Our process",
      title: "How we work",
      sub: "From the first brief to measurable impact: one team plans, creates, runs and measures your campaign on our smartboards.",
      stepLabel: "Step",
      steps: [
        {
          title: "Plan",
          text: "We help you pick the right screen and placement for your goal: standard formats using 50% to 100% of the screen, or custom placements across our Sharjah and Abu Dhabi networks.",
        },
        {
          title: "Create",
          text: "Our in-house creative team builds the concept with you: cinematic video, 3D made for each screen's shape, and AR that takes your campaign from the street to the phone.",
        },
        {
          title: "Sync",
          text: "Your ad runs alongside our smart widgets and adapts by itself to the weather, the time, the day or public holidays. BluePortal adds live content from social networks and apps. All managed from Citix OS.",
        },
        {
          title: "Measure",
          text: "Every campaign must deliver a measurable effect. Built-in cameras and sensors read the street, and an eye-tracking study in real traffic measured +53% conversion versus standard billboards.",
        },
      ],
    },
    // Our network, for brands (Wassim, 9 Dec 2026): the reach of the screens, shown by pictures of them in public
    // places: Yas Island, building corners and Oman Oil stations.
    reach: {
      eyebrow: "For brands",
      title: "Be seen where the city moves",
      lines: [
        "Your campaign runs on our smartboards in the busiest places across the region.",
        "Live city widgets draw the eye to your ad, and built-in sensors measure every campaign.",
      ],
      cta: "Plan your campaign",
      pause: "Pause the moving pictures",
      play: "Play the moving pictures",
      alts: {
        baloo: "Baloo, our giant 3D screen on a building corner in Sharjah",
        pillarTraffic: "Smart Pillar at an Oman Oil station, with traffic passing",
        tomDay: "Tom on a street at Yas Island, Abu Dhabi, showing road directions",
        pillarNight: "Smart Pillar at an Oman Oil station in Muscat at night",
        jumbo: "Jumbo, our giant screen on the corner of a building",
        pillarSunset: "Smart Pillar at an Oman Oil station in Muscat at sunset",
        tomNight: "Tom at Yas Island, Abu Dhabi, at night, pointing the way to Yas Mall",
        pillarStation: "Smart Pillar beside the shops of an Oman Oil station in Muscat",
      },
    },
    // Contact (21 Nov 2026, "Let's work together", rebuilt from a 21st.dev section): a call button (phone or WhatsApp
    // later) and an email button that opens the form. The form is not connected to a backend yet: it says so plainly.
    cta: {
      status: "Available for new campaigns",
      title: ["Let’s work", "together"],
      sub: "Tell us about your campaign. Our team comes back with the right screens, placements and a plan.",
      slogan: "We make tomorrow happen today.",
      call: "Book a call",
      email: "Send an email",
      back: "Back",
      open: "Show the ways to contact us",
      talk: "Let’s talk",
      chooseNote: "Call us or write to us",
      eyebrow: "Get in touch",
      formTitle: "Put your brand where the city looks",
      fields: { name: "Full name", company: "Company", email: "Work email", phone: "Phone", interest: "I’m interested in", message: "Tell us about your campaign" },
      optional: "optional",
      interests: ["Street smartboards", "Giant 3D screens", "Creative content", "Partnership"],
      choose: "Choose one",
      submit: "Send request",
      sentNote: "Thank you. This preview form is not connected yet, so nothing was sent.",
    },
    // Footer (18 Nov 2026): every page of the site; all of them are "coming soon" until the homepage is approved.
    footer: {
      tagline: "Smarter cities. Stronger brands.",
      groups: [
        { title: "Solutions", links: ["Hardware", "Software", "AI engine", "Smart City"] },
        { title: "Smartboards", links: ["Tom", "Jerry", "Smart Pillar", "Baloo", "Simba", "Jumbo", "Citix OS"] },
        { title: "Projects", links: ["Sharjah network", "Jumbo", "Tom at Yas Island"] },
        { title: "Company", links: ["About", "News", "Press", "Stories", "Contact", "Get a quote"] },
      ],
      rights: "All rights reserved.",
      top: "Back to top",
      nav: "Footer",
    },
    header: {
      nav: {
        solutions: "Solutions",
        smartboards: "Smartboards",
        projects: "Projects",
        about: "About",
        news: "News",
        contact: "Contact",
      },
      getInTouch: "Get a quote",
      menuOpen: "Open menu",
      menuClose: "Close menu",
      navLabel: "Main",
      mega: {
        "solutions": {
          "feature": {
            "title": "The technology behind every screen",
            "cta": "All solutions"
          },
          "columns": [
            {
              "title": "Advertising",
              "items": [
                {
                  "id": "blueportal",
                  "label": "BluePortal",
                  "text": "Live content from social networks and apps"
                },
                {
                  "id": "adaptive",
                  "label": "Adaptive creative",
                  "text": "Ads that change with weather, time and events"
                },
                {
                  "id": "ar",
                  "label": "AR",
                  "text": "Campaigns that reach phones and apps"
                },
                {
                  "id": "threed",
                  "label": "3D",
                  "text": "Immersive depth on city screens"
                }
              ]
            },
            {
              "title": "Platform",
              "items": [
                {
                  "id": "hardware",
                  "label": "Hardware",
                  "text": "Self-engineered smartboards and components"
                },
                {
                  "id": "software",
                  "label": "Software",
                  "text": "Proprietary solutions"
                },
                {
                  "id": "blockchain",
                  "label": "Blockchain",
                  "text": "Content delivery"
                },
                {
                  "id": "vpn",
                  "label": "VPN",
                  "text": "Content delivery tunnels"
                }
              ]
            },
            {
              "title": "Intelligence",
              "items": [
                {
                  "id": "ai",
                  "label": "AI engine",
                  "text": "Face detection, ML and computer vision"
                },
                {
                  "id": "smartcity",
                  "label": "Smart City",
                  "text": "Easy-to-integrate informational system"
                }
              ]
            }
          ]
        },
        "smartboards": {
          "feature": {
            "title": "City gadgets for modern advertising",
            "cta": "All smartboards"
          },
          "columns": [
            {
              "title": "Street smartboards",
              "items": [
                {
                  "id": "tom",
                  "label": "Tom",
                  "text": "Roadside smartboard"
                },
                {
                  "id": "jerry",
                  "label": "Jerry",
                  "text": "Pedestrian smartboard"
                },
                {
                  "id": "pillar",
                  "label": "Smart Pillar",
                  "text": "For petrol stations"
                }
              ]
            },
            {
              "title": "Giant 3D screens",
              "items": [
                {
                  "id": "jumbo",
                  "label": "Jumbo",
                  "text": "Largest 3D corner screen"
                },
                {
                  "id": "baloo",
                  "label": "Baloo",
                  "text": "Giant 3D corner screen"
                },
                {
                  "id": "simba",
                  "label": "Simba",
                  "text": "Giant 3D screen"
                }
              ]
            },
            {
              "title": "Software",
              "items": [
                {
                  "id": "citixos",
                  "label": "Citix OS",
                  "text": "Software platform"
                }
              ]
            }
          ]
        },
        "projects": {
          "feature": {
            "title": "Already part of the city",
            "cta": "All projects"
          },
          "columns": [
            {
              "title": "Sharjah",
              "items": [
                {
                  "id": "p-sharjah",
                  "label": "Sharjah network",
                  "text": "5 key areas · 14 landmarks"
                },
                {
                  "id": "p-majaz",
                  "label": "Majaz & Heera Beach",
                  "text": "Network 1"
                },
                {
                  "id": "p-mamsha",
                  "label": "Al Mamsha",
                  "text": "Network 2"
                },
                {
                  "id": "p-06mall",
                  "label": "06 Mall",
                  "text": "Network 3"
                },
                {
                  "id": "p-chamber",
                  "label": "Chamber of Commerce",
                  "text": "Network 4"
                }
              ]
            },
            {
              "title": "Across the region",
              "items": [
                {
                  "id": "p-jumbo",
                  "label": "Jumbo",
                  "text": "Abu Dhabi · UAE"
                },
                {
                  "id": "p-baloo",
                  "label": "Baloo",
                  "text": "Tejara 1 · UAE"
                },
                {
                  "id": "p-tom",
                  "label": "Tom at Yas Island",
                  "text": "Abu Dhabi · UAE"
                },
                {
                  "id": "p-oman",
                  "label": "Oman Oil",
                  "text": "Muscat · Oman"
                }
              ]
            }
          ]
        },
        "about": {
          "feature": {
            "title": "Smarter cities. Stronger brands.",
            "cta": "About CITIX MENA"
          },
          "columns": [
            {
              "title": "Company",
              "items": [
                {
                  "id": "about",
                  "label": "About us",
                  "text": "Who we are and what we build"
                },
                {
                  "id": "team",
                  "label": "Team",
                  "text": "The people behind CITIX MENA"
                },
                {
                  "id": "investors",
                  "label": "Investors",
                  "text": "Invest in smarter cities"
                },
                {
                  "id": "partners",
                  "label": "Partners",
                  "text": "Oman Oil and Abu Dhabi Municipality"
                }
              ]
            }
          ]
        },
        "news": {
          "feature": {
            "title": "The latest from CITIX MENA",
            "cta": "All news"
          },
          "columns": [
            {
              "title": "News",
              "items": [
                {
                  "id": "press",
                  "label": "Press",
                  "text": "Press releases and official announcements"
                },
                {
                  "id": "stories",
                  "label": "Stories",
                  "text": "Our screens, campaigns and people"
                }
              ]
            }
          ]
        }
      },
    },
    comingSoon: { title: "Coming soon", body: "This page is on its way.", back: "Back to the homepage" },
    langSwitch: { label: "العربية", href: "/ar" },
  },
  ar: {
    siteName: "CITIX MENA",
    meta: {
      title: "CITIX MENA | مدن أذكى. علامات أقوى.",
      description:
        "تبني CITIX MENA لوحات ذكية في الشوارع وشاشات ثلاثية الأبعاد عملاقة تمنح المدن معلومات حيّة وتمنح العلامات التجارية حضوراً حيث يوجد الناس.",
    },
    hero: {
      imageAlt: "شاشة Tom الذكية من سيتكس مينا تعرض شعار X، تظهر بالتتابع عند واحة صحراوية وقت الغروب، وفي حي إماراتي قديم ليلاً، وفي شارع مدينة عند الغسق",
      line1: "مدن أذكى.",
      line2: "علامات أقوى.",
      ctaSolutions: "حلولنا",
      ctaProject: "أحدث مشاريعنا",
      trusted: "علامات عالمية تثق بنا",
    },
    ecosystem: {
      lead: "منصّة واحدة متكاملة:",
      cards: [
        { title: "الأجهزة", text: "لوحات ذكية ومكوّنات من تصميمنا" },
        { title: "البرمجيات", text: "حلول خاصة بنا" },
        { title: "محرّك الذكاء الاصطناعي", text: "التعرّف على الوجوه، التعلّم الآلي والرؤية الحاسوبية" },
        { title: "بلوك تشين", text: "توصيل المحتوى" },
        { title: "VPN", text: "قنوات آمنة لتوصيل المحتوى" },
        { title: "المدينة الذكية", text: "نظام معلوماتي سهل الدمج" },
      ],
    },
    facts: {
      title: "CITIX MENA بالأرقام",
      items: [
        { value: 600, suffix: "+", label: "لوحة ذكية مثبّتة" },
        { value: 360, suffix: "", label: "علامة تجارية شريكة" },
        { value: 1000, suffix: "+", label: "حملة تسويقية منفّذة" },
        { value: 50, suffix: "+", label: "حالة استخدام للمدن الذكية" },
        { value: 150, suffix: "", label: "موظفاً في فريقنا" },
      ],
    },
    about: {
      title: "من نحن",
      paragraphs: [
        "نحن شركة متخصصة في المدن الذكية والإعلانات الرقمية الخارجية، تحوّل إعلانات الشوارع إلى شبكة رقمية حيّة تجتمع فيها التقنية والإبداع والتصميم لخدمة المدينة.",
        "تجمع لوحاتنا الذكية وشاشاتنا العملاقة ثلاثية الأبعاد بين معلومات المدينة الحيّة والتحسين الديناميكي للمحتوى الإعلاني وتحليلات الحملات، لتحقق معدل تحويل أعلى بنسبة 53% مقارنة باللوحات الإعلانية التقليدية، وفق دراسة لتتبّع حركة العين في حركة مرور حقيقية.",
      ],
      ctaLine: "لنصنع الغد اليوم.",
      cta: "تحدث إلينا",
    },
    network: {
      eyebrow: "شبكتنا",
      title: "أين نقف اليوم",
      sub: "في الإمارات وعُمان، تعمل لوحات CITIX MENA الذكية وشاشاتها العملاقة ثلاثية الأبعاد في أهم مدن المنطقة.",
      hint: "مرّر المؤشر على دولة لتجدها على الكرة الأرضية.",
      globeLabel: "كرة أرضية تُظهر مدن CITIX MENA في الإمارات وعُمان",
      countries: [
        { id: "uae", name: "الإمارات العربية المتحدة", cities: "أبوظبي · دبي · الشارقة", stat: "أكثر من 40 لوحة ذكية · شاشتان عملاقتان ثلاثيتا الأبعاد · شريكنا: بلدية أبوظبي" },
        { id: "oman", name: "عُمان", cities: "مسقط", stat: "مشروع أُطلق مع شركة النفط العُمانية" },
      ],
    },
    products: {
      title: "منتجاتنا",
      sub: "الجيل الأول من أدوات المدينة المبتكرة وصل ليرتقي بالبيئة الحضرية والإعلان الحديث.",
      cta: "اكتشف",
      all: "جميع المنتجات",
      cards: [
        {
          name: "Jumbo",
          tag: "أكبر شاشة زاوية ثلاثية الأبعاد",
          text: "نحو 400 م² من الشاشات على زاوية مركز تسوق راقٍ، مصممة لحملات ثلاثية الأبعاد غامرة تتكيّف في الوقت الحقيقي.",
          alt: "شاشة Jumbo على واجهة مركز تسوق مع زجاجة عطر ثلاثية الأبعاد تخرج من الشاشة",
        },
        {
          name: "Baloo",
          tag: "شاشة زاوية عملاقة ثلاثية الأبعاد",
          text: "برج رقمي بمساحة 32 م² على زاوية مبنى تجارة 1، يلتف فيه المحتوى ثلاثي الأبعاد حول حافة المبنى.",
          alt: "شاشة Baloo على زاوية مبنى تجارة 1 نهاراً، مع سيارة SUV حمراء تخرج من الشاشة بتقنية ثلاثية الأبعاد",
        },
        {
          name: "Tom",
          tag: "لوحة ذكية على الطرق",
          text: "لوحة طرقية بمقاس 7 × 2 م. معلومات المدينة الحيّة في الأعلى تلفت أنظار السائقين، وإعلانك أسفلها مباشرة.",
          alt: "لوحة Tom الذكية أمام جدار مشمس، مع تنبيه من الحر الشديد فوق إعلان مشروب بارد",
        },
        {
          name: "Jerry",
          tag: "لوحة ذكية للمشاة",
          text: "بارتفاع 2.6 م ومصممة لممرات المشاة، تحوّل Jerry المساحات العامة إلى قناة إعلامية تتفاعل مع محيطها.",
          alt: "لوحة Jerry الذكية للمشاة في قاعة خرسانية، مع معلومات الطقس فوق الإعلان",
        },
      ],
    },
    collage: {
      meta: {
        title: "المنتجات | CITIX MENA",
        description:
          "جميع منتجات CITIX MENA في مكان واحد: لوحات الشوارع الذكية والشاشات العملاقة ثلاثية الأبعاد وشاشات الأماكن المغلقة وسيارات الأجرة والبرمجيات التي تديرها.",
      },
      title: "منتجاتنا",
      sub: "لكل منتج وظيفته الخاصة، لكنه يعمل جزءاً من شبكة واحدة من الأدوات.",
      open: "عرض",
      close: "إغلاق",
      prev: "المنتج السابق",
      next: "المنتج التالي",
      quote: "اطلب عرض سعر",
      learn: "اعرف المزيد",
      items: {
        jumbo: {
          name: "Jumbo",
          tag: "أكبر شاشة زاوية ثلاثية الأبعاد",
          text: "أكبر شاشات الزوايا لدينا، في مركز تسوق راقٍ تحيط به علامات فاخرة. شكلها الزاوي يجعل المحتوى ثلاثي الأبعاد غامراً، وجانبها الطويل يتسع لإعلانات سينمائية.",
          alt: "شاشة Jumbo على زاوية مبنى داكن، يظهر عليها حرف X من شعار CITIX وكرات لامعة ثلاثية الأبعاد",
          points: ["محتوى ثلاثي الأبعاد على وجهين", "معلومات حيّة تتزامن مع الإعلان", "تتكيّف مع الطقس ووقت اليوم"],
          specs: [
            { label: "المقاس", value: "10 × 40 م" },
            { label: "الشاشة", value: "نحو 400 م²" },
            { label: "الدورة", value: "دقيقتان، 8 فترات من 15 ثانية" },
          ],
        },
        baloo: {
          name: "Baloo",
          tag: "شاشة زاوية عملاقة ثلاثية الأبعاد",
          text: "برج رقمي على زاوية مبنى تجارة 1، يلتف فيه المحتوى ثلاثي الأبعاد حول حافة المبنى ويصل إلى السائقين من عدة اتجاهات.",
          alt: "شاشات Baloo على زاوية مبنى تجارة 1 ليلاً، يظهر عليها حرف X من شعار CITIX",
          points: ["تلتف حول زاوية المبنى", "تواجه حركة السير", "معلومات المدينة بملء الشاشة"],
          specs: [
            { label: "المقاس", value: "8 × 4 م لكل شاشة" },
            { label: "الشاشة", value: "32 م²" },
            { label: "الدورة", value: "دقيقتان، 8 فترات من 15 ثانية" },
          ],
        },
        simba: {
          name: "Simba",
          tag: "شاشة عملاقة ثلاثية الأبعاد",
          text: "شاشة كبيرة للمحتوى ثنائي وثلاثي الأبعاد، تواجه حركة السير الكثيفة مباشرة ويراها آلاف العابرين يومياً.",
          alt: "شاشة Simba المنحنية كاملةً ليلاً تعرض إعلاناً بنفسجياً فوق أشجار النخيل",
          points: ["محتوى ثنائي وثلاثي الأبعاد", "تواجه حركة السير الكثيفة مباشرة", "لحملات قوية الأثر"],
          specs: [{ label: "الدورة", value: "دقيقتان، 10 فترات من 15 ثانية" }],
        },
        tom: {
          name: "Tom",
          tag: "لوحة ذكية على الطرق",
          text: "تقدّم Tom للسائقين معلومات مفيدة في الوقت الحقيقي. معلومات المدينة في الأعلى تلفت الأنظار، وإعلانك أسفلها مباشرة.",
          alt: "لوحة Tom الذكية في استوديو داكن، مع معلومات الطقس فوق الإعلان",
          points: ["الطقس وحركة السير وجودة الهواء", "اتجاهات الشوارع والمعالم", "إعلانات تتغيّر مع الوقت والطقس"],
          specs: [
            { label: "المقاس", value: "7 × 2 م" },
            { label: "الدورة", value: "دقيقتان، 12 فترة من 10 ثوانٍ" },
          ],
        },
        jerry: {
          name: "Jerry",
          tag: "لوحة ذكية للمشاة",
          text: "لوحة ذكية للممرات المزدحمة تجمع معلومات المدينة والإعلان الرقمي والتحليلات في الوقت الحقيقي، على مستوى النظر.",
          alt: "لوحة Jerry الذكية للمشاة في استوديو داكن، مع معلومات الطقس فوق الإعلان",
          points: ["أكثر من 30 أداة متكيّفة", "واي فاي مجاني وشحن للهواتف", "خدمة طوارئ SOS اختيارية"],
          specs: [
            { label: "المقاس", value: "2.6 × 1 م" },
            { label: "الدورة", value: "دقيقتان، 12 فترة من 10 ثوانٍ" },
          ],
        },
        pillar: {
          name: "Smart Pillar",
          tag: "لمحطات الوقود",
          text: "تحوّل Smart Pillar محطات الوقود إلى نقاط رقمية: معلومات مفيدة للسائقين، ومصدر إعلاني جديد لأصحاب المحطات.",
          alt: "لوحة Smart Pillar في استوديو داكن، مع تذكير بحزام الأمان واتجاهات الشوارع فوق الإعلان",
          points: ["أسعار الوقود والمواقف ومحطات الشحن", "عروض المحطة إلى جانب إعلانات العلامات", "تُدار من Citix OS"],
          specs: [],
        },
        shark: {
          name: "Shark",
          tag: "لأسطح سيارات الأجرة",
          text: "تحوّل Shark أساطيل سيارات الأجرة إلى شبكة إعلامية متحركة تصل إلى كل طريق وكل حي.",
          alt: "لوحة Shark على سطح سيارة حمراء تعرض حالة الطقس في شارع مشمس",
          points: ["حملات بحسب الموقع الجغرافي", "محتوى يتكيّف في الوقت الحقيقي", "معلومات الطقس والسير والسلامة"],
          specs: [],
        },
        xone: {
          name: "X One",
          tag: "لوحة ذكية داخلية",
          text: "تربط X One الشاشات الداخلية في شبكة واحدة تعمل بتزامن تام وتجمع بين الإعلان ومعلومات المدينة الذكية.",
          alt: "شاشة X One داخلية معلّقة من السقف تعرض إعلان هاتف",
          points: ["شاشات بتزامن تام", "للمراكز التجارية والنوادي والصيدليات والمتاجر", "تُدار من Citix OS"],
          specs: [],
        },
        smartbox: {
          name: "Smart Box",
          tag: "يربط أي شاشة",
          text: "جهاز صغير سهل التركيب يحوّل الشاشة الرقمية الموجودة إلى لوحة ذكية على شبكتنا.",
          alt: "رسم خطي لجهاز Smart Box بجانب شاشة إعلانية معلّقة",
          points: ["جهاز واحد لكل شاشة", "معلومات المدينة الذكية والإعلانات", "إدارة الحملات والتحليلات"],
          specs: [],
        },
        citixos: {
          name: "Citix OS",
          tag: "منصة برمجية",
          text: "تدير Citix OS شبكة اللوحات الذكية كاملة: المحتوى والبيانات والتحليلات في مكان واحد، بتحكم كامل وشفافية لشركائنا والمعلنين.",
          alt: "موجة من النقاط الحمراء المضيئة",
          points: ["اختيار الأدوات ومراقبة كل شاشة", "المعلنون يحجزون المواقع ويجدولون الإعلانات", "تقارير مباشرة وإثبات عرض"],
          specs: [],
        },
      },
    },
    tomPage: {
      meta: {
        title: "لوحة Tom الذكية | CITIX MENA",
        description:
          "Tom لوحتنا الذكية على جانب الطريق بقياس 7 × 2 م. أدوات المدينة الحية في الأعلى تلفت أنظار السائقين، وإعلانك أسفلها مباشرة، وكل حملة تُقاس.",
      },
      film: {
        title: "Tom",
        lead: "اللوحة الذكية على جانب الطريق التي تحوّل الانتباه إلى نتائج.",
        scroll: "مرّر",
        steps: [
          {
            eyebrow: "كاميرا الذكاء الاصطناعي",
            title: "كاميرا تقرأ الشارع.",
            text: "كل قرار ذكي يبدأ بمعرفة من يقف أمامك. كاميرا ذكاء اصطناعي مدمجة في أعلى Tom، تعمل مع مستشعرات اللوحة لقراءة ما يحدث أمام الشاشة لحظة بلحظة، فتعرف اللوحة جمهورها قبل أن تختار ما تعرضه.",
          },
          {
            eyebrow: "تحليلات الذكاء الاصطناعي",
            title: "اهتمام يمكنك قياسه.",
            text: "يحوّل ذكاء Citix الاصطناعي ما تراه الكاميرا إلى بيانات للحملة، فلا تعود تخمّن ما ينجح. يتكيّف المحتوى مع سلوك الجمهور مباشرة، وتعود كل حملة بدليل على الانتباه الذي حققته.",
            list: ["الاهتمام الذي يجذبه كل إعلان", "التفاعلات أمام الشاشة", "محتوى يتكيّف مع الجمهور"],
          },
          {
            eyebrow: "الأدوات الذكية",
            title: "الأداة تُشعل الحاجة.",
            text: "يعرض أعلى الشاشة معلومات مفيدة ومباشرة تلفت النظر مثل إشعار الهاتف، وتثير لدى المارة شعورًا: حاجة أو سؤالًا أو رغبة. هنا، يجعل تحذير الحر الشديد كل من يمر يفكّر في شيء بارد.",
          },
          {
            eyebrow: "إعلانات ملائمة",
            title: "والإعلان يلبّيها.",
            text: "وأسفلها مباشرة يلبّي إعلانك تلك الحاجة في اللحظة التي يشعر بها الناس: هنا، مشروب بارد. تتزامن الأدوات والإعلانات مباشرة مع الطقس ووقت اليوم والمناسبات، فتصل علامتك التجارية كحلّ، لا كمقاطعة.",
          },
        ],
      },
      carousel: { play: "تشغيل", pause: "إيقاف مؤقت", replay: "تشغيل من جديد", slide: "من", goTo: "عرض البطاقة" },
      moments: {
        eyebrow: "إعلانات تناسب اللحظة",
        title: "إعلانك متناغم مع الشارع.",
        sub: "إعلانات ملائمة: يُعرض إعلانك أسفل أداة مباشرة تكمّله، فتصبح الأداة جزءًا من حملتك.",
        cards: [
          {
            title: "عطشان؟ المتجر على بُعد 300 م.",
            text: "أداة ملاحة تدلّ على أقرب سوبرماركت، والمشروب البارد أسفلها يمنح الناس سببًا للذهاب.",
            alt: "Tom مع أداة ملاحة إلى سوبرماركت فوق إعلان Sprite",
          },
          {
            title: "اربط الحزام، ثم انطلق.",
            text: "تذكير بحزام الأمان فوق إعلان سيارة، فتصل رسالة السلامة والعلامة إلى السائقين معًا.",
            alt: "Tom مع أداة تذكير بحزام الأمان فوق إعلان Mercedes-Benz",
          },
          {
            title: "بنكك، وأقرب صراف آلي له.",
            text: "تعرض الأداة المسافة والطريق إلى أقرب صراف آلي، بينما يُعرض إعلان بطاقة البنك أسفلها.",
            alt: "Tom مع أداة أقرب صراف آلي فوق إعلان بطاقة ADIB",
          },
          {
            title: "النادي الرياضي على بُعد 600 م.",
            text: "تعرض أداة النادي المسافة إلى التمرين التالي، وإعلان مزيل العرق أسفلها يكمل الباقي.",
            alt: "Tom مع أداة ملاحة إلى نادٍ رياضي فوق إعلان Rexona",
          },
        ],
      },
      widgets: {
        eyebrow: "الأدوات الذكية",
        title: "معلومات يبحث عنها الناس. انتباه تحصل عليه علامتك.",
        sub: "كل أداة مفيدة للشارع، فينظر الناس إلى Tom مرة بعد مرة، وإعلانك أسفلها مباشرة.",
        items: {
          weatherDay: { name: "الطقس نهارًا", text: "درجة الحرارة والأحوال الجوية مباشرة، مع نصيحة لليوم." },
          weatherNight: { name: "الطقس ليلًا", text: "توقعات المساء بألوان أداة الليل." },
          heat: { name: "تنبيه الحر الشديد", text: "نصائح السلامة العامة عند ارتفاع الحرارة." },
          air: { name: "جودة الهواء", text: "مستوى جودة الهواء اليوم وما يعنيه." },
          landmark: { name: "المعالم", text: "المسافة إلى الشاطئ والحدائق والأماكن القريبة." },
          seatbelt: { name: "تذكير حزام الأمان", text: "رسالة سلامة مرورية للسائقين المارّين." },
          headlights: { name: "تذكير المصابيح", text: "تذكير بتشغيل المصابيح بعد الغروب." },
          street: { name: "الملاحة", text: "الشارع التالي ومسافته والاتجاه الصحيح." },
        },
        more: "نختار الأدوات لكل شاشة عبر Citix OS بما يناسب شارعها.",
        prev: "الأداة السابقة",
        next: "الأداة التالية",
      },
      custom: {
        eyebrow: "أداة مخصّصة",
        title: "أداة مصمّمة لعلامتك.",
        sub: "نصمّم أداة تحمل علامتك ضمن خدمات المدينة على Tom، مفيدة للشارع وتحمل هويتك بوضوح.",
        note: "صيغة خاصة للحملات الأطول، نصمّم كل واحدة منها ونبنيها ونختبرها لك.",
        cards: [
          {
            title: "ملاحة إلى متجرك.",
            text: "أداة ملاحة تحمل علامتك تقود المتسوقين إلى المتجر، وحملة العلامة أسفلها مباشرة.",
            alt: "Tom مع أدوات ملاحة إلى ياس مول فوق إعلان Gucci",
          },
          {
            title: "عدّ تنازلي لإطلاقك.",
            text: "عدّ تنازلي بهوية المشروع نفسها يحسب الأيام والساعات والدقائق حتى بدء العرض.",
            alt: "Tom مع أداة عدّ تنازلي لعرض Aldar فوق إعلان الغدير جاردنز",
          },
        ],
      },
      formats: {
        eyebrow: "صيغ الإعلان",
        title: "اختر المساحة التي تأخذها من الشاشة.",
        sub: "أبقِ الأدوات المباشرة تعمل فوق إعلانك، أو خذ الشاشة كاملة لأكبر أثر.",
        items: [
          { name: "Standard", share: 50, text: "النصف السفلي، أسفل الأدوات المباشرة مباشرة.", alt: "Tom مع أداتين فوق إعلان يشغل نصف الشاشة" },
          { name: "BlueMagic", share: 65, text: "ثلثا الشاشة، وأداة باقية في الأعلى.", alt: "Tom مع أداة واحدة فوق إعلان يشغل ثلثي الشاشة" },
          { name: "SpaceCake", share: 100, text: "الشاشة كاملة، للحظة حضور كاملة لعلامتك.", alt: "Tom مع إعلان يملأ الشاشة كاملة" },
        ],
      },
      portal: {
        eyebrow: "BluePortal",
        title: "بيانات مباشرة في قلب الشارع.",
        sub: "أرقام لحظية وعدّ تنازلي وأحداث مباشرة تظهر على الشاشة وتتحدّث لحظة تغيّرها.",
        items: [
          { name: "أرقام لحظية", text: "رقم مباشر من السوق، بجانب الطقس.", alt: "Tom مع أداة طقس فوق إعلان Equiti يعرض تغيّر سعر سهم مباشرة" },
          { name: "عدّ تنازلي", text: "الأيام والساعات والدقائق حتى الإطلاق.", alt: "Tom مع عدّ تنازلي للإطلاق في إعلان Careem" },
          { name: "أحداث مباشرة", text: "نتيجة المباراة لحظة بلحظة.", alt: "Tom مع نتيجة مباراة كرة قدم مباشرة فوق إعلان Hyundai" },
        ],
      },
      process: {
        eyebrow: "كيف تسير الحملة",
        title: "من الفكرة إلى الشارع.",
        sub: "فريق واحد يأخذ حملتك من الفكرة الأولى إلى الشاشة، ويُبقيها على الهواء.",
        steps: [
          { title: "أخبرنا بهدفك", text: "نقترح المواقع والصيغة التي تناسب حملتك." },
          { title: "نبتكر معك", text: "يصمّم فريقنا الإبداعي الداخلي الفكرة وكل نسخة للشاشة." },
          { title: "الموافقة", text: "يحمل التصميم 50% نصًا عربيًا وتعتمده البلدية." },
          { title: "على الهواء", text: "أرسل المواد النهائية قبل الإطلاق بـ 7 أيام عمل، وتنطلق حملتك." },
        ],
      },
      attention: {
        eyebrow: "انتباه مُثبت",
        label: "معدل تحويل أعلى من اللوحات الإعلانية التقليدية",
        habit:
          "اعتاد الناس أن يلقوا نظرة على إشعار الهاتف ثم يقرؤوا ما تحته. أدوات Tom تلفت النظر بالطريقة نفسها، ثم تنتقل العين إلى إعلانك.",
        note: "نتيجة دراسة لتتبّع حركة العين في حركة مرور حقيقية في المدينة، ولم يعرف المشاركون ما الذي يُختبر.",
      },
      zoom: {
        endTitle: "كل شارع يصبح مسرحك.",
        endText: "يمنح Tom المدينة معلومات مفيدة، ويمنح علامتك الانتباه الذي يأتي معها.",
      },
      dynamic: {
        eyebrow: "إعلان ديناميكي",
        title: "حملة واحدة. النسخة المناسبة لكل لحظة.",
        sub: "جهّز عدة نسخ من إعلانك مسبقًا، وتعرض الشاشة النسخة التي تناسب الطقس أو وقت اليوم أو يوم الأسبوع أو العطلة.",
        cards: [
          {
            title: "حر شديد؟ انتعش.",
            text: "عندما ترتفع الحرارة، تنتقل الشاشة إلى نسخة المشروب البارد من الإعلان، أسفل تنبيه الحر مباشرة.",
            alt: "Tom مع تنبيه حر شديد فوق إعلان Sprite",
          },
          {
            title: "المصابيح تُضاء بعد الغروب.",
            text: "في النهار تظهر السيارة بمصابيحها النهارية، وفي الليل يُضيء الإعلان نفسه مصابيحها الأمامية مع أداة الليل.",
            alt: "لوحتا Tom بإعلان Nissan نفسه، نهارًا وليلًا",
          },
          {
            title: "تذكير قبل العطلة.",
            text: "مع اقتراب عطلة رسمية، يذكّر إعلان البنك الناس بإرسال تحويلاتهم في الوقت المناسب، مهما كان الطقس في الأعلى.",
            alt: "لوحتا Tom بإعلان Emirates NBD نفسه للعطلة تحت أداتي طقس مختلفتين",
          },
        ],
      },
      analytics: {
        eyebrow: "التحليلات",
        title: "اعرف ما تحققه كل شاشة.",
        text: "كاميرات وأجهزة استشعار مدمجة تقرأ الشارع، ويحوّل Citix OS ذلك إلى تقارير مباشرة لكل حملة.",
        points: ["تقارير مباشرة لكل حملة", "إثبات عرض لكل إعلان", "حجز المواقع وجدولة الإعلانات عبر الإنترنت"],
        panel: {
          title: "تقرير الحملة",
          example: "بيانات توضيحية",
          metrics: [
            { label: "مرات العرض اليوم", value: "1,248" },
            { label: "الشاشات العاملة", value: "2 / 2" },
            { label: "إثبات العرض", value: "100%" },
          ],
          nav: ["الحملات", "الشاشات", "الجدولة", "التقارير"],
          listLabel: "عروض اليوم حسب الحملة",
          campaigns: [
            { name: "مشروبات الصيف", where: "المجاز", played: 82 },
            { name: "إطلاق بطاقة بنكية", where: "الممشى", played: 64 },
            { name: "السلامة على الطريق", where: "جزيرة ياس", played: 100 },
            { name: "عضوية النادي الرياضي", where: "شاطئ الحيرة", played: 47 },
          ],
          playedLabel: "من عروض اليوم تمت",
        },
      },
      compare: {
        eyebrow: "لماذا Tom",
        title: "أكثر من شاشة إعلانات.",
        them: "لوحة رقمية تقليدية",
        us: "اللوحات الذكية الرقمية",
        yes: "نعم",
        no: "لا",
        rows: [
          { topic: "إعلانك على شاشة رقمية ساطعة", them: true, us: true },
          { topic: "صيغة إعلان على الشاشة كاملة", them: true, us: true },
          { topic: "معلومات مفيدة عن المدينة تلفت النظر", them: false, us: true },
          { topic: "أدوات مباشرة على الشاشة نفسها، متزامنة مع إعلانك", them: false, us: true },
          { topic: "إشعارات المدينة وتنبيهات السلامة العامة", them: false, us: true },
          { topic: "ملاحة وتكامل مع خدمات المدينة", them: false, us: true },
          { topic: "كاميرات وأجهزة استشعار مدمجة تقيس كل حملة", them: false, us: true },
        ],
        note: "اللوحة الرقمية التقليدية كما هي غالبًا اليوم: إعلانات فقط، والمحتوى نفسه مهما حدث. بعض الشاشات تضيف ميزة أو اثنتين من هذه الميزات، أما Tom فيجمعها كلها.",
      },
      network: {
        eyebrow: "أين يعمل Tom",
        title: "في الشارع بالفعل",
        sub: "اختر شبكة لترى أين يقف Tom.",
        approx: "المواقع تقريبية.",
        back: "كل الشبكات",
        toms: "لوحات Tom الذكية",
        mapLabel: "خريطة شبكات Tom في الشارقة وأبوظبي",
        items: [
          {
            id: "majaz",
            place: "الشارقة · الإمارات",
            title: "المجاز وشاطئ الحيرة",
            text: "ممرات مزدحمة حول بحيرة خالد وواجهة المجاز المائية، تتصل بجمهور شاطئ الحيرة الساحلي.",
          },
          {
            id: "mamsha",
            place: "الشارقة · الإمارات",
            title: "الممشى",
            text: "مجتمع سكني متنامٍ يتصل بمحلاته وأماكن الترفيه ونمط الحياة فيه، حتى 06 مول.",
          },
          {
            id: "yas",
            place: "أبوظبي · الإمارات",
            title: "جزيرة ياس",
            text: "أول لوحتين من Tom عند مداخل جزيرة ياس.",
          },
        ],
      },
      actions: {
        quote: "اطلب عرض سعر",
        call: "تحدث إلى فريقنا",
        watch: "شاهد الفيديو",
        video: "Tom الجديد، قريبًا في الشارقة",
        videoAlt: "إعلان تشويقي لـ Tom الجديد: كاميرته، والخط العربي المحفور على جانبه، ثم اللوحة كاملة وشعار سيتكس مينا",
        close: "إغلاق الفيديو",
        formats: "اسألنا عن الصيغة المناسبة لحملتك",
        analytics: "اطلب عرضًا تجريبيًا لـ Citix OS",
        network: "احجز موقعًا",
      },
      cta: {
        title: ["ضع علامتك", "على Tom."],
        text: "أخبرنا بهدفك، وسنقترح عليك المواقع والصيغة المناسبة.",
        spec: "Tom · لوحة ذكية على جانب الطريق بقياس 7 × 2 م",
      },
    },
    projects: {
      eyebrow: "مشاريعنا",
      title: "جزء من المدينة اليوم",
      sub: "من واجهة الشارقة البحرية إلى جزيرة ياس، شاشاتنا موجودة في الشارع وتعمل للعلامات التجارية الآن.",
      hint: "مرّر للتنقّل",
      cards: [
        {
          place: "الشارقة · الإمارات",
          title: "شبكة الشارقة",
          text: "5 مناطق رئيسية و14 معلمًا: الواجهة البحرية والتراث والتعليم والعائلات ووجهات التسوق.",
          alt: "أفق الشارقة البحري عند الغروب مع عجلة القصباء المضاءة فوق الماء",
        },
        {
          place: "أبوظبي · الإمارات",
          title: "Jumbo",
          text: "أكبر شاشاتنا الزاوية، بمساحة 400 م² تقريبًا، في مركز تسوق فاخر تحيط به العلامات الراقية.",
          alt: "شاشة جمبو الزاوية على واجهة مركز تسوق، تخرج منها زجاجة عطر ثلاثية الأبعاد",
        },
        {
          place: "الشارقة · الشبكة 1",
          title: "المجاز وشاطئ الحيرة",
          text: "موقعان يربطان ممرات المجاز المزدحمة بجمهور شاطئ الحيرة الساحلي.",
          alt: "خريطة شبكة المجاز وشاطئ الحيرة مع مواقع شاشات CITIX MENA",
        },
        {
          place: "الشارقة · الشبكة 2",
          title: "الممشى",
          text: "لوحتا Tom ذكيتان تربطان مجتمعًا سكنيًا متناميًا بوجهات التسوق والترفيه.",
          alt: "خريطة شبكة الممشى مع موقعي Tom",
        },
        {
          place: "تجارة 1 · الإمارات",
          title: "Baloo",
          text: "أربع شاشات بمقاس 8 × 4 م تلتف حول زاوية مبنى تجارة 1، بجوار طريق سريع مزدحم.",
          alt: "شاشات Baloo الزاوية على مبنى تجارة 1 ليلًا، تعرض علامة X من CITIX MENA",
        },
        {
          place: "الشارقة · الشبكة 3",
          title: "06 مول",
          text: "تصل إلى المتسوقين والعائلات وسكان الجرينة عند الوصول وداخل المول.",
          alt: "خريطة 06 مول مع شاشاته الداخلية ولوحة Jerry",
        },
        {
          place: "أبوظبي · الإمارات",
          title: "Tom في جزيرة ياس",
          text: "أول لوحتين من Tom تقفان عند مداخل جزيرة ياس.",
          alt: "لوحة Tom الذكية على جانب الطريق أمام جدار مشمس، مع تنبيه حرارة شديدة فوق إعلان مشروب بارد",
        },
        {
          place: "الشارقة · الشبكة 4",
          title: "غرفة التجارة",
          text: "حضور مميز أمام المهنيين وصنّاع القرار والمتنقلين على أحد أكثر ممرات الشارقة حركة.",
          alt: "خريطة شبكة غرفة تجارة وصناعة الشارقة مع مواقع شاشات CITIX MENA",
        },
      ],
    },
    how: {
      eyebrow: "منهجيتنا",
      title: "كيف نعمل",
      sub: "من الفكرة الأولى إلى أثر قابل للقياس: فريق واحد يخطط لحملتك ويبدعها ويشغّلها ويقيس نتائجها على لوحاتنا الذكية.",
      stepLabel: "الخطوة",
      steps: [
        {
          title: "التخطيط",
          text: "نساعدك على اختيار الشاشة والموقع الأنسب لهدفك: صيغ قياسية تشغل من 50% إلى 100% من الشاشة، أو مواقع مخصّصة عبر شبكاتنا في الشارقة وأبوظبي.",
        },
        {
          title: "الإبداع",
          text: "يبني فريقنا الإبداعي الداخلي الفكرة معك، من الفيديو السينمائي والمحتوى ثلاثي الأبعاد المصمّم لشكل كل شاشة إلى الواقع المعزّز الذي ينقل حملتك من الشارع إلى الهاتف.",
        },
        {
          title: "المزامنة",
          text: "يُعرض إعلانك إلى جانب أدواتنا الذكية ويتكيّف تلقائياً مع الطقس ووقت اليوم ويوم الأسبوع والعطلات الرسمية، ويضيف BluePortal محتوى مباشراً من شبكات التواصل والتطبيقات. وكل ذلك يُدار من Citix OS.",
        },
        {
          title: "القياس",
          text: "يجب أن تحقق كل حملة أثراً قابلاً للقياس. تقرأ الكاميرات وأجهزة الاستشعار المدمجة حركة الشارع، وقاست دراسة لتتبّع العين في حركة مرور حقيقية زيادة بنسبة 53% في التحويل مقارنة باللوحات الإعلانية التقليدية.",
        },
      ],
    },
    reach: {
      eyebrow: "للعلامات التجارية",
      title: "كن حاضراً حيث تتحرك المدينة",
      lines: [
        "تُعرض حملتك على لوحاتنا الذكية في أكثر الأماكن حيوية في المنطقة.",
        "تجذب أدوات المدينة الحية الأنظار إلى إعلانك، وتقيس أجهزة الاستشعار المدمجة أثر كل حملة.",
      ],
      cta: "خطط لحملتك",
      pause: "أوقف حركة الصور",
      play: "شغّل حركة الصور",
      alts: {
        baloo: "Baloo، شاشتنا العملاقة ثلاثية الأبعاد على زاوية مبنى في الشارقة",
        pillarTraffic: "Smart Pillar في محطة نفط عُمان مع مرور السيارات",
        tomDay: "Tom في أحد شوارع جزيرة ياس في أبوظبي يعرض اتجاهات الطريق",
        pillarNight: "Smart Pillar في محطة نفط عُمان في مسقط ليلاً",
        jumbo: "Jumbo، شاشتنا العملاقة على زاوية مبنى",
        pillarSunset: "Smart Pillar في محطة نفط عُمان في مسقط عند الغروب",
        tomNight: "Tom في جزيرة ياس في أبوظبي ليلاً يرشد إلى ياس مول",
        pillarStation: "Smart Pillar بجانب متاجر محطة نفط عُمان في مسقط",
      },
    },
    cta: {
      status: "متاحون لحملات جديدة",
      title: ["لنعمل", "معًا"],
      sub: "أخبرنا عن حملتك، وسيعود إليك فريقنا بالشاشات والمواقع المناسبة وخطة واضحة.",
      slogan: "نصنع الغد اليوم.",
      call: "احجز مكالمة",
      email: "أرسل بريدًا إلكترونيًا",
      back: "رجوع",
      open: "اعرض طرق التواصل معنا",
      talk: "لنتحدث",
      chooseNote: "اتصل بنا أو راسلنا",
      eyebrow: "تواصل معنا",
      formTitle: "ضع علامتك حيث تنظر المدينة",
      fields: { name: "الاسم الكامل", company: "الشركة", email: "البريد الإلكتروني للعمل", phone: "الهاتف", interest: "أهتم بـ", message: "أخبرنا عن حملتك" },
      optional: "اختياري",
      interests: ["لوحات الشوارع الذكية", "الشاشات العملاقة ثلاثية الأبعاد", "المحتوى الإبداعي", "الشراكة"],
      choose: "اختر واحدًا",
      submit: "أرسل الطلب",
      sentNote: "شكرًا لك. هذا النموذج تجريبي وغير متصل بعد، لذلك لم يُرسل شيء.",
    },
    footer: {
      tagline: "مدن أذكى. علامات تجارية أقوى.",
      groups: [
        { title: "الحلول", links: ["الأجهزة", "البرمجيات", "محرك الذكاء الاصطناعي", "المدينة الذكية"] },
        { title: "اللوحات الذكية", links: ["Tom", "Jerry", "Smart Pillar", "Baloo", "Simba", "Jumbo", "Citix OS"] },
        { title: "المشاريع", links: ["شبكة الشارقة", "Jumbo", "Tom في جزيرة ياس"] },
        { title: "الشركة", links: ["من نحن", "الأخبار", "الصحافة", "قصصنا", "تواصل", "اطلب عرض سعر"] },
      ],
      rights: "جميع الحقوق محفوظة.",
      top: "العودة إلى الأعلى",
      nav: "تذييل الموقع",
    },
    header: {
      nav: {
        solutions: "الحلول",
        smartboards: "اللوحات الذكية",
        projects: "المشاريع",
        about: "من نحن",
        news: "الأخبار",
        contact: "تواصل",
      },
      getInTouch: "اطلب عرض سعر",
      menuOpen: "فتح القائمة",
      menuClose: "إغلاق القائمة",
      navLabel: "الرئيسية",
      mega: {
        "solutions": {
          "feature": {
            "title": "التقنية وراء كل شاشة",
            "cta": "جميع الحلول"
          },
          "columns": [
            {
              "title": "الإعلان",
              "items": [
                {
                  "id": "blueportal",
                  "label": "BluePortal",
                  "text": "محتوى مباشر من شبكات التواصل والتطبيقات"
                },
                {
                  "id": "adaptive",
                  "label": "إعلانات متكيّفة",
                  "text": "إعلانات تتغيّر مع الطقس والوقت والفعاليات"
                },
                {
                  "id": "ar",
                  "label": "الواقع المعزّز",
                  "text": "حملات تصل إلى الهواتف والتطبيقات"
                },
                {
                  "id": "threed",
                  "label": "ثلاثي الأبعاد",
                  "text": "عمق بصري على شاشات المدينة"
                }
              ]
            },
            {
              "title": "المنصة",
              "items": [
                {
                  "id": "hardware",
                  "label": "الأجهزة",
                  "text": "لوحات ذكية ومكوّنات من تصميمنا"
                },
                {
                  "id": "software",
                  "label": "البرمجيات",
                  "text": "حلول خاصة بنا"
                },
                {
                  "id": "blockchain",
                  "label": "بلوك تشين",
                  "text": "توصيل المحتوى"
                },
                {
                  "id": "vpn",
                  "label": "VPN",
                  "text": "قنوات آمنة لتوصيل المحتوى"
                }
              ]
            },
            {
              "title": "الذكاء",
              "items": [
                {
                  "id": "ai",
                  "label": "محرّك الذكاء الاصطناعي",
                  "text": "التعرّف على الوجوه، التعلّم الآلي والرؤية الحاسوبية"
                },
                {
                  "id": "smartcity",
                  "label": "المدينة الذكية",
                  "text": "نظام معلوماتي سهل الدمج"
                }
              ]
            }
          ]
        },
        "smartboards": {
          "feature": {
            "title": "أدوات المدينة للإعلان الحديث",
            "cta": "جميع اللوحات الذكية"
          },
          "columns": [
            {
              "title": "لوحات الشوارع الذكية",
              "items": [
                {
                  "id": "tom",
                  "label": "Tom",
                  "text": "لوحة ذكية على الطرق"
                },
                {
                  "id": "jerry",
                  "label": "Jerry",
                  "text": "لوحة ذكية للمشاة"
                },
                {
                  "id": "pillar",
                  "label": "Smart Pillar",
                  "text": "لمحطات الوقود"
                }
              ]
            },
            {
              "title": "شاشات عملاقة ثلاثية الأبعاد",
              "items": [
                {
                  "id": "jumbo",
                  "label": "Jumbo",
                  "text": "أكبر شاشة زاوية ثلاثية الأبعاد"
                },
                {
                  "id": "baloo",
                  "label": "Baloo",
                  "text": "شاشة زاوية عملاقة ثلاثية الأبعاد"
                },
                {
                  "id": "simba",
                  "label": "Simba",
                  "text": "شاشة عملاقة ثلاثية الأبعاد"
                }
              ]
            },
            {
              "title": "البرمجيات",
              "items": [
                {
                  "id": "citixos",
                  "label": "Citix OS",
                  "text": "منصة برمجية"
                }
              ]
            }
          ]
        },
        "projects": {
          "feature": {
            "title": "جزء من المدينة اليوم",
            "cta": "جميع المشاريع"
          },
          "columns": [
            {
              "title": "الشارقة",
              "items": [
                {
                  "id": "p-sharjah",
                  "label": "شبكة الشارقة",
                  "text": "5 مناطق رئيسية · 14 معلمًا"
                },
                {
                  "id": "p-majaz",
                  "label": "المجاز وشاطئ الحيرة",
                  "text": "الشبكة 1"
                },
                {
                  "id": "p-mamsha",
                  "label": "الممشى",
                  "text": "الشبكة 2"
                },
                {
                  "id": "p-06mall",
                  "label": "06 مول",
                  "text": "الشبكة 3"
                },
                {
                  "id": "p-chamber",
                  "label": "غرفة التجارة",
                  "text": "الشبكة 4"
                }
              ]
            },
            {
              "title": "في أنحاء المنطقة",
              "items": [
                {
                  "id": "p-jumbo",
                  "label": "Jumbo",
                  "text": "أبوظبي · الإمارات"
                },
                {
                  "id": "p-baloo",
                  "label": "Baloo",
                  "text": "تجارة 1 · الإمارات"
                },
                {
                  "id": "p-tom",
                  "label": "Tom في جزيرة ياس",
                  "text": "أبوظبي · الإمارات"
                },
                {
                  "id": "p-oman",
                  "label": "النفط العُمانية",
                  "text": "مسقط · عُمان"
                }
              ]
            }
          ]
        },
        "about": {
          "feature": {
            "title": "مدن أذكى. علامات أقوى.",
            "cta": "عن CITIX MENA"
          },
          "columns": [
            {
              "title": "الشركة",
              "items": [
                {
                  "id": "about",
                  "label": "من نحن",
                  "text": "من نحن وماذا نبني"
                },
                {
                  "id": "team",
                  "label": "الفريق",
                  "text": "الفريق وراء CITIX MENA"
                },
                {
                  "id": "investors",
                  "label": "المستثمرون",
                  "text": "استثمر في مدن أذكى"
                },
                {
                  "id": "partners",
                  "label": "الشركاء",
                  "text": "شركة النفط العُمانية وبلدية أبوظبي"
                }
              ]
            }
          ]
        },
        "news": {
          "feature": {
            "title": "آخر أخبار CITIX MENA",
            "cta": "جميع الأخبار"
          },
          "columns": [
            {
              "title": "الأخبار",
              "items": [
                {
                  "id": "press",
                  "label": "الصحافة",
                  "text": "البيانات الصحفية والإعلانات الرسمية"
                },
                {
                  "id": "stories",
                  "label": "قصصنا",
                  "text": "شاشاتنا وحملاتنا وفريقنا"
                }
              ]
            }
          ]
        }
      },
    },
    comingSoon: { title: "قريباً", body: "هذه الصفحة قيد الإعداد.", back: "العودة إلى الصفحة الرئيسية" },
    langSwitch: { label: "English", href: "/en" },
  },
};
