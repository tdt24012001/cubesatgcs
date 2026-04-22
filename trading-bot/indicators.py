import pandas as pd
import numpy as np
from config import EMA_FAST, EMA_MID, EMA_SLOW, RANGE_LOOKBACK, RANGE_THRESHOLD, SPRING_THRESHOLD, UPTHRUST_THRESHOLD, VOLUME_CONFIRM

def calc_ema(df: pd.DataFrame) -> pd.DataFrame:
    df["ema34"]  = df["close"].ewm(span=EMA_FAST,  adjust=False).mean()
    df["ema89"]  = df["close"].ewm(span=EMA_MID,   adjust=False).mean()
    df["ema200"] = df["close"].ewm(span=EMA_SLOW,  adjust=False).mean()
    return df

def get_trend(df: pd.DataFrame) -> str:
    """
    Xác định trend dựa theo EMA 200
    Returns: 'bull', 'bear', 'neutral'
    """
    last = df.iloc[-1]
    if last["close"] > last["ema200"] and last["ema89"] > last["ema200"]:
        return "bull"
    elif last["close"] < last["ema200"] and last["ema89"] < last["ema200"]:
        return "bear"
    return "neutral"

def get_ema_signal(df: pd.DataFrame) -> str:
    """
    EMA 34/89 crossover signal
    Returns: 'long', 'short', 'none'
    """
    prev = df.iloc[-2]
    last = df.iloc[-1]
    # EMA 34 cắt lên EMA 89
    if prev["ema34"] < prev["ema89"] and last["ema34"] > last["ema89"]:
        return "long"
    # EMA 34 cắt xuống EMA 89
    if prev["ema34"] > prev["ema89"] and last["ema34"] < last["ema89"]:
        return "short"
    return "none"

# ========== WYCKOFF ==========

def detect_trading_range(df: pd.DataFrame) -> dict | None:
    """
    Phát hiện vùng tích lũy/phân phối (giá đi ngang)
    Returns: {'high': float, 'low': float, 'mid': float} hoặc None
    """
    recent = df.tail(RANGE_LOOKBACK)
    high = recent["high"].max()
    low  = recent["low"].min()
    rng  = (high - low) / low

    if rng <= RANGE_THRESHOLD:
        return {
            "high": high,
            "low":  low,
            "mid":  (high + low) / 2
        }
    return None

def detect_spring(df: pd.DataFrame, trading_range: dict) -> bool:
    """
    Spring: giá phá xuống dưới đáy range rồi đóng cửa trở lại trong range
    Kèm volume spike
    """
    last = df.iloc[-1]
    prev = df.iloc[-2]
    avg_vol = df["volume"].tail(20).mean()

    broke_low  = prev["low"] < trading_range["low"] * (1 - SPRING_THRESHOLD)
    closed_in  = last["close"] > trading_range["low"]
    vol_spike  = prev["volume"] > avg_vol * VOLUME_CONFIRM

    return broke_low and closed_in and vol_spike

def detect_upthrust(df: pd.DataFrame, trading_range: dict) -> bool:
    """
    Upthrust: giá phá lên trên đỉnh range rồi đóng cửa trở lại trong range
    Kèm volume spike
    """
    last = df.iloc[-1]
    prev = df.iloc[-2]
    avg_vol = df["volume"].tail(20).mean()

    broke_high = prev["high"] > trading_range["high"] * (1 + UPTHRUST_THRESHOLD)
    closed_in  = last["close"] < trading_range["high"]
    vol_spike  = prev["volume"] > avg_vol * VOLUME_CONFIRM

    return broke_high and closed_in and vol_spike

def detect_sos(df: pd.DataFrame, trading_range: dict) -> bool:
    """Sign of Strength: breakout lên trên range với volume lớn"""
    last    = df.iloc[-1]
    avg_vol = df["volume"].tail(20).mean()
    return (last["close"] > trading_range["high"] and
            last["volume"] > avg_vol * VOLUME_CONFIRM)

def detect_sow(df: pd.DataFrame, trading_range: dict) -> bool:
    """Sign of Weakness: breakdown xuống dưới range với volume lớn"""
    last    = df.iloc[-1]
    avg_vol = df["volume"].tail(20).mean()
    return (last["close"] < trading_range["low"] and
            last["volume"] > avg_vol * VOLUME_CONFIRM)

def wyckoff_signal(df: pd.DataFrame) -> str:
    """
    Tổng hợp Wyckoff signal
    Returns: 'long', 'short', 'none'
    """
    tr = detect_trading_range(df)
    if tr is None:
        return "none"

    if detect_spring(df, tr):
        return "long"
    if detect_upthrust(df, tr):
        return "short"
    if detect_sos(df, tr):
        return "long"
    if detect_sow(df, tr):
        return "short"
    return "none"
