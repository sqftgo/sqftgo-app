import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { handleClientError } from "@/lib/handle-client-error";
import React, { memo, useCallback, useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  Button,
  Chip,
  ChatThread,
  HeroStats,
  SearchField,
  Composer,
  SegmentedControl,
  StatusBadge,
  TextField,
  toast,
  type BadgeTone,
} from "@/components/ds";
import { DealerHeader, useDealerData } from "@/features/dealer/DealerHeader";
import { appAlert } from "@/components/ui/app-alert";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Archive,
  Inbox,
  Mail,
  MessageSquare,
  Phone,
} from "@/components/ui/icons";
import {
  ModalSheet,
  ModalSheetCloseButton,
  ModalSheetHeader,
} from "@/components/ui/modal-sheet";
import { useApp } from "@/context/AppContext";
import type { Inquiry, InquiryStatus, MessageThread } from "@/data/types";
import { formatRelativeTime, initialsFromName } from "@/lib/format";
import { ownedPropertyIds, ownsInquiry } from "@/lib/ownership";
import { INQUIRY_STATUS_LABEL } from "@/lib/status-labels";
import { colors, radius, shadow, spacing, type } from "@/theme/tokens";

type MainTab = "leads" | "messages";
type LeadFilter = "inbox" | "archived";

const INQUIRY_TONE: Record<InquiryStatus, BadgeTone> = {
  new: "accent",
  read: "neutral",
  archived: "neutral",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const leadKey = (item: { id: string }) => item.id;

function ListGap() {
  return <View style={styles.listGap} />;
}

const LeadRow = memo(function LeadRow({
  item,
  showActions,
  onOpen,
  onReply,
  onArchive,
}: {
  item: Inquiry;
  showActions: boolean;
  onOpen: () => void;
  onReply: () => void;
  onArchive: () => void;
}) {
  const name = item.buyerName || item.buyerEmail;
  return (
    <Pressable
      onPress={onOpen}
      accessibilityHint={item.status === "new" ? "Marks this lead as read" : undefined}
      style={[styles.card, item.status === "new" && styles.cardNew]}
    >
      <View style={styles.leadTop}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initialsFromName(name) || "?"}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.meta} numberOfLines={2}>
            {item.propertyTitle}
            {item.createdAt ? ` · ${formatRelativeTime(item.createdAt)}` : ""}
          </Text>
        </View>
        <StatusBadge label={INQUIRY_STATUS_LABEL[item.status]} tone={INQUIRY_TONE[item.status]} />
      </View>
      <View style={styles.bubble}>
        <Text style={styles.bubbleText} numberOfLines={4}>
          {item.message}
        </Text>
      </View>
      {item.replyMessage ? (
        <Text style={styles.reply} numberOfLines={2}>
          You replied: {item.replyMessage}
        </Text>
      ) : null}
      {showActions ? (
        <View style={styles.actions}>
          <Pressable style={styles.actionLink} onPress={onReply} accessibilityRole="button">
            <MessageSquare size={16} color={colors.accent} />
            <Text style={styles.actionLinkText}>Reply</Text>
          </Pressable>
          {item.buyerPhone ? (
            <Pressable
              style={styles.actionLink}
              onPress={() => void Linking.openURL(`tel:${item.buyerPhone}`)}
              accessibilityRole="button"
            >
              <Phone size={16} color={colors.inkSecondary} />
              <Text style={styles.actionLinkMuted}>Call</Text>
            </Pressable>
          ) : null}
          {item.buyerEmail ? (
            <Pressable
              style={styles.actionLink}
              onPress={() =>
                void Linking.openURL(
                  `mailto:${item.buyerEmail}?subject=${encodeURIComponent(`Re: ${item.propertyTitle}`)}`,
                )
              }
              accessibilityRole="button"
            >
              <Mail size={16} color={colors.inkSecondary} />
              <Text style={styles.actionLinkMuted}>Email</Text>
            </Pressable>
          ) : null}
          <Pressable style={styles.actionLink} onPress={onArchive} accessibilityRole="button">
            <Archive size={16} color={colors.inkSecondary} />
            <Text style={styles.actionLinkMuted}>Archive</Text>
          </Pressable>
        </View>
      ) : null}
    </Pressable>
  );
});

