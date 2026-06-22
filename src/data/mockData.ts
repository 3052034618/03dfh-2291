import type { Customer, Order, OrderItem, Coupon, RefundRequest, Approval, ProgressNode, User, ScriptTemplate } from '@/types';

export const mockUsers: User[] = [
  { id: 'u1', name: '张雪', role: 'consultant', employeeNo: 'C001' },
  { id: 'u2', name: '李芳', role: 'supervisor', employeeNo: 'S001' },
  { id: 'u3', name: '王磊', role: 'finance', employeeNo: 'F001' },
];

export const mockCustomers: Customer[] = [
  { id: 'c1', name: '刘思琪', phone: '138****2076', level: '钻石会员', points: 12800 },
  { id: 'c2', name: '陈晓月', phone: '159****8834', level: '金卡会员', points: 6500 },
  { id: 'c3', name: '赵雅婷', phone: '186****5512', level: '银卡会员', points: 3200 },
  { id: 'c4', name: '周敏', phone: '177****9921', level: '普通会员', points: 800 },
  { id: 'c5', name: '林佳怡', phone: '135****6678', level: '钻石会员', points: 15600 },
];

export const mockOrders: Order[] = [
  { id: 'o1', customerId: 'c1', orderNo: 'ORD20260601001', orderDate: '2026-03-15', totalAmount: 28800, status: 'active' },
  { id: 'o2', customerId: 'c1', orderNo: 'ORD20260601002', orderDate: '2026-05-20', totalAmount: 6800, status: 'active' },
  { id: 'o3', customerId: 'c2', orderNo: 'ORD20260601003', orderDate: '2026-04-10', totalAmount: 15800, status: 'active' },
  { id: 'o4', customerId: 'c3', orderNo: 'ORD20260601004', orderDate: '2026-02-28', totalAmount: 9800, status: 'active' },
  { id: 'o5', customerId: 'c4', orderNo: 'ORD20260601005', orderDate: '2026-06-01', totalAmount: 4800, status: 'completed' },
  { id: 'o6', customerId: 'c5', orderNo: 'ORD20260601006', orderDate: '2026-01-15', totalAmount: 36800, status: 'active' },
  { id: 'o7', customerId: 'c5', orderNo: 'ORD20260601007', orderDate: '2026-05-08', totalAmount: 12800, status: 'refunding' },
];

export const mockOrderItems: OrderItem[] = [
  { id: 'oi1', orderId: 'o1', itemName: '光子嫩肤', totalSessions: 6, usedSessions: 3, unitPrice: 2800, isGift: false, status: 'in_progress' },
  { id: 'oi2', orderId: 'o1', itemName: '小气泡清洁', totalSessions: 6, usedSessions: 0, unitPrice: 0, isGift: true, status: 'unused' },
  { id: 'oi3', orderId: 'o1', itemName: '水光针', totalSessions: 3, usedSessions: 1, unitPrice: 3800, isGift: false, status: 'in_progress' },
  { id: 'oi4', orderId: 'o2', itemName: '热玛吉眼部', totalSessions: 1, usedSessions: 0, unitPrice: 6800, isGift: false, status: 'unused' },
  { id: 'oi5', orderId: 'o3', itemName: '皮秒祛斑', totalSessions: 5, usedSessions: 2, unitPrice: 2600, isGift: false, status: 'in_progress' },
  { id: 'oi6', orderId: 'o3', itemName: '敷麻体验', totalSessions: 1, usedSessions: 1, unitPrice: 0, isGift: true, status: 'completed' },
  { id: 'oi7', orderId: 'o3', itemName: '紧致提拉', totalSessions: 4, usedSessions: 4, unitPrice: 2200, isGift: false, status: 'completed' },
  { id: 'oi8', orderId: 'o4', itemName: '玻尿酸填充', totalSessions: 2, usedSessions: 0, unitPrice: 4900, isGift: false, status: 'unused' },
  { id: 'oi9', orderId: 'o5', itemName: '脱毛年卡', totalSessions: 12, usedSessions: 12, unitPrice: 400, isGift: false, status: 'completed' },
  { id: 'oi10', orderId: 'o6', itemName: '超声刀全脸', totalSessions: 2, usedSessions: 0, unitPrice: 12800, isGift: false, status: 'unused' },
  { id: 'oi11', orderId: 'o6', itemName: '光子嫩肤', totalSessions: 6, usedSessions: 2, unitPrice: 2800, isGift: false, status: 'in_progress' },
  { id: 'oi12', orderId: 'o6', itemName: '小气泡清洁', totalSessions: 6, usedSessions: 0, unitPrice: 0, isGift: true, status: 'unused' },
  { id: 'oi13', orderId: 'o7', itemName: '线雕提拉', totalSessions: 1, usedSessions: 1, unitPrice: 12800, isGift: false, status: 'completed' },
];

