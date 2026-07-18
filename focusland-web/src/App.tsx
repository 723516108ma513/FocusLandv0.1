import {
  BookOpen,
  Bot,
  BrainCircuit,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleUserRound,
  ClipboardList,
  Clock3,
  CloudSun,
  Home,
  Lightbulb,
  Leaf,
  MessageCircle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Target,
  Timer,
  Trees,
  UserRound,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import { ThreeIsland } from './island3d/ThreeIsland';
import islandPreviewAsset from './assets/island-preview-v2.jpg';
import { NotesPanel } from './notes/NotesPanel';
import { PinnedNoteWidget } from './notes/PinnedNoteWidget';
import { useNotes } from './notes/useNotes';
import type { Note } from './notes/types';

type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
type PlanTab = 'long' | 'week' | 'today';

type Task = {
  taskId: number;
  title: string;
  status: TaskStatus;
  taskDate: string;
};

type Goal = {
  goalId?: number;
  title: string;
  progress: number;
  caption: string;
  pomodoros?: number;
  targetPomodoros?: number;
};

type ChatMessage = {
  from: 'ai' | 'user';
  text: string;
};

type ShopCategory = 'scene' | 'plant' | 'decor';

type ShopItem = {
  id: string;
  category: ShopCategory;
  name: string;
  price: number;
  tag: string;
  sprite?: string;
};

type PlacedDecoration = {
  instanceId: number;
  itemId: string;
  x: number;
  y: number;
};

type IslandWorkspace = {
  equipped: string;
  visualMode: 'soft3d' | 'pixel';
  decorations: PlacedDecoration[];
};

type ApiResponse<T> = {
  code: number;
  message: string;
  data: T;
};

type ServerUser = {
  userId: number;
  nickname: string;
  aiPartnerName: string;
  totalFocusMinutes: number;
  totalPomodoros: number;
};

const apiBase = '/api';
const focusSeconds = 25 * 60;

const defaultTasks: Task[] = [
  { taskId: 1, title: '复习函数极限', status: 'IN_PROGRESS', taskDate: '2026-04-29' },
  { taskId: 2, title: '整理英语错题', status: 'PENDING', taskDate: '2026-04-29' },
  { taskId: 3, title: '阅读 30 分钟', status: 'COMPLETED', taskDate: '2026-04-29' },
];

const goalMap: Record<PlanTab, { title: string; goals: Goal[] }> = {
  long: {
    title: '长期目标',
    goals: [
      { title: '三个月内完成高数一轮复习', progress: 42, caption: '愿景目标', pomodoros: 18, targetPomodoros: 42 },
      { title: '建立稳定晚间阅读习惯', progress: 58, caption: '习惯目标', pomodoros: 11, targetPomodoros: 19 },
      { title: '把专注时长稳定到 45 分钟', progress: 35, caption: '能力目标', pomodoros: 7, targetPomodoros: 20 },
    ],
  },
  week: {
    title: '周目标',
    goals: [
      { title: '本周完成 12 个番茄钟', progress: 67, caption: '本周进度', pomodoros: 8, targetPomodoros: 12 },
      { title: '英语错题复盘 4 次', progress: 50, caption: '复盘任务', pomodoros: 4, targetPomodoros: 8 },
      { title: '完成两次深度专注块', progress: 40, caption: '挑战目标', pomodoros: 2, targetPomodoros: 5 },
    ],
  },
  today: {
    title: '今日目标',
    goals: [
      { title: '完成一个 25 分钟番茄钟', progress: 75, caption: '今日核心', pomodoros: 3, targetPomodoros: 4 },
      { title: '睡前写 3 行记录', progress: 30, caption: '记录本', pomodoros: 1, targetPomodoros: 3 },
      { title: '整理明天的第一项任务', progress: 20, caption: '收尾动作', pomodoros: 0, targetPomodoros: 2 },
    ],
  },
};

const navItems = [
  { id: 'home', label: '首页', icon: Home },
  { id: 'plan', label: '计划', icon: CalendarDays },
  { id: 'island', label: '小岛', icon: Trees },
  { id: 'ai', label: '伙伴', icon: MessageCircle },
  { id: 'me', label: '我的', icon: UserRound },
] as const;

type TabId = (typeof navItems)[number]['id'];

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [userId, setUserId] = useState(1);
  const [nickname, setNickname] = useState('Focus Pilot');
  const [partnerName, setPartnerName] = useState('小专');
  const [tasks, setTasks] = useState<Task[]>(defaultTasks);
  const [newTask, setNewTask] = useState('');
  const [selfNote, setSelfNote] = useState('今天不用证明自己很厉害，只要把注意力温柔地带回来。');
  const [notebook, setNotebook] = useState('番茄钟结束后，记录一下分心出现在哪个时间点。');
  const [selectedTaskId, setSelectedTaskId] = useState(defaultTasks[0].taskId);
  const [secondsLeft, setSecondsLeft] = useState(focusSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(7);
  const [focusMinutes, setFocusMinutes] = useState(185);
  const [isOnline, setIsOnline] = useState(false);
  const [notice, setNotice] = useState('核心功能已就绪');
  const [activeSheet, setActiveSheet] = useState<string | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [isAiReplying, setIsAiReplying] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { from: 'ai', text: '我在。今天先守住一个 25 分钟，我们不用急着变完美。' },
  ]);

  const completedTasks = tasks.filter((task) => task.status === 'COMPLETED').length;
  const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const selectedTask = tasks.find((task) => task.taskId === selectedTaskId) ?? tasks[0];
  const plantedTrees = Math.min(100, Math.max(18, Math.floor(focusMinutes / 5)));
  const timerProgress = 1 - secondsLeft / focusSeconds;
  const notesSystem = useNotes(notebook);

  useEffect(() => {
    bootstrap();
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          finishPomodoro();
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  async function bootstrap() {
    try {
      const register = await fetch(`${apiBase}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: `app-demo-${Date.now()}`,
          password: 'pass1234',
          nickname: 'Focus Pilot',
        }),
      });
      const body = (await register.json()) as ApiResponse<{ userId: number; user: ServerUser }>;
      setUserId(body.data.userId);
      setNickname(body.data.user.nickname);
      setPartnerName(body.data.user.aiPartnerName);
      setFocusMinutes(body.data.user.totalFocusMinutes || 185);
      setCompletedPomodoros(body.data.user.totalPomodoros || 7);
      setIsOnline(true);
    } catch {
      setIsOnline(false);
    }
  }

  async function request<T>(path: string, options: RequestInit = {}) {
    const response = await fetch(`${apiBase}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': String(userId),
        ...options.headers,
      },
    });
    const body = (await response.json()) as ApiResponse<T>;
    if (!response.ok || body.code !== 200) throw new Error(body.message);
    return body.data;
  }

  function addTask() {
    const title = newTask.trim();
    if (!title) {
      setNotice('先写下一个待办内容');
      return;
    }
    const task: Task = {
      taskId: Date.now(),
      title,
      status: 'PENDING',
      taskDate: new Date().toISOString().slice(0, 10),
    };
    setTasks((current) => [task, ...current]);
    setNewTask('');
    setNotice(`已加入待办：${title}`);
    request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title, level: 'DAILY' }),
    }).catch(() => setIsOnline(false));
  }

  function toggleTask(taskId: number) {
    const target = tasks.find((task) => task.taskId === taskId);
    setTasks((current) =>
      current.map((task) =>
        task.taskId === taskId
          ? { ...task, status: task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED' }
          : task,
      ),
    );
    if (target) setNotice(target.status === 'COMPLETED' ? '已恢复为待开始' : `已完成：${target.title}`);
  }

  function saveNote(noteType: string, content: string) {
    if (!content.trim()) return;
    request('/plan/notes', {
      method: 'POST',
      body: JSON.stringify({ noteType, content }),
    }).catch(() => setIsOnline(false));
  }

  function startPomodoro() {
    setIsRunning(true);
    setTasks((current) =>
      current.map((task) => (task.taskId === selectedTask?.taskId ? { ...task, status: 'IN_PROGRESS' } : task)),
    );
    setNotice(`番茄钟开始：${selectedTask?.title ?? '当前任务'}`);
  }

  function startTaskPomodoro(taskId: number) {
    const task = tasks.find((item) => item.taskId === taskId);
    setSelectedTaskId(taskId);
    setSecondsLeft(focusSeconds);
    setIsRunning(true);
    setTasks((current) => current.map((item) => (item.taskId === taskId ? { ...item, status: 'IN_PROGRESS' } : item)));
    setActiveTab('island');
    if (task) setNotice(`已开启番茄钟：${task.title}`);
  }

  function startGoalPomodoro(goalTitle: string) {
    const existingTask = tasks.find((task) => task.title === goalTitle);
    const nextTaskId = existingTask?.taskId ?? Date.now();
    setSelectedTaskId(nextTaskId);
    setSecondsLeft(focusSeconds);
    setIsRunning(true);
    setTasks((current) => {
      if (existingTask) {
        return current.map((task) => (task.taskId === nextTaskId ? { ...task, status: 'IN_PROGRESS' } : task));
      }
      return [
        {
          taskId: nextTaskId,
          title: goalTitle,
          status: 'IN_PROGRESS',
          taskDate: new Date().toISOString().slice(0, 10),
        },
        ...current,
      ];
    });
    setActiveTab('island');
    setNotice(`已开启目标番茄钟：${goalTitle}`);
  }

  function resetPomodoro() {
    setIsRunning(false);
    setSecondsLeft(focusSeconds);
    setNotice('番茄钟已重置');
  }

  function finishPomodoro() {
    setIsRunning(false);
    setSecondsLeft(focusSeconds);
    setCompletedPomodoros((current) => current + 1);
    setFocusMinutes((current) => current + 25);
    if (selectedTask) {
      setTasks((current) =>
        current.map((task) => (task.taskId === selectedTask.taskId ? { ...task, status: 'COMPLETED' } : task)),
      );
    }
    setNotice('完成一个番茄钟，小岛长大一点');
  }

  async function sendMessage(messageOverride?: string) {
    const message = (messageOverride ?? chatInput).trim();
    if (!message) {
      setNotice('先写一句想和伙伴说的话');
      return;
    }
    setChatInput('');
    setIsAiReplying(true);
    setChatMessages((current) => [...current, { from: 'user', text: message }]);
    try {
      const reply = await request<{ responseText: string }>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message }),
      });
      setChatMessages((current) => [...current, { from: 'ai', text: reply.responseText }]);
    } catch {
      setIsOnline(false);
      setNotice('AI 暂时离线，已使用本地回复');
      setChatMessages((current) => [
        ...current,
        { from: 'ai', text: '我先用本地模式陪你。把事情切小，我们现在就开始。' },
      ]);
    } finally {
      setIsAiReplying(false);
    }
  }

  return (
    <main className="mobile-stage">
      <section className="phone-shell">
        <StatusBar online={isOnline} />
        <div className="screen-content">
          {activeTab === 'home' && (
            <HomeScreen
              nickname={nickname}
              partnerName={partnerName}
              progress={progress}
              tasks={tasks}
              selfNote={selfNote}
              focusMinutes={focusMinutes}
              completedPomodoros={completedPomodoros}
              pinnedNote={notesSystem.pinnedNote}
              onSelfNote={setSelfNote}
              onSaveNote={saveNote}
              onOpenNotes={() => setNotesOpen(true)}
              onCreateNote={() => {
                notesSystem.createNote();
                setNotesOpen(true);
                setNotice('已新建一条记录');
              }}
              onToggleTask={toggleTask}
              onStartFocus={startTaskPomodoro}
              newTask={newTask}
              onNewTask={setNewTask}
              onAddTask={addTask}
            />
          )}

          {activeTab === 'plan' && <PlanScreen userId={userId} tasks={tasks} onStartGoalFocus={startGoalPomodoro} />}

          {activeTab === 'island' && (
            <IslandScreen
              task={selectedTask}
              tasks={tasks}
              secondsLeft={secondsLeft}
              isRunning={isRunning}
              timerProgress={timerProgress}
              plantedTrees={plantedTrees}
              focusMinutes={focusMinutes}
              completedPomodoros={completedPomodoros}
              selectedTaskId={selectedTaskId}
              onSelectTask={setSelectedTaskId}
              onStart={startPomodoro}
              onPause={() => setIsRunning(false)}
              onReset={resetPomodoro}
              onFinish={finishPomodoro}
              pinnedNote={notesSystem.pinnedNote}
              onOpenNotes={() => setNotesOpen(true)}
              onFeedback={setNotice}
            />
          )}

          {activeTab === 'ai' && (
            <AiScreen
              partnerName={partnerName}
              chatInput={chatInput}
              messages={chatMessages}
              isReplying={isAiReplying}
              onInput={setChatInput}
              onSend={sendMessage}
            />
          )}

          {activeTab === 'me' && (
            <MeScreen
              nickname={nickname}
              focusMinutes={focusMinutes}
              completedPomodoros={completedPomodoros}
              plantedTrees={plantedTrees}
              isOnline={isOnline}
              onOpenSetting={(name) => {
                setActiveSheet(name);
                setNotice(`已打开：${name}`);
              }}
            />
          )}
        </div>
        <Toast text={notice} />
        {notesOpen && (
          <NotesPanel
            notes={notesSystem.notes}
            selectedNote={notesSystem.selectedNote}
            selectedNoteId={notesSystem.selectedNoteId}
            onClose={() => {
              if (notesSystem.selectedNote) saveNote('NOTEBOOK', notesSystem.selectedNote.content);
              setNotesOpen(false);
            }}
            onCreate={notesSystem.createNote}
            onSelect={notesSystem.setSelectedNoteId}
            onChange={(id, patch) => {
              notesSystem.updateNote(id, patch);
              if (id === notesSystem.pinnedNote?.id && patch.content !== undefined) setNotebook(patch.content);
            }}
            onDelete={notesSystem.deleteNote}
            onPin={notesSystem.pinNote}
          />
        )}
        {activeSheet && <ActionSheet title={activeSheet} onClose={() => setActiveSheet(null)} />}
        <BottomNav activeTab={activeTab} onChange={setActiveTab} />
      </section>
    </main>
  );
}

