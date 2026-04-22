from config import RISK_PER_TRADE, SL_PERCENT, TP_RATIO, LEVERAGE

def calc_position_size(balance: float, price: float) -> float:
    """
    Tính số lượng contract dựa theo % risk
    balance: USDT khả dụng
    price: giá hiện tại
    Returns: số contract (làm tròn 2 chữ số)
    """
    risk_amount = balance * RISK_PER_TRADE          # USDT chấp nhận mất
    sl_amount   = price * SL_PERCENT                # USDT mất mỗi contract nếu SL
    contracts   = (risk_amount * LEVERAGE) / price  # Tính theo leverage
    return round(contracts, 2)

def calc_sl_tp(price: float, side: str) -> tuple[float, float]:
    """
    Tính SL và TP
    side: 'long' hoặc 'short'
    Returns: (sl_price, tp_price)
    """
    sl_dist = price * SL_PERCENT
    tp_dist = sl_dist * TP_RATIO

    if side == "long":
        sl = round(price - sl_dist, 4)
        tp = round(price + tp_dist, 4)
    else:
        sl = round(price + sl_dist, 4)
        tp = round(price - tp_dist, 4)

    return sl, tp
