import type { AspectRatio, NavSection, StudioType, TargetTool } from '../types/studio';

export const HERO_IMAGE = '/src/assets/images/hero_cinema_studio_1798014114011.jpg';

export interface StudioMeta {
  id: StudioType;
  navLabelBn: string;
  titleBn: string;
  subtitleEn: string;
  descriptionBn: string;
  image?: string;
  defaultDuration: number;
  defaultAspectRatio: AspectRatio;
  supportsLyrics: boolean;
  supportsCharacter: boolean;
  mediaHintBn: string;
  conceptPlaceholderBn: string;
  lyricsLabelBn: string;
  lyricsPlaceholderBn: string;
  stylePresets: string[];
}

export const STUDIO_MODULES: StudioMeta[] = [
  {
    id: 'music_video',
    navLabelBn: 'মিউজিক ভিডিও',
    titleBn: 'মিউজিক ভিডিও স্টুডিও',
    subtitleEn: 'Music Video Studio',
    descriptionBn: 'গানের কথা, সিঙ্গার টাইমিং, আলো ও ক্যামেরা ছন্দ মিলিয়ে সিনেম্যাটিক মিউজিক ভিডিওর সিন-বাই-সিন প্রম্পট তৈরি করুন।',
    image: '/src/assets/images/studio_music_video_1798014116756.jpg',
    defaultDuration: 45,
    defaultAspectRatio: '16:9',
    supportsLyrics: true,
    supportsCharacter: true,
    mediaHintBn: 'শিল্পীর ছবি, স্টেজ রেফারেন্স বা গানের অডিও ক্লিপ (সর্বোচ্চ ১০ এমবি)',
    conceptPlaceholderBn: 'যেমন: বৃষ্টির রাতে ঢাকার ছাদে একাকী গায়ক, উষ্ণ সোনালি আলো ও নীল রিম লাইটে আবেগময় পারফরম্যান্স...',
    lyricsLabelBn: 'গানের কথা (Lyrics)',
    lyricsPlaceholderBn: 'এখানে গানের প্রতিটি লাইন বা অন্তরা লিখুন...',
    stylePresets: [
      'Anamorphic stage haze, golden spotlight, electric blue backlight',
      'Rain-soaked rooftop cinema, shallow depth of field, warm tungsten reflections',
      'Minimalist luxury studio performance, high-contrast black velvet backdrop',
    ],
  },
  {
    id: 'cartoon_3d',
    navLabelBn: 'থ্রিডি কার্টুন',
    titleBn: 'থ্রিডি কার্টুন অ্যানিমেশন স্টুডিও',
    subtitleEn: '3D Cartoon Animation Studio',
    descriptionBn: 'ধারাবাহিক থ্রিডি চরিত্র, ভিজ্যুয়াল টেক্সচার ও গল্পের দৃশ্য অনুযায়ী অ্যানিমেশন ভিডিও প্রম্পট পরিকল্পনা করুন।',
    image: '/src/assets/images/studio_3d_cartoon_1798014115689.jpg',
    defaultDuration: 30,
    defaultAspectRatio: '16:9',
    supportsLyrics: true,
    supportsCharacter: true,
    mediaHintBn: 'ক্যারেক্টার রেফারেন্স স্কেচ, পরিবেশের ছবি বা ভয়েস ক্লিপ',
    conceptPlaceholderBn: 'যেমন: গ্রামের ছোট একটি ছেলে রাতের আকাশে হারানো লণ্ঠন খুঁজছে, বন্ধুত্ব ও অভিযানের উষ্ণ গল্প...',
    lyricsLabelBn: 'গল্পের সংলাপ বা ন্যারেশন',
    lyricsPlaceholderBn: 'প্রতিটি দৃশ্যের সংলাপ বা ভয়েসওভার স্ক্রিপ্ট লিখুন...',
    stylePresets: [
      'Stylized 3D animated cinema, handcrafted clay and wood textures, warm lantern glow',
      'Playful colorful adventure 3D rendering, soft subsurface scattering, sapphire sky',
      'Whimsical miniature diorama world, tilt-shift lens depth, theatrical lighting',
    ],
  },
  {
    id: 'short_drama',
    navLabelBn: 'শর্ট স্টোরি ও ড্রামা',
    titleBn: 'শর্ট স্টোরি ও ড্রামা স্টুডিও',
    subtitleEn: 'Short Story & Drama Studio',
    descriptionBn: 'আবেগময় নাটক, শর্ট ফিল্ম ও রিলস-ড্রামার সংলাপ, মুখভঙ্গি এবং ক্যামেরা ব্লকিংসহ সম্পূর্ণ স্ক্রিপ্ট প্রম্পট সাজান।',
    image: '/src/assets/images/studio_short_drama_1798014116589.jpg',
    defaultDuration: 40,
    defaultAspectRatio: '9:16',
    supportsLyrics: true,
    supportsCharacter: true,
    mediaHintBn: 'লোকেশন ছবি, অভিনয়শিল্পীর রেফারেন্স বা ব্যাকগ্রাউন্ড মিউজিক',
    conceptPlaceholderBn: 'যেমন: পুরনো বাড়ির বারান্দায় বহু বছর পর বাবা ও মেয়ের আবেগময় কথোপকথন, সন্ধ্যার নরম বৃষ্টি...',
    lyricsLabelBn: 'ড্রামার সংলাপ ও অ্যাকশন স্ক্রিপ্ট',
    lyricsPlaceholderBn: 'চরিত্রের নামসহ সংলাপ ও আবেগ লিখুন...',
    stylePresets: [
      'Leica 50mm documentary drama, warm brass lamp key light, deep navy evening sky',
      'Intimate South Asian heritage courtyard, natural rain reflections, slow dolly push-in',
      'Neo-noir urban night drama, subtle sodium streetlamps, restrained film grain',
    ],
  },
  {
    id: 'reference_analyzer',
    navLabelBn: 'রেফারেন্স বিশ্লেষক',
    titleBn: 'রেফারেন্স ভিডিও বিশ্লেষক',
    subtitleEn: 'Reference Video Analyzer',
    descriptionBn: 'রেফারেন্স ছবি, স্ক্রিনশট বা ছোট ভিডিও ক্লিপ বিশ্লেষণ করে আলো, লেন্স, রঙ ও ক্যামেরা মুভমেন্ট থেকে ব্যবহারযোগ্য প্রম্পট বের করুন।',
    defaultDuration: 20,
    defaultAspectRatio: '16:9',
    supportsLyrics: false,
    supportsCharacter: false,
    mediaHintBn: 'রেফারেন্স স্ক্রিনশট, ফ্রেম বা ভিডিও ক্লিপ (MP4/WebM/JPG/PNG)',
    conceptPlaceholderBn: 'কোন দৃশ্য বা স্টাইলটি অনুকরণ করতে চান তা সংক্ষেপে লিখুন...',
    lyricsLabelBn: 'অতিরিক্ত নোট',
    lyricsPlaceholderBn: 'কালার গ্রেডিং, পেসিং বা ক্যামেরা মুভমেন্ট সম্পর্কে বিশেষ নির্দেশনা...',
    stylePresets: [
      'High-contrast editorial realism, measured highlights, crisp lens optics',
      'Handheld documentary naturalism, organic motion blur, muted cinema tones',
    ],
  },
  {
    id: 'personal_face',
    navLabelBn: 'পার্সোনাল ফেস ভিডিও',
    titleBn: 'পার্সোনাল ফেস ভিডিও স্টুডিও',
    subtitleEn: 'Personal Face Video Studio',
    descriptionBn: 'প্রেজেন্টার, ক্রিয়েটর বা স্পোকসপার্সন ভিডিওর জন্য অভিব্যক্তি, ফ্রেমিং, আলো ও কনসিস্টেন্ট ফেস ডেসক্রিপশন তৈরি করুন।',
    defaultDuration: 30,
    defaultAspectRatio: '9:16',
    supportsLyrics: true,
    supportsCharacter: true,
    mediaHintBn: 'উপস্থাপকের রেফারেন্স ফটো, পোর্ট্রেট বা ভয়েস স্যাম্পল',
    conceptPlaceholderBn: 'যেমন: ডার্ক লাক্সারি স্টুডিওতে সরাসরি ক্যামেরার দিকে তাকিয়ে বাংলায় তথ্যবহুল উপস্থাপনা...',
    lyricsLabelBn: 'উপস্থাপনার স্ক্রিপ্ট (Spoken Script)',
    lyricsPlaceholderBn: 'উপস্থাপক ক্যামেরার সামনে যা বলবেন তা লিখুন...',
    stylePresets: [
      'Luxury podcast studio portrait, soft Rembrandt key light, electric blue edge fill',
      'Crisp executive talking-head framing, 85mm shallow bokeh, obsidian navy backdrop',
    ],
  },
  {
    id: 'educational',
    navLabelBn: 'এডুকেশনাল ভিডিও',
    titleBn: 'এডুকেশনাল ভিডিও স্টুডিও',
    subtitleEn: 'Educational Video Studio',
    descriptionBn: 'বিজ্ঞান, ইতিহাস, প্রযুক্তি বা টিউটোরিয়াল ভিডিওর জন্য স্পষ্ট ভিজ্যুয়াল মেটাফোর ও ধাপে ধাপে ব্যাখ্যামূলক প্রম্পট সাজান।',
    image: '/src/assets/images/studio_educational_1798014116592.jpg',
    defaultDuration: 60,
    defaultAspectRatio: '16:9',
    supportsLyrics: true,
    supportsCharacter: false,
    mediaHintBn: 'ডায়াগ্রাম, নোটের ছবি বা অডিও ভয়েসওভার',
    conceptPlaceholderBn: 'যেমন: সৌরজগতের গঠন বা আলোর প্রতিসরণ ধাপে ধাপে পরিষ্কার ভিজ্যুয়াল উদাহরণ দিয়ে বোঝানো...',
    lyricsLabelBn: 'ভয়েসওভার বা লেসন স্ক্রিপ্ট',
    lyricsPlaceholderBn: 'পাঠের মূল পয়েন্ট ও ধাপে ধাপে বর্ণনা লিখুন...',
    stylePresets: [
      'Clean dark editorial macro photography, brass instrument details, crisp light refraction',
      'Minimalist 3D technical explainer cutaway, matte slate studio surface, subtle rim lighting',
    ],
  },
];