export const mockCoupons: Coupon[] = [
  { id: 'cp1', orderId: 'o1', couponName: '满20000减2000', amount: 2000, deducted: true },
  { id: 'cp2', orderId: 'o3', couponName: '新客8折券', amount: 3160, deducted: true },
  { id: 'cp3', orderId: 'o6', couponName: '满30000减3000', amount: 3000, deducted: true },
];

export const mockRefundRequests: RefundRequest[] = [
  {
    id: 'r1',
    orderId: 'o1',
    customerId: 'c1',
    consultantId: 'u1',
    reason: '过敏',
    reasonDetail: '光子嫩肤后出现红肿过敏反应，医院诊断为光敏性皮炎',
    refundItems: [
      { orderItemId: 'oi1', refundSessions: 3, refundAmount: 8400, itemName: '光子嫩肤' },
      { orderItemId: 'oi3', refundSessions: 2, refundAmount: 7600, itemName: '水光针' },
    ],
    refundAmount: 12600,
    deductionAmount: 3400,
    couponDeduction: 1600,
    giftDeduction: 1800,
    pointsImpact: -2400,
    deductionDetails: [
      { itemName: '小气泡清洁', refundSessions: 6, unitPrice: 300, deductionAmount: 1800, type: 'gift', basis: '赠品小气泡清洁市场价300元/次，未使用6次需按市场价扣回' },
      { itemName: '满20000减2000', refundSessions: 1, unitPrice: 2000, deductionAmount: 1600, type: 'coupon', basis: '订单使用了"满20000减2000"优惠2000元，按退款比例扣回80%' },
    ],
    status: 'pending_approval',
    createdAt: '2026-06-22T10:30:00',
    transferSuggestion: [
      { targetItemName: '射频紧肤', targetPrice: 12800, remainingValue: 12600, supplementAmount: 200 },
      { targetItemName: '中胚层疗法', targetPrice: 8800, remainingValue: 12600, supplementAmount: -3800 },
    ],
  },
  {
    id: 'r2',
    orderId: 'o7',
    customerId: 'c5',
    consultantId: 'u1',
    reason: '不满意',
    reasonDetail: '线雕效果未达预期，希望更换其他项目',
    refundItems: [],
    refundAmount: 0,
    deductionAmount: 0,
    couponDeduction: 0,
    giftDeduction: 0,
    pointsImpact: 0,
    deductionDetails: [],
    status: 'processing',
    createdAt: '2026-06-21T14:00:00',
  },
  {
    id: 'r3',
    orderId: 'o3',
    customerId: 'c2',
    consultantId: 'u1',
    reason: '换项目',
    reasonDetail: '客户希望将皮秒祛斑剩余次数转为热玛吉项目',
    refundItems: [
      { orderItemId: 'oi5', refundSessions: 3, refundAmount: 7800, itemName: '皮秒祛斑' },
    ],
    refundAmount: 7800,
    deductionAmount: 1260,
    couponDeduction: 1260,
    giftDeduction: 0,
    pointsImpact: -1500,
    deductionDetails: [
      { itemName: '新客8折券', refundSessions: 1, unitPrice: 3160, deductionAmount: 1260, type: 'coupon', basis: '订单使用了"新客8折券"优惠3160元，按退款比例扣回40%' },
    ],
    status: 'completed',
    createdAt: '2026-06-20T09:15:00',
  },
];

export const mockApprovals: Approval[] = [
  { id: 'a1', refundRequestId: 'r1', supervisorId: 'u2', supervisorName: '李芳', result: 'pending', comment: '' },
  { id: 'a2', refundRequestId: 'r2', supervisorId: 'u2', supervisorName: '李芳', result: 'approved', comment: '同意退项，注意跟进后续服务', approvedAt: '2026-06-21T15:30:00' },
  { id: 'a3', refundRequestId: 'r3', supervisorId: 'u2', supervisorName: '李芳', result: 'approved', comment: '同意转项处理', approvedAt: '2026-06-20T10:00:00' },
];

