## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 18 移动端 SPA"]
        A1["页面路由 (React Router)"]
        A2["状态管理 (Zustand)"]
        A3["UI 组件库 (Tailwind CSS)"]
    end

    subgraph "数据层"
        B["Mock 数据服务"]
        B1["客户订单数据"]
        B2["退项申请数据"]
        B3["审批流程数据"]
    end

    subgraph "工具层"
        C["退款计算引擎"]
        C1["话术生成器"]
        C2["签名画布 (Canvas)"]
        C3["照片上传处理"]
    end

    A --> A1
    A --> A2
    A --> A3
    A1 --> B
    A2 --> B
    C --> A2
    C1 --> A2
    C2 --> A
    C3 --> A
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：Tailwind CSS@3 + 自定义设计令牌
- **状态管理**：Zustand（轻量级，适合移动端）
- **路由**：React Router v6
- **动画**：Framer Motion
- **签名**：react-signature-canvas
- **图标**：Lucide React
- **初始化工具**：Vite
- **后端**：无（纯前端 + Mock 数据）
- **数据库**：无（使用 localStorage 持久化 + 内存 Mock）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/login` | 登录页面 |
| `/` | 首页（快捷入口与统计） |
| `/customer/search` | 客户查询（搜索+扫码） |
| `/customer/:id` | 客户疗程卡片详情 |
| `/refund/calculate/:orderId` | 退项试算页 |
| `/refund/scripts/:refundId` | 话术提示页 |
| `/refund/sign/:refundId` | 签字留档页 |
| `/approval` | 主管确认页（审批列表） |
| `/approval/:id` | 审批详情页 |
| `/progress` | 进度提醒页（流程追踪） |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    Customer ||--o{ Order : has
    Order ||--o{ OrderItem : contains
    Order ||--o{ Coupon : uses
    RefundRequest ||--|{ Order : references
    RefundRequest ||--o{ RefundItem : includes
    RefundRequest ||--|| Approval : requires
    RefundRequest ||--o{ Signature : has
    RefundRequest ||--o{ ProgressNode : tracks

    Customer {
        string id PK
        string name
        string phone
        string level
        int points
    }

    Order {
        string id PK
        string customerId FK
        string orderNo
        date orderDate
        float totalAmount
        string status
    }

    OrderItem {
        string id PK
        string orderId FK
        string itemName
        int totalSessions
        int usedSessions
        float unitPrice
        boolean isGift
        string status
    }

    Coupon {
        string id PK
        string orderId FK
        string couponName
        float amount
        boolean deducted
    }

    RefundRequest {
        string id PK
        string orderId FK
        string customerId FK
        string consultantId
        string reason
        string reasonDetail
        float refundAmount
        float deductionAmount
        string status
        date createdAt
    }

    RefundItem {
        string id PK
        string refundRequestId FK
        string orderItemId FK
        int refundSessions
        float refundAmount
    }

    Approval {
        string id PK
        string refundRequestId FK
        string supervisorId
        string result
        string comment
        date approvedAt
    }

    Signature {
        string id PK
        string refundRequestId FK
        string imageDataUrl
        date signedAt
    }

    ProgressNode {
        string id PK
        string refundRequestId FK
        string nodeName
        string status
        date timestamp
        string remark
    }
```

### 4.2 Mock 数据说明

由于本项目为纯前端演示，所有数据使用 TypeScript 对象在内存中模拟，关键数据同步至 localStorage 以实现刷新持久化：

- **客户数据**：5 位模拟客户，含不同等级与积分
- **订单数据**：每位客户 1-3 笔订单，含已完成/进行中/待开始项目
- **赠品数据**：部分订单含赠送小气泡、水光针体验等
- **优惠券数据**：部分订单关联满减券、折扣券
- **退项申请**：2-3 条不同状态的退项申请（待审批/已通过/已驳回）
