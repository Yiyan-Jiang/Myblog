export const username = 'Yiyan-Jiang'
export const displayName = 'Yiyan Jiang'
export const firstName = 'Yiyan'
export const city = 'Shenzhen'
export const github = 'https://github.com/' + username

export const introduction = [
  'I enjoy building AI agents and real-time apps — ideas are better when they actually work.',
  'Currently exploring cross-host agent collaboration and building a campus community app.',
  'Learning by shipping, contributing to open source, and figuring things out along the way.',
  "btw, when I'm not coding, I enjoy literature and getting lost in new ideas. :)",
]

export const notes = [
  {
    repo: 'Drrr-chatRoom-add-AIChat',
    title: 'A chat room inspired by DOLLARS',
    date: '2026-11-13',
    english: [
      'The DOLLARS chat room in Durarara!! inspired this project. Each message has a character portrait and a speech bubble against a dark background. Join a room to chat with everyone there.',
      'Friends can also talk in private, or turn a conversation into a post that others can comment on and bookmark.',
      'I used React and TypeScript for the frontend, FastAPI and Socket.IO for the backend, and MySQL for storage. The repository still has AIChat in its name, but the current version no longer includes AI features.',
    ],
    paragraphs: [
      '《无头骑士异闻录》里的 DOLLARS 聊天室给了这个项目最初的灵感。深色背景上，每条消息都带着角色头像和气泡。点进同一个房间，就能和其他在线的人聊天。',
      '房间之外，好友之间可以继续私聊。想把一段对话留下来，也可以发成帖子，让其他人评论或收藏。',
      '前端用 React 和 TypeScript，后端用 FastAPI 和 Socket.IO，数据存在 MySQL 里。仓库名里还留着 AIChat，不过当前版本已经移除了 AI 功能。',
    ],
  },
  {
    repo: 'PI-find-master',
    title: 'Keeping track of an agent’s work',
    date: '2026-11-06',
    english: [
      'When one coding agent hands a task to another, the next agent needs the original request, a record of completed steps, and a way to check the results.',
      'PI-find-master keeps tool discovery, task records, handoffs, and verification together so another agent can pick up where the last one stopped.',
    ],
    paragraphs: [
      '一个编码任务交给下一个智能体时，它需要知道最初的要求、已经完成的步骤，还有哪些结果可以复查。',
      'PI-find-master 把工具发现、任务记录、子智能体交接和结果验证放在同一个工作流中，让接手的智能体能从上一次留下的记录继续。',
    ],
  },
]

// Keep the first paint usable even when the unauthenticated API is rate-limited.
export const snapshot = [
  ['Drrr-chatRoom-add-AIChat', '来自Drrr的启发', 'TypeScript', 3],
  ['PI-find-master', 'Help coding agents find tools, remember requirements, and deliver verifiable results — tool discovery, task records, sub-agent handoff and evidence-based delivery gates in one workflow.', 'JavaScript', 0],
  ['dayreel', null, null, 0],
  ['TodoList-e', '前后端练习', 'HTML', 0],
  ['szturepeated', 'web项目实现,复刻sztu官网', 'Vue', 1],
].map(([name, description, language, stargazers_count]) => ({
  name, description, language, stargazers_count, html_url: github + '/' + name,
}))
