import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth, useUi } from '@/context';
import {
  createSession,
  getMatchingOptions,
  getRecipients,
  parseIntent,
} from '@/services';
import { setRecipients, useAppDispatch, useAppSelector } from '@/store';
import type {
  GigiQuickReply,
  MatchingOptionsRes,
  Recipient,
  RootStackParamList,
} from '@/types';
import {
  buildSessionPayload,
  fmtBudgetShort,
  fmtDateVi,
  mapMatchingErrorMsg,
  validateBudgetRange,
} from '@/utils';

export type GigiChatStep =
  | 'idle'
  | 'recipient'
  | 'gender'
  | 'occasion'
  | 'budget'
  | 'interests'
  | 'results';

export interface GigiChatMsg {
  id: string;
  role: 'gigi' | 'user' | 'profile';
  text: string;
  profile?: Recipient;
}

export interface GigiCriteriaState {
  recipientId: number | null;
  recipientName: string;
  recipientBirth: string;
  relationship: string | null;
  relationshipLabel: string;
  occasionSlug: string | null;
  occasionText: string;
  budgetMin: number | null;
  budgetMax: number | null;
  meaningSlugs: string[];
  interestSlugs: string[];
  avoidSlugs: string[];
  avoidNotes: string;
  notes: string;
  gender?: string;
  tone?: string;
  closeness?: string;
  giftStyle?: string;
  relationshipStage?: string;
  conversationSummary?: string;
}

const EMPTY_OPTIONS: MatchingOptionsRes = {
  relationships: [],
  occasions: [],
  interests: [],
  meanings: [],
  genders: [],
  budgetPresets: [],
  starterPrompts: [],
};

const EMPTY_CRITERIA: GigiCriteriaState = {
  recipientId: null,
  recipientName: '',
  recipientBirth: '',
  relationship: null,
  relationshipLabel: '',
  occasionSlug: null,
  occasionText: '',
  budgetMin: null,
  budgetMax: null,
  meaningSlugs: [],
  interestSlugs: [],
  avoidSlugs: [],
  avoidNotes: '',
  notes: '',
};

export function normalizeGender(
  val?: string | null,
): 'male' | 'female' | undefined {
  const low = (val ?? '').trim().toLowerCase();
  if (low === 'male') {
    return 'male';
  }
  if (low === 'female') {
    return 'female';
  }
  return undefined;
}

function toggleList(list: string[], val: string): string[] {
  return list.includes(val) ? list.filter(x => x !== val) : [...list, val];
}

interface UseGigiChatParams {
  navigation: NativeStackNavigationProp<RootStackParamList, 'GigiChat'>;
  initialRecipientId?: number;
  initialPrompt?: string;
  resetKey?: number;
}

