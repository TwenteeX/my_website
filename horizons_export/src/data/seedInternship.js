const showcaseUrl = 'https://seed.bytedance.com/en/seed2_1';
const poster = '/images/seed-internship/floor-plan-poster.jpg';

export const seedExperience = {
  en: {
    organization: 'ByteDance Seed',
    role: 'Machine Learning Product Manager Intern',
    period: 'May–Aug 2026',
    location: 'Beijing, China',
    summary: 'Worked on data strategy, evaluation, and cross-functional delivery for multimodal 3D coding, spanning CAD and interactive 3D. Translated capability goals into data requirements and quality criteria, and coordinated with engineering and external partners to support iterative development.',
  },
  zh: {
    organization: '字节跳动 Seed',
    role: '机器学习产品经理实习生',
    period: '2026 年 5–8 月',
    location: '中国 · 北京',
    summary: '参与多模态 3D 编程方向的数据策略、评估与跨团队交付，覆盖 CAD 和交互式三维内容。将模型能力目标转化为数据需求与质量标准，并协调工程团队及外部合作伙伴，支持持续迭代。',
  },
};

const shared = {
  id: 14,
  category: 'products',
  tags: ['Product Management', 'Multimodal AI', '3D Coding', 'Data Strategy', 'Evaluation'],
  members: 'ByteDance Seed',
  year: '2026',
  featured: true,
  coverDimensions: [960, 540],
};

export const seedInternship = {
  en: {
    ...shared,
    title: 'Data Strategy & Evaluation for AI 3D Coding',
    typeLabel: 'Product experience at ByteDance Seed',
    description: 'Connecting capability goals, data quality, and evaluation for multimodal 3D coding, spanning CAD and interactive 3D.',
    facts: [
      { label: 'Role', value: seedExperience.en.role },
      { label: 'Period', value: seedExperience.en.period },
      { label: 'Location', value: seedExperience.en.location },
    ],
    links: [{ label: 'Official Seed 2.1 showcase', url: showcaseUrl }],
    sections: [
      {
        title: 'Background',
        content: 'Supporting multimodal models that translate visual references and instructions into executable 3D content requires clear definitions of task success, data quality, and usable output.\n\nMy work focused on data strategy, evaluation, and cross-functional delivery across CAD and interactive 3D. It connected capability goals with the specifications and review criteria needed to support iterative development.',
        images: [],
      },
      {
        title: 'Public showcase · From floor plan to 3D',
        content: 'The official Seed 2.1 showcase illustrates how visual references can support interactive generation. Its floor-plan example turns a reference drawing and instructions into a browsable 3D scene. The animated cover is an excerpt of that reconstruction; the video below presents the full public showcase.\n\nThis demonstration provides product context for the work described here.',
        images: [],
        video: {
          src: '/videos/seed-internship/seed21-showcase.mp4',
          poster,
          width: 1920,
          height: 1080,
          title: 'Official Seed 2.1 showcase: floor-plan reconstruction and multimodal generation',
          caption: 'ByteDance Seed · Official public showcase · 1 min 7 sec. Floor-plan reconstruction appears in the opening example.',
          credit: { label: 'View the official source', url: showcaseUrl },
        },
      },
      {
        title: 'My contribution',
        content: 'I helped translate model capability goals into data specifications and acceptance criteria, coordinated data production and review, and connected evaluation findings with subsequent data iterations.\n\nI worked with engineering and external partners to align requirements, quality expectations, and delivery across the development process.',
        images: [],
      },
      {
        title: 'Product reflections',
        content: 'Define quality through the intended task. Visual similarity, executable code, and correct spatial relationships require different checks.\n\nMake evaluation actionable. Identifying a failure becomes useful when it informs a specific data requirement or product decision.\n\nTreat delivery as a shared responsibility. Data, engineering, and product teams need aligned expectations for what constitutes an acceptable result.',
        images: [],
      },
    ],
  },
  zh: {
    ...shared,
    title: 'AI 三维编程的数据策略与评估',
    typeLabel: '字节跳动 Seed · 产品实习',
    description: '连接模型能力目标、数据质量与评估，支持覆盖 CAD 和交互式三维内容的多模态 3D 编程。',
    facts: [
      { label: '角色', value: seedExperience.zh.role },
      { label: '时间', value: seedExperience.zh.period },
      { label: '地点', value: seedExperience.zh.location },
    ],
    links: [{ label: 'Seed 2.1 官方演示', url: showcaseUrl }],
    sections: [
      {
        title: '背景',
        content: '让多模态模型将视觉参考与指令转化为可执行的三维内容，需要先明确什么是任务成功、什么是高质量数据，以及什么样的输出能够真正使用。\n\n我的工作围绕 CAD 和交互式三维内容的数据策略、评估与跨团队交付展开，将模型能力目标连接到支持持续迭代的数据规范与审核标准。',
        images: [],
      },
      {
        title: '公开演示 · 从平面图到三维场景',
        content: 'Seed 2.1 官方 showcase 展示了视觉参考如何支持交互式内容生成。其中的平面图案例根据参考图与指令，生成可浏览的三维场景。动图封面截取了这一重建结果，下方视频为完整的公开演示。\n\n这段官方演示为本页所介绍的工作方向提供产品背景。',
        images: [],
        video: {
          src: '/videos/seed-internship/seed21-showcase.mp4',
          poster,
          width: 1920,
          height: 1080,
          title: 'Seed 2.1 官方演示：平面图重建与多模态内容生成',
          caption: '字节跳动 Seed 官方公开演示 · 1 分 7 秒。开头案例展示平面图到三维场景的重建。',
          credit: { label: '查看官方来源', url: showcaseUrl },
        },
      },
      {
        title: '我的贡献',
        content: '我协助将模型能力目标转化为数据规范和验收标准，协调数据生产与审核，并将评估发现反馈到后续的数据迭代中。\n\n通过与工程团队和外部合作伙伴协作，我参与对齐开发过程中的需求、质量预期与交付安排。',
        images: [],
      },
      {
        title: '产品反思',
        content: '围绕具体任务定义质量。视觉相似度、代码可执行性和空间关系的正确性，需要采用不同的检查方式。\n\n让评估能够指导行动。识别一个失败案例，只有在它能够转化为明确的数据需求或产品决策时，才真正产生价值。\n\n将交付视为共同责任。数据、工程和产品团队，需要对“什么是可接受的结果”形成一致预期。',
        images: [],
      },
    ],
  },
};
