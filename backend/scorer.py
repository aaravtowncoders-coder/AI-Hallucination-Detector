def score_claims(claims: list[dict]) -> tuple[float, str, dict]:
    """
    Calculate overall truthfulness score from verified claims.
    
    Returns: (overall_score, verdict_label, stats_dict)
    """
    if not claims:
        return 0.0, "NO CLAIMS", {
            "total_claims": 0,
            "true_count": 0,
            "false_count": 0,
            "uncertain_count": 0,
            "unverifiable_count": 0,
        }

    score_map = {
        "TRUE": 100,
        "FALSE": 0,
        "UNCERTAIN": 50,
        "UNVERIFIABLE": 50,
    }

    total = 0
    true_count = 0
    false_count = 0
    uncertain_count = 0
    unverifiable_count = 0

    for claim in claims:
        verdict = claim.get("verdict", "UNCERTAIN")
        total += score_map.get(verdict, 50)

        if verdict == "TRUE":
            true_count += 1
        elif verdict == "FALSE":
            false_count += 1
        elif verdict == "UNCERTAIN":
            uncertain_count += 1
        elif verdict == "UNVERIFIABLE":
            unverifiable_count += 1

    overall_score = round(total / len(claims), 1)

    # Map score to label
    if overall_score >= 90:
        label = "HIGHLY ACCURATE"
    elif overall_score >= 70:
        label = "MOSTLY TRUE"
    elif overall_score >= 50:
        label = "MIXED"
    elif overall_score >= 30:
        label = "MOSTLY FALSE"
    else:
        label = "HIGHLY INACCURATE"

    stats = {
        "total_claims": len(claims),
        "true_count": true_count,
        "false_count": false_count,
        "uncertain_count": uncertain_count,
        "unverifiable_count": unverifiable_count,
    }

    return overall_score, label, stats