export const STUDIO_MAP: Record<StudioType, StudioMeta> = Object.fromEntries(
  STUDIO_MODULES.map((m) => [m.id, m])
) as Record<StudioType, StudioMeta>;

export const AI_TOOLS: Array<{ id: TargetTool; descBn: string }> = [
  { id: 'PAVO AI', descBn: 'সাবজেক্ট কনসিস্টেন্সি ও ক্লিন ক্যামেরা প্রম্পট' },
  { id: 'Google Flow', descBn: 'ধারাবাহিক সিন ট্রানজিশন ও ডিরেক্টর প্রোজ' },
  { id: 'GenV', descBn: 'হাই-ডিটেল লাইটিং, রঙ ও মাইক্রো-অভিব্যক্তি' },
  { id: 'TAAFT AI', descBn: 'মডুলার ও টুল-অ্যাগনস্টিক সিনেম্যাটিক প্রম্পট' },
];

export const ASPECT_RATIOS: Array<{ id: AspectRatio; labelBn: string }> = [
  { id: '16:9', labelBn: '১৬:৯ ল্যান্ডস্কেপ (YouTube)' },
  { id: '9:16', labelBn: '৯:১৬ ভার্টিক্যাল (Reels/Shorts)' },
  { id: '1:1', labelBn: '১:১ স্কয়ার (Feed)' },
  { id: '4:5', labelBn: '৪:৫ পোর্ট্রেট (Social)' },
  { id: '21:9', labelBn: '২১:৯ সিনেমা ওয়াইডস্ক্রিন' },
];

