import { SiteNotice } from "../site-notice";

export const metadata = {title:"Terms of use — Trade Analysis"};

export default function Page() {
  return <SiteNotice title="Terms of use">
      <section><h2>Research and simulation</h2>
        <p>Use this preview to study markets and review sample plans. Prices may be delayed or incomplete. A simulated decision does not submit an order. Check price, timestamp and provider independently before relying on a result.</p></section>
      <section><h2>Accounts and responsible use</h2>
        <p>Use only workspaces you are authorized to access. Keep credentials private. Do not upload brokerage secrets or use the preview as your only record of a decision.</p></section>
      <section><h2>Market data and attribution</h2>
        <p>Charts and prices identify their providers. Keep attribution with research exports and check provider permissions before redistribution. The copyright notice covers the site’s original material. Third-party data, software and marks belong to their respective owners.</p>
        <p>Embedded charts are provided by <a href="https://www.tradingview.com/policies/">TradingView</a>. Crypto charts use TradingView Lightweight Charts™ and Binance.US market data.</p></section>
  </SiteNotice>;
}