function StatusBar({ online }: { online: boolean }) {
  return (
    <header className="status-bar">
      <div>
        <span className="status-time">9:41</span>
        <strong>FocusLand</strong>
      </div>
      <span className={online ? 'sync-pill online' : 'sync-pill'}>{online ? '已同步' : '本地'}</span>
    </header>
  );
}

function HomeScreen({
  nickname,
  partnerName,
  progress,
  tasks,
  selfNote,
  focusMinutes,
  completedPomodoros,
  pinnedNote,
  onSelfNote,
  onSaveNote,
  onOpenNotes,
  onCreateNote,
  onToggleTask,
  onStartFocus,
  newTask,
  onNewTask,
  onAddTask,
}: {
  nickname: string;
  partnerName: string;
  progress: number;
  tasks: Task[];
  selfNote: string;
  focusMinutes: number;
  completedPomodoros: number;
  pinnedNote?: Note;
  onSelfNote: (value: string) => void;
  onSaveNote: (noteType: string, content: string) => void;
  onOpenNotes: () => void;
  onCreateNote: () => void;
  onToggleTask: (taskId: number) => void;
  onStartFocus: (taskId: number) => void;
  newTask: string;
  onNewTask: (value: string) => void;
  onAddTask: () => void;
}) {
  function addNoteAndOpen() {
    onCreateNote();
  }
  return (
    <section className="page home-page">
      <div className="hero-card glass-card">
        <span className="eyebrow">今日首页</span>
        <h1>{nickname}，今天把小岛种亮一点。</h1>
        <p>{partnerName} 会在你走神时轻轻提醒，也会记得你的进步。</p>
        <div className="daily-progress">
          <div>
            <strong>{progress}%</strong>
            <span>每日进度</span>
          </div>
          <div className="progress-track">
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <div className="stat-row">
        <MiniStat icon={<Clock3 size={18} />} label="专注" value={`${focusMinutes}m`} />
        <MiniStat icon={<Sprout size={18} />} label="番茄" value={completedPomodoros} />
      </div>

      <section className="glass-card app-section">
        <SectionTitle icon={<ClipboardList size={18} />} title="待办" />
        <div className="task-composer">
          <input
            value={newTask}
            onChange={(event) => onNewTask(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') onAddTask();
            }}
            placeholder="新增一个今日待办"
          />
          <button type="button" onClick={onAddTask} aria-label="新增待办">
            <Plus size={17} />
          </button>
        </div>
        <div className="todo-list">
          {tasks.map((task) => (
            <article className="todo-item" key={task.taskId}>
              <button
                className={`round-check ${task.status === 'COMPLETED' ? 'done' : ''}`}
                onClick={() => onToggleTask(task.taskId)}
                type="button"
                aria-label={`切换 ${task.title}`}
              >
                {task.status === 'COMPLETED' && <Check size={14} />}
              </button>
              <div>
                <strong>{task.title}</strong>
                <span>{task.status === 'COMPLETED' ? '已完成' : task.status === 'IN_PROGRESS' ? '进行中' : '待开始'}</span>
              </div>
              <button className="soft-icon" type="button" onClick={() => onStartFocus(task.taskId)} aria-label="开始专注">
                <Play size={15} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="glass-card app-section">
        <SectionTitle icon={<Sparkles size={18} />} title="写给自己的话" />
        <textarea
          value={selfNote}
          onChange={(event) => onSelfNote(event.target.value)}
          onBlur={() => onSaveNote('SELF_NOTE', selfNote)}
          rows={3}
        />
      </section>

      <section className="glass-card app-section">
        <div className="section-title">
          <div>
            <BookOpen size={18} />
            <strong>记录本</strong>
          </div>
          <button className="section-icon-button" type="button" onClick={addNoteAndOpen} aria-label="新增记录">
            <Plus size={16} />
          </button>
        </div>
        <PinnedNoteWidget note={pinnedNote} onOpen={onOpenNotes} />
      </section>
    </section>
  );
}

function PlanScreen({
  userId,
  tasks,
  onStartGoalFocus,
}: {
  userId: number;
  tasks: Task[];
  onStartGoalFocus: (goalTitle: string) => void;
}) {
  const [planTab, setPlanTab] = useState<PlanTab>('long');
  const [selectedDay, setSelectedDay] = useState(2);
  const [calendarExpanded, setCalendarExpanded] = useState(true);
  const [pomoEdits, setPomoEdits] = useState<Record<string, number>>({});
  const [draftGoal, setDraftGoal] = useState('');
  const [planMessage, setPlanMessage] = useState('点击日历日期可查看当天完成记录');
  const [customGoals, setCustomGoals] = useState<Record<PlanTab, Goal[]>>({ long: [], week: [], today: [] });
  const calendarDays = ['一', '二', '三', '四', '五', '六', '日'];
  const dayRecords = useMemo(() => {
    const todayCompleted = tasks.filter((task) => task.status === 'COMPLETED').map((task) => task.title);
    return [
      { date: 27, pomodoros: 2, minutes: 50, completed: ['整理周目标', '阅读 20 分钟'] },
      { date: 28, pomodoros: 3, minutes: 75, completed: ['英语错题复盘', '完成一轮番茄钟', '写复盘便签'] },
      {
        date: 29,
        pomodoros: Math.max(1, todayCompleted.length + 1),
        minutes: Math.max(25, todayCompleted.length * 25),
        completed: todayCompleted.length ? todayCompleted : ['暂无已完成任务，先完成一个待办吧'],
      },
      { date: 30, pomodoros: 1, minutes: 25, completed: ['制定明日计划'] },
      { date: 1, pomodoros: 4, minutes: 100, completed: ['长期目标拆解', '深度专注两轮', '复习函数极限'] },
      { date: 2, pomodoros: 0, minutes: 0, completed: ['还没有记录'] },
      { date: 3, pomodoros: 0, minutes: 0, completed: ['还没有记录'] },
    ];
  }, [tasks]);
  const selectedRecord = dayRecords[selectedDay];
  const activeGroup = goalMap[planTab];
  const visibleGoals = [
    ...activeGroup.goals,
    ...customGoals[planTab],
  ].map((goal) => {
    const target = goal.targetPomodoros ?? 4;
    const edited = pomoEdits[goal.title] ?? goal.pomodoros ?? 0;
    return {
      ...goal,
      pomodoros: edited,
      targetPomodoros: target,
      progress: Math.min(100, Math.round((edited / target) * 100)),
    };
  });

  function goalLevel(tab: PlanTab) {
    if (tab === 'long') return 'LONG_TERM';
    if (tab === 'week') return 'WEEKLY';
    return 'DAILY';
  }

  async function addGoal() {
    const title = draftGoal.trim();
    if (!title) {
      setPlanMessage('先写下一个目标内容');
      return;
    }
    const optimistic: Goal = {
      title,
      progress: 0,
      caption: planTab === 'long' ? '新增长期' : planTab === 'week' ? '新增本周' : '新增今日',
      pomodoros: 0,
      targetPomodoros: planTab === 'today' ? 3 : planTab === 'week' ? 12 : 30,
    };
    setCustomGoals((current) => ({ ...current, [planTab]: [optimistic, ...current[planTab]] }));
    setDraftGoal('');
    setPlanMessage(`已新增目标：${title}`);
    try {
      const response = await fetch('/api/plan/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-User-Id': String(userId) },
        body: JSON.stringify({ level: goalLevel(planTab), title, progress: 0 }),
      });
      const body = (await response.json()) as ApiResponse<Goal>;
      if (body.data?.goalId) {
        setCustomGoals((current) => ({
          ...current,
          [planTab]: current[planTab].map((goal) => (goal.title === title ? { ...goal, goalId: body.data.goalId } : goal)),
        }));
      }
    } catch {
      // Local optimistic goal remains available in demo mode.
    }
  }

  return (
    <section className="page">
      <div className="page-heading">
        <span className="eyebrow">计划</span>
        <h2>目标和打卡</h2>
      </div>

      <section className="glass-card calendar-card">
        <div className="calendar-title">
          <strong>4 月</strong>
          <button
            className="calendar-toggle"
            type="button"
            onClick={() => {
              setCalendarExpanded((value) => !value);
              setPlanMessage(calendarExpanded ? '日历已收起' : '日历已展开');
            }}
          >
            {calendarExpanded ? '收起' : '展开'}
            {calendarExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
        <div className={`calendar-grid ${calendarExpanded ? 'expanded' : 'collapsed'}`}>
          {calendarDays.map((day, index) => (
            <button
              className={selectedDay === index ? 'active' : ''}
              type="button"
              key={day}
              onClick={() => {
                setSelectedDay(index);
                setPlanMessage(`正在查看 4 月 ${dayRecords[index].date} 日`);
              }}
            >
              <span>{day}</span>
              <strong>{dayRecords[index].date}</strong>
              <i style={{ height: `${Math.max(8, dayRecords[index].pomodoros * 12)}%` }} />
              <small>{dayRecords[index].pomodoros}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="glass-card day-review-card">
        <div className="day-review-head">
          <div>
            <span className="eyebrow">4 月 {selectedRecord.date} 日</span>
            <strong>当天完成</strong>
          </div>
          <div>
            <b>{selectedRecord.pomodoros}</b>
            <span>番茄钟</span>
          </div>
        </div>
        <div className="day-task-list">
          {selectedRecord.completed.map((item) => (
            <span key={item}>
              <Check size={13} />
              {item}
            </span>
          ))}
        </div>
      </section>

      <div className="plan-segment glass-card">
        <button className={planTab === 'long' ? 'active' : ''} type="button" onClick={() => { setPlanTab('long'); setPlanMessage('已切换到长期目标'); }}>
          长期
        </button>
        <button className={planTab === 'week' ? 'active' : ''} type="button" onClick={() => { setPlanTab('week'); setPlanMessage('已切换到本周目标'); }}>
          本周
        </button>
        <button className={planTab === 'today' ? 'active' : ''} type="button" onClick={() => { setPlanTab('today'); setPlanMessage('已切换到今日目标'); }}>
          今日
        </button>
      </div>

      <section className="goal-composer glass-card">
        <input
          value={draftGoal}
          onChange={(event) => setDraftGoal(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') addGoal();
          }}
          placeholder={`新增${activeGroup.title}`}
        />
        <button type="button" onClick={addGoal}>
          <Plus size={17} />
        </button>
      </section>
      <p className="inline-status">{planMessage}</p>

      <GoalGroup
        title={activeGroup.title}
        goals={visibleGoals}
        onPomodoroChange={(goal, value) => {
          setPomoEdits((current) => ({ ...current, [goal.title]: value }));
          setPlanMessage(`${goal.title} 已完成 ${value} 个番茄钟`);
          const nextProgress = Math.min(100, Math.round((value / (goal.targetPomodoros ?? 4)) * 100));
          if (goal.goalId) {
            fetch(`/api/plan/goals/${goal.goalId}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', 'X-User-Id': String(userId) },
              body: JSON.stringify({ progress: nextProgress, completed: nextProgress >= 100 }),
            }).catch(() => undefined);
          }
        }}
        onGoalClick={(goal) => {
          const target = goal.targetPomodoros ?? 4;
          const nextPomodoros = Math.min(target, (goal.pomodoros ?? 0) + 1);
          const nextProgress = Math.min(100, Math.round((nextPomodoros / target) * 100));
          setPomoEdits((current) => ({ ...current, [goal.title]: nextPomodoros }));
          setPlanMessage(`${goal.title} 进度已更新到 ${nextPomodoros}/${target}`);
          if (goal.goalId) {
            fetch(`/api/plan/goals/${goal.goalId}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', 'X-User-Id': String(userId) },
              body: JSON.stringify({ progress: nextProgress, completed: nextProgress >= 100 }),
            }).catch(() => undefined);
          }
        }}
        onStartGoalFocus={(goal) => onStartGoalFocus(goal.title)}
      />

    </section>
  );
}

function IslandScreen({
  task,
  tasks,
  secondsLeft,
  isRunning,
  timerProgress,
  plantedTrees,
  focusMinutes,
  completedPomodoros,
  selectedTaskId,
  onSelectTask,
  onStart,
  onPause,
  onReset,
  onFinish,
  pinnedNote,
  onOpenNotes,
  onFeedback,
}: {
  task?: Task;
  tasks: Task[];
  secondsLeft: number;
  isRunning: boolean;
  timerProgress: number;
  plantedTrees: number;
  focusMinutes: number;
  completedPomodoros: number;
  selectedTaskId: number;
  onSelectTask: (taskId: number) => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onFinish: () => void;
  pinnedNote?: Note;
  onOpenNotes: () => void;
  onFeedback: (message: string) => void;
}) {
  const [islandOpen, setIslandOpen] = useState(false);
  const [isEnteringIsland, setIsEnteringIsland] = useState(false);
  const [shopCategory, setShopCategory] = useState<ShopCategory>('decor');
  const [workspace, setWorkspace] = useState<IslandWorkspace>(() => {
    const fallback: IslandWorkspace = {
      equipped: 'sun-camp',
      visualMode: 'soft3d',
      decorations: [
        { instanceId: 1, itemId: 'mailbox', x: 35, y: 67 },
        { instanceId: 2, itemId: 'coffee-table', x: 73, y: 72 },
        { instanceId: 3, itemId: 'sunflower', x: 18, y: 42 },
        { instanceId: 4, itemId: 'beach-chair', x: 84, y: 52 },
      ],
    };
    try {
      const saved = window.localStorage.getItem('focusland-island-workspace');
      if (!saved) return fallback;
      const parsed = JSON.parse(saved) as Partial<IslandWorkspace>;
      return {
        equipped: typeof parsed.equipped === 'string' ? parsed.equipped : fallback.equipped,
        visualMode: parsed.visualMode === 'pixel' ? 'pixel' : 'soft3d',
        decorations: Array.isArray(parsed.decorations) ? parsed.decorations : fallback.decorations,
      };
    } catch {
      return fallback;
    }
  });
  const [selectedDecorationId, setSelectedDecorationId] = useState<number | null>(1);
  const shopRef = useRef<HTMLElement | null>(null);
  const { equipped, visualMode, decorations: placedDecorations } = workspace;
  const selectedDecoration = placedDecorations.find((item) => item.instanceId === selectedDecorationId);
  const islandProfile = getIslandProfile(plantedTrees, focusMinutes, completedPomodoros);

  useEffect(() => {
    window.localStorage.setItem('focusland-island-workspace', JSON.stringify(workspace));
  }, [workspace]);

  function openIslandImmersive() {
    setIsEnteringIsland(true);
    window.setTimeout(() => {
      setIslandOpen(true);
      setIsEnteringIsland(false);
    }, 260);
  }

  function openShop(category: ShopCategory) {
    setShopCategory(category);
    window.setTimeout(() => shopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
    onFeedback(category === 'scene' ? '正在选择小岛主题' : category === 'plant' ? '正在选择植物装扮' : '正在选择岛屿装饰');
  }

  function placeItem(item: ShopItem) {
    if (item.category === 'scene') {
      setWorkspace((current) => ({ ...current, equipped: item.id }));
      onFeedback(`已切换主题：${item.name}`);
      return;
    }
    const next: PlacedDecoration = {
      instanceId: Date.now(),
      itemId: item.id,
      x: 44 + (placedDecorations.length % 5) * 8,
      y: 46 + (placedDecorations.length % 4) * 8,
    };
    setWorkspace((current) => ({ ...current, decorations: [...current.decorations, next] }));
    setSelectedDecorationId(next.instanceId);
    setIslandOpen(true);
    onFeedback(`已放置：${item.name}`);
  }

  function moveDecoration(instanceId: number, x: number, y: number) {
    setWorkspace((current) => ({
      ...current,
      decorations: current.decorations.map((item) =>
        item.instanceId === instanceId
          ? { ...item, x: Math.max(6, Math.min(94, x)), y: Math.max(14, Math.min(88, y)) }
          : item,
      ),
    }));
  }

  function removeSelectedDecoration() {
    if (!selectedDecorationId) {
      onFeedback('先点选一个小岛装扮');
      return;
    }
    setWorkspace((current) => ({
      ...current,
      decorations: current.decorations.filter((item) => item.instanceId !== selectedDecorationId),
    }));
    setSelectedDecorationId(null);
    onFeedback('已移除选中的装扮');
  }

  return (
    <section className="page island-page">
      <div className="island-header">
        <div>
          <span className="eyebrow">FocusLand 生长空间</span>
          <h2>专注会在这里安静生长。</h2>
        </div>
        <span>{islandProfile.stage}</span>
      </div>

      <div className="island-mode-switch glass-card" aria-label="小岛视觉模式">
        <button
          className={visualMode === 'soft3d' ? 'active' : ''}
          type="button"
          onClick={() => {
            setWorkspace((current) => ({ ...current, visualMode: 'soft3d' }));
            onFeedback('已切换为柔和 3D 风格');
          }}
        >
          <CloudSun size={16} />
          柔和 3D
        </button>
        <button
          className={visualMode === 'pixel' ? 'active' : ''}
          type="button"
          onClick={() => {
            setWorkspace((current) => ({ ...current, visualMode: 'pixel' }));
            onFeedback('已切换为像素岛风格');
          }}
        >
          <Trees size={16} />
          像素岛
        </button>
      </div>

      <IslandPreview
        plantedTrees={plantedTrees}
        focusMinutes={focusMinutes}
        completedPomodoros={completedPomodoros}
        equipped={equipped}
        visualMode={visualMode}
        isEntering={isEnteringIsland}
        profile={islandProfile}
        placedDecorations={placedDecorations}
        onOpen={openIslandImmersive}
      />

      <section className="island-growth-card glass-card">
        <div>
          <span>成长进度</span>
          <strong>{plantedTrees}/100 树位</strong>
        </div>
        <div className="island-growth-track">
          <span style={{ width: `${plantedTrees}%` }} />
        </div>
        <p>{islandProfile.unlockText}</p>
      </section>

      <div className="island-quick-actions">
        <button className="primary-button" type="button" onClick={openIslandImmersive}>
          <Trees size={18} />
          进入小岛
        </button>
        <button className="icon-text-button" type="button" onClick={() => openShop('decor')}>
          <Sparkles size={18} />
          装扮商店
        </button>
      </div>

      <PinnedNoteWidget note={pinnedNote} onOpen={onOpenNotes} compact />

      {islandOpen && (
        <section className="island-editor-panel">
          <div className="island-editor-head glass-card">
            <div>
              <span className="eyebrow">3D 小岛</span>
              <strong>点击地面放置，拖动视角查看</strong>
            </div>
            <button type="button" onClick={() => setIslandOpen(false)}>收起</button>
          </div>
          <IslandEditor
            plantedTrees={plantedTrees}
            equipped={equipped}
            visualMode={visualMode}
            placedDecorations={placedDecorations}
            selectedDecorationId={selectedDecorationId}
            onSelect={setSelectedDecorationId}
            onMove={moveDecoration}
            onOpenShop={openShop}
            onRemove={removeSelectedDecoration}
            onClose={() => setIslandOpen(false)}
          />
          {visualMode === 'soft3d' && <ThreeIsland plantedTrees={plantedTrees} />}
        </section>
      )}

      {false && islandOpen && (
        <section className="island-detail glass-card">
          <div>
            <span className="eyebrow">岛屿状态</span>
            <strong>{equipped === 'sun-camp' ? '向日葵露营地' : equipped === 'blue-cabin' ? '海岸蓝屋' : '暖光菜园'}</strong>
            <p>已解锁 {plantedTrees} 个树位，继续专注可以让岛上的菜地、花田和海岸装饰变得更丰富。</p>
          </div>
          <div className="island-detail-actions">
            <button type="button" onClick={() => openShop('scene')}>换主题</button>
            <button type="button" onClick={() => setIslandOpen(false)}>收起</button>
          </div>
        </section>
      )}

      <section className="timer-card glass-card">
        <div className="timer-focus-row">
          <div className="timer-copy">
            <span>当前番茄钟</span>
            <strong>{formatSeconds(secondsLeft)}</strong>
            <p>{task?.title ?? '自由专注'}</p>
          </div>
          <div className="timer-ring" style={{ ['--timer-progress' as string]: `${Math.round(timerProgress * 360)}deg` }}>
            <span>{Math.round(timerProgress * 100)}%</span>
          </div>
        </div>
        <div className="timer-bar">
          <span style={{ width: `${Math.round(timerProgress * 100)}%` }} />
        </div>
        <select value={selectedTaskId} onChange={(event) => onSelectTask(Number(event.target.value))}>
          {tasks.map((item) => (
            <option value={item.taskId} key={item.taskId}>
              {item.title}
            </option>
          ))}
        </select>
        <div className="timer-actions">
          <button className="primary-button" type="button" onClick={isRunning ? onPause : onStart}>
            {isRunning ? <Pause size={18} /> : <Play size={18} />}
            {isRunning ? '暂停' : '开始'}
          </button>
          <button className="icon-action" type="button" onClick={onReset} aria-label="重置计时">
            <RotateCcw size={18} />
          </button>
          <button className="icon-action" type="button" onClick={onFinish} aria-label="完成番茄钟">
            <Check size={18} />
          </button>
        </div>
      </section>

      <div className="stat-row">
        <MiniStat icon={<Timer size={18} />} label="累计" value={`${focusMinutes}m`} />
        <MiniStat icon={<Leaf size={18} />} label="完成" value={completedPomodoros} />
      </div>

      <IslandShop
        shopRef={shopRef}
        category={shopCategory}
        equipped={equipped}
        placedDecorations={placedDecorations}
        selectedDecoration={selectedDecoration}
        onCategory={setShopCategory}
        onPlace={placeItem}
        onRemove={removeSelectedDecoration}
        onFeedback={onFeedback}
      />
    </section>
  );
}

function AiScreen({
  partnerName,
  chatInput,
  messages,
  isReplying,
  onInput,
  onSend,
}: {
  partnerName: string;
  chatInput: string;
  messages: ChatMessage[];
  isReplying: boolean;
  onInput: (value: string) => void;
  onSend: (messageOverride?: string) => void;
}) {
  const feedRef = useRef<HTMLDivElement | null>(null);
  const suggestions = [
    { icon: Lightbulb, label: '帮我拆解任务', prompt: '帮我把今天最重要的任务拆成三个可以立刻行动的小步骤。' },
    { icon: BrainCircuit, label: '整理当前思路', prompt: '我现在有点乱，请用三个问题帮我理清当前最该做的事。' },
    { icon: ShieldCheck, label: '开始专注陪伴', prompt: '我要开始一个番茄钟，请给我一句简短的专注提醒。' },
  ];

  useEffect(() => {
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: 'smooth' });
  }, [isReplying, messages]);

  return (
    <section className="page ai-page">
      <div className="partner-card glass-card">
        <div className="partner-avatar-wrap">
          <div className="partner-avatar">
            <Bot size={30} />
          </div>
          <span className="partner-online" aria-label="伙伴在线" />
        </div>
        <div>
          <span className="eyebrow">你的 AI 伙伴</span>
          <h2>{partnerName}</h2>
          <p>温和、理性、少打扰。正在陪你保持今天的节奏。</p>
        </div>
      </div>

      <div className="ai-insight-strip" aria-label="今日陪伴状态">
        <span><BrainCircuit size={15} />专注节奏稳定</span>
        <span><ShieldCheck size={15} />隐私本地优先</span>
      </div>

      <div className="ai-suggestions" aria-label="快捷提问">
        {suggestions.map((suggestion) => {
          const Icon = suggestion.icon;
          return (
            <button type="button" onClick={() => onSend(suggestion.prompt)} disabled={isReplying} key={suggestion.label}>
              <Icon size={16} />
              {suggestion.label}
            </button>
          );
        })}
      </div>

      <div className="chat-feed" ref={feedRef} aria-live="polite">
        {messages.map((message, index) => (
          <div className={`chat-bubble ${message.from}`} key={`${message.from}-${index}`}>
            {message.text}
          </div>
        ))}
        {isReplying && (
          <div className="chat-bubble ai typing-bubble" aria-label="AI 正在思考">
            <i /><i /><i />
          </div>
        )}
      </div>

      <div className={`chat-composer glass-card ${chatInput.trim() ? 'has-content' : ''}`}>
        <input
          value={chatInput}
          onChange={(event) => onInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !isReplying) onSend();
          }}
          placeholder={isReplying ? '伙伴正在思考…' : '和小专说点什么'}
          disabled={isReplying}
        />
        <button type="button" onClick={() => onSend()} aria-label="发送" disabled={isReplying || !chatInput.trim()}>
          <Send size={18} />
        </button>
      </div>
    </section>
  );
}

function MeScreen({
  nickname,
  focusMinutes,
  completedPomodoros,
  plantedTrees,
  isOnline,
  onOpenSetting,
}: {
  nickname: string;
  focusMinutes: number;
  completedPomodoros: number;
  plantedTrees: number;
  isOnline: boolean;
  onOpenSetting: (name: string) => void;
}) {
  return (
    <section className="page">
      <div className="profile-card glass-card">
        <div className="profile-avatar">
          <CircleUserRound size={34} />
        </div>
        <div>
          <span className="eyebrow">我的</span>
          <h2>{nickname}</h2>
          <p>{isOnline ? '后端同步中' : '本地演示模式'}</p>
        </div>
      </div>

      <div className="profile-grid">
        <MiniStat icon={<Clock3 size={18} />} label="专注分钟" value={focusMinutes} />
        <MiniStat icon={<Timer size={18} />} label="番茄钟" value={completedPomodoros} />
        <MiniStat icon={<Sprout size={18} />} label="树木" value={plantedTrees} />
      </div>

      <section className="glass-card app-section">
        <SectionTitle icon={<Target size={18} />} title="偏好设置" />
        <div className="settings-list">
          <button type="button" onClick={() => onOpenSetting('AI 伙伴性格')}>
            AI 伙伴性格
            <ChevronRight size={17} />
          </button>
          <button type="button" onClick={() => onOpenSetting('专注提醒强度')}>
            专注提醒强度
            <ChevronRight size={17} />
          </button>
          <button type="button" onClick={() => onOpenSetting('小岛装饰背包')}>
            小岛装饰背包
            <ChevronRight size={17} />
          </button>
        </div>
      </section>
    </section>
  );
}

const shopItems = [
  { id: 'sun-camp', category: 'scene', name: '向日葵露营地', price: 120, tag: '海边帐篷' },
  { id: 'blue-cabin', category: 'scene', name: '海岸蓝屋', price: 160, tag: '小屋码头' },
  { id: 'gold-farm', category: 'scene', name: '暖光菜园', price: 140, tag: '南瓜花田' },
  { id: 'cedar', category: 'plant', name: '雪松树苗', price: 40, tag: '森林感' },
  { id: 'sunflower', category: 'plant', name: '向日葵丛', price: 55, tag: '高饱和' },
  { id: 'pumpkin', category: 'plant', name: '南瓜地块', price: 70, tag: '秋日感' },
  { id: 'mailbox', category: 'decor', name: '红色邮箱', price: 45, tag: '入口装饰' },
  { id: 'coffee-table', category: 'decor', name: '木桩咖啡桌', price: 80, tag: '露营角' },
  { id: 'beach-chair', category: 'decor', name: '海边躺椅', price: 90, tag: '度假风' },
] as const;

function getShopItem(itemId: string) {
  return shopItems.find((item) => item.id === itemId);
}

void IslandEditor;

function IslandPreview({
  plantedTrees,
  focusMinutes,
  completedPomodoros,
  equipped,
  visualMode,
  profile,
  isEntering,
  placedDecorations,
  onOpen,
}: {
  plantedTrees: number;
  focusMinutes: number;
  completedPomodoros: number;
  equipped: string;
  visualMode: 'soft3d' | 'pixel';
  profile: ReturnType<typeof getIslandProfile>;
  isEntering: boolean;
  placedDecorations: PlacedDecoration[];
  onOpen: () => void;
}) {
  const visibleTrees = Math.min(18, Math.max(5, Math.round(plantedTrees / 7)));
  const treeCloud = Array.from({ length: visibleTrees }, (_, index) => ({
    id: index,
    left: 18 + ((index * 17) % 62),
    top: 18 + ((index * 23) % 48),
    scale: 0.68 + (index % 5) * 0.08,
    delay: `${-(index % 6) * 0.42}s`,
  }));
  const villageUnlocked = plantedTrees >= 55;
  const gardenUnlocked = plantedTrees >= 35;

  return (
    <button
      className={`island-preview-card refined-island island-theme-${equipped} visual-${visualMode} weather-${profile.weather} ${isEntering ? 'entering' : ''}`}
      type="button"
      onClick={onOpen}
    >
      <img className="island-artwork" src={islandPreviewAsset} alt="FocusLand 专注小岛预览" />
      <div className="preview-sky"><span /><span /><span /></div>
      <div className="preview-sun" style={{ left: `${profile.sunX}%`, top: `${profile.sunY}%` }} />
      <div className="preview-water"><i /><i /><i /></div>
      <div className="preview-shore" />
      <div className="preview-land">
        <span className="preview-shadow" />
        <span className="preview-path path-main" />
        <span className="preview-path path-side" />
        <span className="preview-cabin" />
        {villageUnlocked && <span className="preview-cabin village-annex" />}
        <span className="preview-tent" />
        {gardenUnlocked && <span className="preview-farm" />}
        <span className="preview-mailbox" />
        <span className="preview-campfire" />
        <span className="preview-lamp lamp-one" />
        <span className="preview-lamp lamp-two" />
        <span className="preview-stones" />
        {treeCloud.map((tree) => (
          <span
            className="preview-tree growth-tree"
            style={{ left: `${tree.left}%`, top: `${tree.top}%`, transform: `scale(${tree.scale})`, animationDelay: tree.delay }}
            key={tree.id}
          />
        ))}
        {placedDecorations.slice(0, 6).map((decoration) => (
          <span
            className="preview-decoration"
            style={{ left: `${decoration.x}%`, top: `${decoration.y}%` }}
            key={decoration.instanceId}
          >
            <DecorationSprite itemId={decoration.itemId} compact />
          </span>
        ))}
      </div>
      <div className="preview-atmosphere">
        <span>{profile.weatherText}</span>
        <strong>{profile.stage}</strong>
        <small>{focusMinutes} 分钟 · {completedPomodoros} 个番茄钟</small>
      </div>
      <div className="preview-copy">
        <span>{profile.nextArea}</span>
        <strong>{plantedTrees}/100 树位</strong>
        <small>点击沉浸查看</small>
      </div>
    </button>
  );
}

function IslandEditor({
  plantedTrees,
  equipped,
  visualMode,
  placedDecorations,
  selectedDecorationId,
  onSelect,
  onMove,
  onOpenShop,
  onRemove,
  onClose,
}: {
  plantedTrees: number;
  equipped: string;
  visualMode: 'soft3d' | 'pixel';
  placedDecorations: PlacedDecoration[];
  selectedDecorationId: number | null;
  onSelect: (id: number | null) => void;
  onMove: (id: number, x: number, y: number) => void;
  onOpenShop: (category: ShopCategory) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const worldRef = useRef<HTMLDivElement | null>(null);
  const trees = useMemo(
    () =>
      Array.from({ length: 100 }, (_, index) => ({
        id: index,
        planted: index < plantedTrees,
        col: index % 10,
        row: Math.floor(index / 10),
        type: index % 6,
      })),
    [plantedTrees],
  );

  function dragDecoration(event: ReactPointerEvent<HTMLButtonElement>, decoration: PlacedDecoration) {
    const world = worldRef.current;
    if (!world) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    onSelect(decoration.instanceId);
    const rect = world.getBoundingClientRect();

    function move(pointerEvent: PointerEvent) {
      onMove(
        decoration.instanceId,
        ((pointerEvent.clientX - rect.left) / rect.width) * 100,
        ((pointerEvent.clientY - rect.top) / rect.height) * 100,
      );
    }

    function stop() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    }

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop, { once: true });
  }

  return (
    <section className="island-editor glass-card">
      <div className="island-editor-head">
        <div>
          <span className="eyebrow">岛屿编辑器</span>
          <strong>拖动装扮调整位置</strong>
        </div>
        <button type="button" onClick={onClose}>收起</button>
      </div>
      <div className={`island-world island-theme-${equipped} visual-${visualMode}`} ref={worldRef}>
        <div className="world-sky"><span className="cloud cloud-a" /><span className="cloud cloud-b" /></div>
        <div className="world-sea" />
        <div className="world-beach" />
        <div className="world-fence" />
        <div className="world-garden">{Array.from({ length: 36 }, (_, index) => <i key={index} />)}</div>
        <div className="world-cabin"><span /></div>
        <div className="world-tent"><span /></div>
        <div className="world-dock" />
        <div className="world-path path-one" />
        <div className="world-path path-two" />
        <div className="world-villager villager-one" />
        <div className="world-villager villager-two" />
        {trees.map((tree) => (
          <span
            className={`forest-tree type-${tree.type} ${tree.planted ? 'planted' : ''}`}
            style={{ left: `${4 + tree.col * 8.8 + ((tree.row * 3) % 4)}%`, top: `${13 + tree.row * 6.6}%` }}
            key={tree.id}
          />
        ))}
        {placedDecorations.map((decoration) => (
          <button
            className={`placed-decoration ${selectedDecorationId === decoration.instanceId ? 'selected' : ''}`}
            style={{ left: `${decoration.x}%`, top: `${decoration.y}%` }}
            type="button"
            onPointerDown={(event) => dragDecoration(event, decoration)}
            onClick={() => onSelect(decoration.instanceId)}
            key={decoration.instanceId}
          >
            <DecorationSprite itemId={decoration.itemId} />
          </button>
        ))}
      </div>
      <div className="island-editor-tools">
        <button type="button" onClick={() => onOpenShop('decor')}>添加装饰</button>
        <button type="button" onClick={() => onOpenShop('plant')}>添加植物</button>
        <button type="button" onClick={() => onOpenShop('scene')}>切换主题</button>
        <button type="button" onClick={onRemove}>移除选中</button>
      </div>
    </section>
  );
}