export function useGigiChat({
  navigation,
  initialRecipientId,
  initialPrompt,
  resetKey,
}: UseGigiChatParams) {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { requireAuth, openReport } = useUi();
  const recipients = useAppSelector(s => s.recipients.list);

  const [options, setOptions] = useState<MatchingOptionsRes>(EMPTY_OPTIONS);
  const [criteria, setCriteria] = useState<GigiCriteriaState>({
    ...EMPTY_CRITERIA,
    recipientId: initialRecipientId ?? null,
  });
  const [prompt, setPrompt] = useState(initialPrompt ?? '');
  const [messages, setMessages] = useState<GigiChatMsg[]>([]);
  const [chatStep, setChatStep] = useState<GigiChatStep>('idle');
  const [readyToRecommend, setReadyToRecommend] = useState(false);
  const [guideHint, setGuideHint] = useState('');
  const [composerPlaceholder, setComposerPlaceholder] = useState(
    'Nhắn GiGi (người nhận, dịp, ngân sách...)',
  );
  const [quickReplies, setQuickReplies] = useState<GigiQuickReply[]>([]);
  const [recipientSheetOpen, setRecipientSheetOpen] = useState(false);
  const [infoSheetOpen, setInfoSheetOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  const updateCriteria = useCallback((patch: Partial<GigiCriteriaState>) => {
    setCriteria(prev => ({ ...prev, ...patch }));
  }, []);

  const toggleSlug = useCallback(
    (
      key: 'interestSlugs' | 'meaningSlugs' | 'avoidSlugs',
      slug: string,
    ) => {
      setCriteria(prev => ({
        ...prev,
        [key]: toggleList(prev[key], slug),
      }));
    },
    [],
  );

  const resetChat = useCallback(() => {
    setCriteria({ ...EMPTY_CRITERIA });
    setPrompt('');
    setMessages([]);
    setChatStep('idle');
    setReadyToRecommend(false);
    setGuideHint('');
    setComposerPlaceholder('Nhắn GiGi (người nhận, dịp, ngân sách...)');
    setQuickReplies([]);
    setRecipientSheetOpen(false);
    setInfoSheetOpen(false);
    setEditMode(false);
    setErrMsg('');
  }, []);

  useEffect(() => {
    if (resetKey) {
      resetChat();
    }
  }, [resetKey, resetChat]);

  const labelMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const item of options.relationships) {
      map[item.value.toUpperCase()] = item.label;
    }
    for (const item of [
      ...options.occasions,
      ...options.interests,
      ...options.meanings,
    ]) {
      map[item.value.toLowerCase()] = item.label;
    }
    return map;
  }, [options]);

  const getRelLabel = useCallback(
    (code?: string | null) => {
      if (!code?.trim()) {
        return 'Người nhận';
      }
      return labelMap[code.trim().toUpperCase()] ?? code.trim();
    },
    [labelMap],
  );

  const getSlugLabel = useCallback(
    (slug?: string | null) => {
      if (!slug?.trim()) {
        return '';
      }
      return labelMap[slug.trim().toLowerCase()] ?? slug.trim();
    },
    [labelMap],
  );

  const targetLabel = criteria.recipientName.trim()
    ? criteria.recipientName.trim()
    : criteria.relationshipLabel ||
      (criteria.relationship ? getRelLabel(criteria.relationship) : '');
  const occasionLabel =
    criteria.occasionText ||
    (criteria.occasionSlug ? getSlugLabel(criteria.occasionSlug) : '');
  const budgetLabel = fmtBudgetShort(criteria.budgetMin, criteria.budgetMax);

  const capturedCount = useMemo(() => {
    let count = 0;
    if (targetLabel) {
      count += 1;
    }
    if (criteria.occasionSlug) {
      count += 1;
    }
    if (criteria.budgetMax !== null && criteria.budgetMax >= 50000) {
      count += 1;
    }
    if (criteria.interestSlugs.length > 0) {
      count += 1;
    }
    if (criteria.meaningSlugs.length > 0) {
      count += 1;
    }
    if (criteria.avoidNotes.trim() || criteria.avoidSlugs.length > 0) {
      count += 1;
    }
    return count;
  }, [targetLabel, criteria]);

  const welcomeText = useMemo(() => {
    const shortName = user?.fullName?.trim()
      ? ` ${user.fullName.trim().split(/\s+/).slice(-2).join(' ')}`
      : '';
    return `Chào${shortName}! Mời bạn chọn hồ sơ người nhận có sẵn để mình hiểu gu hơn, hoặc cứ chat bình thường nhé — bạn có muốn tạo hồ sơ mới không?`;
  }, [user?.fullName]);

  const applyRecipient = useCallback(
    (found: Recipient) => {
      const relCode = (found.relationship ?? 'FRIEND').trim().toUpperCase();
      const relOpt = options.relationships.find(
        item => item.value.toUpperCase() === relCode,
      );
      const needsGender =
        relOpt?.needsGender ?? (relCode !== 'MOTHER' && relCode !== 'FATHER');
      const resolvedGender =
        normalizeGender(found.gender) ??
        (relCode === 'MOTHER'
          ? 'female'
          : relCode === 'FATHER'
          ? 'male'
          : undefined);
      const hasBudget =
        typeof found.budgetMax === 'number' && found.budgetMax >= 50000;
      const hasInterests = Boolean(found.interestSlugs?.length);

      setCriteria(prev => ({
        ...prev,
        recipientId: found.id,
        recipientName: found.name,
        recipientBirth: found.birthday ? fmtDateVi(found.birthday) : '',
        relationship: relCode,
        relationshipLabel: relOpt?.label ?? getRelLabel(relCode),
        budgetMin:
          typeof found.budgetMin === 'number' && found.budgetMin >= 0
            ? found.budgetMin
            : null,
        budgetMax: hasBudget ? found.budgetMax ?? null : null,
        interestSlugs: hasInterests ? found.interestSlugs ?? [] : [],
        avoidSlugs: found.avoidSlugs?.length ? found.avoidSlugs : [],
        avoidNotes: found.avoidNotes ?? '',
        notes: found.notes ?? '',
        gender: resolvedGender,
      }));

      if (!resolvedGender && needsGender) {
        setChatStep('gender');
        setGuideHint('Người nhận là nam hay nữ?');
        setComposerPlaceholder('Chọn Nam / Nữ hoặc nhắn thêm...');
        setQuickReplies(
          options.genders.map(g => ({
            label: g.label,
            message: g.label,
            gender: normalizeGender(g.value),
          })),
        );
      } else {
        setChatStep('occasion');
        setGuideHint('Bạn định tặng nhân dịp nào?');
        setComposerPlaceholder('Nhắn dịp tặng quà (sinh nhật, kỷ niệm...)');
        setQuickReplies(
          options.occasions.slice(0, 5).map(o => ({
            label: o.label,
            message: `Nhân dịp ${o.label}`,
          })),
        );
      }

      setReadyToRecommend(hasBudget && hasInterests);
      setRecipientSheetOpen(false);
      setInfoSheetOpen(false);
      setEditMode(false);
      setMessages(prev => [
        ...prev,
        {
          id: `p-${found.id}-${Date.now()}`,
          role: 'profile',
          text: '',
          profile: found,
        },
      ]);
    },
    [options, getRelLabel],
  );

  useEffect(() => {
    let active = true;
    getMatchingOptions()
      .then(res => {
        if (active && res) {
          setOptions(res);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const refreshRecipients = useCallback(() => {
    if (!user) {
      return;
    }
    getRecipients()
      .then(list => {
        if (Array.isArray(list)) {
          dispatch(setRecipients(list));
        }
      })
      .catch(() => {});
  }, [user, dispatch]);

  useFocusEffect(
    useCallback(() => {
      refreshRecipients();
    }, [refreshRecipients]),
  );

  useEffect(() => {
    if (!initialRecipientId || recipients.length === 0) {
      return;
    }
    const found = recipients.find(r => r.id === initialRecipientId);
    if (found && criteria.recipientId !== found.id) {
      applyRecipient(found);
    }
  }, [initialRecipientId, recipients, criteria.recipientId, applyRecipient]);

  const handleOpenRecipients = useCallback(() => {
    if (!requireAuth('Đăng nhập để chọn hồ sơ người nhận có sẵn.')) {
      return;
    }
    refreshRecipients();
    setRecipientSheetOpen(true);
  }, [requireAuth, refreshRecipients]);

  const handleOpenInfo = useCallback((startEditing = false) => {
    setEditMode(startEditing);
    setInfoSheetOpen(true);
  }, []);

  const handleCreateRecipient = useCallback(() => {
    setRecipientSheetOpen(false);
    setInfoSheetOpen(false);
    if (!requireAuth('Đăng nhập để tạo hồ sơ người nhận mới.')) {
      return;
    }
    navigation.navigate('RecipientForm');
  }, [requireAuth, navigation]);

  const submitMatching = useCallback(async () => {
    const finalMin = criteria.budgetMin ?? 50000;
    const finalMax = criteria.budgetMax ?? 800000;
    const rangeErr = validateBudgetRange(finalMin, finalMax);
    if (rangeErr) {
      setErrMsg(rangeErr);
      return;
    }
    if (!user) {
      requireAuth('Đăng nhập để GiGi AI gợi ý quà từ hệ thống.');
      return;
    }
    setErrMsg('');
    setSubmitting(true);
    setInfoSheetOpen(false);
    try {
      const payload = buildSessionPayload({
        userId: user.id,
        recipientId: criteria.recipientId,
        recipientName: criteria.recipientName,
        relationship: criteria.relationship ?? 'FRIEND',
        occasionSlug: criteria.occasionSlug ?? 'sinh-nhat',
        meaningSlugs: criteria.meaningSlugs,
        interestSlugs: criteria.interestSlugs,
        avoidSlugs: criteria.avoidSlugs,
        avoidNotes: criteria.avoidNotes,
        notes: criteria.notes,
        gender: criteria.gender,
        tone: criteria.tone,
        closeness: criteria.closeness,
        giftStyle: criteria.giftStyle,
        relationshipStage: criteria.relationshipStage,
        conversationSummary: criteria.conversationSummary,
        budgetMin: finalMin,
        budgetMax: finalMax,
      });
      const session = await createSession(payload);
      navigation.navigate('GigiResults', {
        sessionId: session.id,
        initialSession: session,
      });
    } catch (err) {
      setErrMsg(mapMatchingErrorMsg(err));
    } finally {
      setSubmitting(false);
    }
  }, [criteria, user, requireAuth, navigation]);

  const handleSend = useCallback(
    async (customText?: string) => {
      const text = (customText ?? prompt).trim();
      if (!text) {
        return;
      }
      if (!user) {
        requireAuth('Đăng nhập để GiGi AI phân tích yêu cầu của bạn.');
        return;
      }
      const nextHistory = messages
        .filter(
          (m): m is GigiChatMsg & { role: 'user' | 'gigi' } =>
            m.role === 'user' || m.role === 'gigi',
        )
        .slice(-6)
        .map(m => ({ sender: m.role, text: m.text }));
      setMessages(prev => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text },
      ]);
      setPrompt('');
      setErrMsg('');
      setParsing(true);
      try {
        const res = await parseIntent(text, {
          userId: user.id,
          history: nextHistory,
          currentStep: chatStep !== 'idle' ? chatStep : undefined,
          currentCriteria: {
            recipientId: criteria.recipientId ?? undefined,
            recipientName: criteria.recipientName.trim() || undefined,
            relationship: criteria.relationship ?? undefined,
            gender: normalizeGender(criteria.gender),
            occasion: occasionLabel || undefined,
            budgetMin: criteria.budgetMin ?? undefined,
            budgetMax: criteria.budgetMax ?? undefined,
            interests: criteria.interestSlugs.map(getSlugLabel),
            meanings: criteria.meaningSlugs.map(getSlugLabel),
            avoidNotes: criteria.avoidNotes.trim() || undefined,
          },
        });
        const c = res.extractedCriteria;
        if (c) {
          setCriteria(prev => {
            const addedInt = c.interestSlugs ?? [];
            const removedInt = c.removeInterestSlugs ?? [];
            const nextInterests =
              addedInt.length > 0 || removedInt.length > 0
                ? (addedInt.length > 0 ? addedInt : prev.interestSlugs).filter(
                    slug => !removedInt.includes(slug),
                  )
                : prev.interestSlugs;
            const nextGender = normalizeGender(c.gender);
            return {
              ...prev,
              recipientId:
                typeof c.recipientId === 'number'
                  ? c.recipientId
                  : prev.recipientId,
              recipientName: c.recipientName || prev.recipientName,
              relationship: c.relationship
                ? c.relationship.toUpperCase()
                : prev.relationship,
              relationshipLabel: c.relationshipLabel || prev.relationshipLabel,
              occasionSlug: c.occasionSlug || prev.occasionSlug,
              occasionText:
                c.occasionLabel || c.occasion || prev.occasionText,
              budgetMin:
                typeof c.budgetMin === 'number' ? c.budgetMin : prev.budgetMin,
              budgetMax:
                typeof c.budgetMax === 'number' ? c.budgetMax : prev.budgetMax,
              meaningSlugs: c.meaningSlugs?.length
                ? c.meaningSlugs
                : prev.meaningSlugs,
              interestSlugs: nextInterests,
              avoidSlugs: c.avoidSlugs?.length ? c.avoidSlugs : prev.avoidSlugs,
              avoidNotes: c.avoidNotes || prev.avoidNotes,
              gender: nextGender ?? prev.gender,
              tone: c.tone ?? prev.tone,
              closeness: c.closeness ?? prev.closeness,
              giftStyle: c.giftStyle ?? prev.giftStyle,
              relationshipStage: c.relationshipStage ?? prev.relationshipStage,
              conversationSummary: c.contextSummary ?? prev.conversationSummary,
            };
          });
        }
        const reply = res.isGiftRelated
          ? res.replyMessage?.trim() ||
            'Mình đã ghi nhận thông tin rồi. Bạn chia sẻ thêm nhé để mình chọn quà chuẩn nhất.'
          : res.refusalMessage?.trim() ||
            'Mình chỉ hỗ trợ tư vấn chọn quà tặng. Bạn thử kể thêm về người nhận nhé.';
        setMessages(prev => [
          ...prev,
          { id: `g-${Date.now()}`, role: 'gigi', text: reply },
        ]);
        if (res.isGiftRelated) {
          const isReady = Boolean(res.readyToRecommend);
          setReadyToRecommend(isReady);
          setChatStep(
            isReady ? 'results' : ((res.nextStep as GigiChatStep) ?? chatStep),
          );
          setGuideHint(res.guideHint ?? '');
          setComposerPlaceholder(
            res.placeholder || 'Nhắn GiGi (người nhận, dịp, ngân sách...)',
          );
          setQuickReplies(
            Array.isArray(res.quickReplies) ? res.quickReplies : [],
          );
        }
      } catch (err) {
        setErrMsg(mapMatchingErrorMsg(err));
      } finally {
        setParsing(false);
      }
    },
    [prompt, user, requireAuth, messages, chatStep, criteria, occasionLabel, getSlugLabel],
  );

  const handleQuickReply = useCallback(
    (chip: GigiQuickReply) => {
      if (chip.action === 'recommend') {
        submitMatching();
        return;
      }
      if (
        typeof chip.budgetMin === 'number' &&
        typeof chip.budgetMax === 'number'
      ) {
        updateCriteria({
          budgetMin: chip.budgetMin,
          budgetMax: chip.budgetMax,
        });
      }
      if (chip.gender) {
        updateCriteria({ gender: chip.gender });
      }
      handleSend(chip.message || chip.label);
    },
    [submitMatching, updateCriteria, handleSend],
  );

  const displayedReplies: GigiQuickReply[] = useMemo(
    () =>
      chatStep === 'idle' && options.starterPrompts.length > 0
        ? options.starterPrompts.map(text => ({ label: text, message: text }))
        : quickReplies,
    [chatStep, options.starterPrompts, quickReplies],
  );

  const showRecommendCta =
    readyToRecommend ||
    chatStep === 'results' ||
    (chatStep !== 'gender' &&
      Boolean(targetLabel) &&
      criteria.budgetMax !== null &&
      criteria.budgetMax >= 50000);

  return {
    user,
    requireAuth,
    openReport,
    recipients,
    options,
    criteria,
    updateCriteria,
    toggleSlug,
    prompt,
    setPrompt,
    messages,
    guideHint,
    composerPlaceholder,
    displayedReplies,
    showRecommendCta,
    recipientSheetOpen,
    setRecipientSheetOpen,
    infoSheetOpen,
    setInfoSheetOpen,
    editMode,
    setEditMode,
    parsing,
    submitting,
    errMsg,
    targetLabel,
    occasionLabel,
    budgetLabel,
    capturedCount,
    welcomeText,
    getRelLabel,
    getSlugLabel,
    applyRecipient,
    handleOpenRecipients,
    handleOpenInfo,
    handleCreateRecipient,
    submitMatching,
    handleSend,
    handleQuickReply,
    resetChat,
  };
}
