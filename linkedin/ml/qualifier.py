# linkedin/ml/qualifier.py
"""Pre-trained GPR kit model qualifier."""
from __future__ import annotations

import logging
import numpy as np
from scipy.stats import norm

logger = logging.getLogger(__name__)


def _prob_above_half(mean, std):
    """P(f > 0.5) from GP posterior."""
    return norm.sf(0.5, loc=mean, scale=std)

def _gpr_predict(pipe, X: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    from sklearn.pipeline import Pipeline
    X = np.asarray(X, dtype=np.float64)
    if X.ndim == 1:
        X = X.reshape(1, -1)
    X_transformed = Pipeline(pipe.steps[:-1]).transform(X)
    return pipe.named_steps['gpr'].predict(X_transformed, return_std=True)

def _load_profile_embeddings(profiles: list, session, *, skip_missing: bool = False):
    from crm.models import Lead
    result = []
    for p in profiles:
        lead = Lead.objects.filter(pk=p.get("lead_id")).first()
        emb = lead.get_embedding(session) if lead else None
        if emb is None:
            if skip_missing:
                continue
            pid = p.get("public_identifier", "?")
            raise RuntimeError(f"No embedding found for profile {pid}")
        result.append((p, emb))
    return result

def _rank_by_score(profiles: list, pipeline, session, *, skip_missing: bool = False) -> list:
    scored = _load_profile_embeddings(profiles, session, skip_missing=skip_missing)
    if not scored:
        return []

    X = np.array([emb for _, emb in scored], dtype=np.float64)
    scores = pipeline.predict(X)

    ranked = sorted(zip(scores, [p for p, _ in scored]), key=lambda t: t[0], reverse=True)
    return [p for _, p in ranked]

class Qualifier:
    """Qualifier backed by a pre-trained GPR kit model.

    Wraps a Pipeline(StandardScaler, GPR) loaded from a campaign kit.
    Ranks by raw GP mean and exposes posterior stats for explanation.
    """
    def __init__(self, kit_model):
        self._model = kit_model

    def rank_profiles(self, profiles: list, session) -> list:
        if not profiles:
            return []
        return _rank_by_score(profiles, self._model, session, skip_missing=True)

    def explain(self, profile: dict, session) -> str:
        from crm.models import Lead
        lead = Lead.objects.filter(pk=profile.get("lead_id")).first()
        emb = lead.get_embedding(session) if lead else None
        if emb is None:
            return "No embedding found for profile"
        mean, std = _gpr_predict(self._model, emb)
        gp_mean = float(mean[0])
        p_above = float(_prob_above_half(mean, std)[0])
        return f"mean={gp_mean:.3f}, P(f>0.5)={p_above:.3f}"