function DecorationSprite({ itemId, compact = false }: { itemId: string; compact?: boolean }) {
  const item = getShopItem(itemId);
  return <span className={`decoration-sprite ${compact ? 'compact' : ''} ${item?.id ?? itemId}`} aria-label={item?.name ?? itemId} />;
}

function PixelIsland({ plantedTrees, equipped, onOpen }: { plantedTrees: number; equipped: string; onOpen: () => void }) {
  const trees = useMemo(
    () =>
      Array.from({ length: 100 }, (_, index) => ({
        id: index,
        planted: index < plantedTrees,
        col: index % 10,
        row: Math.floor(index / 10),
        type: index % 6,
      })),
    [plantedTrees],
  );

  return (
    <button className={`forest-scene glass-card island-theme-${equipped}`} type="button" onClick={onOpen}>
      <div className="scene-sky">
        <span className="cloud cloud-a" />
        <span className="cloud cloud-b" />
      </div>
      <div className="scene-sea" />
      <div className="scene-beach" />
      <div className="forest-shadow" />
      <div className="cozy-island">
        <div className="island-cliff" />
        <div className="island-grass">
          <div className="farm-patch">
            {Array.from({ length: 24 }, (_, index) => (
              <i key={index} />
            ))}
          </div>
          <div className="camp-tent"><span /></div>
          <div className="watch-cabin"><span /></div>
          <div className="red-mailbox" />
          <div className="dock-plane" />
          <div className="cozy-path path-a" />
          <div className="cozy-path path-b" />
          <div className="villager villager-a" />
          <div className="villager villager-b" />
          {trees.map((tree) => (
            <span
              className={`forest-tree type-${tree.type} ${tree.planted ? 'planted' : ''}`}
              style={{
                left: `${5 + tree.col * 8.9 + ((tree.row * 3) % 4)}%`,
                top: `${8 + tree.row * 7.2 + ((tree.col * 2) % 3)}%`,
              }}
              key={tree.id}
            />
          ))}
        </div>
      </div>
      <span className="island-enter-badge">点击进入</span>
    </button>
  );
}

