from typing import Any, Dict, List

try:
    import yaml
except ImportError:  # optional
    yaml = None


def _parse_yaml(text: str) -> Any:
    if not text or yaml is None:
        return {}
    try:
        return yaml.safe_load(text)
    except Exception:
        return {}


def devops_parse_k8s_manifest_tool(yaml_text: str) -> Dict[str, Any]:
    """
    Extract images, replicas, and ports from a Kubernetes manifest (Deployment/Service).
    Returns: {"deployments":[{name, image, replicas}], "services":[{name, ports}]}
    """
    data = _parse_yaml(yaml_text) or {}
    deployments: List[Dict[str, Any]] = []
    services: List[Dict[str, Any]] = []
    if isinstance(data, dict) and "kind" in data:
        docs = [data]
    elif isinstance(data, list):
        docs = data
    else:
        docs = []

    for d in docs:
        kind = d.get("kind", "")
        meta = d.get("metadata", {}) or {}
        name = meta.get("name")
        if kind == "Deployment":
            spec = d.get("spec", {}) or {}
            replicas = spec.get("replicas", 1)
            tpl = (spec.get("template") or {}).get("spec", {}) or {}
            containers = tpl.get("containers", []) or []
            for c in containers:
                deployments.append({"name": name, "image": c.get("image"), "replicas": replicas})
        elif kind == "Service":
            spec = d.get("spec", {}) or {}
            ports = [
                {"port": p.get("port"), "targetPort": p.get("targetPort")}
                for p in (spec.get("ports") or [])
            ]
            services.append({"name": name, "ports": ports})
    return {"deployments": deployments, "services": services}

