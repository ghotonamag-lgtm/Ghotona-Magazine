import { useCallback, useEffect, useMemo, useState } from 'react';
import { EVENTS, FEED_ITEMS, STORIES } from './data/content';
import {
  CommentItem,
  CulturalEvent,
  FeedItem,
  NonAllTopic,
  SavedQuest,
  Screen,
  ThemeMode,
  Topic,
} from './types';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { FeedView } from './components/FeedView';
import { StoryViewer } from './components/StoryViewer';
import { ReadingDrawer } from './components/ReadingDrawer';
import { CommentsDrawer } from './components/CommentsDrawer';
import { DocumentaryModal } from './components/DocumentaryModal';
import { TopicsView } from './components/TopicsView';
import { SideQuestView } from './components/SideQuestView';
import { EventDetailModal } from './components/EventDetailModal';
import { SavedView } from './components/SavedView';
import { ProfileView } from './components/ProfileView';
import { SearchOverlay } from './components/SearchOverlay';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('ghotona_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [screen, setScreen] = useState<Screen>('feed');
  const [activeTopic, setActiveTopic] = useState<Topic>('all');
  const [activeFeedIndex, setActiveFeedIndex] = useState(0);
  const [focusFeedId, setFocusFeedId] = useState<string | null>(null);

  const [likedIds, setLikedIds] = useState<Set<string>>(
    () => new Set(readStored<string[]>('ghotona_liked', []))
  );
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(readStored<string[]>('ghotona_saved', []))
  );
  const [viewedStoryIds, setViewedStoryIds] = useState<Set<string>>(
    () => new Set(readStored<string[]>('ghotona_stories_viewed', []))
  );
  const [followedTopics, setFollowedTopics] = useState<Set<NonAllTopic>>(
    () => new Set(readStored<NonAllTopic[]>('ghotona_followed', ['music', 'film', 'poetry']))
  );
  const [savedQuests, setSavedQuests] = useState<SavedQuest[]>(() =>
    readStored<SavedQuest[]>('ghotona_quests', [])
  );
  const [readHistoryIds, setReadHistoryIds] = useState<string[]>(() =>
    readStored<string[]>('ghotona_history', [])
  );
  const [userComments, setUserComments] = useState<Record<string, CommentItem[]>>(() =>
    readStored<Record<string, CommentItem[]>>('ghotona_comments', {})
  );

  // Overlays & modals
  const [storyViewerIndex, setStoryViewerIndex] = useState<number | null>(null);
  const [readerItem, setReaderItem] = useState<FeedItem | null>(null);
  const [commentsItem, setCommentsItem] = useState<FeedItem | null>(null);
  const [docItem, setDocItem] = useState<FeedItem | null>(null);
  const [eventModal, setEventModal] = useState<CulturalEvent | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((cur) => (cur === message ? null : cur));
    }, 2400);
  }, []);

  // Sync theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ghotona_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Persist user data locally
  useEffect(() => {
    try {
      localStorage.setItem('ghotona_liked', JSON.stringify([...likedIds]));
      localStorage.setItem('ghotona_saved', JSON.stringify([...savedIds]));
      localStorage.setItem('ghotona_stories_viewed', JSON.stringify([...viewedStoryIds]));
      localStorage.setItem('ghotona_followed', JSON.stringify([...followedTopics]));
      localStorage.setItem('ghotona_quests', JSON.stringify(savedQuests));
      localStorage.setItem('ghotona_history', JSON.stringify(readHistoryIds));
      localStorage.setItem('ghotona_comments', JSON.stringify(userComments));
    } catch {
      // ignore storage errors
    }
  }, [
    likedIds,
    savedIds,
    viewedStoryIds,
    followedTopics,
    savedQuests,
    readHistoryIds,
    userComments,
  ]);

  const filteredFeed = useMemo(() => {
    if (activeTopic === 'all') return FEED_ITEMS;
    return FEED_ITEMS.filter((item) => item.topic === activeTopic);
  }, [activeTopic]);

  const commentCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of FEED_ITEMS) {
      map[item.id] = item.comments.length + (userComments[item.id]?.length ?? 0);
    }
    return map;
  }, [userComments]);

  const savedFeedItems = useMemo(
    () => FEED_ITEMS.filter((f) => savedIds.has(f.id)),
    [savedIds]
  );

  const readHistoryItems = useMemo(
    () =>
      readHistoryIds
        .map((id) => FEED_ITEMS.find((f) => f.id === id))
        .filter((item): item is FeedItem => Boolean(item)),
    [readHistoryIds]
  );

  const toggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast('Removed from Saved');
      } else {
        next.add(id);
        showToast('Saved to library');
      }
      return next;
    });
  };

  const toggleFollowTopic = (topic: NonAllTopic) => {
    setFollowedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topic)) next.delete(topic);
      else next.add(topic);
      return next;
    });
  };

  const markStoryViewed = useCallback((storyId: string) => {
    setViewedStoryIds((prev) => {
      if (prev.has(storyId)) return prev;
      const next = new Set(prev);
      next.add(storyId);
      return next;
    });
  }, []);

  const handleOpenReader = (item: FeedItem) => {
    setReaderItem(item);
    setReadHistoryIds((prev) => [item.id, ...prev.filter((id) => id !== item.id)].slice(0, 10));
  };

  const handleAddComment = (itemId: string, text: string) => {
    const newComment: CommentItem = {
      id: `u-${Date.now()}`,
      author: 'You',
      handle: '@reader.dhaka',
      text,
      time: 'now',
      likes: 0,
    };
    setUserComments((prev) => ({
      ...prev,
      [itemId]: [newComment, ...(prev[itemId] ?? [])],
    }));
    showToast('Note posted to adda');
  };

  const handleShare = (item: FeedItem) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(`${item.title} — Ghotona Magazine`).catch(() => {});
    }
    showToast(`Link copied · ${item.issueCode}`);
  };

  const handleSaveQuest = (event: CulturalEvent, moodNote?: string) => {
    setSavedQuests((prev) => {
      const exists = prev.some((q) => q.eventId === event.id);
      if (exists) {
        showToast('Already in Quest Log');
        return prev;
      }
      showToast(`Logged: ${event.name}`);
      return [
        {
          eventId: event.id,
          savedAt: new Date().toISOString(),
          completed: false,
          moodNote: moodNote ?? event.whyPick,
        },
        ...prev,
      ];
    });
  };

  const handleToggleQuestComplete = (eventId: string) => {
    setSavedQuests((prev) =>
      prev.map((q) => (q.eventId === eventId ? { ...q, completed: !q.completed } : q))
    );
  };

  const handleRemoveQuest = (eventId: string) => {
    setSavedQuests((prev) => prev.filter((q) => q.eventId !== eventId));
    showToast('Removed from Quest Log');
  };

  const openEventById = (eventId: string) => {
    const ev = EVENTS.find((e) => e.id === eventId);
    if (ev) setEventModal(ev);
  };

  const jumpToFeedItem = (item: FeedItem) => {
    setActiveTopic('all');
    setFocusFeedId(item.id);
    setScreen('feed');
  };

  return (
    /* Outer desktop stage displaying a tactile retro-futuristic Phone App Frame */
    <div className="retro-grid flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[var(--color-paper-inset)] transition-colors dark:bg-[#050507] sm:p-4">
      <div
        className="relative flex h-full w-full flex-col overflow-hidden bg-[var(--color-paper-warm)] text-[var(--color-paper-ink)] dark:bg-[var(--color-ink-void)] dark:text-[#f4f1ea] sm:h-[min(94dvh,860px)] sm:w-[402px] sm:rounded-[40px] sm:border-[8px] sm:border-[#1c1b22] sm:shadow-[0_28px_70px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,48,79,0.22)] dark:sm:border-[#1f1e27] dark:sm:shadow-[0_32px_90px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,48,79,0.35)]"
      >
        {/* Subtle Phone Top Status / Speaker Notch Strip (Desktop Preview) */}
        <div
          aria-hidden="true"
          className="hidden shrink-0 items-center justify-between bg-[var(--color-paper-card)] px-6 pb-1 pt-2.5 font-mono text-[10px] font-bold tracking-wider text-[var(--color-paper-ink)]/70 dark:bg-[var(--color-ink-deck)] dark:text-[#f4f1ea]/70 sm:flex"
        >
          <span>9:41</span>
          <span className="h-[18px] w-[78px] rounded-full bg-[#15151a] dark:bg-black" />
          <span>5G · 100%</span>
        </div>

        {/* Persistent Top Bar with Dark/Light Toggle */}
        <TopBar
          theme={theme}
          activeScreen={screen}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onOpenSearch={() => setSearchOpen(true)}
          onGoHome={() => {
            setActiveTopic('all');
            setScreen('feed');
          }}
        />

        {/* Phone Screen Content Area */}
        <main className="relative min-h-0 flex-1 overflow-hidden">
          {screen === 'feed' && (
            <FeedView
              items={filteredFeed}
              activeTopic={activeTopic}
              onSelectTopic={setActiveTopic}
              stories={STORIES}
              viewedStoryIds={viewedStoryIds}
              onOpenStory={setStoryViewerIndex}
              likedIds={likedIds}
              savedIds={savedIds}
              commentCounts={commentCounts}
              onToggleLike={toggleLike}
              onToggleSave={toggleSave}
              onOpenComments={setCommentsItem}
              onOpenReader={handleOpenReader}
              onOpenDocumentary={setDocItem}
              onOpenEvent={openEventById}
              onShare={handleShare}
              activeIndex={activeFeedIndex}
              onActiveIndexChange={setActiveFeedIndex}
              focusItemId={focusFeedId}
              onClearFocus={() => setFocusFeedId(null)}
            />
          )}

          {screen === 'topics' && (
            <TopicsView
              followedTopics={followedTopics}
              onToggleFollow={toggleFollowTopic}
              onOpenTopicFeed={(topic) => {
                setActiveTopic(topic);
                setScreen('feed');
              }}
            />
          )}

          {screen === 'sidequest' && (
            <SideQuestView
              events={EVENTS}
              savedQuests={savedQuests}
              onSaveQuest={handleSaveQuest}
              onToggleQuestComplete={handleToggleQuestComplete}
              onOpenEvent={setEventModal}
            />
          )}

          {screen === 'saved' && (
            <SavedView
              savedItems={savedFeedItems}
              savedQuests={savedQuests}
              onOpenReader={handleOpenReader}
              onRemoveSaved={toggleSave}
              onOpenEvent={setEventModal}
              onToggleQuestComplete={handleToggleQuestComplete}
              onRemoveQuest={handleRemoveQuest}
              onGoFeed={() => setScreen('feed')}
              onGoQuest={() => setScreen('sidequest')}
            />
          )}

          {screen === 'profile' && (
            <ProfileView
              theme={theme}
              onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              followedTopics={followedTopics}
              onToggleFollow={toggleFollowTopic}
              readHistory={readHistoryItems}
              savedQuests={savedQuests}
              likedCount={likedIds.size}
              savedCount={savedIds.size}
              onOpenReader={handleOpenReader}
            />
          )}
        </main>

        {/* Bottom 5-Tab Phone Navigation Bar */}
        <BottomNav
          activeScreen={screen}
          onChange={setScreen}
          savedCount={savedIds.size + savedQuests.length}
        />

        {/* Phone Bottom Home Indicator Pill (Desktop Frame) */}
        <div
          aria-hidden="true"
          className="hidden shrink-0 justify-center bg-[var(--color-paper-card)] pb-2 pt-0.5 dark:bg-[var(--color-ink-deck)] sm:flex"
        >
          <span className="h-[4px] w-28 rounded-full bg-[var(--color-paper-ink)]/25 dark:bg-white/25" />
        </div>

        {/* All Overlays & Modals Scoped Inside the Phone Screen */}
        {storyViewerIndex !== null && (
          <StoryViewer
            stories={STORIES}
            startIndex={storyViewerIndex}
            onClose={() => setStoryViewerIndex(null)}
            onMarkViewed={markStoryViewed}
          />
        )}

        <ReadingDrawer
          item={readerItem}
          liked={readerItem ? likedIds.has(readerItem.id) : false}
          saved={readerItem ? savedIds.has(readerItem.id) : false}
          onClose={() => setReaderItem(null)}
          onToggleLike={toggleLike}
          onToggleSave={toggleSave}
          onShare={handleShare}
          onOpenEvent={openEventById}
        />

        <CommentsDrawer
          item={commentsItem}
          comments={
            commentsItem
              ? [...(userComments[commentsItem.id] ?? []), ...commentsItem.comments]
              : []
          }
          onClose={() => setCommentsItem(null)}
          onAddComment={handleAddComment}
        />

        <DocumentaryModal item={docItem} onClose={() => setDocItem(null)} />

        <EventDetailModal
          event={eventModal}
          savedQuest={eventModal ? savedQuests.find((q) => q.eventId === eventModal.id) : undefined}
          onClose={() => setEventModal(null)}
          onSaveQuest={(ev) => handleSaveQuest(ev)}
          onToggleComplete={handleToggleQuestComplete}
          onOpenRelatedStory={(feedId) => {
            const item = FEED_ITEMS.find((f) => f.id === feedId);
            if (item) handleOpenReader(item);
          }}
        />

        <SearchOverlay
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onOpenFeedItem={jumpToFeedItem}
          onOpenEvent={setEventModal}
          onSelectTopic={(topic) => {
            setActiveTopic(topic);
            setScreen('feed');
          }}
        />

        {/* Toast Inside Phone Frame */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute bottom-20 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-sm border border-[var(--color-paper-ink)] bg-[var(--color-paper-ink)] px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-white shadow-lg dark:border-white/30 dark:bg-[var(--color-signal)]"
          >
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
