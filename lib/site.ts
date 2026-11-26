export const SITE = {
  name: "Barrio Fiesta Booth",
  tagline: "Your Fiesta Photobooth, Right in Your Browser",
  description:
    "A free online photobooth with Filipino fiesta templates. Pick a layout, snap photos with your webcam or phone, add a filter, and download or print your photo strip. No sign-up, and your photos never leave your device.",
  /** Set NEXT_PUBLIC_SITE_URL in Vercel to your production domain. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://fiesta-booth.vercel.app").replace(/\/$/, ""),
} as const;

/** Credit shown on the loading screen and at the bottom of every page. */
export const POWERED_BY = {
  label: "GetLaunch PH",
  url: "https://getlaunchph.com",
} as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/templates", label: "Templates" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/faq", label: "FAQ" },
] as const;

export const FAQS: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: "Is it free?",
    a: "Yes. Barrio Fiesta Booth is completely free to use. There's no sign-up, no watermark fee and no app to install.",
  },
  {
    q: "Are my photos saved anywhere?",
    a: "No. Everything happens inside your browser. Your camera feed and photos are never uploaded to a server. When you close the tab, they're gone, unless you downloaded or shared them.",
  },
  {
    q: "How do I get an e-copy of my strip?",
    a: "On the last step, tap “Get your e-copy”. You can download a full-quality PNG for printing, a smaller JPG that's easy to send on Messenger or Viber, or a ZIP of the individual photos. On phones, “Share” opens your share sheet so you can send it straight to a chat, email or AirDrop.",
  },
  {
    q: "Does it work on my phone?",
    a: "Yes. Barrio Fiesta Booth works in modern mobile browsers (Safari on iPhone, Chrome on Android). Allow camera access when asked, and you can switch between the front and back camera.",
  },
  {
    q: "How do I print?",
    a: "Tap “Print” on the review step. Strips are made at 300 DPI: the 2-cut and 6-cut layouts fit 4×6 photo paper, and the classic 4-cut strip is 2×6. You can also put two 2×6 strips on one 4×6 sheet and cut it down the middle.",
  },
  {
    q: "Can I use it as the photobooth at my party?",
    a: "Yes! Open Event mode, add your event name, hashtag, logo and an optional credit line, and open the link on a tablet or laptop. Each guest picks their own layout and template. The booth goes full screen, keeps the screen awake, and resets itself for the next guest after a minute of no activity.",
  },
  {
    q: "Does it work without internet?",
    a: "After you've opened the booth once with internet, it keeps working offline, which is handy at venues with weak Wi‑Fi. You can also add it to your home screen like an app.",
  },
  {
    q: "What if the camera doesn't work?",
    a: "Check that you allowed camera access (look for the camera icon in the address bar), that no other app is using the camera, and that the site is opened over https. If it still won't start, choose “Upload photos instead” and pick pictures from your gallery.",
  },
];