const ThreadRow = memo(function ThreadRow({
  item,
  onPress,
}: {
  item: MessageThread;
  onPress: () => void;
}) {
  const name = item.buyerName || item.buyerEmail;
  const unread = (item.unreadCount ?? 0) > 0;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Conversation with ${name}${unread ? ", unread" : ""}`}
      style={({ pressed }) => [styles.threadRow, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initialsFromName(name) || "?"}</Text>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={styles.cardTop}>
          <Text style={[styles.cardTitle, unread && { fontFamily: "Inter_700Bold" }]} numberOfLines={1}>
            {name}
          </Text>
          {item.lastMessageAt ? (
            <Text style={styles.time}>{formatRelativeTime(item.lastMessageAt)}</Text>
          ) : null}
        </View>
        {item.propertyTitle ? (
          <Text style={styles.meta} numberOfLines={1}>
            {item.propertyTitle}
          </Text>
        ) : null}
        {item.lastMessage ? (
          <View style={styles.bubble}>
            <Text style={[styles.bubbleText, unread && { color: colors.ink }]} numberOfLines={2}>
              {item.lastMessage}
            </Text>
          </View>
        ) : null}
      </View>
      {unread ? <View style={styles.unreadDot} accessibilityElementsHidden /> : null}
    </Pressable>
  );
});

export default function DealerInquiriesScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const {
    inquiries,
    userEmail,
    profile,
    properties,
    replyInquiry,
    archiveInquiry,
    markInquiryRead,
    markAllInquiriesRead,
    messageThreads,
    createMessageThread,
    sendThreadMessage,
    messagesByThread,
    loadThreadMessages,
  } = useApp();

  const [mainTab, setMainTab] = useState<MainTab>(
    params.tab === "messages" ? "messages" : "leads",
  );
  const [filter, setFilter] = useState<LeadFilter>("inbox");
  const [search, setSearch] = useState("");
  const [threadSearch, setThreadSearch] = useState("");
  const router = useRouter();
  const visitCount = useDealerData().visits.length;
  const [replyTarget, setReplyTarget] = useState<Inquiry | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeEmail, setComposeEmail] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [composeBusy, setComposeBusy] = useState(false);
  const [markAllBusy, setMarkAllBusy] = useState(false);
  const [activeThread, setActiveThread] = useState<MessageThread | null>(null);

  const ownedIds = useMemo(
    () =>
      ownedPropertyIds(properties, { userId: profile?.id, email: userEmail }),
    [properties, profile?.id, userEmail],
  );
  const mine = useMemo(
    () =>
      inquiries.filter((i) =>
        ownsInquiry(i, { email: userEmail, ownedPropertyIds: ownedIds }),
      ),
    [inquiries, userEmail, ownedIds],
  );
  const leads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mine.filter((i) => {
      const inBucket =
        filter === "archived" ? i.status === "archived" : i.status !== "archived";
      if (!inBucket) return false;
      if (!q) return true;
      return (
        i.buyerName.toLowerCase().includes(q) ||
        i.buyerEmail.toLowerCase().includes(q) ||
        i.propertyTitle.toLowerCase().includes(q) ||
        i.message.toLowerCase().includes(q)
      );
    });
  }, [mine, filter, search]);
  const newCount = mine.filter((i) => i.status === "new").length;
  const threads = useMemo(() => {
    const q = threadSearch.trim().toLowerCase();
    if (!q) return messageThreads;
    return messageThreads.filter((t) =>
      [t.buyerName, t.buyerEmail, t.propertyTitle, t.lastMessage].some((v) => v?.toLowerCase().includes(q)),
    );
  }, [messageThreads, threadSearch]);
  const unreadThreads = messageThreads.filter(
    (t) => (t.unreadCount ?? 0) > 0,
  ).length;

  const handleReply = async () => {
    if (!replyTarget || !replyText.trim()) return;
    const inquiry = replyTarget;
    const text = replyText.trim();
    setReplyTarget(null);
    setReplyText("");
    setMainTab("messages");
    setReplyBusy(true);
    const result = await replyInquiry(inquiry.id, text);
    setReplyBusy(false);
    if (!result.ok) {
      handleClientError(result.message ?? "Check your connection and try again.", {
        title: "Couldn't send reply",
      });
      setReplyTarget(inquiry);
      setReplyText(text);
      setMainTab("leads");
    }
  };

  const composeEmailError =
    composeEmail.trim() && !EMAIL_RE.test(composeEmail.trim())
      ? "Enter a valid email"
      : null;

  const handleCompose = async () => {
    if (!EMAIL_RE.test(composeEmail.trim()) || !composeBody.trim()) return;
    setComposeBusy(true);
    const thread = await createMessageThread({
      buyerEmail: composeEmail.trim(),
      body: composeBody.trim(),
    });
    setComposeBusy(false);
    if (!thread) {
      handleClientError("Check the email address and your connection, then try again.", {
        title: "Couldn't send message",
      });
      return;
    }
    setComposeOpen(false);
    setComposeEmail("");
    setComposeBody("");
    void openThread(thread);
  };

  const handleThreadSend = async (body: string) => {
    if (!activeThread) return false;
    const sent = await sendThreadMessage(activeThread.id, body);
    if (!sent) handleClientError("Check your connection and try again.", { title: "Message not sent" });
    return Boolean(sent);
  };

  const openThread = useCallback(async (thread: MessageThread) => {
    setActiveThread(thread);
    await loadThreadMessages(thread.id);
  }, [loadThreadMessages]);

  const confirmArchive = useCallback(
    (item: Inquiry) =>
      appAlert("Archive this lead?", "You can still find it under Archived.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Archive",
          onPress: () => {
            void (async () => {
              const result = await archiveInquiry(item.id);
              if (!result.ok) {
                handleClientError(result.message ?? "Please try again.", { title: "Couldn't archive" });
                return;
              }
              toast("Lead archived");
            })();
          },
        },
      ]),
    [archiveInquiry],
  );

  const handleMarkRead = useCallback(async (item: Inquiry) => {
    if (item.status !== "new") return;
    const result = await markInquiryRead(item.id);
    if (!result.ok) {
      handleClientError(result.message ?? "Please try again.", { title: "Couldn't update" });
    }
  }, [markInquiryRead]);

  const handleMarkAllLeadsRead = async () => {
    if (!newCount) return;
    setMarkAllBusy(true);
    const result = await markAllInquiriesRead();
    setMarkAllBusy(false);
    if (!result.ok) {
      handleClientError(result.message ?? "Please try again.", { title: "Couldn't update" });
      return;
    }
    toast("All leads marked as read");
  };

  const heroItems = useMemo(
    () => [
      { label: "Inquiries", value: mine.length, onPress: () => setMainTab("leads") },
      { label: "New leads", value: newCount, onPress: () => setMainTab("leads") },
      { label: "Site visits", value: visitCount, onPress: () => router.push("/manage-visits" as Href) },
    ],
    [mine.length, newCount, visitCount, router],
  );

  const segments = useMemo(
    () => [
      { value: "leads" as const, label: `Inquiries ${mine.length}` },
      { value: "messages" as const, label: "Messages", count: unreadThreads || undefined },
    ],
    [mine.length, unreadThreads],
  );

  const onReplyPress = useCallback((item: Inquiry) => {
    void handleMarkRead(item);
    setReplyTarget(item);
    setReplyText("");
  }, [handleMarkRead]);

  const renderLead = useCallback(
    ({ item }: { item: Inquiry }) => (
      <LeadRow
        item={item}
        showActions={filter === "inbox"}
        onOpen={() => void handleMarkRead(item)}
        onReply={() => onReplyPress(item)}
        onArchive={() => confirmArchive(item)}
      />
    ),
    [filter, onReplyPress, handleMarkRead, confirmArchive],
  );

  const renderThread = useCallback(
    ({ item }: { item: MessageThread }) => (
      <ThreadRow item={item} onPress={() => void openThread(item)} />
    ),
    [openThread],
  );

  const listProps = {
    showsVerticalScrollIndicator: false,
    contentContainerStyle: styles.list,
    initialNumToRender: 6,
    maxToRenderPerBatch: 6,
    windowSize: 5,
    removeClippedSubviews: true,
    ItemSeparatorComponent: ListGap,
  } as const;

  return (
    <View style={styles.root}>
      <View style={styles.headerWrap}>
        <DealerHeader title="Inbox" subtitle="Inquiries and messages">
          <HeroStats items={heroItems} />
        </DealerHeader>
        <View style={styles.header}>
          <SegmentedControl<MainTab>
            segments={segments}
            value={mainTab}
            onChange={setMainTab}
          />
          {mainTab === "leads" ? (
            <View style={styles.leadTools}>
              <Text style={styles.searchLabel}>Search leads</Text>
              <SearchField
                value={search}
                onChangeText={setSearch}
                placeholder="Buyer, listing, or message"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <View style={styles.filters}>
                <Chip label="Inbox" selected={filter === "inbox"} onPress={() => setFilter("inbox")} />
                <Chip label="Archived" selected={filter === "archived"} onPress={() => setFilter("archived")} />
                {newCount > 0 ? (
                  <Chip
                    label={markAllBusy ? "Updating…" : "Mark all read"}
                    selected={false}
                    onPress={() => void handleMarkAllLeadsRead()}
                  />
                ) : null}
              </View>
            </View>
          ) : (
            <View style={styles.leadTools}>
              <Text style={styles.searchLabel}>Search conversations</Text>
              <SearchField
                value={threadSearch}
                onChangeText={setThreadSearch}
                placeholder="Search conversations"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          )}
        </View>
      </View>

      {mainTab === "leads" ? (
        <FlatList
          data={leads}
          keyExtractor={leadKey}
          {...listProps}
          ListEmptyComponent={
            <EmptyState
              icon={Inbox}
              title={filter === "archived" ? "No archived leads" : "No leads yet"}
              message={
                filter === "archived"
                  ? "Leads you archive are kept here."
                  : "When buyers ask about your active listings, their messages land here."
              }
            />
          }
          renderItem={renderLead}
        />
      ) : (
        <FlatList
          data={threads}
          keyExtractor={leadKey}
          {...listProps}
          ListFooterComponent={
            messageThreads.length > 0 ? (
              <Button label="Compose message" size="lg" fullWidth onPress={() => setComposeOpen(true)} />
            ) : undefined
          }
          ListEmptyComponent={
            <EmptyState
              icon={MessageSquare}
              title="No conversations yet"
              message="Reply to a lead, or start a conversation with a buyer's email."
              actionLabel="New message"
              onAction={() => setComposeOpen(true)}
            />
          }
          renderItem={renderThread}
        />
      )}

      <ModalSheet
        visible={!!replyTarget}
        onClose={() => setReplyTarget(null)}
        avoidKeyboard
        maxHeight="80%"
      >
        <ModalSheetHeader
          title={`Reply to ${replyTarget?.buyerName || "buyer"}`}
          subtitle={replyTarget?.propertyTitle}
          onClose={() => setReplyTarget(null)}
        />
        <View style={styles.sheetBody}>
          {replyTarget ? (
            <Text style={styles.quote} numberOfLines={3}>
              “{replyTarget.message}”
            </Text>
          ) : null}
          <TextField
            value={replyText}
            onChangeText={setReplyText}
            placeholder="Write your reply"
            multiline
            autoFocus
            hint="The buyer sees this in their messages, and the conversation moves to Messages."
          />
          <Button
            label="Send reply"
            onPress={() => void handleReply()}
            loading={replyBusy}
            disabled={!replyText.trim()}
            fullWidth
          />
        </View>
      </ModalSheet>

      <ModalSheet
        visible={composeOpen}
        onClose={() => setComposeOpen(false)}
        avoidKeyboard
        maxHeight="85%"
      >
        <ModalSheetHeader
          title="New message"
          onClose={() => setComposeOpen(false)}
        />
        <View style={styles.sheetBody}>
          <TextField
            label="Buyer email"
            value={composeEmail}
            onChangeText={setComposeEmail}
            placeholder="name@example.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            error={composeEmailError}
          />
          <TextField
            label="Message"
            value={composeBody}
            onChangeText={setComposeBody}
            placeholder="Write your message"
            multiline
          />
          <Button
            label="Send"
            onPress={() => void handleCompose()}
            loading={composeBusy}
            disabled={
              !EMAIL_RE.test(composeEmail.trim()) || !composeBody.trim()
            }
            fullWidth
          />
        </View>
      </ModalSheet>

      <Modal
        visible={!!activeThread}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setActiveThread(null)}
      >
        <SafeAreaView edges={["top", "bottom"]} style={styles.root}>
          <View style={styles.threadHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.threadTitle} numberOfLines={1}>
                {activeThread?.buyerName || activeThread?.buyerEmail}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {activeThread?.propertyTitle || activeThread?.buyerEmail}
              </Text>
            </View>
            <ModalSheetCloseButton onClose={() => setActiveThread(null)} />
          </View>
          <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
            <ChatThread
              messages={
                activeThread ? (messagesByThread[activeThread.id] ?? []) : []
              }
              mine="broker"
            />
            <Composer onSend={handleThreadSend} placeholder="Reply to buyer" />
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  headerWrap: { gap: spacing.lg },
  header: { paddingHorizontal: spacing.xl, gap: spacing.md },
  searchLabel: { ...type.labelM, color: colors.inkSecondary },
  leadTop: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md },
  bubble: {
    marginTop: spacing.sm,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  bubbleText: { ...type.body, color: colors.inkSecondary },
  leadTools: { gap: spacing.sm, paddingBottom: spacing.xs },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  list: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing["3xl"],
    flexGrow: 1,
  },
  listGap: { height: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.xs,
    boxShadow: shadow.card,
  },
  cardNew: { borderColor: colors.accentBorder },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  cardTitle: { ...type.emphasis, color: colors.ink, flex: 1 },
  meta: { ...type.caption, color: colors.inkMuted },
  body: { ...type.body, color: colors.inkSecondary, marginTop: spacing.xs },
  reply: { ...type.caption, color: colors.success, marginTop: spacing.xs },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.md,
  },
  actionLink: { flexDirection: "row", alignItems: "center", gap: 6 },
  actionLinkText: { ...type.labelM, color: colors.accent },
  actionLinkMuted: { ...type.labelM, color: colors.inkSecondary },
  threadRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    ...type.label,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    color: colors.onPrimary,
  },
  time: { ...type.caption, color: colors.inkMuted },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
    marginTop: spacing.sm,
  },
  sheetBody: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  quote: { ...type.body, color: colors.inkSecondary, fontStyle: "italic" },
  threadHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  threadTitle: { ...type.heading, color: colors.ink },
});