void PixelIsland;

function IslandShop({
  shopRef,
  category,
  equipped,
  placedDecorations,
  selectedDecoration,
  onCategory,
  onPlace,
  onRemove,
  onFeedback,
}: {
  shopRef?: RefObject<HTMLElement | null>;
  category: ShopCategory;
  equipped: string;
  placedDecorations: PlacedDecoration[];
  selectedDecoration?: PlacedDecoration;
  onCategory: (category: ShopCategory) => void;
  onPlace: (item: ShopItem) => void;
  onRemove: () => void;
  onFeedback: (message: string) => void;
}) {
  const categories = [
    { id: 'scene', label: '主题' },
    { id: 'plant', label: '植物' },
    { id: 'decor', label: '装饰' },
  ] as const;

  return (
    <section className="glass-card app-section island-shop" ref={shopRef}>
      <SectionTitle icon={<Sparkles size={18} />} title="装扮商店" />
      <div className="shop-tabs">
        {categories.map((item) => (
          <button
            className={category === item.id ? 'active' : ''}
            type="button"
            onClick={() => {
              onCategory(item.id);
              onFeedback(`已切换到${item.label}`);
            }}
            key={item.id}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="shop-grid">
        {shopItems
          .filter((item) => item.category === category)
          .map((item) => (
            <button className="shop-card" type="button" onClick={() => onPlace(item)} key={item.id}>
              <span className={`shop-preview ${item.id}`} />
              <strong>{item.name}</strong>
              <small>{item.tag}</small>
              <em>{equipped === item.id ? '已装备' : `${item.price} 叶子`}</em>
            </button>
          ))}
      </div>
      <div className="shop-selected-tool">
        <span>
          {selectedDecoration
            ? `已选中：${getShopItem(selectedDecoration.itemId)?.name ?? '装扮'}`
            : `已放置 ${placedDecorations.length} 个装扮，点选后可拖动位置`}
        </span>
        <button type="button" onClick={onRemove}>
          移除选中
        </button>
      </div>
    </section>
  );
}

function GoalGroup({
  title,
  goals,
  onGoalClick,
  onPomodoroChange,
  onStartGoalFocus,
}: {
  title: string;
  goals: Goal[];
  onGoalClick?: (goal: Goal) => void;
  onPomodoroChange?: (goal: Goal, value: number) => void;
  onStartGoalFocus?: (goal: Goal) => void;
}) {
  const [dragStart, setDragStart] = useState<{ title: string; x: number } | null>(null);
  const [dragOffset, setDragOffset] = useState<Record<string, number>>({});
  const [openGoal, setOpenGoal] = useState<string | null>(null);

  function startDrag(goal: Goal, clientX: number) {
    setDragStart({ title: goal.title, x: clientX });
    setDragOffset((current) => ({ ...current, [goal.title]: openGoal === goal.title ? -104 : 0 }));
  }

  function moveDrag(goal: Goal, clientX: number) {
    if (dragStart?.title !== goal.title) return;
    const base = openGoal === goal.title ? -104 : 0;
    const next = Math.min(0, Math.max(-126, base + clientX - dragStart.x));
    setDragOffset((current) => ({ ...current, [goal.title]: next }));
  }

  function endDrag(goal: Goal) {
    const nextOpen = (dragOffset[goal.title] ?? 0) < -54;
    setOpenGoal(nextOpen ? goal.title : null);
    setDragOffset((current) => ({ ...current, [goal.title]: nextOpen ? -104 : 0 }));
    setDragStart(null);
  }

  return (
    <section className="glass-card app-section">
      <SectionTitle icon={<Target size={18} />} title={title} />
      <div className="goal-list">
        {goals.map((goal) => (
          <article className={`goal-item ${openGoal === goal.title ? 'revealed' : ''}`} key={goal.title}>
            <div className="goal-actions" aria-hidden={openGoal !== goal.title}>
              <button type="button" onClick={() => onGoalClick?.(goal)}>
                进度
              </button>
              <button type="button" onClick={() => onStartGoalFocus?.(goal)}>
                开始
              </button>
              <button
                type="button"
                onClick={() => onPomodoroChange?.(goal, goal.targetPomodoros ?? 4)}
              >
                完成
              </button>
            </div>
            <div
              className="goal-surface"
              style={{ transform: `translateX(${dragOffset[goal.title] ?? (openGoal === goal.title ? -104 : 0)}px)` }}
              onPointerDown={(event) => startDrag(goal, event.clientX)}
              onPointerMove={(event) => moveDrag(goal, event.clientX)}
              onPointerUp={() => endDrag(goal)}
              onPointerCancel={() => endDrag(goal)}
            >
              <button className="goal-main" type="button" onClick={() => onGoalClick?.(goal)}>
                <span>{goal.caption}</span>
                <strong>{goal.title}</strong>
                <div className="goal-progress">
                  <span style={{ width: `${goal.progress}%` }} />
                </div>
              </button>
              <div className="goal-pomo-control">
                <div>
                  <strong>{goal.pomodoros ?? 0}</strong>
                  <span>/{goal.targetPomodoros ?? 4}</span>
                </div>
                <input
                  aria-label={`${goal.title} 已完成番茄钟`}
                  type="range"
                  min="0"
                  max={goal.targetPomodoros ?? 4}
                  value={goal.pomodoros ?? 0}
                  onChange={(event) => onPomodoroChange?.(goal, Number(event.target.value))}
                />
                <small>
                  <SlidersHorizontal size={12} />
                  左滑设置
                </small>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Toast({ text }: { text: string }) {
  return <div className="toast">{text}</div>;
}

function ActionSheet({ title, onClose }: { title: string; onClose: () => void }) {
  const [selected, setSelected] = useState('平衡');
  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true">
      <section className="action-sheet glass-card">
        <div className="sheet-handle" />
        <strong>{title}</strong>
        <p>
          这里是 {title} 的基础设置面板。当前版本先支持本地预览，后续会同步到后端用户偏好。
        </p>
        <div className="sheet-options">
          {['轻柔', '平衡', '严格'].map((item) => (
            <button className={selected === item ? 'selected' : ''} type="button" onClick={() => setSelected(item)} key={item}>
              {item}
            </button>
          ))}
        </div>
        <button className="primary-button" type="button" onClick={onClose}>
          完成
        </button>
      </section>
    </div>
  );
}

function BottomNav({ activeTab, onChange }: { activeTab: TabId; onChange: (tab: TabId) => void }) {
  return (
    <nav className="bottom-nav">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            className={`${activeTab === item.id ? 'active' : ''} ${item.id === 'island' ? 'island-tab' : ''}`}
            type="button"
            onClick={() => onChange(item.id)}
            key={item.id}
          >
            <span>
              <Icon size={item.id === 'island' ? 24 : 20} />
            </span>
            <small>{item.label}</small>
          </button>
        );
      })}
    </nav>
  );
}

function MiniStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="mini-stat glass-card">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="section-title">
      <div>
        {icon}
        <strong>{title}</strong>
      </div>
    </div>
  );
}

function formatSeconds(total: number) {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function getIslandProfile(plantedTrees: number, focusMinutes: number, completedPomodoros: number) {
  const ratio = plantedTrees / 100;
  const weather = completedPomodoros >= 18 ? 'night' : completedPomodoros >= 11 ? 'sunset' : 'morning';
  const stage = ratio >= 0.78 ? '静谧村落' : ratio >= 0.55 ? '林间小屋' : ratio >= 0.35 ? '花园营地' : '初生草地';
  const nextArea = ratio >= 0.78 ? '海岸灯塔已开放' : ratio >= 0.55 ? '村落广场解锁中' : ratio >= 0.35 ? '小屋区域成长中' : '花园区域解锁中';
  const unlockText = ratio >= 0.78
    ? '岛屿已经形成稳定生活区，继续专注会解锁更细的海岸光影。'
    : ratio >= 0.55
      ? '小屋和林地正在成型，下一阶段会出现安静的村落广场。'
      : ratio >= 0.35
        ? '花园区域已经展开，继续专注会让小屋和路径更完整。'
        : '先让草地和树木稳定生长，新的区域会随着专注时间开放。';
  return {
    stage,
    weather,
    weatherText: weather === 'night' ? '夜间微光' : weather === 'sunset' ? '日落柔光' : '晴朗晨光',
    nextArea,
    unlockText,
    sunX: weather === 'night' ? 82 : weather === 'sunset' ? 72 : 84,
    sunY: weather === 'night' ? 18 : weather === 'sunset' ? 28 : 13,
    focusMinutes,
  };
}

export default App;
