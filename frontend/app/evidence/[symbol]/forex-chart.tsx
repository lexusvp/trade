import styles from "./chart.module.css";

export function ForexChart({symbol}:{symbol:"XAUUSD"|"EURUSD"}) {
  const config = {
    symbol:"OANDA:"+symbol, interval:"60", timezone:"Etc/UTC", theme:"light",
    style:"1", width:"100%", height:"100%", autosize:true, allow_symbol_change:false, hide_side_toolbar:false,
  };
  const source = "https://www.tradingview.com/chart/?symbol=OANDA%3A"+symbol;
  return <section className={styles.panel} aria-label={symbol+" chart"}>
    <h2 className="font-semibold">{symbol} · OANDA</h2>
    <p className={styles.note}>Chart prices may differ from the saved observation or spot quote.</p>
    <iframe title={symbol+" interactive candlestick chart"} sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      referrerPolicy="no-referrer"
      src={"https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=en#"+encodeURIComponent(JSON.stringify(config))} />
    <a className={styles.note} href={source}>View {symbol} chart on TradingView</a>
  </section>;
}
