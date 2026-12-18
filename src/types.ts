export type Screen = 'feed' | 'topics' | 'sidequest' | 'saved' | 'profile';

export type Topic = 'all' | 'music' | 'film' | 'books' | 'poetry' | 'art' | 'food';
export type NonAllTopic = Exclude<Topic, 'all'>;

export type CardType = 'longform' | 'carousel' | 'short-video' | 'documentary' | 'event-review';

export type ThemeMode = 'dark' | 'light';

export interface StoryFrame {
  id: string;
  image: string;
  headline: string;
  caption: string;
  credit: string;
  timestamp: string;
  topic: NonAllTopic;
}

export interface StoryItem {
  id: string;
  label: string;
  handle: string;
  avatar: string;
  topic: NonAllTopic;
  isNew: boolean;
  frames: StoryFrame[];
}

export interface CarouselSlide {
  image: string;
  caption: string;
  credit: string;
}

export interface VideoChapter {
  time: string;
  label: string;
  progress: number;
}

export interface CommentItem {
  id: string;
  author: string;
  handle: string;
  text: string;
  time: string;
  likes: number;
}

export interface EventReviewMeta {
  venue: string;
  date: string;
  score: string;
  highlight: string;
}

export interface FeedItem {
  id: string;
  issueCode: string;
  type: CardType;
  topic: NonAllTopic;
  title: string;
  excerpt: string;
  author: string;
  authorHandle: string;
  authorAvatar: string;
  publishedAt: string;
  durationLabel: string;
  img: string;
  hasEmbeddedText?: boolean;
  reviewMeta?: EventReviewMeta;
  slides?: CarouselSlide[];
  chapters?: VideoChapter[];
  body: string[];
  pullQuote?: string;
  likes: number;
  saves: number;
  shares: number;
  comments: CommentItem[];
  relatedEventId?: string;
}

export interface CulturalEvent {
  id: string;
  ticketCode: string;
  name: string;
  banglaName?: string;
  venue: string;
  area: string;
  date: string;
  dateBucket: 'today' | 'weekend' | 'week';
  time: string;
  price: number | null;
  topic: NonAllTopic;
  organizer: string;
  description: string;
  whyPick: string;
  image: string;
  ticketUrl: string;
  relatedFeedId?: string;
  mapX: number;
  mapY: number;
}

export interface SavedQuest {
  eventId: string;
  savedAt: string;
  completed: boolean;
  moodNote: string;
}
