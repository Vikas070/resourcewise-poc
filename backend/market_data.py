"""In-memory commodity price simulation, ticked by APScheduler."""
import threading
import time

import numpy as np

COMMODITIES = [
    {"symbol": "CL", "name": "Crude Oil (WTI)", "unit": "USD/bbl", "base_price": 78.50, "volatility": 0.004},
    {"symbol": "BZ", "name": "Brent Crude", "unit": "USD/bbl", "base_price": 82.30, "volatility": 0.004},
    {"symbol": "NG", "name": "Natural Gas", "unit": "USD/MMBtu", "base_price": 2.85, "volatility": 0.012},
    {"symbol": "GC", "name": "Gold", "unit": "USD/oz", "base_price": 2410.00, "volatility": 0.002},
    {"symbol": "SI", "name": "Silver", "unit": "USD/oz", "base_price": 28.75, "volatility": 0.006},
    {"symbol": "HG", "name": "Copper", "unit": "USD/lb", "base_price": 4.18, "volatility": 0.005},
    {"symbol": "ZW", "name": "Wheat", "unit": "USD/bu", "base_price": 6.05, "volatility": 0.007},
    {"symbol": "ZC", "name": "Corn", "unit": "USD/bu", "base_price": 4.45, "volatility": 0.006},
    {"symbol": "KC", "name": "Coffee", "unit": "USD/lb", "base_price": 2.31, "volatility": 0.009},
]

HISTORY_LENGTH = 60  # points kept per commodity
MIN_TICK_SECONDS = 1.0
MAX_TICK_SECONDS = 10.0

_lock = threading.Lock()
_state: dict[str, dict] = {}
_tick_interval_seconds = 2.0


def _init_state() -> None:
    now = time.time()
    for c in COMMODITIES:
        _state[c["symbol"]] = {
            "symbol": c["symbol"],
            "name": c["name"],
            "unit": c["unit"],
            "volatility": c["volatility"],
            "price": c["base_price"],
            "open": c["base_price"],
            "history": [{"t": now, "price": c["base_price"]}],
            "updatedAt": now,
        }


def tick() -> None:
    """Advance every commodity price one random-walk step. Called by APScheduler."""
    now = time.time()
    with _lock:
        for row in _state.values():
            drift = np.random.normal(loc=0.0, scale=row["volatility"])
            row["price"] = max(0.01, row["price"] * (1 + drift))
            row["history"].append({"t": now, "price": row["price"]})
            if len(row["history"]) > HISTORY_LENGTH:
                row["history"] = row["history"][-HISTORY_LENGTH:]
            row["updatedAt"] = now


def get_snapshot() -> list[dict]:
    with _lock:
        out = []
        for row in _state.values():
            change = row["price"] - row["open"]
            change_pct = (change / row["open"]) * 100 if row["open"] else 0
            out.append({
                "symbol": row["symbol"],
                "name": row["name"],
                "unit": row["unit"],
                "price": round(row["price"], 3),
                "change": round(change, 3),
                "changePct": round(change_pct, 3),
                "updatedAt": row["updatedAt"],
            })
        return out


def get_history(symbol: str) -> list[dict] | None:
    with _lock:
        row = _state.get(symbol.upper())
        if row is None:
            return None
        return [{"t": p["t"], "price": round(p["price"], 3)} for p in row["history"]]


def get_tick_interval() -> float:
    with _lock:
        return _tick_interval_seconds


def set_tick_interval(seconds: float) -> float:
    global _tick_interval_seconds
    seconds = max(MIN_TICK_SECONDS, min(MAX_TICK_SECONDS, seconds))
    with _lock:
        _tick_interval_seconds = seconds
    return seconds


_init_state()