export const NAV_ITEMS: Array<{ id: NavSection; labelBn: string; group: 'studio' | 'workspace' }> = [
  { id: 'home', labelBn: 'ড্যাশবোর্ড', group: 'studio' },
  { id: 'music_video', labelBn: '১. মিউজিক ভিডিও স্টুডিও', group: 'studio' },
  { id: 'cartoon_3d', labelBn: '২. থ্রিডি কার্টুন অ্যানিমেশন', group: 'studio' },
  { id: 'short_drama', labelBn: '৩. শর্ট স্টোরি ও ড্রামা', group: 'studio' },
  { id: 'reference_analyzer', labelBn: '৪. রেফারেন্স ভিডিও বিশ্লেষক', group: 'studio' },
  { id: 'personal_face', labelBn: '৫. পার্সোনাল ফেস ভিডিও', group: 'studio' },
  { id: 'educational', labelBn: '৬. এডুকেশনাল ভিডিও', group: 'studio' },
  { id: 'research', labelBn: '৭. ইন্টারনেট ও এআই রিসার্চ', group: 'workspace' },
  { id: 'projects', labelBn: '৮. আমার প্রজেক্টসমূহ', group: 'workspace' },
  { id: 'library', labelBn: '৯. প্রম্পট লাইব্রেরি', group: 'workspace' },
  { id: 'settings', labelBn: '১০. সেটিংস', group: 'workspace' },
];
