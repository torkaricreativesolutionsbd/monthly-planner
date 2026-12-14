
import type { ReactNode } from "react";

type IconName =
  | "grid"
  | "activity"
  | "wallet"
  | "chart"
  | "card"
  | "calendar"
  | "file"
  | "search"
  | "bell"
  | "up"
  | "down"
  | "shopping"
  | "briefcase"
  | "wifi"
  | "bank"
  | "clock"
  | "chevron";

const iconPaths: Record<IconName, ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  activity: (
    <path d="M3 12h4l3-8 4 16 3-8h4" />
  ),
  wallet: (
    <>
      <rect x="3" y="5" width="18" height="15" rx="2.5" />
      <path d="M3 9h18M16 14h.01" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V5M4 19h17" />
      <path d="m7 14 4-4 3 3 6-7" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="5" width="18" height="15" rx="2" />
      <path d="M3 10h18M7 15h4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4M17 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01" />
    </>
  ),
  file: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 13h8M8 17h8" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  up: (
    <>
      <path d="M7 17 17 7M8 7h9v9" />
    </>
  ),
  down: (
    <>
      <path d="m7 7 10 10M8 17h9V8" />
    </>
  ),
  shopping: (
    <>
      <path d="M3 9h18l-2 11H5L3 9Z" />
      <path d="m8 9 4-6 4 6" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
    </>
  ),
  wifi: (
    <>
      <path d="M5 9a11 11 0 0 1 14 0M8 12a7 7 0 0 1 8 0M11 15a3 3 0 0 1 2 0" />
      <circle cx="12" cy="19" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  bank: (
    <>
      <path d="m3 9 9-6 9 6M4 10h16M5 10v9M9 10v9M15 10v9M19 10v9M3 20h18" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  chevron: <path d="m7 10 5 5 5-5" />,
};

function Icon({
  name,
  size = 18,
}: {
  name: IconName;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

const navigation: {
  label: string;
  href: string;
  icon: IconName;
  active?: boolean;
}[] = [
  { label: "Overview", href: "#overview", icon: "grid", active: true },
  { label: "Transactions", href: "#transactions", icon: "activity" },
  { label: "Wallets", href: "#wallets", icon: "wallet" },
  { label: "Investments", href: "#investments", icon: "chart" },
  { label: "Liabilities", href: "#liabilities", icon: "card" },
  { label: "Calendar", href: "#calendar", icon: "calendar" },
  { label: "Reports", href: "#reports", icon: "file" },
];

const cashFlow = [
  { month: "Jul", income: 55, expense: 31 },
  { month: "Aug", income: 72, expense: 43 },
  { month: "Sep", income: 64, expense: 36 },
  { month: "Oct", income: 82, expense: 49 },
  { month: "Nov", income: 70, expense: 41 },
  { month: "Dec", income: 91, expense: 55 },
];

const wallets = [
  {
    name: "bKash",
    type: "Mobile wallet",
    balance: "৳ 12,450",
    mark: "b",
    style: "bkash",
  },
  {
    name: "Visa •••• 4821",
    type: "Debit card",
    balance: "৳ 48,200",
    mark: "V",
    style: "visa",
  },
  {
    name: "Bank account",
    type: "Savings account",
    balance: "৳ 1,85,150",
    mark: "B",
    style: "bank",
  },
];

const transactions: {
  name: string;
  category: string;
  date: string;
  amount: string;
  kind: "income" | "expense";
  icon: IconName;
}[] = [
  {
    name: "Weekly groceries",
    category: "Food & dining · bKash",
    date: "Today, 10:42 AM",
    amount: "− ৳ 2,450",
    kind: "expense",
    icon: "shopping",
  },
  {
    name: "Monthly salary",
    category: "Salary · Bank account",
    date: "Today, 9:15 AM",
    amount: "+ ৳ 55,000",
    kind: "income",
    icon: "briefcase",
  },
  {
    name: "Internet bill",
    category: "Utilities · Visa",
    date: "Yesterday",
    amount: "− ৳ 1,200",
    kind: "expense",
    icon: "wifi",
  },
  {
    name: "Freelance payment",
    category: "Freelance · Bank account",
    date: "Dec 11, 2026",
    amount: "+ ৳ 8,500",
    kind: "income",
    icon: "briefcase",
  },
];

const payments = [
  {
    day: "18",
    month: "DEC",
    name: "Electricity bill",
    category: "Utilities",
    amount: "৳ 1,850",
  },
  {
    day: "20",
    month: "DEC",
    name: "Credit card payment",
    category: "Liability",
    amount: "৳ 7,500",
  },
  {
    day: "25",
    month: "DEC",
    name: "Internet bill",
    category: "Utilities",
    amount: "৳ 1,200",
  },
];

function SectionHeading({
  title,
  description,
  href,
  linkText = "View all",
}: {
  title: string;
  description?: string;
  href: string;
  linkText?: string;
}) {
  return (
    <div className="panel-header">
      <div>
        <h2 className="panel-title">{title}</h2>
        {description && (
          <p className="panel-description">{description}</p>
        )}
      </div>
      <a className="panel-link" href={href}>
        {linkText}
      </a>
    </div>
  );
}

export default function Home() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a href="#overview" className="sidebar-brand">
          <span className="brand-symbol">m.</span>
          <span className="brand-copy">
            <strong>monthly planner</strong>
            <small>PERSONAL FINANCE</small>
          </span>
        </a>

        <div className="sidebar-section">
          <p className="nav-heading">WORKSPACE</p>
          <nav className="sidebar-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`nav-link ${item.active ? "active" : ""}`}
                aria-current={item.active ? "page" : undefined}
              >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
                {item.label === "Liabilities" && (
                  <span className="nav-count">2</span>
                )}
              </a>
            ))}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="workspace-card">
            <div className="workspace-avatar">MP</div>
            <div>
              <strong>Personal space</strong>
              <small>Finance workspace</small>
            </div>
          </div>
          <p className="sidebar-version">MONTHLY PLANNER · PREVIEW</p>
        </div>
      </aside>

      <main className="main-panel">
        <header className="mobile-header">
          <a href="#overview" className="mobile-brand">
            <span className="brand-symbol">m.</span>
            <strong>monthly planner</strong>
          </a>
          <span className="avatar">MP</span>
        </header>

        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navigation.slice(0, 4).map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={item.active ? "mobile-nav-active" : ""}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="content-wrap">
          <header className="topbar">
            <div className="breadcrumbs">
              <span>Workspace</span>
              <span className="breadcrumb-divider">/</span>
              <strong>Overview</strong>
            </div>

            <div className="topbar-actions">
              <div className="search-trigger">
                <Icon name="search" size={17} />
                <span>Search anything...</span>
                <kbd>⌘ K</kbd>
              </div>
              <div className="notification-icon" aria-label="Notifications">
                <Icon name="bell" size={19} />
                <span className="notification-dot" />
              </div>
              <div className="avatar">MP</div>
            </div>
          </header>

          <section className="page-heading" id="overview">
            <div className="heading-text">
              <p className="eyebrow">YOUR FINANCIAL OVERVIEW</p>
              <h1>Good morning<span>.</span></h1>
              <p>Here&apos;s what&apos;s happening with your money.</p>
            </div>

            <div className="heading-actions">
              <span className="sample-badge">● Preview data</span>
              <div className="period-select">
                <Icon name="calendar" size={16} />
                <span>December 2026</span>
                <Icon name="chevron" size={15} />
              </div>
            </div>
          </section>

          <section className="stats-grid" aria-label="Financial summary">
            <article className="stat-card balance-card">
              <div className="stat-top">
                <span className="stat-label">TOTAL AVAILABLE BALANCE</span>
                <span className="balance-chip">
                  <Icon name="up" size={14} />
                  8.4%
                </span>
              </div>

              <div className="balance-value">৳ 2,45,800</div>

              <div className="balance-bottom">
                <span>Across 3 wallets</span>
                <span>↑ 8.4% from last month</span>
              </div>

              <div className="balance-decoration balance-decoration-one" />
              <div className="balance-decoration balance-decoration-two" />
            </article>

            <article className="stat-card income-card">
              <div className="stat-top">
                <span className="stat-label">TOTAL INCOME</span>
                <span className="stat-icon income-icon">
                  <Icon name="briefcase" size={18} />
                </span>
              </div>
              <div className="stat-value">৳ 68,500</div>
              <div className="stat-bottom">
                <span className="trend positive">
                  <Icon name="up" size={13} /> 12.8%
                </span>
                <span>vs last month</span>
              </div>
            </article>

            <article className="stat-card expense-card">
              <div className="stat-top">
                <span className="stat-label">TOTAL EXPENSE</span>
                <span className="stat-icon expense-icon">
                  <Icon name="shopping" size={18} />
                </span>
              </div>
              <div className="stat-value">৳ 42,350</div>
              <div className="stat-bottom">
                <span className="trend positive">
                  <Icon name="down" size={13} /> 4.2%
                </span>
                <span>vs last month</span>
              </div>
            </article>

            <article className="stat-card savings-card">
              <div className="stat-top">
                <span className="stat-label">NET SAVINGS</span>
                <span className="stat-icon savings-icon">
                  <Icon name="chart" size={18} />
                </span>
              </div>
              <div className="stat-value">৳ 26,150</div>
              <div className="stat-bottom">
                <span className="trend positive">
                  <Icon name="up" size={13} /> 9.6%
                </span>
                <span>vs last month</span>
              </div>
            </article>
          </section>

          <section className="middle-grid">
            <article className="panel cashflow-panel" id="reports">
              <SectionHeading
                title="Cash flow"
                description="Your income and expenses over time"
                href="#transactions"
                linkText="Transactions"
              />

              <div className="chart-legend">
                <span className="legend-item">
                  <i className="legend-dot legend-income" />
                  Income
                </span>
                <span className="legend-item">
                  <i className="legend-dot legend-expense" />
                  Expense
                </span>
              </div>

              <div
                className="chart-area"
                role="img"
                aria-label="Demo chart comparing monthly income and expenses from July to December"
              >
                <div className="chart-grid-lines">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>

                <div className="chart-bars">
                  {cashFlow.map((item) => (
                    <div className="bar-column" key={item.month}>
                      <div className="bar-pair">
                        <span
                          className="bar bar-income"
                          style={{ height: `${item.income}%` }}
                        />
                        <span
                          className="bar bar-expense"
                          style={{ height: `${item.expense}%` }}
                        />
                      </div>
                      <span className="bar-month">{item.month}</span>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <article className="panel wallets-panel" id="wallets">
              <SectionHeading
                title="My wallets"
                description="Your available money"
                href="#wallets"
                linkText="All wallets"
              />

              <div className="wallet-list">
                {wallets.map((wallet) => (
                  <div className="wallet-row" key={wallet.name}>
                    <div className="wallet-left">
                      <span className={`wallet-mark ${wallet.style}`}>
                        {wallet.mark}
                      </span>
                      <span className="wallet-info">
                        <strong>{wallet.name}</strong>
                        <small>{wallet.type}</small>
                      </span>
                    </div>
                    <strong className="wallet-balance">
                      {wallet.balance}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="wallet-total">
                <span>Total wallet balance</span>
                <strong>৳ 2,45,800</strong>
              </div>
            </article>
          </section>

          <section className="portfolio-grid">
            <article className="portfolio-card investment-card" id="investments">
              <div className="portfolio-left">
                <span className="portfolio-icon investment-icon">
                  <Icon name="chart" size={21} />
                </span>
                <div className="portfolio-content">
                  <span className="portfolio-label">INVESTMENT PORTFOLIO</span>
                  <strong className="portfolio-value">৳ 1,20,000</strong>
                  <span className="portfolio-note">
                    Total return <b>+ ৳ 8,450</b>
                  </span>
                </div>
              </div>
              <span className="portfolio-badge">
                <Icon name="up" size={13} /> 8.2%
              </span>
            </article>

            <article className="portfolio-card liability-card" id="liabilities">
              <div className="portfolio-left">
                <span className="portfolio-icon liability-icon">
                  <Icon name="card" size={21} />
                </span>
                <div className="portfolio-content">
                  <span className="portfolio-label">OUTSTANDING LIABILITIES</span>
                  <strong className="portfolio-value">৳ 18,000</strong>
                  <span className="portfolio-note">
                    <b>৳ 7,500</b> due this month
                  </span>
                </div>
              </div>
              <span className="liability-badge">2 upcoming</span>
            </article>
          </section>

          <section className="bottom-grid">
            <article className="panel transactions-panel" id="transactions">
              <SectionHeading
                title="Recent transactions"
                description="Your latest money activities"
                href="#transactions"
                linkText="See all"
              />

              <div className="transaction-list">
                {transactions.map((transaction) => (
                  <div className="transaction-row" key={transaction.name}>
                    <div className="transaction-left">
                      <span className={`transaction-mark ${transaction.kind}`}>
                        <Icon name={transaction.icon} size={18} />
                      </span>
                      <span className="transaction-copy">
                        <strong>{transaction.name}</strong>
                        <small>{transaction.category}</small>
                      </span>
                    </div>
                    <div className="transaction-right">
                      <strong
                        className={
                          transaction.kind === "income"
                            ? "transaction-amount positive"
                            : "transaction-amount negative"
                        }
                      >
                        {transaction.amount}
                      </strong>
                      <small>{transaction.date}</small>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="panel payments-panel" id="calendar">
              <SectionHeading
                title="Upcoming payments"
                description="Bills and liabilities to remember"
                href="#liabilities"
                linkText="Calendar"
              />

              <div className="payment-list">
                {payments.map((payment) => (
                  <div className="payment-row" key={payment.name}>
                    <div className="payment-date">
                      <strong>{payment.day}</strong>
                      <small>{payment.month}</small>
                    </div>

                    <div className="payment-copy">
                      <strong>{payment.name}</strong>
                      <small>{payment.category}</small>
                    </div>

                    <div className="payment-right">
                      <strong>{payment.amount}</strong>
                      <span className="due-badge">Upcoming</span>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <footer className="footer-note">
            <span>Monthly Planner</span>
            <span>Dashboard preview · Sample data only</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
