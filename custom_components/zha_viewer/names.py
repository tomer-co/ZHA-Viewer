"""Readable names for clusters and commands, taken from zigpy's own definitions.

zigpy is imported lazily so the rest of the package (and the tests) work without
it; without zigpy every name lookup simply returns None.
"""

from __future__ import annotations

from typing import Any

ZDO_PROFILE = 0x0000


class Namer:
    """Lookup tables built once from zigpy."""

    def __init__(self) -> None:
        self.clusters: dict[int, str] = {}
        self.general: dict[int, str] = {}
        # (cluster_id, "to_server" | "to_client", command_id) -> name
        self.cluster_commands: dict[tuple[int, str, int], str] = {}
        self.zdo: dict[int, str] = {}
        self.available = False
        try:
            self._load()
            self.available = True
        except Exception:  # noqa: BLE001 - names are optional
            pass

    def _load(self) -> None:
        from zigpy.zcl import Cluster, foundation
        from zigpy.zdo.types import ZDOCmd

        for cluster_id, cls in Cluster._registry.items():  # noqa: SLF001
            # Some classes define `name` as a property, so it isn't a str on the class.
            name = getattr(cls, "name", None)
            self.clusters[int(cluster_id)] = name if isinstance(name, str) else cls.__name__
            for cmd_id, cmd in getattr(cls, "server_commands", {}).items():
                self.cluster_commands[(int(cluster_id), "to_server", int(cmd_id))] = cmd.name
            for cmd_id, cmd in getattr(cls, "client_commands", {}).items():
                self.cluster_commands[(int(cluster_id), "to_client", int(cmd_id))] = cmd.name
        self.general = {int(c): c.name for c in foundation.GeneralCommand}
        self.zdo = {int(c): c.name for c in ZDOCmd}

    def name_row(self, row: dict[str, Any]) -> None:
        """Fill cluster_name and command_name on a record in place."""
        profile, cluster = row.get("profile"), row.get("cluster")
        if cluster is None:
            return
        if profile == ZDO_PROFILE:
            row["cluster_name"] = "ZDO"
            row["command_name"] = self.zdo.get(cluster)
            return
        row["cluster_name"] = self.clusters.get(cluster)
        command_id = row.get("command_id")
        if command_id is None:
            return
        kind = row.get("frame_kind")
        if kind == "zcl_global":
            row["command_name"] = self.general.get(command_id)
        elif kind == "zcl_cluster" and row.get("manufacturer") is None:
            row["command_name"] = self.cluster_commands.get(
                (cluster, row.get("zcl_direction") or "", command_id)
            )
