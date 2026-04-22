# Trading Bot - MEXC XAUT/USDT Futures

## Chiến lược
- **Wyckoff**: Phát hiện Spring, Upthrust, SOS, SOW
- **EMA 34/89/200**: Xác định trend + crossover signal
- **Đa khung**: 15m + 1h xác định trend, 1m vào lệnh
- **Risk**: 2% balance mỗi lệnh, RR 1:2

## Cài đặt

```bash
pip install -r requirements.txt
```

## Cấu hình

Mở `config.py`, điền API key:
```python
API_KEY    = "your_api_key"
API_SECRET = "your_secret"
```

## Chạy bot

```bash
python bot.py
```

## Cấu trúc file

```
trading-bot/
├── bot.py          # Main loop
├── config.py       # Cấu hình
├── mexc_client.py  # MEXC API wrapper
├── indicators.py   # EMA + Wyckoff
├── risk.py         # Position sizing, SL/TP
└── bot.log         # Log file (tự tạo khi chạy)
```

## Logic vào lệnh

```
15m + 1h trend = BULL
    └── 1m: Spring + EMA34 cắt lên EMA89 → LONG
    └── SL: -0.3% | TP: +0.6% (RR 1:2)

15m + 1h trend = BEAR  
    └── 1m: Upthrust + EMA34 cắt xuống EMA89 → SHORT
    └── SL: +0.3% | TP: -0.6% (RR 1:2)
```

## Lưu ý

- Leverage mặc định x20, KHÔNG dùng x1000
- Chỉ có 1 vị thế tại một thời điểm
- Kiểm tra log trong `bot.log`
- Test trên tài khoản demo trước khi dùng tiền thật
