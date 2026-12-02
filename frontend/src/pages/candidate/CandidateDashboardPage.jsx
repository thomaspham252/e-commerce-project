import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  Award,
  Bell,
  Briefcase,
  Building2,
  ClipboardList,
  Calendar,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Cpu,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  Heart,
  HelpCircle,
  Inbox,
  Info,
  Languages,
  LayoutGrid,
  Mail,
  MapPin,
  MessageSquare,
  Paperclip,
  Pause,
  Play,
  Plus,
  PlusCircle,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  SquarePen,
  Trash2,
  Trophy,
  Upload,
  User,
  Users,
  Wallet,
  X,
  Zap
} from '../../components/Icon';
import { getAuthSession, getErrorMessage, updateAuthSession, openProtectedDocument } from '../../services/apiClient';
import { authService } from '../../services/authService';
import { useSavedJobs } from '../../context/SavedJobsContext';
import { useApplications } from '../../context/ApplicationsContext';
import { ApplicationHistoryContent } from './ApplicationHistoryPage';
import {
  getCandidateConversations,
  getCandidateMessages,
  sendCandidateMessage,
  markCandidateConversationRead,
  getOrCreateCandidateConversation,
  getCandidateTotalUnread,
  CANDIDATE_QUICK_QUESTIONS
} from '../../services/candidateMessagesService';
import {
  getSocket,
  joinConversationRoom,
  leaveConversationRoom,
  emitChatMessage,
  emitTypingStatus,
  onReceiveMessage,
  onUserTyping
} from '../../services/socketService';
import { uploadService } from '../../services/uploadService';
import { candidateService } from '../../services/candidateService';
import { FileUploadField } from '../../components/common/FileUploadField';
import { CandidateBenefitLimitModal } from '../../components/candidate/CandidateBenefitLimitModal';
import './CandidateDashboardPage.css';

