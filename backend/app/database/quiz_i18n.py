"""Unified 4-language lookup for all 100 quiz questions, 400 options, and 100 explanations."""

from __future__ import annotations

from typing import Any

from app.database.quiz_i18n_1 import QUIZ_I18N_PART1
from app.database.quiz_i18n_2 import QUIZ_I18N_PART2

QUIZ_I18N: dict[str, dict[str, dict[str, Any]]] = {
    **QUIZ_I18N_PART1,
    **QUIZ_I18N_PART2,
}


def localize_quiz_question(
    en_question: str,
    en_explanation: str | None,
    en_options: list[str],
    lang: str,
) -> tuple[str, str | None, list[str]]:
    """Return localized (question_text, explanation, options_list) for en/te/hi/kn."""
    if lang == "en":
        return en_question, en_explanation, en_options

    tr = QUIZ_I18N.get(en_question, {}).get(lang)
    if not tr:
        return en_question, en_explanation, en_options

    loc_opts = tr.get("o")
    if not isinstance(loc_opts, list) or len(loc_opts) != len(en_options):
        loc_opts = en_options

    return tr.get("q", en_question), tr.get("e", en_explanation), loc_opts