export const mockProgressNodes: Record<string, ProgressNode[]> = {
  r1: [
    { id: 'p1', refundRequestId: 'r1', nodeName: '提交申请', status: 'completed', timestamp: '2026-06-22T10:30:00', remark: '咨询师张雪提交' },
    { id: 'p2', refundRequestId: 'r1', nodeName: '主管审批', status: 'current', remark: '等待主管李芳审批' },
    { id: 'p3', refundRequestId: 'r1', nodeName: '财务处理中', status: 'pending' },
    { id: 'p4', refundRequestId: 'r1', nodeName: '财务已处理', status: 'pending' },
    { id: 'p5', refundRequestId: 'r1', nodeName: '退款已到账', status: 'pending' },
  ],
  r2: [
    { id: 'p6', refundRequestId: 'r2', nodeName: '提交申请', status: 'completed', timestamp: '2026-06-21T14:00:00', remark: '咨询师张雪提交' },
    { id: 'p7', refundRequestId: 'r2', nodeName: '主管审批', status: 'completed', timestamp: '2026-06-21T15:30:00', remark: '主管李芳通过：同意退项，注意跟进后续服务' },
    { id: 'p8', refundRequestId: 'r2', nodeName: '财务处理中', status: 'current', remark: '等待财务处理' },
    { id: 'p9', refundRequestId: 'r2', nodeName: '财务已处理', status: 'pending' },
    { id: 'p10', refundRequestId: 'r2', nodeName: '退款已到账', status: 'pending' },
  ],
  r3: [
    { id: 'p11', refundRequestId: 'r3', nodeName: '提交申请', status: 'completed', timestamp: '2026-06-20T09:15:00', remark: '咨询师张雪提交' },
    { id: 'p12', refundRequestId: 'r3', nodeName: '主管审批', status: 'completed', timestamp: '2026-06-20T10:00:00', remark: '主管李芳通过：同意转项处理' },
    { id: 'p13', refundRequestId: 'r3', nodeName: '财务处理中', status: 'completed', timestamp: '2026-06-20T11:00:00', remark: '财务王磊已接收', financeRemark: '已核实退款金额7800元，凭证编号PZ20260620001' },
    { id: 'p14', refundRequestId: 'r3', nodeName: '财务已处理', status: 'completed', timestamp: '2026-06-20T14:30:00', remark: '财务王磊已确认退款', financeRemark: '已从公司退款账户划出，银行流水号202606201430001' },
    { id: 'p15', refundRequestId: 'r3', nodeName: '退款已到账', status: 'completed', timestamp: '2026-06-20T16:00:00', remark: '款项已退回原支付账户', financeRemark: '客户已确认收到退款，流程结束' },
  ],
};

export const mockScripts: ScriptTemplate[] = [
  {
    id: 's1',
    category: '标准',
    reason: '通用退项',
    content: '姐，感谢您选择我们。关于您想退的疗程，我已经帮您核算好了。剩余次数的价值按原价比例计算，如果有使用过优惠券或赠品，我们需要按比例扣回一部分。您可以看看这个明细，有任何问题我随时给您解释。',
  },
  {
    id: 's2',
    category: '过敏',
    reason: '过敏反应',
    content: '姐，听到您出现过敏反应我们非常重视。首先请您放心，我们会妥善处理。根据我们的退项政策，因过敏原因退项，需要您提供一下医生的诊断证明，这样我们可以申请更优惠的退项方案。同时，我们也建议您考虑一下射频类项目，这类项目对敏感肌更友好。',
  },
  {
    id: 's3',
    category: '过敏',
    reason: '过敏反应（严重）',
    content: '姐，非常抱歉给您带来了不好的体验。对于严重的过敏情况，我们会启动特殊处理流程，减免部分扣回金额。请您提供医院诊断证明和过敏部位的照片，我们会尽快为您处理。同时建议您做一下皮肤屏障修复疗程，帮助皮肤恢复健康状态。',
  },
  {
    id: 's4',
    category: '不满意',
    reason: '效果不满意',
    content: '姐，非常理解您的感受。每个人的皮肤状况不同，治疗效果会有差异。建议我们可以先安排一次免费的皮肤检测，由专业医生为您重新制定方案。如果您坚持要退，剩余未做的次数我们按原价比例退款给您，已做的部分需要按单次价格结算。',
  },
  {
    id: 's5',
    category: '换项目',
    reason: '想换其他项目',
    content: '姐，完全可以的！换项目其实是很常见的需求。您剩余的价值可以直接转入新的项目，如果新项目价格更高只需要补差价。我帮您看了几个热门项目，都是口碑很好的，您可以参考一下。转项比退款更划算，因为不会有优惠券扣回的损失。',
  },
  {
    id: 's6',
    category: '换项目',
    reason: '预算调整',
    content: '姐，我理解。我们可以帮您把剩余价值转入价格更合适的项目。相比直接退款，转项可以保留您的会员权益和积分等级不受影响。我帮您推荐几个性价比较高的项目方案，您看看哪个更合适？',
  },
];
