"""The EZSP callback listener.

This is the only code of ZHA Viewer that runs inside bellows' callback loop, so it
is kept as small as possible: a set lookup, a timestamp and a deque append. All
decoding happens later, off the callback path. It has no Home Assistant imports so
it can be tested and benchmarked on its own.
"""

from __future__ import annotations

from collections import deque
import time
from typing import Any

# EZSP callbacks we record. Everything else is ignored after one set lookup.
WANTED_FRAMES = frozenset(
    {
        "incomingMessageHandler",
        "messageSentHandler",
        "incomingRouteRecordHandler",
        "incomingRouteErrorHandler",
        "trustCenterJoinHandler",
    }
)

DEFAULT_QUEUE_SIZE = 20_000

# (wall-clock time, frame name, EZSP protocol version, callback args)
RawFrame = tuple[float, str, int, Any]


class EzspListener:
    """Callable registered with `EZSP.add_callback`.

    bellows calls it synchronously on the event loop for every EZSP callback frame.
    It must never raise and never block. bellows already wraps each handler in
    try/except, but we do not rely on that.
    """

    __slots__ = ("dropped", "ezsp_version", "queue")

    def __init__(self, maxlen: int = DEFAULT_QUEUE_SIZE) -> None:
        self.queue: deque[RawFrame] = deque(maxlen=maxlen)
        self.dropped = 0
        self.ezsp_version = 0

    def __call__(self, frame_name: str, args: Any) -> None:
        if frame_name not in WANTED_FRAMES:
            return
        try:
            queue = self.queue
            if len(queue) == queue.maxlen:
                # The deque drops the oldest entry by itself; just count it.
                self.dropped += 1
            queue.append((time.time(), frame_name, self.ezsp_version, args))
        except Exception:  # noqa: BLE001 - must never propagate into bellows
            pass

    def drain(self) -> list[RawFrame]:
        """Remove and return everything queued so far (called on the event loop)."""
        queue = self.queue
        out: list[RawFrame] = []
        while queue:
            out.append(queue.popleft())
        return out
