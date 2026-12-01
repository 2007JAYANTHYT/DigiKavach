"""Outbound URL / SSRF protection helpers."""

from __future__ import annotations

import ipaddress
import socket
from urllib.parse import urlsplit

_BLOCKED_HOSTNAMES = {
    "localhost",
    "localhost.localdomain",
    "metadata.google.internal",
    "metadata.goog",
    "169.254.169.254",
    "100.100.100.200",
}


_NAT64_NET = ipaddress.IPv6Network("64:ff9b::/96")


def _is_disallowed_ip(ip_obj: ipaddress.IPv4Address | ipaddress.IPv6Address) -> bool:
    if isinstance(ip_obj, ipaddress.IPv6Address):
        if ip_obj.ipv4_mapped is not None:
            return _is_disallowed_ip(ip_obj.ipv4_mapped)
        if ip_obj in _NAT64_NET:
            embedded_v4 = ipaddress.IPv4Address(int(ip_obj) & 0xFFFFFFFF)
            return _is_disallowed_ip(embedded_v4)
    return (
        ip_obj.is_private
        or ip_obj.is_loopback
        or ip_obj.is_link_local
        or ip_obj.is_multicast
        or ip_obj.is_reserved
        or ip_obj.is_unspecified
    )


def validate_safe_https_url(raw_url: str, allowed_hosts: set[str] | None = None) -> str:
    """Ensure *raw_url* is strictly HTTPS, has no embedded credentials, and does not target private/metadata IPs."""
    url = (raw_url or "").strip()
    parts = urlsplit(url)
    if parts.scheme.lower() != "https" or not parts.hostname:
        raise ValueError("URL must use HTTPS with a valid hostname")
    if parts.username or parts.password:
        raise ValueError("URL credentials are not permitted")

    host = parts.hostname.lower().rstrip(".")
    if host in _BLOCKED_HOSTNAMES or host.endswith(".internal") or host.endswith(".local"):
        raise ValueError("Blocked internal or metadata hostname")

    try:
        ip_literal = ipaddress.ip_address(host)
        if _is_disallowed_ip(ip_literal):
            raise ValueError("Blocked private or reserved IP address")
    except ValueError as exc:
        if "Blocked" in str(exc):
            raise
        # Hostname (not an IP literal) — verify allowed_hosts if configured
        if allowed_hosts and host not in allowed_hosts:
            raise ValueError("Host is not in allowlist")
        # Best-effort DNS SSRF defense against rebinding / private DNS records
        try:
            infos = socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)
            for info in infos:
                addr_str = info[4][0].split("%")[0]
                resolved_ip = ipaddress.ip_address(addr_str)
                if _is_disallowed_ip(resolved_ip):
                    raise ValueError("Hostname resolves to disallowed internal IP")
        except socket.gaierror:
            pass

    return url
