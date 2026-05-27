import { useEffect, useMemo, useState } from "react";
import { fetchCapitalGains, fetchHoldings } from "./api";
import { CapitalGains, Holding } from "./types";

type SortField =
  | "coin"
  | "totalHolding"
  | "averageBuyPrice"
  | "currentPrice"
  | "stcgGain"
  | "ltcgGain"
  | "amountToSell";

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

const formatNumber = (value: number) =>
  value.toLocaleString("en-IN", { maximumFractionDigits: 6 });

const Tooltip = ({
  content,
  children,
}: {
  content: string;
  children: React.ReactNode;
}) => (
  <span className="tooltip-container" data-tooltip={content}>
    {children}
  </span>
);


const TooltipHowItWork = ({
  content,
  children,
}: {
  content: string[];
  children: React.ReactNode;
}) => (
  <span className="hiw-tooltip-container">
    {children}

    <span className="tooltip-box">
      <ul>
        {content.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </span>
  </span>
);

const computeNet = (gains: CapitalGains) => ({
  stcg: gains.stcg.profits - gains.stcg.losses,
  ltcg: gains.ltcg.profits - gains.ltcg.losses,
  realised:
    gains.stcg.profits -
    gains.stcg.losses +
    gains.ltcg.profits -
    gains.ltcg.losses,
});

const applyHarvesting = (initial: CapitalGains, selected: Holding[]) => {
  const result: CapitalGains = {
    stcg: { profits: initial.stcg.profits, losses: initial.stcg.losses },
    ltcg: { profits: initial.ltcg.profits, losses: initial.ltcg.losses },
  };

  selected.forEach(({ stcg, ltcg }) => {
    if (stcg.gain >= 0) {
      result.stcg.profits += stcg.gain;
    } else {
      result.stcg.losses += Math.abs(stcg.gain);
    }

    if (ltcg.gain >= 0) {
      result.ltcg.profits += ltcg.gain;
    } else {
      result.ltcg.losses += Math.abs(ltcg.gain);
    }
  });

  return result;
};

const SummaryCard = ({
  title,
  gains,
  colorClass,
  highlight,
}: {
  title: string;
  gains: CapitalGains;
  colorClass: string;
  highlight?: string;
}) => {
  const net = computeNet(gains);
  return (
    <div className={`summary-card ${colorClass}`}>
      <div className="summary-card-header">
        <div>
          <p className="summary-title">{title}</p>
          {highlight && <span className="summary-chip">{highlight}</span>}
        </div>
        <div>
          <p className="summary-realised">Realised Gains</p>
          <p className="summary-realised-amount">{formatMoney(net.realised)}</p>
        </div>
      </div>
      <div className="summary-grid">
        <div className="summary-block">
          <p className="summary-label">Short-term Profits</p>
          <p className="summary-value positive">
            {formatMoney(gains.stcg.profits)}
          </p>
        </div>
        <div className="summary-block">
          <p className="summary-label">Short-term Losses</p>
          <p className="summary-value negative">
            {formatMoney(gains.stcg.losses)}
          </p>
        </div>
        <div className="summary-block">
          <p className="summary-label">Long-term Profits</p>
          <p className="summary-value positive">
            {formatMoney(gains.ltcg.profits)}
          </p>
        </div>
        <div className="summary-block">
          <p className="summary-label">Long-term Losses</p>
          <p className="summary-value negative">
            {formatMoney(gains.ltcg.losses)}
          </p>
        </div>
      </div>
      <div className="summary-footer">
        <p className="summary-label">Net ST Gains</p>
        <p>{formatMoney(net.stcg)}</p>
      </div>
      <div className="summary-footer">
        <p className="summary-label">Net LT Gains</p>
        <p>{formatMoney(net.ltcg)}</p>
      </div>
    </div>
  );
};

function App() {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [capitalGains, setCapitalGains] = useState<CapitalGains | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewAll, setViewAll] = useState(false);
  const [sortField, setSortField] = useState<SortField>("coin");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        const [holdingsResponse, capitalResponse] = await Promise.all([
          fetchHoldings(),
          fetchCapitalGains(),
        ]);
        setHoldings(holdingsResponse);
        setCapitalGains(capitalResponse.capitalGains);
      } catch (err) {
        setError("Failed to load the app data. Please refresh.");
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const holdingsWithIndex = useMemo(
    () => holdings.map((holding, idx) => ({ ...holding, __idx: idx })),
    [holdings],
  );

  const sortedHoldings = useMemo(() => {
    const sorted = [...holdingsWithIndex];
    sorted.sort((a, b) => {
      const direction = sortDirection === "asc" ? 1 : -1;
      switch (sortField) {
        case "coin":
          return a.coin.localeCompare(b.coin) * direction;
        case "totalHolding":
          return (a.totalHolding - b.totalHolding) * direction;
        case "averageBuyPrice":
          return (a.averageBuyPrice - b.averageBuyPrice) * direction;
        case "currentPrice":
          return (a.currentPrice - b.currentPrice) * direction;
        case "stcgGain":
          return (a.stcg.gain - b.stcg.gain) * direction;
        case "ltcgGain":
          return (a.ltcg.gain - b.ltcg.gain) * direction;
        case "amountToSell":
          return (a.totalHolding - b.totalHolding) * direction;
        default:
          return 0;
      }
    });
    return sorted;
  }, [holdingsWithIndex, sortField, sortDirection]);

  const selectedHoldings = useMemo(
    () => holdingsWithIndex.filter((holding) => selected.has(holding.__idx)),
    [holdingsWithIndex, selected],
  );

  const afterHarvestGains = useMemo(
    () =>
      capitalGains ? applyHarvesting(capitalGains, selectedHoldings) : null,
    [capitalGains, selectedHoldings],
  );

  const preNet = capitalGains ? computeNet(capitalGains).realised : 0;
  const postNet = afterHarvestGains
    ? computeNet(afterHarvestGains).realised
    : 0;
  const savings = Math.max(0, preNet - postNet);
  const displayedHoldings = viewAll
    ? sortedHoldings
    : sortedHoldings.slice(0, 7);

  const toggleSelectOne = (index: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelected((prev) => {
      if (prev.size === holdings.length) return new Set();
      return new Set(holdings.map((_, index) => index));
    });
  };

  const sortIndicator = (field: SortField) => {
    if (sortField !== field) return "↕";
    return sortDirection === "asc" ? "▲" : "▼";
  };

  const setSort = (field: SortField) => {
    setSortField((current) => {
      if (current === field) {
        setSortDirection((dir) => (dir === "asc" ? "desc" : "asc"));
        return current;
      }
      setSortDirection("asc");
      return field;
    });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="title-row">
          <div>
            {/* <p className="eyebrow">KoinX Frontend Intern Assignment</p> */}
            <h1>Tax Optimization</h1>
          </div>
          <TooltipHowItWork
            content={[
              "Identify tax loss harvesting opportunities in your cryptocurrency holdings.",
              "Select assets with unrealized losses to potentially reduce tax liability.",
              "View short-term and long-term gains before and after harvesting.",
              "Check potential tax savings in the summary cards.",
              "Analyze holdings in the table and decide which assets to harvest.",
            ]}
          >
            <span className="how-it-works">How it works?</span>
          </TooltipHowItWork>
        </div>
      </header>

      <div className="notes-card">
        <div className="notes-header">
          <p>ℹ️ Important Notes And Disclaimers</p>
          {showDisclaimer ? (
            <span
              className="notes-arrow"
              onClick={() => setShowDisclaimer((value) => !value)}
            >
              ▼
            </span>
          ) : (
            <span
              className="notes-arrow"
              onClick={() => setShowDisclaimer((value) => !value)}
            >
              ▶
            </span>
          )}
        </div>

        <div
          className="notes-content"
          style={{ display: showDisclaimer ? "block" : "none" }}
        >
          <ul className="notes-list">
            <li>
              This tool is a simplified tax optimization calculator for
              cryptocurrency holdings. It is designed for educational purposes
              and may not cover all real-world scenarios.
            </li>
            <li>
              {" "}
              The calculations are based on the assumption that selling an asset
              realizes all of its gains or losses. In reality, you may choose to
              sell only a portion of your holdings, which can lead to different
              tax implications.
            </li>
            <li>
              {" "}
              The tool does not account for wash sale rules, which can disallow
              claiming a loss on a sale if you purchase the same or a
              substantially identical asset within a certain period.
            </li>
            <li>
              {" "}
              The tax rates used in the calculations are based on general
              assumptions and may not reflect your specific tax situation.
              Always consult with a tax professional for personalized advice.
            </li>
            <li>
              {" "}
              The tool assumes that all assets are sold at their current market
              price, which may not be the case in a real transaction due to
              market fluctuations and liquidity issues.
            </li>
          </ul>
        </div>
      </div>

      {isLoading ? (
        <div className="status-message">Loading app data...</div>
      ) : error ? (
        <div className="status-message error">{error}</div>
      ) : (
        <>
          <section className="cards-row">
            <SummaryCard
              title="Pre-Harvesting"
              gains={capitalGains!}
              colorClass="dark-card"
            />
            <div className="after-card-wrapper">
              <SummaryCard
                title="After Harvesting"
                gains={afterHarvestGains!}
                colorClass="blue-card"
                highlight={
                  savings > 0
                    ? `You're going to save ${formatMoney(savings)}`
                    : undefined
                }
              />
              {/* <p className="selection-caption">Selected holdings: {selectedHoldings.length}</p> */}
            </div>
          </section>

          <section className="table-card">
            <div className="table-header-row">
              <div>
                <h2>Holdings</h2>
                <p>
                  Choose assets to move gains and losses into the post-harvest
                  summary.
                </p>
              </div>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={selected.size === holdings.length}
                          onChange={toggleSelectAll}
                        />
                        <span>Select all</span>
                      </label>
                    </th>
                    <th
                      className="sortable-header"
                      onClick={() => setSort("coin")}
                    >
                      Asset{" "}
                      <span className="sort-indicator">
                        {sortIndicator("coin")}
                      </span>
                    </th>
                    <th
                      className="sortable-header"
                      onClick={() => setSort("totalHolding")}
                    >
                      Holdings / Avg Buy Price{" "}
                      <span className="sort-indicator">
                        {sortIndicator("totalHolding")}
                      </span>
                    </th>
                    <th
                      className="sortable-header"
                      onClick={() => setSort("currentPrice")}
                    >
                      Current Price{" "}
                      <span className="sort-indicator">
                        {sortIndicator("currentPrice")}
                      </span>
                    </th>
                    <th
                      className="sortable-header"
                      onClick={() => setSort("stcgGain")}
                    >
                      Short-Term Gain{" "}
                      <span className="sort-indicator">
                        {sortIndicator("stcgGain")}
                      </span>
                    </th>
                    <th
                      className="sortable-header"
                      onClick={() => setSort("ltcgGain")}
                    >
                      Long-Term Gain{" "}
                      <span className="sort-indicator">
                        {sortIndicator("ltcgGain")}
                      </span>
                    </th>
                    <th
                      className="sortable-header"
                      onClick={() => setSort("amountToSell")}
                    >
                      Amount to Sell{" "}
                      <span className="sort-indicator">
                        {sortIndicator("amountToSell")}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {displayedHoldings.map((holding) => {
                    const isSelected = selected.has(holding.__idx);
                    return (
                      <tr
                        key={`${holding.coin}-${holding.__idx}`}
                        className={isSelected ? "selected-row" : ""}
                      >
                        <td>
                          <label className="checkbox-label">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectOne(holding.__idx)}
                            />
                          </label>
                        </td>
                        <td
                          data-tooltip={`${holding.coinName} • ${holding.coin}`}
                        >
                          <div className="asset-cell">
                            <img
                              src={holding.logo}
                              alt={holding.coin}
                              className="asset-logo"
                            />
                            <div>
                              <p className="asset-title">{holding.coin}</p>
                              <p className="asset-subtitle">
                                {holding.coinName}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td
                          data-tooltip={`${formatNumber(holding.totalHolding)} holdings • Avg ${formatMoney(
                            holding.averageBuyPrice,
                          )}`}
                        >
                          <div>{formatNumber(holding.totalHolding)}</div>
                          <div className="small-text">
                            Avg {formatMoney(holding.averageBuyPrice)}
                          </div>
                        </td>
                        <td
                          data-tooltip={`Current price ${formatMoney(holding.currentPrice)}`}
                        >
                          {formatMoney(holding.currentPrice)}
                        </td>
                        <td
                          data-tooltip={`ST gain ${formatMoney(holding.stcg.gain)} • Bal ${formatNumber(
                            holding.stcg.balance,
                          )}`}
                        >
                          <div>{formatMoney(holding.stcg.gain)}</div>
                          <div className="small-text">
                            Bal {formatNumber(holding.stcg.balance)}
                          </div>
                        </td>
                        <td
                          data-tooltip={`LT gain ${formatMoney(holding.ltcg.gain)} • Bal ${formatNumber(
                            holding.ltcg.balance,
                          )}`}
                        >
                          <div>{formatMoney(holding.ltcg.gain)}</div>
                          <div className="small-text">
                            Bal {formatNumber(holding.ltcg.balance)}
                          </div>
                        </td>
                        <td
                          data-tooltip={
                            isSelected
                              ? `${formatNumber(holding.totalHolding)} will be sold`
                              : "Select the row to add this amount to sell"
                          }
                        >
                          {isSelected
                            ? formatNumber(holding.totalHolding)
                            : "-"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="view-all-row">
              <button
                className="view-all-button"
                onClick={() => setViewAll((value) => !value)}
              >
                {viewAll ? "Show Top 7" : "View All"}
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default App;
