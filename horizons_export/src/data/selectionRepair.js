const imageRoot = '/images/selection-repair/';
const documentRoot = '/documents/selection-repair/';

function figures(files, captions, dimensions, extra = {}) {
  return {
    images: files.map(file => imageRoot + file),
    imageCaptions: captions,
    imageDimensions: dimensions,
    zoomImages: true,
    ...extra,
  };
}

const shared = {
  id: 13,
  category: 'compdesign',
  tags: ['3D Vision', 'Part Selection', 'PointNet++', 'DINOv2', 'ARAP'],
  featured: true,
  year: '2026',
  members: 'Yongyi Xiong, Yunxiang Ma, Xinyi Li',
  coverDimensions: [960, 427],
};

export const selectionRepair = {
  en: {
    ...shared,
    title: 'Selection Repair for 3D Part Editing',
    description: 'Recovering complete 3D part selections from imperfect 2D prompts, then studying how those selections shape an edit.',
    facts: [
      { label: 'Context', value: 'CMU · 16-825 Learning for 3D Vision · Fall 2026' },
      { label: 'My contribution', value: 'Baselines, deformation evaluation, independent replay, statistical analysis, and final evaluation execution' },
    ],
    links: [
      { label: 'Code · GitHub', url: 'https://github.com/yongyi2002/selection-repair' },
      { label: 'Research poster · PDF', url: documentRoot + 'poster-v22-34x24in.pdf' },
      { label: 'Report · working draft', url: documentRoot + 'report-current-draft.pdf' },
    ],
    sections: [
      {
        title: 'Which points should move?',
        content: 'A part-level edit starts with a selection. But selecting a visible region in an image can leave its hidden side unselected, miss fragments, or include unrelated surfaces. Asking for “legs” may mean every chair leg; clicking one leg specifies a single instance. The intended selection extends beyond the visible 2D evidence.\n\nSelection Repair learns to recover that intended part on an existing, complete point cloud. The geometry and point order stay fixed: the network changes which points belong to the selection. The cover compares the raw prompt, learned repair, and ground truth from multiple viewpoints; orange marks selected points.',
        images: [],
      },
      {
        title: 'From 2D evidence to a 3D selection',
        content: 'Text queries use Grounding DINO and SAM across eight rendered views to select all instances with the same part name. The click protocol uses two positive clicks in one view to select one instance. We project soft scores onto visible 3D points and retain visibility, so an unobserved region remains distinguishable from a confidently rejected one.\n\nA separate branch lifts frozen DINOv2 features and reduces them from 384 to 64 dimensions with training-only PCA. Geometry, prompt scores, visibility, and local statistics feed a compact pointwise/global model for text and a PointNet++ encoder–decoder for clicks. Both predict a per-point selection probability, trained with binary cross-entropy and soft Dice loss.',
        ...figures(['01-method-pipeline.png'], [
          'Two prompting protocols, a shared visibility-aware lift, and query-conditioned 3D repair. Text and click use separate models because their selection targets differ.',
        ], [[2200, 498]]),
      },
      {
        title: 'Building a controlled benchmark',
        content: 'We constructed the benchmark from 500 PartNeXt objects, with 2,048 points per object. Bookcase, Chair, Lamp, Mug, Sofa, and Table appear during training; Bed and Guitar are held out as unseen categories. Splits are made by object, so different targets on the same object cannot leak across training and test sets.\n\nWe compare the raw prompt, 16-neighbor smoothing, pretrained Point-SAM, and learned repair. Checkpoints, thresholds, feature transforms, and evaluation settings are fixed before testing. The primary metric averages IoU within objects and then gives each category equal weight. Reported differences use paired object-bootstrap intervals; learned models use three seeds.',
        images: [],
        table: {
          caption: 'Selection benchmark · 500 objects across eight categories',
          columns: ['Split', 'Objects', 'Category coverage'],
          rows: [
            ['Training', '290', 'Six seen categories'],
            ['Validation', '55', 'Six seen categories'],
            ['Test · seen', '55', 'New objects from the six seen categories'],
            ['Test · unseen', '100', 'Bed and Guitar · 50 objects each'],
          ],
        },
      },
      {
        title: 'What repair recovers—and misses',
        content: 'The selected examples show the range of behavior. Repair fills in missing chair-leg fragments, with some spillover, and recovers a lamp shaft. In the bookcase example, however, it removes the intended target. These cases make the problem concrete: completing a plausible shape is useful only if the selection still matches the query.\n\nThese are illustrative click examples from the seen-category validation set, using seed 0. The test results below measure performance across the full held-out selection benchmark.',
        ...figures(['02-repair-examples.png'], [
          'Raw prompt → learned repair → annotated target. Selected validation examples include completion, spillover, and target loss.',
        ], [[1500, 1156]]),
      },
      {
        title: 'Gains depend on the query and category',
        content: 'Repair reaches 52.00% category-macro IoU for seen-category text, 59.69% for seen-category clicks, and 41.63% for unseen-category clicks. Relative to neighborhood smoothing, these are gains of 6.46, 8.06, and 2.42 percentage points. Unseen text is the exception: smoothing scores 28.68%, compared with 26.17% for repair.\n\nThe overall ranking also depends on what is averaged. On seen clicks, repair exceeds Point-SAM under equal category weighting (59.69% vs. 57.05%), while equal object weighting slightly reverses the ordering (57.28% vs. 57.53%). The results support useful improvements in specific settings, with category coverage and aggregation kept explicit.',
        ...figures(['03-main-test-results.png'], [
          'Held-out selection test: 55 seen-category and 100 unseen-category objects. Category-macro IoU (%) compares four measured methods across text and click protocols.',
        ], [[1800, 690]]),
      },
      {
        title: 'Confidence, visual features, and training data',
        content: 'Raw confidence scores are a strong default. Rank normalization preserves point ordering but discards absolute confidence, and performs below raw scores in all four settings of the matched representation study. DINOv2 features improve seen-category IoU by 6.95 points for text and 5.85 points for clicks; those gains do not transfer consistently to unseen categories.\n\nTraining on real prompts has no consistent advantage over a simulator calibrated only on training objects. Across the four group means, the two training sources differ by less than 1.7 IoU points; this is a measured gap, not an equivalence claim. Increasing the training set from 74 to 145 to 290 objects steadily improves click repair under fixed update budgets, while unseen text has no monotonic trend.',
        ...figures([
          '04-dino-and-prompt-source.png',
          '05-prompt-representation.png',
          '06-training-data-scale.png',
        ], [
          'Feature and prompt-source comparisons. Dots show IoU differences; intervals are 95% paired object-bootstrap intervals.',
          'Prompt representation relative to raw scores. Rank normalization reduces IoU in all four settings.',
          'Training-set size with fixed update budgets: click repair improves as the number of training objects increases.',
        ], [[1800, 690], [1800, 460], [1800, 460]], { imageLayout: 'grid', imageSpans: [2] }),
      },
      {
        title: 'From selection to controlled deformation',
        content: 'A better selection does not automatically produce a better edit. In a separate study on 60 new objects from seen categories, we compare six geometric and learned editors on 496 common-valid targets with identical drag controls. A GT-conditioned hard-ARAP deformation provides a reproducible geometric reference. The learned models either predict displacement directly or add a residual to soft ARAP.\n\nThe residual network reduces balanced error from 0.2196 to 0.1875 and far-background motion from 0.2924 to 0.1637, but target error rises from 0.1281 to 0.1624 and local distortion from 0.0298 to 0.0467. The direct network shows a similar tradeoff. Learning makes the background more stable while weakening target following and local shape preservation, so the aggregate improvement does not satisfy the full evaluation criteria.',
        ...figures(['07-editing-method.png', '08-editing-tradeoff.png'], [
          'Editing extension: direct displacement and a learned residual share selection evidence, drag controls, and geometric supervision.',
          'Independent editing holdout. Lower values are better; reduced background motion comes with higher target and local-shape errors.',
        ], [[1600, 807], [1600, 1189]], { imageLayout: 'grid' }),
      },
      {
        title: 'My contribution and what comes next',
        content: 'I developed the baselines, deformation evaluation, independent replay, statistical analysis, and final evaluation execution. Xinyi Li developed the data, prompting, simulator, reference-generation, and demo components; Yongyi Xiong developed the repair models, controlled comparisons, cross-fitting, and learned editors. We jointly designed the protocols and reviewed the conclusions.\n\nThe next step is to test broader category coverage and real-user control placement, and to improve target completion and background stability together. The current study includes only two unseen categories and uses geometric references rather than measured physical deformation. The linked report is the December 2 working draft; its proposed Raw+SAM refinement baseline remains unevaluated and is excluded from the results shown here.',
        images: [],
      },
    ],
  },
  zh: {
    ...shared,
    title: '面向三维部件编辑的选区修复',
    description: '从不完整的二维提示恢复三维部件选区，并研究选区如何影响后续的拖动与形变。',
    facts: [
      { label: '项目背景', value: 'CMU · 16-825 Learning for 3D Vision · 2026 年秋季' },
      { label: '我的工作', value: '基线方法、形变评估、独立重放验证、统计分析与最终评测执行' },
    ],
    links: [
      { label: '项目代码 · GitHub', url: 'https://github.com/yongyi2002/selection-repair' },
      { label: '研究海报 · PDF', url: documentRoot + 'poster-v22-34x24in.pdf' },
      { label: '研究报告 · 当前草稿', url: documentRoot + 'report-current-draft.pdf' },
    ],
    sections: [
      {
        title: '一次编辑，应该让哪些点移动？',
        content: '部件编辑首先需要确定选区。但在图像中选中一个可见区域，并不意味着选中了它在三维空间中的完整部分：背面可能不可见，局部可能遗漏，也可能混入无关表面。输入“椅腿”可能意味着所有椅腿，而点击一条椅腿则指定了一个实例。真正想选择的对象，往往超出了二维图像中直接可见的范围。\n\nSelection Repair 在已有的完整点云上学习恢复目标部件。修复过程中，几何与点的顺序保持固定，模型调整的是哪些点属于选区。封面从不同角度并列展示原始提示、学习修复和真实标注，橙色代表被选中的点。',
        images: [],
      },
      {
        title: '从二维证据到三维选区',
        content: '文字协议通过八个渲染视图上的 Grounding DINO 与 SAM，选择所有同名部件；点击协议则在单个视图中用两个正点击选择一个实例。二维软分数被投影到可见的三维点上，同时保留可见性，使模型能够区分“尚未观察到”与“明确不属于目标”的区域。\n\n另一路输入投影冻结的 DINOv2 特征，并通过仅在训练集拟合的 PCA，将 384 维压缩到 64 维。几何、提示分数、可见性和局部统计共同输入修复模型：文字采用轻量的逐点与全局网络，点击采用 PointNet++ 编码器—解码器。模型通过二元交叉熵与 soft Dice 损失学习，输出每个点属于目标选区的概率。',
        ...figures(['01-method-pipeline.png'], [
          '两种提示协议经过保留可见性的投影，进入针对查询的三维修复模型。文字与点击的目标语义不同，因此分别建模。',
        ], [[2200, 498]]),
      },
      {
        title: '构建可对照的评测基准',
        content: '我们基于 PartNeXt 整理了 500 个物体，每个物体固定采样 2,048 个点。书柜、椅子、灯、杯子、沙发和桌子作为训练可见类别，床和吉他作为未见类别。数据按物体划分，避免同一物体上的不同部件分别进入训练集与测试集。\n\n对照方法包括原始提示、16 邻域平滑、预训练 Point-SAM 和学习修复。模型、输出阈值、特征变换与评测设置均在测试前固定。主要指标先在物体内汇总 IoU，再对类别等权平均；差值区间使用配对的物体级 bootstrap，学习模型使用三个随机种子。',
        images: [],
        table: {
          caption: '选区修复基准 · 八个类别，共 500 个物体',
          columns: ['数据划分', '物体数', '类别范围'],
          rows: [
            ['训练集', '290', '六个已见类别'],
            ['验证集', '55', '六个已见类别'],
            ['测试集 · 已见', '55', '来自六个已见类别的新物体'],
            ['测试集 · 未见', '100', '床与吉他，各 50 个物体'],
          ],
        },
      },
      {
        title: '修复补回了什么，又遗漏了什么？',
        content: '这些样例展示了不同的修复行为：模型补齐了椅腿中缺失的片段，也出现一定溢出；灯杆得到了恢复；但在书柜样例中，模型反而删除了目标部件。这提示我们，补出几何上合理的结构只有在符合查询意图时才有意义。\n\n图中为已见类别验证集中的点击样例，使用 seed 0，旨在直观说明行为。后续量化结果则来自完整的独立选区测试集。',
        ...figures(['02-repair-examples.png'], [
          '原始提示 → 学习修复 → 真实标注。验证集样例同时展示补全、溢出和目标丢失。',
        ], [[1500, 1156]]),
      },
      {
        title: '提升与查询方式、类别有关',
        content: '学习修复在已见类别的文字任务上达到 52.00% 类别宏平均 IoU，在已见与未见类别的点击任务上分别达到 59.69% 和 41.63%。相较邻域平滑，三者提升了 6.46、8.06 和 2.42 个百分点。未见类别的文字任务是例外：平滑为 28.68%，高于修复的 26.17%。\n\n整体排序也受到汇总方式影响。在已见类别点击任务中，按类别等权平均时，修复高于 Point-SAM（59.69% 对 57.05%）；按物体等权平均时，排序略有反转（57.28% 对 57.53%）。因此，结果支持特定设置下的有效提升，同时需要明确类别覆盖范围与平均方式。',
        ...figures(['03-main-test-results.png'], [
          '独立选区测试：55 个已见类别物体与 100 个未见类别物体。以类别宏平均 IoU（%）比较四种已完成评测的方法。',
        ], [[1800, 690]]),
      },
      {
        title: '置信度、视觉特征与训练数据',
        content: '原始置信度是可靠的输入起点。Rank 归一化保留点之间的排序，却丢失绝对置信度，在受控表示实验的四种设置下都低于原始分数。DINOv2 特征让已见类别的文字与点击 IoU 分别提升 6.95 和 5.85 个百分点，但这一收益未能稳定迁移到未见类别。\n\n真实提示训练并没有一致优于仅使用训练物体校准的模拟提示。四组均值中，两种来源的差距均小于 1.7 个 IoU 百分点；这说明观测差距较小，并不等同于证明二者等效。训练物体从 74 增至 145、再增至 290 时，在固定训练步数下，点击修复持续改善，未见类别文字任务则没有呈现单调提升。',
        ...figures([
          '04-dino-and-prompt-source.png',
          '05-prompt-representation.png',
          '06-training-data-scale.png',
        ], [
          '视觉特征与提示来源对照：点表示 IoU 差值，横线表示 95% 配对物体 bootstrap 区间。',
          '相对原始分数的提示表示比较：Rank 归一化在四种设置中均降低 IoU。',
          '固定训练步数下的数据规模比较：增加训练物体持续改善点击修复。',
        ], [[1800, 690], [1800, 460], [1800, 460]], { imageLayout: 'grid', imageSpans: [2] }),
      },
      {
        title: '从选区走向可控形变',
        content: '更准确的选区，不一定直接带来更好的编辑。在另一组由已见类别的 60 个新物体组成的独立实验中，我们使用相同拖动控制，对 496 个共同有效目标比较六种几何与学习编辑方法。以真实选区约束的 hard ARAP 提供可复现的几何参照，学习模型分别直接预测位移，或在 soft ARAP 的位移上预测残差。\n\n残差网络将平衡误差从 0.2196 降至 0.1875，远处背景移动从 0.2924 降至 0.1637；但目标误差从 0.1281 升至 0.1624，局部形变失真从 0.0298 升至 0.0467。直接预测网络也表现出类似权衡：背景更稳定，但目标跟随与局部形状保持变差，因此总分改善并未满足完整的多指标评估要求。',
        ...figures(['07-editing-method.png', '08-editing-tradeoff.png'], [
          '编辑扩展方法：直接位移网络与残差网络共享选区证据、拖动控制与几何监督。',
          '独立编辑测试集：各指标越低越好。背景移动减少的同时，目标与局部形状误差增加。',
        ], [[1600, 807], [1600, 1189]], { imageLayout: 'grid' }),
      },
      {
        title: '我的贡献与下一步',
        content: '我负责基线方法、形变评估、独立重放验证、统计分析与最终评测执行。Xinyi Li 负责数据、提示生成、模拟器、参照生成与演示组件；Yongyi Xiong 负责修复模型、受控对比、交叉拟合与学习编辑器。团队共同设计实验协议，并讨论和复核结论。\n\n后续需要扩大类别覆盖、评估真实用户的控制点选择，并同时改善目标完成度与背景稳定性。当前实验只有两个未见类别，形变参照来自几何算法，而非真实物理运动测量。所附报告为 12 月 2 日的当前草稿，其中提出的 Raw+SAM 细化基线尚未完成评测，不计入本页展示的结果。',
        images: [],
      },
    ],
  },
};
