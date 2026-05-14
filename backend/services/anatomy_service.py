import os
import json
from typing import Dict, Any
from functools import lru_cache

DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "anatomy_data.json")

@lru_cache(maxsize=1)
def load_anatomy_data() -> Dict[str, Any]:
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)

def get_bone_data(bone_name: str) -> Dict[str, Any]:
    data = load_anatomy_data()
    bone_key = bone_name.strip().lower()
    # Support both dict keyed by name or list under "bones"
    if isinstance(data, dict):
        # if dict of bones
        if "bones" in data and isinstance(data["bones"], list):
            for bone in data["bones"]:
                if bone.get("name", "").strip().lower() == bone_key:
                    return bone
        else:
            # direct mapping
            for k, v in data.items():
                if isinstance(v, dict) and v.get("name", "").strip().lower() == bone_key:
                    return v
    return {
        "name": bone_name.title(),
        "neuralProfile": "N/A",
        "overview": "Data not available for this bone.",
        "function": "N/A",
        "articulations": [],
        "landmarks": [],
        "muscleAttachments": [],
        "bloodSupply": "N/A",
        "nerveRelations": "N/A",
        "ossification": "N/A",
        "clinicalSignificance": "N/A",
    }