export const CandidateDashboardPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { savedJobIds, toggleSaveJob, isJobSaved } = useSavedJobs();
  const { applications } = useApplications();

  // Xác định tab đang chọn: 'overview' | 'profile' | 'create-cv' | 'my-jobs' | 'invitations' | 'messages' | 'email' | 'notifications' | 'settings'
  const determineActiveTab = (pathname) => {
    if (pathname.includes('/lich-su-ung-tuyen')) return 'applications';
    if (pathname.includes('/ho-so')) return 'profile';
    if (pathname.includes('/tao-cv') || pathname.includes('/cv')) return 'create-cv';
    if (pathname.includes('/viec-lam')) return 'my-jobs';
    if (pathname.includes('/loi-moi')) return 'invitations';
    if (pathname.includes('/tin-nhan') || pathname.includes('/chat')) return 'messages';
    if (pathname.includes('/dang-ky-email') || pathname.includes('/email')) return 'email';
    if (pathname.includes('/thong-bao')) return 'notifications';
    if (pathname.includes('/cai-dat')) return 'settings';
    return 'overview';
  };

  const [activeTab, setActiveTab] = useState(() => determineActiveTab(location.pathname));
  const [passwordLoginEnabled, setPasswordLoginEnabled] = useState(
    () => getAuthSession()?.passwordLoginEnabled !== false,
  );
  const [passwordChange, setPasswordChange] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordNotice, setPasswordNotice] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setPasswordNotice('');
    if (passwordChange.newPassword !== passwordChange.confirmPassword) {
      setPasswordNotice('Mật khẩu xác nhận không khớp.');
      return;
    }

    setIsChangingPassword(true);
    try {
      const result = await authService.changePassword({
        currentPassword: passwordLoginEnabled ? passwordChange.currentPassword : undefined,
        newPassword: passwordChange.newPassword,
      });
      setPasswordNotice(result.message);
      setPasswordLoginEnabled(true);
      updateAuthSession({ passwordLoginEnabled: true });
      setPasswordChange({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      setPasswordNotice(getErrorMessage(error));
    } finally {
      setIsChangingPassword(false);
    }
  };

  useEffect(() => {
    setActiveTab(determineActiveTab(location.pathname));
  }, [location.pathname]);

  const changeTab = (tabKey, routePath) => {
    setActiveTab(tabKey);
    navigate(routePath);
  };

  // Dữ liệu hồ sơ người dùng lưu trong localStorage để luôn đồng bộ và nhất quán
  const [profile, setProfile] = useState(() => {
    const session = getAuthSession();
    const saved = localStorage.getItem('jobviet.candidateProfile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.email && session?.email && parsed.email.toLowerCase() === session.email.toLowerCase()) {
          return parsed;
        }
      } catch {
        // fallback
      }
    }
    return {
      fullName: session?.fullName || session?.name || 'Ứng viên',
      email: session?.email || '',
      phone: session?.phone || '',
      birthday: '',
      gender: '',
      address: '',
      personalLink: '',
      desiredLocation: '',
      experienceYears: '',
      currentLevel: '',
      workType: '',
      expectedSalary: '',
      coverLetter: '',
      cvFileName: '',
      cvLastUpdated: '',
      cvStatus: 'Fresher',
      completionRate: 0,
      isSearchable: true,
    };
  });

  const [cvDraft, setCvDraft] = useState(() => {
    try {
      const saved = localStorage.getItem('jobviet.candidateCvDraft');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [cvSectionEditing, setCvSectionEditing] = useState(null);
  const [cvSectionDraft, setCvSectionDraft] = useState('');
  const [cvPhoto, setCvPhoto] = useState(() => {
    try {
      const saved = localStorage.getItem('jobviet.candidateCvPhoto');
      const photo = saved ? JSON.parse(saved) : null;
      if (photo?.source === 'upload' && photo.uploadedUrl) {
        return { source: 'upload', uploadedUrl: photo.uploadedUrl };
      }
      return { source: 'avatar', uploadedUrl: '' };
    } catch {
      return { source: 'avatar', uploadedUrl: '' };
    }
  });
  const [isUploadingCvPhoto, setIsUploadingCvPhoto] = useState(false);

  // State riêng cho từng tab
  const [myJobsSubTab, setMyJobsSubTab] = useState('recent'); // 'applied' | 'saved' | 'recent'
  const [invitationsSubTab, setInvitationsSubTab] = useState('pending'); // 'pending' | 'accepted' | 'expired'

  // State Tin nhắn với Nhà tuyển dụng (Candidate Employer Chat)
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatSearch, setChatSearch] = useState('');
  const [chatFilter, setChatFilter] = useState('all'); // 'all' | 'unread'
  const [inputMessage, setInputMessage] = useState('');
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [totalUnreadChat, setTotalUnreadChat] = useState(0);
  const [showBenefitModal, setShowBenefitModal] = useState(false);
  const cardContainerRef = useRef(null);
  const quickQuestionsRef = useRef(null);
  const timelinePaneRef = useRef(null);

  const refreshConversations = async () => {
    const list = await getCandidateConversations({ search: chatSearch, filter: chatFilter });
    setConversations(list);
    const unread = await getCandidateTotalUnread();
    setTotalUnreadChat(unread);
    return list;
  };

  useEffect(() => {
    refreshConversations().then(async (list) => {
      const companyParam = searchParams.get('company');
      const companyIdParam = searchParams.get('companyId');
      const jobIdParam = searchParams.get('jobId');
      const jobParam = searchParams.get('jobTitle');
      if (companyParam || companyIdParam) {
        try {
          const targetConv = await getOrCreateCandidateConversation({
            companyId: companyIdParam ? parseInt(companyIdParam, 10) : undefined,
            jobId: jobIdParam ? parseInt(jobIdParam, 10) : undefined,
            companyName: companyParam || 'Doanh nghiệp tuyển dụng',
            jobTitle: jobParam || 'Vị trí tuyển dụng'
          });
          if (targetConv && targetConv.id) {
            setActiveConvId(targetConv.id);
          }
          const updated = await refreshConversations();
          setConversations(updated);
        } catch (err) {
          console.warn('Yêu cầu combo tiện ích để mở khóa liên hệ NTD:', err);
          setShowBenefitModal(true);
        }
      } else if (!activeConvId && list.length > 0) {
        setActiveConvId(list[0].id);
      }
    });
  }, [chatSearch, chatFilter, searchParams]);

  useEffect(() => {
    if (activeConvId) {
      getCandidateMessages(activeConvId).then((msgs) => {
        setChatMessages(msgs);
        markCandidateConversationRead(activeConvId).then(async () => {
          const unread = await getCandidateTotalUnread();
          setTotalUnreadChat(unread);
        });
      });
    }
  }, [activeConvId]);

  // Socket.io Realtime kết nối và lắng nghe tin nhắn phía Ứng viên
  useEffect(() => {
    if (activeTab !== 'messages') return;

    // Đảm bảo socket kết nối
    getSocket();

    if (activeConvId) {
      joinConversationRoom({
        conversationId: activeConvId,
        userId: 'candidate',
        role: 'candidate'
      });
    }

    const unsubMsg = onReceiveMessage(({ conversationId, message }) => {
      console.log('⚡ [Socket.io Candidate] Nhận tin nhắn mới:', conversationId, message);
      if (String(conversationId) === String(activeConvId)) {
        setChatMessages((prev) => {
          if (prev.some((m) => String(m.id) === String(message.id))) return prev;
          return [...prev, message];
        });
        markCandidateConversationRead(conversationId).catch(() => {});
      }
      refreshConversations().then(setConversations);
      getCandidateTotalUnread().then(setTotalUnreadChat);
    });

    return () => {
      if (activeConvId) {
        leaveConversationRoom({ conversationId: activeConvId, userId: 'candidate' });
      }
      unsubMsg();
    };
  }, [activeTab, activeConvId]);

  // Đảm bảo khi đổi tab hoặc URL, trang luôn giữ ở đầu trang, không bị giật xuống footer
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (cardContainerRef.current) {
      cardContainerRef.current.scrollTop = 0;
    }
  }, [location.pathname, activeTab]);

  // Cuộn NỘI BỘ trong timelinePaneRef, giữ nguyên scroll card và tuyệt đối không cuộn window
  useEffect(() => {
    if (activeTab === 'messages') {
      if (cardContainerRef.current) {
        cardContainerRef.current.scrollTop = 0;
      }
      if (timelinePaneRef.current) {
        timelinePaneRef.current.scrollTop = timelinePaneRef.current.scrollHeight;
      }
    }
  }, [chatMessages, activeConvId, activeTab]);

  const handleSelectConv = (e, id) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setActiveConvId(id);
    if (cardContainerRef.current) {
      cardContainerRef.current.scrollTop = 0;
    }
  };

  const handleSendMessageSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || !activeConvId || isSendingMsg) return;

    const textToSend = inputMessage.trim();
    setInputMessage('');
    setIsSendingMsg(true);

    try {
      const sentMsg = await sendCandidateMessage({ conversationId: activeConvId, content: textToSend });
      if (sentMsg) {
        setChatMessages((prev) => {
          if (prev.some((m) => String(m.id) === String(sentMsg.id))) return prev;
          return [...prev, sentMsg];
        });
        // Phát realtime tới Socket.io server
        emitChatMessage({
          conversationId: activeConvId,
          message: sentMsg
        });
      } else {
        const currentMsgs = await getCandidateMessages(activeConvId);
        setChatMessages(currentMsgs);
      }
      await refreshConversations();
    } catch (err) {
      console.error('Lỗi khi gửi tin nhắn:', err);
      const msg = err.response?.data?.message || err.message || '';
      if (err.response?.status === 403 || msg.includes('PACKAGE_REQUIRED')) {
        setShowBenefitModal(true);
      } else {
        alert('Không thể gửi tin nhắn: ' + msg);
      }
    } finally {
      setIsSendingMsg(false);
    }
  };

  const handleSendQuickQuestion = (questionText) => {
    setInputMessage(questionText);
  };

  // Tab Đăng ký email state
  const [registeredAlerts, setRegisteredAlerts] = useState([]);
  const [newKeyword, setNewKeyword] = useState('');
  const [newLocation, setNewLocation] = useState('TP Hồ Chí Minh');

  // Tab Cài đặt: Tìm kiếm công ty chặn
  const [blockedCompanies, setBlockedCompanies] = useState([]);
  const [companySearch, setCompanySearch] = useState('');

  // Modals & toast
  const [modalType, setModalType] = useState(null);
  const [modalForm, setModalForm] = useState(profile);
  const [isSavingBasicInfo, setIsSavingBasicInfo] = useState(false);
  const [isSavingGeneralInfo, setIsSavingGeneralInfo] = useState(false);
  const [isSavingCoverLetter, setIsSavingCoverLetter] = useState(false);
  const [isSavingSearchability, setIsSavingSearchability] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const fileInputRef = useRef(null);
  const chatAttachInputRef = useRef(null);
  const cvPhotoInputRef = useRef(null);

  // Đồng bộ hồ sơ và CV từ backend khi mở Dashboard
  useEffect(() => {
    let active = true;
    const fetchProfileAndCvs = async () => {
      try {
        const [profData, cvList] = await Promise.allSettled([
          candidateService.getProfile(),
          candidateService.getCvs(),
        ]);

        if (!active) return;

        let updatedFields = {};
        if (profData.status === 'fulfilled' && profData.value) {
          const p = profData.value;
          const currentSession = getAuthSession();
          updatedFields = {
            fullName: p.fullName || currentSession?.fullName || currentSession?.name || 'Ứng viên',
            email: p.email || currentSession?.email || '',
            phone: p.phone ?? '',
            birthday: p.dob ?? '',
            gender: p.gender ?? '',
            desiredLocation: p.address ?? '',
            avatarUrl: p.avatar ?? '',
            summary: p.summary ?? '',
            experienceYears: p.experienceYears ?? '',
            currentLevel: p.currentLevel ?? '',
            workType: p.workType ?? '',
            expectedSalary: p.expectedSalary ?? '',
            isSearchable: p.isSearchable ?? true,
          };
          if (p.fullName && p.fullName !== currentSession?.fullName) {
            updateAuthSession({
              fullName: p.fullName,
              avatar: p.avatar || currentSession?.avatar || '',
            });
          }
        }

        if (cvList.status === 'fulfilled' && Array.isArray(cvList.value) && cvList.value.length > 0) {
          const defaultCv = cvList.value.find((c) => c.isDefault) || cvList.value[0];
          updatedFields = {
            ...updatedFields,
            cvFileName: defaultCv.name,
            cvFileUrl: defaultCv.fileUrl,
            cvLastUpdated: defaultCv.updatedAt || new Date().toLocaleDateString('vi-VN'),
            completionRate: Math.max(profile.completionRate, 40),
          };
        }

        if (Object.keys(updatedFields).length > 0) {
          setProfile((prev) => {
            const next = { ...prev, ...updatedFields };
            localStorage.setItem('jobviet.candidateProfile', JSON.stringify(next));
            return next;
          });
        }
      } catch (err) {
        console.warn('Không thể đồng bộ hồ sơ ứng viên từ backend:', err);
      }
    };

    fetchProfileAndCvs();
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      showToast('Kích thước tệp vượt quá 15MB. Vui lòng chọn tệp nhỏ hơn.');
      return;
    }

    try {
      showToast('Đang tải tệp CV lên hệ thống...');
      const uploadRes = await uploadService.uploadFile(file);
      if (uploadRes?.url) {
        try {
          await candidateService.createCv({
            fileName: file.name,
            fileUrl: uploadRes.url,
            isDefault: true,
          });
        } catch (dbErr) {
          console.warn('Lưu CV vào backend thất bại:', dbErr);
        }

        const updated = {
          ...profile,
          cvFileName: file.name,
          cvFileUrl: uploadRes.url,
          cvLastUpdated: new Date().toLocaleDateString('vi-VN'),
          completionRate: Math.min(100, Math.max(profile.completionRate, 40)),
        };
        setProfile(updated);
        localStorage.setItem('jobviet.candidateProfile', JSON.stringify(updated));
        showToast(`Tải lên CV thành công: ${file.name}`);
      }
    } catch (err) {
      console.error('Lỗi khi tải CV:', err);
      showToast(err.message || 'Tải CV lên thất bại.');
    } finally {
      if (e.target) e.target.value = '';
    }
  };

  const handleChatFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      showToast('Đang tải tệp đính kèm tin nhắn...');
      const uploadRes = await uploadService.uploadFile(file);
      if (uploadRes?.url) {
        setInputMessage((prev) =>
          prev
            ? `${prev}\n[Tệp đính kèm: ${file.name}](${uploadRes.url})`
            : `[Tệp đính kèm: ${file.name}](${uploadRes.url})`
        );
        showToast(`Đã đính kèm tệp: ${file.name}`);
      }
    } catch (err) {
      console.error('Lỗi đính kèm tệp tin nhắn:', err);
      showToast(err.message || 'Đính kèm tệp thất bại.');
    } finally {
      if (e.target) e.target.value = '';
    }
  };

  const openModal = (type) => {
    setModalForm(profile);
    setModalType(type);
  };

  const closeModal = () => {
    setModalType(null);
  };

  const openCvSection = (section) => {
    setCvSectionEditing(section);
    setCvSectionDraft(cvDraft[section.id] || (
      section.id === 'intro' ? profile.summary || '' : ''
    ));
  };

  const saveCvSection = (event) => {
    event.preventDefault();
    if (!cvSectionEditing) return;
    const content = cvSectionDraft.trim();
    const updated = { ...cvDraft, [cvSectionEditing.id]: content };
    setCvDraft(updated);
    localStorage.setItem('jobviet.candidateCvDraft', JSON.stringify(updated));

    const filledSections = ['intro', 'education', 'experience', 'skills', 'languages', 'projects', 'certificates', 'awards']
      .filter((id) => (updated[id] || '').trim()).length;
    const completion = Math.min(100, 40 + filledSections * 7);
    const updatedProfile = { ...profile, completionRate: completion };
    setProfile(updatedProfile);
    localStorage.setItem('jobviet.candidateProfile', JSON.stringify(updatedProfile));
    setCvSectionEditing(null);
    setCvSectionDraft('');
    showToast(`Đã lưu mục ${cvSectionEditing.title}`);
  };

  const printCv = () => {
    setModalType('cv-preview');
  };

  const selectCvPhoto = (source) => {
    const updatedPhoto = { ...cvPhoto, source };
    setCvPhoto(updatedPhoto);
    localStorage.setItem('jobviet.candidateCvPhoto', JSON.stringify(updatedPhoto));
  };

  const handleCvPhotoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Vui lòng chọn tệp hình ảnh.');
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Ảnh CV tối đa 5MB. Vui lòng chọn ảnh nhỏ hơn.');
      event.target.value = '';
      return;
    }

    setIsUploadingCvPhoto(true);
    try {
      const uploaded = await uploadService.uploadImage(file);
      if (!uploaded?.url) throw new Error('Máy chủ không trả về đường dẫn ảnh.');
      const updatedPhoto = { source: 'upload', uploadedUrl: uploaded.url };
      setCvPhoto(updatedPhoto);
      localStorage.setItem('jobviet.candidateCvPhoto', JSON.stringify(updatedPhoto));
      showToast('Đã cập nhật ảnh cho CV.');
    } catch (error) {
      showToast(error?.response ? getErrorMessage(error) : error?.message || 'Không thể tải ảnh CV lên.');
    } finally {
      setIsUploadingCvPhoto(false);
      event.target.value = '';
    }
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    setIsSavingBasicInfo(true);
    try {
      const savedProfile = await candidateService.updateProfile({
        fullName: modalForm.fullName?.trim() || '',
        phone: modalForm.phone?.trim() || '',
        dob: modalForm.birthday || null,
        gender: modalForm.gender || '',
        address: modalForm.desiredLocation?.trim() || '',
        avatar: modalForm.avatarUrl?.trim() || '',
        summary: modalForm.summary?.trim() || '',
      });
      const updatedProfile = {
        ...modalForm,
        fullName: savedProfile.fullName || modalForm.fullName,
        phone: savedProfile.phone ?? modalForm.phone ?? '',
        birthday: savedProfile.dob || '',
        gender: savedProfile.gender ?? '',
        desiredLocation: savedProfile.address ?? modalForm.desiredLocation ?? '',
        avatarUrl: savedProfile.avatar ?? modalForm.avatarUrl ?? '',
        summary: savedProfile.summary ?? '',
      };
      setProfile(updatedProfile);
      localStorage.setItem('jobviet.candidateProfile', JSON.stringify(updatedProfile));
      updateAuthSession({
        fullName: updatedProfile.fullName,
        avatar: updatedProfile.avatarUrl || '',
      });
      closeModal();
      showToast('Cập nhật thông tin cơ bản thành công!');
    } catch (saveErr) {
      console.warn('Lưu hồ sơ vào backend thất bại:', saveErr);
      showToast(`Không thể lưu thông tin cơ bản: ${getErrorMessage(saveErr)}`);
    } finally {
      setIsSavingBasicInfo(false);
    }
  };

  const handleSaveCoverLetter = async (e) => {
    e.preventDefault();
    setIsSavingCoverLetter(true);
    try {
      // Lưu thư xin việc vào state và localStorage
      const updatedProfile = {
        ...profile,
        coverLetter: modalForm.coverLetter?.trim() || '',
      };
      setProfile(updatedProfile);
      localStorage.setItem('jobviet.candidateProfile', JSON.stringify(updatedProfile));
      closeModal();
      showToast('Cập nhật thư xin việc thành công!');
    } catch (err) {
      showToast('Không thể cập nhật thư xin việc.');
    } finally {
      setIsSavingCoverLetter(false);
    }
  };

  const handleSaveGeneralInfo = async (e) => {
    e.preventDefault();
    setIsSavingGeneralInfo(true);
    try {
      const savedProfile = await candidateService.updateProfile({
        experienceYears: modalForm.experienceYears?.trim() || '',
        currentLevel: modalForm.currentLevel?.trim() || '',
        workType: modalForm.workType?.trim() || '',
        expectedSalary: modalForm.expectedSalary?.trim() || '',
      });
      const updatedProfile = {
        ...profile,
        experienceYears: savedProfile.experienceYears ?? '',
        currentLevel: savedProfile.currentLevel ?? '',
        workType: savedProfile.workType ?? '',
        expectedSalary: savedProfile.expectedSalary ?? '',
      };
      setProfile(updatedProfile);
      localStorage.setItem('jobviet.candidateProfile', JSON.stringify(updatedProfile));
      closeModal();
      showToast('Cập nhật thông tin chung thành công!');
    } catch (error) {
      showToast(`Không thể lưu thông tin chung: ${getErrorMessage(error)}`);
    } finally {
      setIsSavingGeneralInfo(false);
    }
  };

  const handleSearchabilityToggle = async () => {
    const next = !profile.isSearchable;
    setIsSavingSearchability(true);
    try {
      const savedProfile = await candidateService.updateProfile({ isSearchable: next });
      const updatedProfile = {
        ...profile,
        isSearchable: savedProfile.isSearchable ?? next,
      };
      setProfile(updatedProfile);
      localStorage.setItem('jobviet.candidateProfile', JSON.stringify(updatedProfile));
      showToast(next ? 'Đã bật Cho phép tìm kiếm CV' : 'Đã tắt tìm kiếm CV');
    } catch (error) {
      console.error('Không thể cập nhật trạng thái tìm kiếm hồ sơ:', error);
      showToast(`Không thể cập nhật trạng thái tìm kiếm: ${getErrorMessage(error)}`);
    } finally {
      setIsSavingSearchability(false);
    }
  };

    // Danh sách việc làm đã xem gần đây
  const [recentViewedJobs] = useState(() => {
    try {
      const stored = localStorage.getItem('jobviet.recentJobs');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const cvSections = [
    { id: 'intro', title: 'Giới thiệu bản thân', bump: '↑ 5%', desc: 'Giới thiệu điểm mạnh và số năm kinh nghiệm của bạn' },
    { id: 'education', title: 'Học vấn', bump: '↑ 5%', desc: 'Chia sẻ trình độ học vấn của bạn' },
    { id: 'experience', title: 'Kinh nghiệm làm việc', bump: '↑ 30%', desc: 'Thể hiện những thông tin chi tiết về quá trình làm việc' },
    { id: 'skills', title: 'Kỹ năng', bump: '↑ 20%', desc: 'Liệt kê các kỹ năng chuyên môn của bạn' },
    { id: 'languages', title: 'Ngoại ngữ', bump: '↑ 10%', desc: 'Liệt kê các ngôn ngữ mà bạn biết' },
    { id: 'projects', title: 'Dự án nổi bật', bump: '↑ 5%', desc: 'Giới thiệu dự án nổi bật của bạn' },
    { id: 'certificates', title: 'Chứng chỉ', bump: '↑ 5%', desc: 'Bổ sung chứng chỉ liên quan đến kỹ năng của bạn' },
    { id: 'awards', title: 'Giải thưởng', bump: '↑ 5%', desc: 'Thể hiện giải thưởng hoặc thành tích mà bạn đạt được' },
  ];

  const avatarLetter = (profile.fullName || 'L').trim().charAt(0).toUpperCase();
  const accountAvatarUrl = profile.avatarUrl || getAuthSession()?.avatar || '';
  const cvPhotoUrl = cvPhoto.source === 'upload' ? cvPhoto.uploadedUrl : accountAvatarUrl;

  return (
    <div className="itv-dash-page">
      <div className="container itv-dash-container">
        {/* =========================================================
            CỘT TRÁI: SIDEBAR THÔNG TIN VÀ ĐIỀU HƯỚNG
            ========================================================= */}
        <aside className="itv-dash-sidebar">
          {/* Card trạng thái người dùng (Gọn gàng theo yêu cầu trước) */}
          <div className="itv-user-status-card">
            <div className="itv-status-greeting">
              <span className="itv-wave-hand">👋</span>
              <span className="itv-greeting-label">Xin chào</span>
            </div>
            <h3 className="itv-status-username" title={profile.fullName}>
              {profile.fullName}
            </h3>
          </div>

          {/* Card menu điều hướng */}
          <nav className="itv-sidebar-nav-card" aria-label="Điều hướng hồ sơ">
            <button
              type="button"
              className={`itv-nav-item ${activeTab === 'overview' ? 'is-active' : ''}`}
              onClick={() => changeTab('overview', '/ung-vien')}
            >
              <LayoutGrid size={18} className="itv-nav-icon" />
              <span>Tổng quan</span>
            </button>

            <button
              type="button"
              className={`itv-nav-item ${activeTab === 'profile' ? 'is-active' : ''}`}
              onClick={() => changeTab('profile', '/ung-vien/ho-so')}
            >
              <User size={18} className="itv-nav-icon" />
              <span>Hồ sơ của tôi</span>
            </button>

            <button
              type="button"
              className={`itv-nav-item ${activeTab === 'create-cv' ? 'is-active' : ''}`}
              onClick={() => changeTab('create-cv', '/ung-vien/tao-cv')}
            >
              <FileText size={18} className="itv-nav-icon" />
              <span>Tạo CV</span>
            </button>

            <button
              type="button"
              className={`itv-nav-item ${activeTab === 'my-jobs' ? 'is-active' : ''}`}
              onClick={() => changeTab('my-jobs', '/ung-vien/viec-lam')}
            >
              <Briefcase size={18} className="itv-nav-icon" />
              <span>Việc làm của tôi</span>
            </button>

            <button
              type="button"
              className={`itv-nav-item ${activeTab === 'applications' ? 'is-active' : ''}`}
              onClick={() => changeTab('applications', '/ung-vien/lich-su-ung-tuyen')}
            >
              <ClipboardList size={18} className="itv-nav-icon" />
              <span>Lịch sử ứng tuyển</span>
            </button>

            <button
              type="button"
              className={`itv-nav-item ${activeTab === 'invitations' ? 'is-active' : ''}`}
              onClick={() => changeTab('invitations', '/ung-vien/loi-moi')}
            >
              <Inbox size={18} className="itv-nav-icon" />
              <span>Lời mời công việc</span>
            </button>

            <button
              type="button"
              className={`itv-nav-item ${activeTab === 'messages' ? 'is-active' : ''}`}
              onClick={() => changeTab('messages', '/ung-vien/tin-nhan')}
            >
              <MessageSquare size={18} className="itv-nav-icon" />
              <div className="itv-nav-item-content">
                <span>Tin nhắn với NTD</span>
                {totalUnreadChat > 0 && <span className="itv-pill-count">{totalUnreadChat}</span>}
              </div>
            </button>

            <button
              type="button"
              className={`itv-nav-item ${activeTab === 'email' ? 'is-active' : ''}`}
              onClick={() => changeTab('email', '/ung-vien/dang-ky-email')}
            >
              <Mail size={18} className="itv-nav-icon" />
              <span>Đăng ký nhận email</span>
            </button>

            <button
              type="button"
              className={`itv-nav-item ${activeTab === 'notifications' ? 'is-active' : ''}`}
              onClick={() => changeTab('notifications', '/ung-vien/thong-bao')}
            >
              <Bell size={18} className="itv-nav-icon" />
              <span>Thông báo</span>
            </button>

            <button
              type="button"
              className={`itv-nav-item ${activeTab === 'settings' ? 'is-active' : ''}`}
              onClick={() => changeTab('settings', '/ung-vien/cai-dat')}
            >
              <Settings size={18} className="itv-nav-icon" />
              <span>Cài đặt</span>
            </button>
          </nav>
        </aside>

        {/* =========================================================
            CỘT PHẢI: HIỂN THỊ NỘI DUNG TỪNG TAB
            ========================================================= */}
        <main className="itv-dash-main">
          {/* TAB 1: TỔNG QUAN */}
          {activeTab === 'overview' && (
            <>
              <section className="itv-dash-card itv-profile-header-card">
                <div className="itv-profile-head-left">
                  <div
                    className="itv-dash-avatar-circle"
                    onClick={() => openModal('basic')}
                    style={{ cursor: 'pointer' }}
                    title="Bấm để đổi ảnh đại diện"
                  >
                    {profile.avatarUrl ? (
                      <img src={profile.avatarUrl} alt={profile.fullName} />
                    ) : (
                      <span>{avatarLetter}</span>
                    )}
                  </div>
                  <div className="itv-dash-user-meta">
                    <h2 className="itv-dash-fullname">{profile.fullName}</h2>
                    <div className="itv-dash-email-row">
                      <Mail size={15} />
                      <span>{profile.email}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="itv-update-profile-btn"
                  onClick={() => changeTab('profile', '/ung-vien/ho-so')}
                >
                  <span>Cập nhật hồ sơ</span>
                  <ChevronRight size={16} />
                </button>
              </section>

              <section className="itv-dash-card itv-employer-views-card">
                <span className="itv-card-tag-new">MỚI</span>
                <div className="itv-views-metric-box">
                  <strong className="itv-metric-number">0</strong>
                  <span className="itv-metric-sub">lượt xem</span>
                </div>
                <div className="itv-views-desc-block">
                  <h3 className="itv-views-title">Nhà tuyển dụng xem CV</h3>
                  <p className="itv-views-text">
                    CV ẩn danh của bạn được các nhà tuyển dụng xem khi tìm kiếm ứng viên.
                  </p>
                </div>
              </section>

              <section className="itv-dash-card itv-attached-resume-card">
                <h3 className="itv-section-heading">Hồ sơ đính kèm của bạn</h3>
                <div className="itv-resume-file-box">
                  <div className="itv-resume-icon-wrap">
                    <div className="itv-pdf-icon-graphic">
                      <div className="itv-pdf-icon-header">
                        <div className="itv-pdf-user-mini" />
                      </div>
                      <div className="itv-pdf-icon-lines">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                  </div>
                  <div className="itv-resume-file-info">
                    <a
                      href={profile.cvFileUrl || '#download-cv'}
                      className="itv-resume-file-name"
                      onClick={(e) => {
                        e.preventDefault();
                        if (!profile.cvFileUrl) {
                          showToast(`Đang tải xuống: ${profile.cvFileName}`);
                        } else {
                          openProtectedDocument(profile.cvFileUrl, { fileName: profile.cvFileName }).catch((err) => showToast(getErrorMessage(err), 'error'));
                        }
                      }}
                    >
                      {profile.cvFileName || 'Chưa tải lên CV'}
                    </a>
                    <p className="itv-resume-updated-time">
                      Cập nhật lần cuối: {profile.cvLastUpdated}
                    </p>
                    <button
                      type="button"
                      className="itv-resume-upload-action"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <span>Tải lên ngay</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </section>

              <section className="itv-dash-card itv-activities-card">
                <h3 className="itv-section-heading">Hoạt động của bạn</h3>
                <div className="itv-activity-grid">
                  <button
                    type="button"
                    className="itv-activity-box itv-box-applied"
                    onClick={() => changeTab('my-jobs', '/ung-vien/viec-lam')}
                  >
                    <span className="itv-act-title">Việc làm đã ứng tuyển</span>
                    <strong className="itv-act-num">{applications.length}</strong>
                    <div className="itv-act-bg-graphic"><Send size={44} /></div>
                  </button>

                  <button
                    type="button"
                    className="itv-activity-box itv-box-saved"
                    onClick={() => changeTab('my-jobs', '/ung-vien/viec-lam')}
                  >
                    <span className="itv-act-title">Việc làm đã lưu</span>
                    <strong className="itv-act-num">{savedJobIds.size}</strong>
                    <div className="itv-act-bg-graphic"><Heart size={44} fill="currentColor" /></div>
                  </button>

                  <button
                    type="button"
                    className="itv-activity-box itv-box-invitations"
                    onClick={() => changeTab('invitations', '/ung-vien/loi-moi')}
                  >
                    <span className="itv-act-title">Lời mời công việc</span>
                    <strong className="itv-act-num">0</strong>
                    <div className="itv-act-bg-graphic"><Mail size={44} /></div>
                  </button>
                </div>
              </section>
            </>
          )}

          {/* TAB 2: HỒ SƠ CỦA TÔI */}
          {activeTab === 'profile' && (
            <>
              <section className="itv-dash-card itv-cv-manage-card">
                <h2 className="itv-section-heading">Quản lý CV</h2>
                <div className="itv-notice-purple-banner">
                  <span className="itv-purple-badge">
                    <Zap size={14} /> Bạn nên biết:
                  </span>
                  <span className="itv-purple-text">
                    ITviec luôn gửi CV gần nhất cho nhà tuyển dụng khi bạn ứng tuyển hoặc chấp nhận chia sẻ CV qua Lời mời công việc.
                  </span>
                </div>

                <div className="itv-your-cv-box">
                  <h3 className="itv-your-cv-heading">CV của bạn</h3>
                  <div className="itv-resume-file-box itv-profile-resume-box">
                    <div className="itv-resume-icon-wrap">
                      <div className="itv-pdf-icon-graphic">
                        <div className="itv-pdf-icon-header"><div className="itv-pdf-user-mini" /></div>
                        <div className="itv-pdf-icon-lines"><span /><span /><span /></div>
                      </div>
                    </div>
                    <div className="itv-resume-file-info">
                      <a
                        href={profile.cvFileUrl || '#download'}
                        className="itv-resume-file-name"
                        onClick={(e) => {
                          e.preventDefault();
                          if (profile.cvFileUrl) {
                            openProtectedDocument(profile.cvFileUrl, { fileName: profile.cvFileName }).catch((err) => showToast(getErrorMessage(err), 'error'));
                          }
                        }}
                      >
                        {profile.cvFileName || 'Chưa tải lên CV'}
                      </a>
                      <p className="itv-resume-updated-time">Cập nhật lần cuối: {profile.cvLastUpdated}</p>
                    </div>
                  </div>

                  <div className="itv-upload-cv-action-row">
                    <button
                      type="button"
                      className="itv-upload-outline-btn"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={16} />
                      <span>Tải CV lên</span>
                    </button>
                    <p className="itv-upload-hint-text">
                      Hỗ trợ định dạng .doc, .docx hoặc .pdf, dưới 3MB và không chứa mật khẩu bảo vệ
                    </p>
                  </div>

                  <div className="itv-cv-status-row">
                    <div className="itv-status-badge-group">
                      <span className="itv-status-title">Trạng thái:</span>
                      <span className="itv-pill-fresher">{profile.cvStatus || 'Fresher'}</span>
                    </div>
                    <p className="itv-fresher-note">
                      <Info size={14} className="itv-fresher-info-icon" />
                      <span>
                        CV của bạn được đánh dấu là Fresher. Bạn có thể ứng tuyển vào các công việc có gắn nhãn{' '}
                        <span className="itv-text-link">Chấp nhận Fresher</span>.
                      </span>
                    </p>
                  </div>
                </div>

                <div className="itv-cv-audit-help-row">
                  <a href="#audit" className="itv-audit-help-link" onClick={(e) => { e.preventDefault(); showToast('Đội ngũ chuyên gia ITviec sẽ xét duyệt CV theo từ khóa và năng lực.'); }}>
                    Bạn thắc mắc CV của mình được xét duyệt như thế nào?
                  </a>
                </div>
              </section>

              <section className="itv-dash-card itv-info-section-card">
                <div className="itv-card-header-with-action">
                  <h2 className="itv-section-heading">Thông tin cơ bản</h2>
                  <button type="button" className="itv-card-edit-btn" onClick={() => openModal('basic')}>
                    <SquarePen size={18} />
                  </button>
                </div>
                <div className="itv-detail-fields-list">
                  <div className="itv-detail-field-row">
                    <span className="itv-df-label">Họ và Tên</span>
                    <strong className="itv-df-value">{profile.fullName}</strong>
                  </div>
                  <div className="itv-detail-field-row">
                    <span className="itv-df-label">Số điện thoại</span>
                    <strong className="itv-df-value">{profile.phone}</strong>
                  </div>
                  <div className="itv-detail-field-row">
                    <span className="itv-df-label">Nơi làm việc mong muốn</span>
                    <strong className="itv-df-value">{profile.desiredLocation}</strong>
                  </div>
                </div>
              </section>

              <section className="itv-dash-card itv-info-section-card">
                <div className="itv-card-header-with-action">
                  <h2 className="itv-section-heading">Thông tin chung</h2>
                  <button type="button" className="itv-card-edit-btn" onClick={() => openModal('general')}>
                    <SquarePen size={18} />
                  </button>
                </div>
                <div className="itv-detail-fields-list">
                  <div className="itv-detail-field-row">
                    <span className="itv-df-label">Tổng số năm kinh nghiệm</span>
                    {profile.experienceYears ? <strong className="itv-df-value">{profile.experienceYears}</strong> : <span className="itv-text-placeholder-btn" onClick={() => openModal('general')}>Thêm thông tin</span>}
                  </div>
                  <div className="itv-detail-field-row">
                    <span className="itv-df-label">Cấp bậc hiện tại</span>
                    {profile.currentLevel ? <strong className="itv-df-value">{profile.currentLevel}</strong> : <span className="itv-text-placeholder-btn" onClick={() => openModal('general')}>Thêm thông tin</span>}
                  </div>
                  <div className="itv-detail-field-row">
                    <span className="itv-df-label">Hình thức làm việc mong muốn</span>
                    {profile.workType ? <strong className="itv-df-value">{profile.workType}</strong> : <span className="itv-text-placeholder-btn" onClick={() => openModal('general')}>Thêm thông tin</span>}
                  </div>
                  <div className="itv-detail-field-row">
                    <span className="itv-df-label">Mức lương mong muốn</span>
                    <strong className="itv-df-value itv-df-salary">{profile.expectedSalary}</strong>
                  </div>
                </div>
              </section>

              <section className="itv-dash-card itv-cover-letter-card">
                <div className="itv-cover-letter-head">
                  <h2 className="itv-section-heading">Thư xin việc</h2>
                  <div className="itv-cl-actions-group">
                    <div className="itv-letter-icon-graphic"><FileText size={20} /></div>
                    <button type="button" className="itv-card-edit-btn" onClick={() => openModal('coverLetter')}>
                      <SquarePen size={18} />
                    </button>
                  </div>
                </div>
                <div className="itv-cover-letter-body">
                  {profile.coverLetter ? (
                    <p className="itv-cl-content-active">{profile.coverLetter}</p>
                  ) : (
                    <p className="itv-cl-placeholder-text" onClick={() => openModal('coverLetter')}>
                      Giới thiệu bản thân và lý do vì sao bạn sẽ là lựa chọn tuyển dụng tuyệt vời
                    </p>
                  )}
                </div>
              </section>
            </>
          )}

          {/* TAB 3: TẠO CV (KHỚP ẢNH 1) */}
          {activeTab === 'create-cv' && (
            <div className="itv-cv-builder-grid">
              <div className="itv-cv-builder-left">
                {/* Header Profile Thẻ Tạo CV */}
                <section className="itv-dash-card itv-cv-head-card">
                  <div className="itv-cv-head-top">
                    <div className="itv-cv-avatar-wrap">
                      <span className="itv-bump-badge">↑ 10%</span>
                      <div
                        className="itv-dash-avatar-circle"
                        onClick={() => openModal('basic')}
                        style={{ cursor: 'pointer' }}
                        title="Bấm để đổi ảnh đại diện"
                      >
                        {profile.avatarUrl ? (
                          <img src={profile.avatarUrl} alt={profile.fullName} />
                        ) : (
                          <span>{avatarLetter}</span>
                        )}
                      </div>
                    </div>
                    <div className="itv-cv-head-info">
                      <div className="itv-cv-name-row">
                        <h2 className="itv-dash-fullname">{profile.fullName}</h2>
                        <button type="button" className="itv-card-edit-btn" onClick={() => openModal('basic')}>
                          <SquarePen size={18} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="itv-cv-meta-grid">
                    <div className="itv-cv-meta-cell">
                      <Mail size={14} />
                      <span title={profile.email}>{profile.email}</span>
                    </div>
                    <div className="itv-cv-meta-cell">
                      <Briefcase size={14} />
                      <span>{profile.phone}</span>
                    </div>
                    <div className={`itv-cv-meta-cell ${profile.birthday ? '' : 'is-empty'}`} onClick={() => openModal('basic')}>
                      <Calendar size={14} />
                      <span>{profile.birthday ? profile.birthday.split('-').reverse().join('/') : 'Ngày sinh'}</span>
                    </div>
                    <div className={`itv-cv-meta-cell ${profile.gender ? '' : 'is-empty'}`} onClick={() => openModal('basic')}>
                      <User size={14} />
                      <span>{profile.gender || 'Giới tính'}</span>
                    </div>
                    <div className={`itv-cv-meta-cell ${profile.desiredLocation ? '' : 'is-empty'}`} onClick={() => openModal('basic')}>
                      <MapPin size={14} />
                      <span>{profile.desiredLocation || 'Địa chỉ hiện tại'}</span>
                    </div>
                  </div>
                </section>

                {/* Danh sách 8 khối thông tin CV có dấu cộng (+) */}
                <div className="itv-cv-sections-list">
                  {cvSections.map((sec) => (
                    <div
                      key={sec.id}
                      className="itv-dash-card itv-cv-section-item"
                      onClick={() => openCvSection(sec)}
                    >
                      <div className="itv-cv-sec-info">
                        <div className="itv-cv-sec-title-row">
                          <strong className="itv-cv-sec-title">{sec.title}</strong>
                          <span className="itv-bump-pill">{sec.bump}</span>
                          {cvDraft[sec.id]?.trim() && (
                            <span className="itv-cv-filled-badge">
                              <CheckCircle2 size={12} /> Đã cập nhật
                            </span>
                          )}
                        </div>
                        <p className="itv-cv-sec-desc">{sec.desc}</p>
                      </div>
                      <div className="itv-cv-add-btn">
                        <PlusCircle size={22} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cột phải: Độ hoàn thiện hồ sơ & Cập nhật nhanh */}
              <div className="itv-cv-builder-right">
                <section className="itv-dash-card itv-cv-completion-card">
                  <div className="itv-completion-header">
                    <h3>Độ hoàn thiện hồ sơ</h3>
                    <strong className="itv-completion-number">{profile.completionRate}%</strong>
                  </div>
                  <div className="itv-completion-bar-track">
                    <div className="itv-completion-bar-fill" style={{ width: `${profile.completionRate}%` }} />
                  </div>
                  <p className="itv-completion-hint">
                    Nâng cấp hồ sơ của bạn lên <strong>70%</strong> để bắt đầu tạo mẫu CV IT chuyên nghiệp.
                  </p>
                  <button type="button" className="itv-cv-preview-btn" onClick={printCv}>
                    <Eye size={16} /> Xem trước & tải CV
                  </button>
                  <ul className="itv-completion-steps">
                    <li>
                      <div className="itv-cs-label">
                        <PlusCircle size={15} />
                        <span>Kinh nghiệm làm việc</span>
                      </div>
                      <span className="itv-bump-pill">↑ 30%</span>
                    </li>
                    <li>
                      <div className="itv-cs-label">
                        <PlusCircle size={15} />
                        <span>Kỹ năng</span>
                      </div>
                      <span className="itv-bump-pill">↑ 20%</span>
                    </li>
                    <li>
                      <div className="itv-cs-label">
                        <PlusCircle size={15} />
                        <span>Thông tin cá nhân</span>
                      </div>
                      <span className="itv-bump-pill">↑ 10%</span>
                    </li>
                  </ul>
                </section>

                <section className="itv-dash-card itv-cv-autofill-card">
                  <div className="itv-autofill-header">
                    <h3>Cập nhật nhanh hồ sơ của bạn</h3>
                    <span className="itv-tag-new-green">NEW</span>
                  </div>
                  <p className="itv-autofill-desc">Điền nhanh hồ sơ bằng CV của bạn chỉ với ít phút.</p>
                  <button
                    type="button"
                    className="itv-autofill-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Điền hồ sơ tự động
                  </button>
                </section>
              </div>
            </div>
          )}

          {/* TAB 4: VIỆC LÀM CỦA TÔI (KHỚP ẢNH 2) */}
          {activeTab === 'my-jobs' && (
            <div className="itv-my-jobs-wrapper">
              <section className="itv-dash-card itv-my-jobs-card">
                <h2 className="itv-section-heading">Việc làm của tôi</h2>

                {/* 3 Sub-tabs */}
                <div className="itv-subtabs-row">
                  <button
                    type="button"
                    className={`itv-subtab-btn ${myJobsSubTab === 'applied' ? 'is-active' : ''}`}
                    onClick={() => setMyJobsSubTab('applied')}
                  >
                    <span>Đã ứng tuyển</span>
                    <span className="itv-subtab-counter">{applications.length}</span>
                  </button>
                  <button
                    type="button"
                    className={`itv-subtab-btn ${myJobsSubTab === 'saved' ? 'is-active' : ''}`}
                    onClick={() => setMyJobsSubTab('saved')}
                  >
                    <span>Đã lưu</span>
                    <span className="itv-subtab-counter">{savedJobIds.size}</span>
                  </button>
                  <button
                    type="button"
                    className={`itv-subtab-btn ${myJobsSubTab === 'recent' ? 'is-active' : ''}`}
                    onClick={() => setMyJobsSubTab('recent')}
                  >
                    <span>Đã xem gần đây</span>
                    <span className="itv-subtab-counter itv-counter-red">{recentViewedJobs.length}</span>
                  </button>
                </div>

                {/* Notice & Sort row */}
                <div className="itv-jobs-filter-line">
                  <span className="itv-jfl-note">
                    <Info size={14} /> Chỉ hiển thị công việc đã xem trong 3 tháng gần nhất.
                  </span>
                  <div className="itv-jfl-sort">
                    <span>Sắp xếp theo: <strong>Xem gần nhất</strong></span>
                    <ChevronDown size={14} />
                  </div>
                </div>

                {/* Danh sách việc làm đã xem gần đây */}
                {recentViewedJobs.length === 0 ? (
                  <div className="itv-empty-robot-state" style={{ padding: '36px 16px' }}>
                    <p className="itv-empty-text">Bạn chưa xem công việc nào gần đây.</p>
                    <Link to="/viec-lam" className="btn btn-primary" style={{ marginTop: '12px', display: 'inline-block' }}>
                      Khám phá việc làm ngay
                    </Link>
                  </div>
                ) : (
                <div className="itv-recent-jobs-list">
                  {recentViewedJobs.map((item) => (
                    <div key={item.id} className="itv-recent-job-item">
                      <div className="itv-rji-logo-wrap">
                        <span className="itv-company-badge-name">{item.logoText}</span>
                      </div>
                      <div className="itv-rji-content">
                        <Link to="/viec-lam" className="itv-rji-title">
                          {item.title}
                        </Link>
                        <p className="itv-rji-company">{item.company}</p>
                        <p className="itv-rji-location">{item.location}</p>
                        {item.perk && (
                          <div className="itv-rji-perk">
                            <span className="itv-dollar-icon">$</span>
                            <span>{item.perk}</span>
                          </div>
                        )}
                        {item.salary && (
                          <div className="itv-rji-salary">
                            <span className="itv-dollar-icon">$</span>
                            <span>{item.salary}</span>
                          </div>
                        )}
                      </div>

                      <div className="itv-rji-actions-col">
                        <span className="itv-rji-time">{item.posted}</span>
                        <div className="itv-rji-btns-row">
                          <Link to="/viec-lam" className="itv-rji-apply-btn">
                            Ứng tuyển
                          </Link>
                          <button
                            type="button"
                            className={`itv-rji-save-btn ${isJobSaved(item.id) ? 'is-saved' : ''}`}
                            onClick={() => toggleSaveJob(item.id)}
                            aria-label="Lưu việc làm"
                          >
                            <Heart size={18} fill={isJobSaved(item.id) ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                )}
              </section>
            </div>
          )}

          {/* TAB: LỊCH SỬ ỨNG TUYỂN (dữ liệu thật từ /api/candidate/applications) */}
          {activeTab === 'applications' && (
            <section className="itv-dash-card">
              <h2 className="itv-section-heading">Lịch sử ứng tuyển</h2>
              <ApplicationHistoryContent />
            </section>
          )}

          {/* TAB 5: LỜI MỜI CÔNG VIỆC (KHỚP ẢNH 3) */}
          {activeTab === 'invitations' && (
            <section className="itv-dash-card itv-invitations-card">
              <h2 className="itv-section-heading">Lời mời công việc</h2>
              <p className="itv-invitations-sub">
                ITviec cung cấp dịch vụ kết nối ứng viên ẩn danh với các cơ hội việc làm phù hợp. Tìm hiểu thêm về Lời mời công việc <a href="#learn" className="itv-text-link">tại đây</a>.
              </p>

              {/* Sub-tabs */}
              <div className="itv-subtabs-row">
                <button
                  type="button"
                  className={`itv-subtab-btn ${invitationsSubTab === 'pending' ? 'is-active' : ''}`}
                  onClick={() => setInvitationsSubTab('pending')}
                >
                  <span>Đang chờ</span>
                  <span className="itv-subtab-counter itv-counter-red">0</span>
                </button>
                <button
                  type="button"
                  className={`itv-subtab-btn ${invitationsSubTab === 'accepted' ? 'is-active' : ''}`}
                  onClick={() => setInvitationsSubTab('accepted')}
                >
                  <span>Đã chấp nhận</span>
                  <span className="itv-subtab-counter">0</span>
                </button>
                <button
                  type="button"
                  className={`itv-subtab-btn ${invitationsSubTab === 'expired' ? 'is-active' : ''}`}
                  onClick={() => setInvitationsSubTab('expired')}
                >
                  <span>Đã hết hạn</span>
                  <span className="itv-subtab-counter">0</span>
                </button>
              </div>

              <div className="itv-invitations-notice">
                <Info size={14} />
                <span>Mục này lưu trữ lời mời còn hiệu lực, bạn có thể xem chi tiết và chia sẻ CV.</span>
              </div>

              {/* Empty state biểu tượng robot ITviec */}
              <div className="itv-empty-robot-state">
                <div className="itv-robot-box-graphic">
                  <div className="itv-robot-antennae" />
                  <div className="itv-robot-face">
                    <span className="itv-rf-eye">✕</span>
                    <span className="itv-rf-eye">✕</span>
                    <span className="itv-rf-mouth" />
                  </div>
                </div>
                <p className="itv-empty-text">Bạn có 0 Lời mời đang chờ</p>
              </div>
            </section>
          )}

          {/* TAB: TIN NHẮN VỚI NHÀ TUYỂN DỤNG */}
          {activeTab === 'messages' && (
            <section className="itv-candidate-chat-card itv-dash-card" ref={cardContainerRef}>
              <div className="itv-candidate-chat-container">
                {/* CỘT TRÁI: DANH SÁCH DOANH NGHIỆP TUYỂN DỤNG */}
                <div className="itv-chat-sidebar-col">
                  <div className="itv-chat-sidebar-header">
                    <div className="itv-chat-sidebar-title-row">
                      <div className="itv-chat-title-group">
                        <MessageSquare size={19} className="itv-chat-title-icon" />
                        <h2 className="itv-chat-main-title">Tin nhắn tuyển dụng</h2>
                      </div>
                      {totalUnreadChat > 0 && (
                        <span className="itv-chat-unread-badge">{totalUnreadChat} mới</span>
                      )}
                    </div>

                    <div className="itv-chat-search-wrap">
                      <Search size={15} className="itv-chat-search-icon" />
                      <input
                        type="text"
                        placeholder="Tìm công ty, vị trí, HR..."
                        value={chatSearch}
                        onChange={(e) => setChatSearch(e.target.value)}
                        className="itv-chat-search-input"
                      />
                    </div>

                    <div className="itv-chat-filters-row">
                      <button
                        type="button"
                        className={`itv-chat-filter-btn ${chatFilter === 'all' ? 'is-active' : ''}`}
                        onClick={() => setChatFilter('all')}
                      >
                        Tất cả ({conversations.length})
                      </button>
                      <button
                        type="button"
                        className={`itv-chat-filter-btn ${chatFilter === 'unread' ? 'is-active' : ''}`}
                        onClick={() => setChatFilter('unread')}
                      >
                        Chưa đọc {totalUnreadChat > 0 && `(${totalUnreadChat})`}
                      </button>
                    </div>
                  </div>

                  {/* Danh sách các cuộc trò chuyện */}
                  <div className="itv-chat-convs-list">
                    {conversations.length === 0 ? (
                      <div className="itv-chat-convs-empty">
                        <MessageSquare size={32} />
                        <p>Chưa có cuộc trò chuyện nào phù hợp.</p>
                      </div>
                    ) : (
                      conversations.map((conv) => {
                        const isActive = conv.id === activeConvId;
                        return (
                          <button
                            type="button"
                            key={conv.id}
                            className={`itv-chat-conv-item ${isActive ? 'is-active' : ''} ${conv.unreadCount > 0 ? 'is-unread' : ''}`}
                            onClick={(e) => handleSelectConv(e, conv.id)}
                          >
                            <div className="itv-conv-avatar-box">
                              <span className="itv-conv-initials">{conv.companyInitials}</span>
                              {conv.isOnline && <span className="itv-conv-online-dot" title="Đang hoạt động" />}
                            </div>

                            <div className="itv-conv-content">
                              <div className="itv-conv-top-line">
                                <strong className="itv-conv-company">{conv.companyName}</strong>
                                <span className="itv-conv-time">
                                  {new Date(conv.lastMessageTime).toLocaleTimeString('vi-VN', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>

                              <span className="itv-conv-job-tag" title={conv.jobTitle}>
                                {conv.jobTitle}
                              </span>

                              <p className="itv-conv-snippet">{conv.lastMessage}</p>
                            </div>

                            {conv.unreadCount > 0 && (
                              <span className="itv-conv-unread-pill">{conv.unreadCount}</span>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* CỘT PHẢI: KHUNG TRÒ CHUYỆN CHI TIẾT */}
                {(() => {
                  const selectedConv = conversations.find((c) => c.id === activeConvId) || conversations[0];
                  if (!selectedConv) {
                    return (
                      <div className="itv-chat-no-selection">
                        <MessageSquare size={48} />
                        <h3>Chọn một nhà tuyển dụng</h3>
                        <p>Chọn doanh nghiệp trong danh sách bên trái để bắt đầu trao đổi chi tiết.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="itv-chat-main-pane">
                      {/* Header hội thoại */}
                      <div className="itv-chat-header-pane">
                        <div className="itv-chp-top-row">
                          <div className="itv-chp-left">
                            <div className="itv-chp-avatar">
                              <span>{selectedConv.companyInitials}</span>
                              {selectedConv.isOnline && <span className="itv-chp-online-indicator" />}
                            </div>
                            <div className="itv-chp-meta">
                              <div className="itv-chp-company-row">
                                <h3 className="itv-chp-company-name">{selectedConv.companyName}</h3>
                                <span className="itv-chp-verified-badge">
                                  <ShieldCheck size={13} /> Doanh nghiệp
                                </span>
                              </div>
                              <div className="itv-chp-recruiter-line">
                                <span className="itv-chp-recruiter">{selectedConv.recruiterName}</span>
                                <span className="itv-chp-dot">•</span>
                                <span className="itv-chp-response-hint">{selectedConv.responseTime}</span>
                              </div>
                            </div>
                          </div>

                          <div className="itv-chp-actions">
                            <Link to="/viec-lam" className="itv-chp-view-job-link">
                              <span>Xem tin tuyển dụng</span>
                              <ExternalLink size={13} />
                            </Link>
                          </div>
                        </div>

                        <div className="itv-chp-job-context-bar">
                          <div className="itv-chp-job-pill" title={selectedConv.jobTitle}>
                            <Briefcase size={14} className="itv-job-icon" />
                            <span className="itv-job-prefix">Vị trí:</span>
                            <strong className="itv-job-name">{selectedConv.jobTitle}</strong>
                          </div>
                          {selectedConv.salary && (
                            <span className="itv-chp-tag-pill itv-tag-salary">💰 {selectedConv.salary}</span>
                          )}
                          {selectedConv.location && (
                            <span className="itv-chp-tag-pill itv-tag-location">📍 {selectedConv.location}</span>
                          )}
                        </div>
                      </div>

                      {/* Thông báo bảo mật cố định dưới header */}
                      <div className="itv-chat-safety-notice">
                        <ShieldCheck size={15} className="itv-safety-shield-icon" />
                        <span>JobViet bảo mật danh tính ứng viên. Không nộp phí hay chia sẻ mã OTP cho bất kỳ ai.</span>
                      </div>

                      {/* Dòng thời gian tin nhắn (cuộn nội bộ) */}
                      <div className="itv-chat-timeline-pane" ref={timelinePaneRef}>
                        {chatMessages.map((msg) => {
                          const isMe = msg.senderType === 'candidate';
                          return (
                            <div
                              key={msg.id}
                              className={`itv-chat-bubble-row ${isMe ? 'is-candidate' : 'is-employer'}`}
                            >
                              {!isMe && (
                                <div className="itv-bubble-avatar">
                                  <span>{selectedConv.companyInitials}</span>
                                </div>
                              )}

                              <div className="itv-bubble-content-col">
                                <span className="itv-bubble-sender-name">
                                  {isMe ? 'Bạn' : msg.senderName}
                                </span>
                                <div className="itv-bubble-box">
                                  <p className="itv-bubble-text">{msg.content}</p>
                                  {msg.attachment && (
                                    <div className="itv-bubble-attachment-box">
                                      <FileText size={15} />
                                      <span>{msg.attachment}</span>
                                    </div>
                                  )}
                                </div>
                                <div className="itv-bubble-meta-row">
                                  <span className="itv-bubble-time">{msg.timeFormatted}</span>
                                  {isMe && (
                                    <span className="itv-bubble-status">
                                      <CheckCheck size={13} className="itv-check-icon" /> Đã gửi
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Gợi ý câu hỏi nhanh dành cho ứng viên với nút cuộn trái/phải */}
                      <div className="itv-chat-quick-questions-bar">
                        <button
                          type="button"
                          className="itv-qq-arrow-btn"
                          title="Cuộn sang trái"
                          onClick={() => {
                            if (quickQuestionsRef.current) {
                              quickQuestionsRef.current.scrollBy({ left: -140, behavior: 'smooth' });
                            }
                          }}
                        >
                          <ChevronLeft size={14} />
                        </button>

                        <div className="itv-qq-label">
                          <Sparkles size={14} />
                          <span>Gợi ý hỏi nhanh:</span>
                        </div>

                        <div className="itv-qq-chips-list" ref={quickQuestionsRef}>
                          {CANDIDATE_QUICK_QUESTIONS.map((q) => (
                            <button
                              key={q.id}
                              type="button"
                              className="itv-qq-chip"
                              onClick={() => handleSendQuickQuestion(q.message)}
                            >
                              {q.text}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          className="itv-qq-arrow-btn"
                          title="Cuộn sang phải"
                          onClick={() => {
                            if (quickQuestionsRef.current) {
                              quickQuestionsRef.current.scrollBy({ left: 140, behavior: 'smooth' });
                            }
                          }}
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>

                      {/* Ô nhập tin nhắn */}
                      <form className="itv-chat-input-bar" onSubmit={handleSendMessageSubmit}>
                        <input
                          type="file"
                          ref={chatAttachInputRef}
                          style={{ display: 'none' }}
                          accept="image/*,.pdf,.doc,.docx"
                          onChange={handleChatFileUpload}
                        />
                        <button
                          type="button"
                          className="itv-chat-attach-btn"
                          title="Tải tệp đính kèm từ máy tính"
                          onClick={() => chatAttachInputRef.current?.click()}
                        >
                          <Paperclip size={18} />
                        </button>

                        <input
                          type="text"
                          placeholder="Nhập tin nhắn gửi nhà tuyển dụng (Nhấn Enter để gửi)..."
                          value={inputMessage}
                          onChange={(e) => setInputMessage(e.target.value)}
                          className="itv-chat-text-input"
                        />

                        <button
                          type="submit"
                          className="itv-chat-send-btn"
                          disabled={!inputMessage.trim() || isSendingMsg}
                        >
                          <Send size={16} />
                          <span>Gửi</span>
                        </button>
                      </form>
                    </div>
                  );
                })()}
              </div>
            </section>
          )}

          {/* TAB 6: ĐĂNG KÝ NHẬN EMAIL (KHỚP ẢNH 4) */}
          {activeTab === 'email' && (
            <div className="itv-email-subs-wrapper">
              {/* Thẻ 1: Kỹ năng đã đăng ký */}
              <section className="itv-dash-card itv-email-card">
                <h2 className="itv-section-heading">Kỹ năng đã đăng ký ({registeredAlerts.length}/5)</h2>
                <p className="itv-email-sub">Đăng ký Job Robot để không bỏ lỡ việc làm phù hợp với kỹ năng của bạn.</p>

                <form
                  className="itv-email-register-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newKeyword.trim()) return;
                    if (registeredAlerts.length >= 5) {
                      showToast('Bạn chỉ có thể đăng ký tối đa 5 thông báo việc làm.');
                      return;
                    }
                    setRegisteredAlerts([
                      ...registeredAlerts,
                      { id: Date.now(), text: `${newKeyword.trim()} tại ${newLocation}`, active: true }
                    ]);
                    setNewKeyword('');
                    showToast('Đăng ký Job Robot thành công!');
                  }}
                >
                  <input
                    type="text"
                    className="itv-input-text"
                    placeholder="Tìm kiếm kỹ năng, chức vụ..."
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                  />
                  <select
                    className="itv-select-custom"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                  >
                    <option value="TP Hồ Chí Minh">TP Hồ Chí Minh</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="Đà Nẵng">Đà Nẵng</option>
                    <option value="Toàn quốc">Toàn quốc</option>
                  </select>
                  <button type="submit" className="itv-btn-red-fill">Đăng ký</button>
                </form>

                <div className="itv-registered-alerts-list">
                  {registeredAlerts.length === 0 ? (
                    <p style={{ color: '#64748B', fontStyle: 'italic', margin: '14px 0' }}>
                      Bạn chưa đăng ký nhận thông báo việc làm nào qua email.
                    </p>
                  ) : (
                    registeredAlerts.map((alert, idx) => (
                    <div key={alert.id} className="itv-alert-item-row">
                      <span className="itv-alert-text">
                        <strong>{idx + 1}.</strong> {alert.text}
                      </span>
                      <div className="itv-alert-actions">
                        <span className={`itv-badge-registered ${alert.active ? 'is-active' : 'is-paused'}`}>
                          {alert.active ? 'Đã đăng ký' : 'Tạm dừng'}
                        </span>
                        <button
                          type="button"
                          className="itv-alert-icon-btn"
                          title={alert.active ? 'Tạm dừng nhận thông báo' : 'Tiếp tục nhận thông báo'}
                          onClick={() => {
                            setRegisteredAlerts(registeredAlerts.map(a => a.id === alert.id ? { ...a, active: !a.active } : a));
                          }}
                        >
                          {alert.active ? <Pause size={15} /> : <Play size={15} />}
                        </button>
                        <button
                          type="button"
                          className="itv-alert-icon-btn"
                          title="Xóa thông báo này"
                          onClick={() => {
                            setRegisteredAlerts(registeredAlerts.filter(a => a.id !== alert.id));
                            showToast('Đã xóa thông báo việc làm.');
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
                </div>
              </section>

              {/* Thẻ 2: Công ty đã theo dõi */}
              <section className="itv-dash-card itv-email-card">
                <h2 className="itv-section-heading">Công ty đã theo dõi ({blockedCompanies.length}/5)</h2>
                <p className="itv-email-sub">Nhận thêm thông báo khi công ty bạn yêu thích có lượt đánh giá hoặc việc làm mới.</p>

                <div className="itv-email-register-form">
                  <input
                    type="text"
                    className="itv-input-text"
                    placeholder="Tìm kiếm công ty..."
                    value={companySearch}
                    onChange={(e) => setCompanySearch(e.target.value)}
                  />
                  <button
                    type="button"
                    className="itv-btn-red-fill"
                    onClick={() => {
                      if (!companySearch.trim()) return;
                      setBlockedCompanies([...blockedCompanies, companySearch.trim()]);
                      setCompanySearch('');
                      showToast('Đã theo dõi công ty thành công!');
                    }}
                  >
                    Theo dõi
                  </button>
                </div>

                <div className="itv-empty-robot-state">
                  <div className="itv-mail-empty-graphic">
                    <Mail size={32} />
                  </div>
                  <p className="itv-empty-text">Bạn chưa theo dõi công ty nào.</p>
                </div>
              </section>
            </div>
          )}

          {/* TAB 7: THÔNG BÁO */}
          {activeTab === 'notifications' && (
            <section className="itv-dash-card">
              <h2 className="itv-section-heading">Thông báo</h2>
              <div className="itv-empty-robot-state">
                <Bell size={36} className="itv-empty-bell-icon" />
                <p className="itv-empty-text">Bạn chưa có thông báo mới nào.</p>
              </div>
            </section>
          )}

          {/* TAB 8: CÀI ĐẶT (KHỚP ẢNH 5) */}
          {activeTab === 'settings' && (
            <div className="itv-settings-wrapper">
              {/* Thẻ 1: Thông tin tài khoản */}
              <section className="itv-dash-card itv-setting-section-card">
                <h2 className="itv-section-heading">Thông tin tài khoản</h2>
                <div className="itv-detail-fields-list">
                  <div className="itv-detail-field-row">
                    <span className="itv-df-label">Email:</span>
                    <div className="itv-df-col">
                      <strong className="itv-df-value">{profile.email}</strong>
                      <span className="itv-setting-sub-hint">
                        <Info size={13} /> Không thể thay đổi email đăng nhập.
                      </span>
                    </div>
                  </div>

                  <div className="itv-detail-field-row">
                    <span className="itv-df-label">Họ và Tên:</span>
                    <div className="itv-df-col">
                      <strong className="itv-df-value">{profile.fullName}</strong>
                      <span className="itv-setting-sub-hint">
                        <Info size={13} /> Tên tài khoản được đồng bộ với thông tin hồ sơ.
                      </span>
                      <button
                        type="button"
                        className="itv-settings-text-link"
                        onClick={() => openModal('basic')}
                      >
                        Cập nhật thông tin hồ sơ &gt;
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Thẻ 2: Mật khẩu */}
              <section className="itv-dash-card itv-setting-section-card">
                <h2 className="itv-section-heading">Mật khẩu</h2>
                {!passwordLoginEnabled && (
                  <p className="itv-setting-sub-hint">
                    <Info size={14} /> Đặt mật khẩu để có thể đăng nhập bằng email, ngoài đăng nhập Google.
                  </p>
                )}
                <form className="itv-password-form" onSubmit={handleChangePassword}>
                  {passwordLoginEnabled && (
                    <label className="itv-password-field">
                      <span>Mật khẩu hiện tại</span>
                      <input
                        autoComplete="current-password"
                        onChange={(event) => setPasswordChange((previous) => ({ ...previous, currentPassword: event.target.value }))}
                        required
                        type="password"
                        value={passwordChange.currentPassword}
                      />
                    </label>
                  )}
                  <label className="itv-password-field">
                    <span>Mật khẩu mới</span>
                    <input
                      autoComplete="new-password"
                      minLength={8}
                      onChange={(event) => setPasswordChange((previous) => ({ ...previous, newPassword: event.target.value }))}
                      required
                      type="password"
                      value={passwordChange.newPassword}
                    />
                  </label>
                  <label className="itv-password-field">
                    <span>Xác nhận mật khẩu mới</span>
                    <input
                      autoComplete="new-password"
                      minLength={8}
                      onChange={(event) => setPasswordChange((previous) => ({ ...previous, confirmPassword: event.target.value }))}
                      required
                      type="password"
                      value={passwordChange.confirmPassword}
                    />
                  </label>
                  <button className="itv-password-submit" disabled={isChangingPassword} type="submit">
                    {isChangingPassword
                      ? (passwordLoginEnabled ? 'Đang cập nhật...' : 'Đang thiết lập...')
                      : (passwordLoginEnabled ? 'Đổi mật khẩu' : 'Thiết lập mật khẩu')}
                  </button>
                  {passwordNotice && <p className="itv-password-notice" role="status">{passwordNotice}</p>}
                </form>
              </section>

              {/* Thẻ 3: Cho phép tìm kiếm CV */}
              <section className="itv-dash-card itv-setting-section-card">
                <div className="itv-setting-title-row">
                  <h2 className="itv-section-heading">Cho phép tìm kiếm CV</h2>
                  <a href="#learn" className="itv-setting-learn-link">
                    <span>Tìm hiểu thêm</span>
                    <ExternalLink size={13} />
                  </a>
                </div>

                <div className="itv-setting-switch-row">
                  <p className="itv-setting-switch-desc">
                    Cho phép nhà tuyển dụng tìm kiếm CV ẩn danh của bạn và gửi lời mời công việc qua email, SMS và ITviec Inbox.
                  </p>
                  <button
                    type="button"
                    className={`itv-red-switch-btn ${profile.isSearchable ? 'is-active' : ''}`}
                    onClick={handleSearchabilityToggle}
                    disabled={isSavingSearchability}
                  >
                    <span className="itv-switch-knob" />
                    <span className="itv-switch-label">{profile.isSearchable ? 'Bật' : 'Tắt'}</span>
                  </button>
                </div>

                <div className="itv-block-companies-block">
                  <h4 className="itv-bc-title">Không nhận lời mời công việc từ:</h4>
                  <span className="itv-bc-sub">Tối đa 5 nhà tuyển dụng</span>
                  <div className="itv-bc-dropdown-box">
                    <span>Tìm kiếm công ty</span>
                    <ChevronDown size={14} />
                  </div>
                  <p className="itv-bc-empty-notice">Chưa chọn công ty nào</p>
                </div>
              </section>

              {/* Thẻ 4: Xoá tài khoản */}
              <section className="itv-dash-card itv-setting-section-card">
                <h2 className="itv-section-heading">Xoá tài khoản</h2>
                <p className="itv-delete-acc-warning">
                  Thao tác xóa tài khoản là vĩnh viễn và không thể hoàn tác. Nếu bạn xóa tài khoản vì nhận quá nhiều email từ ITviec, bạn có thể <a href="#unsub" className="itv-text-link">hủy đăng ký email tại đây</a>.
                </p>
                <button
                  type="button"
                  className="itv-btn-delete-account"
                  onClick={() => {
                    if (window.confirm('Bạn có chắc chắn muốn xóa tài khoản vĩnh viễn?')) {
                      showToast('Yêu cầu xóa tài khoản đã được tiếp nhận.');
                    }
                  }}
                >
                  Xoá tài khoản
                </button>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* INPUT FILE ẨN CHUNG ĐỂ UPLOAD CV */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept=".pdf,.doc,.docx"
        onChange={handleFileUpload}
      />

      {/* MODALS CHỈNH SỬA TỪNG PHẦN */}
      {cvSectionEditing && (
        <div className="itv-modal-overlay" onClick={() => setCvSectionEditing(null)} role="dialog" aria-modal="true">
          <div className="itv-modal-box" onClick={(event) => event.stopPropagation()}>
            <div className="itv-modal-header">
              <div className="itv-modal-title-row">
                <SquarePen size={18} className="itv-modal-title-icon" />
                <h3>{cvSectionEditing.title}</h3>
              </div>
              <button type="button" className="itv-modal-close" onClick={() => setCvSectionEditing(null)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={saveCvSection} className="itv-modal-form">
              <div className="itv-form-group">
                <label htmlFor="candidate-cv-section">{cvSectionEditing.desc}</label>
                <textarea
                  id="candidate-cv-section"
                  rows={8}
                  value={cvSectionDraft}
                  onChange={(event) => setCvSectionDraft(event.target.value)}
                  placeholder={`Nhập nội dung ${cvSectionEditing.title.toLowerCase()}...`}
                  required
                />
              </div>
              <div className="itv-modal-actions">
                <button type="button" className="itv-btn-cancel" onClick={() => setCvSectionEditing(null)}>Hủy</button>
                <button type="submit" className="itv-btn-save">Lưu thông tin</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalType === 'cv-preview' && (
        <div className="itv-modal-overlay itv-cv-preview-overlay" onClick={closeModal} role="dialog" aria-modal="true">
          <div className="itv-modal-box itv-cv-preview-modal" onClick={(event) => event.stopPropagation()}>
            <div className="itv-modal-header">
              <div className="itv-modal-title-row">
                <FileText size={18} className="itv-modal-title-icon" />
                <h3>Xem trước CV</h3>
              </div>
              <button type="button" className="itv-modal-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            <section className="itv-cv-photo-controls" aria-label="Ảnh CV">
              <div>
                <strong>Ảnh trên CV</strong>
                <p>Chọn ảnh đại diện tài khoản hoặc tải ảnh khác lên (tối đa 5MB).</p>
              </div>
              <div className="itv-cv-photo-actions">
                <button
                  type="button"
                  className={`itv-cv-photo-choice ${cvPhoto.source === 'avatar' ? 'is-selected' : ''}`}
                  onClick={() => selectCvPhoto('avatar')}
                  disabled={!accountAvatarUrl}
                >
                  {accountAvatarUrl
                    ? <img src={accountAvatarUrl} alt="" />
                    : <User size={18} />}
                  Dùng ảnh tài khoản
                </button>
                <button
                  type="button"
                  className={`itv-cv-photo-choice ${cvPhoto.source === 'upload' ? 'is-selected' : ''}`}
                  onClick={() => cvPhotoInputRef.current?.click()}
                  disabled={isUploadingCvPhoto}
                >
                  <Upload size={16} />
                  {isUploadingCvPhoto ? 'Đang tải ảnh...' : 'Tải ảnh lên'}
                </button>
                <input
                  ref={cvPhotoInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleCvPhotoUpload}
                />
              </div>
              {!accountAvatarUrl && cvPhoto.source === 'avatar' && (
                <span className="itv-cv-photo-note">Tài khoản chưa có ảnh đại diện. Bạn có thể tải ảnh CV riêng lên.</span>
              )}
            </section>
            {!Object.values(cvDraft).some((content) => typeof content === 'string' && content.trim()) && !profile.summary?.trim() && (
              <p className="itv-cv-preview-empty-note">
                CV chưa có nội dung. Hãy thêm ít nhất một mục trong trình tạo CV trước khi tải xuống.
              </p>
            )}
            <div className="itv-cv-preview-document">
              <header className="itv-cv-preview-header">
                <div className="itv-cv-preview-identity">
                  <span className="itv-cv-preview-eyebrow">HỒ SƠ ỨNG TUYỂN</span>
                  {profile.fullName && <h1>{profile.fullName}</h1>}
                  <div className="itv-cv-preview-contact">
                    {[profile.email, profile.phone, profile.birthday ? profile.birthday.split('-').reverse().join('/') : '', profile.desiredLocation]
                      .filter(Boolean)
                      .map((item, index) => <span key={`${index}-${item}`}>{item}</span>)}
                  </div>
                </div>
                {cvPhotoUrl && (
                  <img
                    className="itv-cv-preview-photo"
                    src={cvPhotoUrl}
                    alt={profile.fullName ? `Ảnh CV của ${profile.fullName}` : 'Ảnh CV'}
                    onError={(event) => { event.currentTarget.style.display = 'none'; }}
                  />
                )}
              </header>
              {[
                ['intro', 'Giới thiệu bản thân'],
                ['education', 'Học vấn'],
                ['experience', 'Kinh nghiệm làm việc'],
                ['skills', 'Kỹ năng'],
                ['languages', 'Ngoại ngữ'],
                ['projects', 'Dự án nổi bật'],
                ['certificates', 'Chứng chỉ'],
                ['awards', 'Giải thưởng'],
              ].map(([id, title]) => {
                const content = (cvDraft[id] || (id === 'intro' ? profile.summary : '') || '').trim();
                if (!content) return null;
                return (
                  <section key={id} className="itv-cv-preview-section">
                    <h2>{title}</h2>
                    <p>{content}</p>
                  </section>
                );
              })}
            </div>
            <div className="itv-modal-actions">
              <button type="button" className="itv-btn-cancel" onClick={closeModal}>Đóng</button>
              <button type="button" className="itv-btn-save" onClick={() => window.print()}>
                <Download size={16} /> Tải / in PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {modalType === 'basic' && (
        <div className="itv-modal-overlay" onClick={closeModal} role="dialog" aria-modal="true">
          <div className="itv-modal-box itv-profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="itv-modal-header">
              <div className="itv-modal-title-row">
                <SquarePen size={18} className="itv-modal-title-icon" />
                <h3>Chỉnh sửa Thông tin cơ bản</h3>
              </div>
              <button type="button" className="itv-modal-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="itv-modal-form itv-profile-modal-form">
              <div className="itv-form-group">
                <FileUploadField
                  label="Ảnh đại diện"
                  value={modalForm.avatarUrl}
                  onChange={(url) => setModalForm({ ...modalForm, avatarUrl: url })}
                  isImage={true}
                  accept="image/*"
                  helperText="Tải ảnh đại diện lên dự án (PNG, JPG, WebP)"
                />
              </div>

              <div className="itv-form-group">
                <label>Họ và Tên</label>
                <input
                  type="text"
                  value={modalForm.fullName}
                  onChange={(e) => setModalForm({ ...modalForm, fullName: e.target.value })}
                  placeholder="Linh Phạm Văn"
                  required
                />
              </div>

              <div className="itv-form-group">
                <label>Số điện thoại</label>
                <input
                  type="tel"
                  value={modalForm.phone}
                  onChange={(e) => setModalForm({ ...modalForm, phone: e.target.value })}
                  placeholder="0393373094"
                  required
                />
              </div>

              <div className="itv-form-group">
                <label>Địa chỉ hiện tại</label>
                <input
                  type="text"
                  value={modalForm.desiredLocation}
                  onChange={(e) => setModalForm({ ...modalForm, desiredLocation: e.target.value })}
                  placeholder="Ho Chi Minh"
                  required
                />
              </div>

              <div className="itv-form-group">
                <label htmlFor="candidate-dob">Ngày sinh</label>
                <input
                  id="candidate-dob"
                  type="date"
                  value={modalForm.birthday || ''}
                  onChange={(e) => setModalForm({ ...modalForm, birthday: e.target.value })}
                />
              </div>

              <div className="itv-form-group">
                <label htmlFor="candidate-gender">Giới tính</label>
                <select
                  id="candidate-gender"
                  value={modalForm.gender || ''}
                  onChange={(e) => setModalForm({ ...modalForm, gender: e.target.value })}
                >
                  <option value="">Chọn giới tính</option>
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Khác">Khác</option>
                  <option value="Không muốn tiết lộ">Không muốn tiết lộ</option>
                </select>
              </div>

              <div className="itv-form-group">
                <label htmlFor="candidate-summary">Giới thiệu bản thân / Mục tiêu nghề nghiệp</label>
                <textarea
                  id="candidate-summary"
                  rows={5}
                  maxLength={5000}
                  value={modalForm.summary || ''}
                  onChange={(e) => setModalForm({ ...modalForm, summary: e.target.value })}
                  placeholder="Tóm tắt kinh nghiệm, kỹ năng và mục tiêu nghề nghiệp của bạn"
                />
              </div>

              <div className="itv-modal-actions">
                <button type="button" className="itv-btn-cancel" onClick={closeModal}>
                  Hủy
                </button>
                <button type="submit" className="itv-btn-save" disabled={isSavingBasicInfo}>
                  {isSavingBasicInfo ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalType === 'general' && (
        <div className="itv-modal-overlay" onClick={closeModal} role="dialog" aria-modal="true">
          <div className="itv-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="itv-modal-header">
              <div className="itv-modal-title-row">
                <SquarePen size={18} className="itv-modal-title-icon" />
                <h3>Cập nhật Thông tin chung</h3>
              </div>
              <button type="button" className="itv-modal-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveGeneralInfo} className="itv-modal-form">
              <div className="itv-form-group">
                <label htmlFor="candidate-experience-years">Tổng số năm kinh nghiệm</label>
                <input
                  id="candidate-experience-years"
                  type="text"
                  maxLength={100}
                  value={modalForm.experienceYears || ''}
                  onChange={(e) => setModalForm({ ...modalForm, experienceYears: e.target.value })}
                  placeholder="Ví dụ: 3 năm"
                />
              </div>

              <div className="itv-form-group">
                <label htmlFor="candidate-current-level">Cấp bậc hiện tại</label>
                <input
                  id="candidate-current-level"
                  type="text"
                  maxLength={100}
                  value={modalForm.currentLevel || ''}
                  onChange={(e) => setModalForm({ ...modalForm, currentLevel: e.target.value })}
                  placeholder="Ví dụ: Nhân viên"
                />
              </div>

              <div className="itv-form-group">
                <label htmlFor="candidate-work-type">Hình thức làm việc mong muốn</label>
                <input
                  id="candidate-work-type"
                  type="text"
                  maxLength={100}
                  value={modalForm.workType || ''}
                  onChange={(e) => setModalForm({ ...modalForm, workType: e.target.value })}
                  placeholder="Ví dụ: Toàn thời gian, Hybrid"
                />
              </div>

              <div className="itv-form-group">
                <label htmlFor="candidate-expected-salary">Mức lương mong muốn</label>
                <input
                  id="candidate-expected-salary"
                  type="text"
                  maxLength={100}
                  value={modalForm.expectedSalary || ''}
                  onChange={(e) => setModalForm({ ...modalForm, expectedSalary: e.target.value })}
                  placeholder="Ví dụ: 20–30 triệu/tháng"
                />
              </div>

              <div className="itv-modal-actions">
                <button type="button" className="itv-btn-cancel" onClick={closeModal}>
                  Hủy
                </button>
                <button type="submit" className="itv-btn-save" disabled={isSavingGeneralInfo}>
                  {isSavingGeneralInfo ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalType === 'coverLetter' && (
        <div className="itv-modal-overlay" onClick={closeModal} role="dialog" aria-modal="true">
          <div className="itv-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="itv-modal-header">
              <div className="itv-modal-title-row">
                <FileText size={18} className="itv-modal-title-icon" />
                <h3>Chỉnh sửa Thư xin việc</h3>
              </div>
              <button type="button" className="itv-modal-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveCoverLetter} className="itv-modal-form">
              <div className="itv-form-group">
                <label htmlFor="candidate-cover-letter">Nội dung thư xin việc</label>
                <textarea
                  id="candidate-cover-letter"
                  rows={8}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db', resize: 'vertical' }}
                  value={modalForm.coverLetter || ''}
                  onChange={(e) => setModalForm({ ...modalForm, coverLetter: e.target.value })}
                  placeholder="Giới thiệu bản thân, kỹ năng và lý do muốn ứng tuyển..."
                />
              </div>

              <div className="itv-modal-actions">
                <button type="button" className="itv-btn-cancel" onClick={closeModal}>
                  Hủy
                </button>
                <button type="submit" className="itv-btn-save" disabled={isSavingCoverLetter}>
                  {isSavingCoverLetter ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TOAST THÔNG BÁO */}
      {toastMessage && (
        <div className="itv-toast-notify" role="status">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* MODAL KHÓA QUYỀN LỢI TIỆN ÍCH CHO ỨNG VIÊN */}
      <CandidateBenefitLimitModal
        isOpen={showBenefitModal}
        onClose={() => setShowBenefitModal(false)}
      />
    </div>
  );
};
