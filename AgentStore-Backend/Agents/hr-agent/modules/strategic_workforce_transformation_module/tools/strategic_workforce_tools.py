import json
import os


MODULE_ROOT = os.path.dirname(os.path.dirname(__file__))


def get_future_skills_data():
    path = os.path.join(
        MODULE_ROOT,
        "documents",
        "future_skills_data.json",
    )
    with open(path, "r") as f:
        return json.load(f)


def get_reskilling_strategy_data():
    path = os.path.join(
        MODULE_ROOT,
        "documents",
        "reskilling_strategy_data.json",
    )
    with open(path, "r") as f:
        return json.load(f)


def get_organizational_design_data():
    path = os.path.join(
        MODULE_ROOT,
        "documents",
        "organizational_design_data.json",
    )
    with open(path, "r") as f:
        return json.load(f)
