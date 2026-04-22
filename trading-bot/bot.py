import time
import logging
from datetime import datetime
from config import SYMBOL, LEVERAGE, TF_TREND, TF_ENTRY, LOOP_INTERVAL
from mexc_client import (
    get_klines_df, get_balance, get_position,
    set_leverage, place_order, close_position, get_ticker_price
)
from indicators import calc_ema, get_trend, get_ema_signal, wyckoff_signal
from risk import calc_position_size, calc_sl_tp

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler("bot.log"),
        logging.StreamHandler()
    ]
)
log = logging.getLogger(__name__)

def analyze_trend() -> str:
    """
    Phân tích trend trên 15m và 1h
    Cả 2 khung phải đồng thuận mới trade
    Returns: 'bull', 'bear', 'neutral'
    """
    trends = []
    for tf in TF_TREND:
        df = get_klines_df(SYMBOL, tf, 300)
        df = calc_ema(df)
        trends.append(get_trend(df))

    if all(t == "bull" for t in trends):
        return "bull"
    if all(t == "bear" for t in trends):
        return "bear"
    return "neutral"

def analyze_entry() -> str:
    """
    Tìm điểm vào lệnh trên 1m
    Kết hợp Wyckoff + EMA crossover
    Returns: 'long', 'short', 'none'
    """
    df = get_klines_df(SYMBOL, TF_ENTRY, 300)
    df = calc_ema(df)

    w_signal   = wyckoff_signal(df)
    ema_signal = get_ema_signal(df)

    # Cả 2 signal phải đồng thuận
    if w_signal == "long" and ema_signal == "long":
        return "long"
    if w_signal == "short" and ema_signal == "short":
        return "short"

    # Wyckoff mạnh (Spring/Upthrust) có thể vào không cần EMA crossover
    if w_signal in ("long", "short"):
        return w_signal

    return "none"

def run():
    log.info("=" * 50)
    log.info("CubeSat Trading Bot - MEXC XAUT/USDT Futures")
    log.info("Strategy: Wyckoff + EMA 34/89/200 Scalping")
    log.info("=" * 50)

    # Set leverage
    try:
        set_leverage(SYMBOL, LEVERAGE)
        log.info(f"Leverage set to x{LEVERAGE}")
    except Exception as e:
        log.warning(f"Set leverage failed: {e}")

    while True:
        try:
            loop_start = time.time()
            now = datetime.now().strftime("%H:%M:%S")

            # Kiểm tra vị thế hiện tại
            position = get_position(SYMBOL)
            if position:
                pnl = float(position.get("unrealizedPnl", 0))
                log.info(f"[{now}] Position open | PnL: {pnl:.4f} USDT")
                time.sleep(LOOP_INTERVAL)
                continue

            # Phân tích trend đa khung
            trend = analyze_trend()
            log.info(f"[{now}] Trend: {trend.upper()}")

            if trend == "neutral":
                log.info("No clear trend, skip")
                time.sleep(LOOP_INTERVAL)
                continue

            # Tìm điểm vào lệnh
            signal = analyze_entry()
            log.info(f"[{now}] Entry signal: {signal.upper()}")

            # Lọc signal theo trend
            if trend == "bull" and signal != "long":
                log.info("Signal not aligned with bull trend, skip")
                time.sleep(LOOP_INTERVAL)
                continue
            if trend == "bear" and signal != "short":
                log.info("Signal not aligned with bear trend, skip")
                time.sleep(LOOP_INTERVAL)
                continue

            # Tính toán lệnh
            balance = get_balance()
            price   = get_ticker_price(SYMBOL)
            vol     = calc_position_size(balance, price)
            sl, tp  = calc_sl_tp(price, signal)

            if vol <= 0:
                log.warning("Insufficient balance")
                time.sleep(LOOP_INTERVAL)
                continue

            # Vào lệnh
            side = 1 if signal == "long" else 3  # 1=open long, 3=open short
            log.info(f"[{now}] ENTER {signal.upper()} | Price: {price} | Vol: {vol} | SL: {sl} | TP: {tp}")

            result = place_order(SYMBOL, side, vol, sl=sl, tp=tp)
            log.info(f"Order result: {result}")

        except KeyboardInterrupt:
            log.info("Bot stopped by user")
            break
        except Exception as e:
            log.error(f"Error: {e}")

        # Sleep đúng interval
        elapsed = time.time() - loop_start
        sleep_time = max(0, LOOP_INTERVAL - elapsed)
        time.sleep(sleep_time)

if __name__ == "__main__":
    run()
