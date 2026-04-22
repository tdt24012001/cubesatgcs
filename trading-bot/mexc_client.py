import hmac
import hashlib
import time
import requests
from config import API_KEY, API_SECRET

BASE_URL = "https://contract.mexc.com"

def _sign(params: dict) -> str:
    query = "&".join(f"{k}={v}" for k, v in sorted(params.items()))
    return hmac.new(API_SECRET.encode(), query.encode(), hashlib.sha256).hexdigest()

def _headers():
    return {
        "ApiKey": API_KEY,
        "Content-Type": "application/json"
    }

def _get(path: str, params: dict = {}) -> dict:
    params["timestamp"] = int(time.time() * 1000)
    params["signature"] = _sign(params)
    r = requests.get(BASE_URL + path, params=params, headers=_headers())
    r.raise_for_status()
    return r.json()

def _post(path: str, body: dict = {}) -> dict:
    body["timestamp"] = int(time.time() * 1000)
    body["signature"] = _sign(body)
    r = requests.post(BASE_URL + path, json=body, headers=_headers())
    r.raise_for_status()
    return r.json()

# ========== MARKET DATA ==========

def get_klines(symbol: str, interval: str, limit: int = 300) -> list:
    """Lấy nến OHLCV"""
    data = _get("/api/v1/contract/kline/" + symbol, {
        "interval": interval,
        "limit": limit
    })
    return data.get("data", {}).get("time", []), data

def get_klines_df(symbol: str, interval: str, limit: int = 300):
    import pandas as pd
    data = _get("/api/v1/contract/kline/" + symbol, {
        "interval": interval,
        "limit": limit
    })
    d = data.get("data", {})
    df = pd.DataFrame({
        "time":   d.get("time", []),
        "open":   [float(x) for x in d.get("open", [])],
        "high":   [float(x) for x in d.get("high", [])],
        "low":    [float(x) for x in d.get("low", [])],
        "close":  [float(x) for x in d.get("close", [])],
        "volume": [float(x) for x in d.get("vol", [])]
    })
    df["time"] = pd.to_datetime(df["time"], unit="s")
    return df

def get_balance() -> float:
    """Lấy USDT balance"""
    data = _get("/api/v1/private/account/assets")
    for asset in data.get("data", []):
        if asset.get("currency") == "USDT":
            return float(asset.get("availableBalance", 0))
    return 0.0

def get_position(symbol: str) -> dict | None:
    """Lấy vị thế hiện tại"""
    data = _get("/api/v1/private/position/open_positions", {"symbol": symbol})
    positions = data.get("data", [])
    return positions[0] if positions else None

# ========== TRADING ==========

def set_leverage(symbol: str, leverage: int):
    _post("/api/v1/private/position/change_leverage", {
        "symbol": symbol,
        "leverage": leverage,
        "openType": 1  # 1=isolated
    })

def place_order(symbol: str, side: int, vol: float, order_type: int = 5,
                price: float = 0, sl: float = 0, tp: float = 0) -> dict:
    """
    side: 1=open long, 2=close long, 3=open short, 4=close short
    order_type: 5=market
    vol: số lượng contract
    """
    body = {
        "symbol": symbol,
        "side": side,
        "openType": 1,       # isolated
        "type": order_type,
        "vol": vol,
        "leverage": 20,
    }
    if sl > 0:
        body["stopLossPrice"] = sl
        body["stopLossPriceType"] = 1
    if tp > 0:
        body["takeProfitPrice"] = tp
        body["takeProfitPriceType"] = 1
    return _post("/api/v1/private/order/submit", body)

def close_position(symbol: str, position: dict):
    """Đóng vị thế hiện tại"""
    side = 2 if position["positionType"] == 1 else 4  # 1=long→close=2, 2=short→close=4
    place_order(symbol, side, float(position["holdVol"]))

def get_ticker_price(symbol: str) -> float:
    data = _get("/api/v1/contract/ticker", {"symbol": symbol})
    return float(data["data"]["lastPrice"])
