# -*- coding: utf-8 -*-
import math
import re
from collections import Counter

import jieba

AI_KEYWORDS: list[str] = [
    "此外", "然而", "综上所述", "值得注意的是", "需要指出的是",
    "具体而言", "总而言之", "不可忽视", "与此同时", "毋庸置疑",
    "在此基础上", "进一步而言", "由此可见", "显而易见", "事实上",
]

SENTENCE_DELIMITERS = re.compile(r"[。！？!?\n]+")
PUNCTUATION_PATTERN = re.compile(r"[，。！？、；：""''（）【】《》——…·,\.!?;:\"'\(\)\[\]{}<>\-]")


def split_sentences(text: str) -> list[str]:
    parts = SENTENCE_DELIMITERS.split(text.strip())
    return [s.strip() for s in parts if s.strip()]


def split_paragraphs(text: str) -> list[str]:
    paras = re.split(r"\n\s*\n|\n", text.strip())
    return [p.strip() for p in paras if p.strip()]


def tokenize(text: str) -> list[str]:
    return [w for w in jieba.lcut(text) if w.strip()]


def basic_stats(text: str, words: list[str], sentences: list[str]) -> dict:
    total_words = len(words)
    total_sentences = max(len(sentences), 1)
    avg_sentence_len = total_words / total_sentences

    unique_words = set(words)
    vocab_richness = len(unique_words) / max(total_words, 1)

    punctuations = PUNCTUATION_PATTERN.findall(text)
    punct_types = len(set(punctuations))

    return {
        "total_words": total_words,
        "total_sentences": total_sentences,
        "avg_sentence_len": round(avg_sentence_len, 2),
        "vocab_richness": round(vocab_richness, 4),
        "punct_diversity": punct_types,
    }


def ai_keyword_score(text: str, total_sentences: int) -> dict:
    hits: dict[str, int] = {}
    total_hits = 0
    for kw in AI_KEYWORDS:
        count = text.count(kw)
        if count > 0:
            hits[kw] = count
            total_hits += count

    density = total_hits / max(total_sentences, 1)
    score = min(density / 0.8, 1.0)

    return {
        "hits": hits,
        "total_hits": total_hits,
        "density": round(density, 4),
        "score": round(score, 4),
    }


def sentence_pattern_score(sentences: list[str]) -> dict:
    if len(sentences) < 2:
        return {
            "length_std": 0.0,
            "similar_adj_ratio": 0.0,
            "opening_repeat_ratio": 0.0,
            "score": 0.5,
        }

    lengths = [len(s) for s in sentences]
    mean_len = sum(lengths) / len(lengths)
    variance = sum((l - mean_len) ** 2 for l in lengths) / len(lengths)
    std = math.sqrt(variance)

    similar_count = sum(
        1 for i in range(len(lengths) - 1) if abs(lengths[i] - lengths[i + 1]) < 5
    )
    similar_adj_ratio = similar_count / (len(lengths) - 1)

    openings = [s[:2] for s in sentences if len(s) >= 2]
    if openings:
        opening_counter = Counter(openings)
        most_common_count = opening_counter.most_common(1)[0][1]
        opening_repeat_ratio = most_common_count / len(openings)
    else:
        opening_repeat_ratio = 0.0

    std_norm = max(1.0 - std / 30.0, 0.0)
    score = 0.4 * std_norm + 0.35 * similar_adj_ratio + 0.25 * opening_repeat_ratio

    return {
        "length_std": round(std, 2),
        "similar_adj_ratio": round(similar_adj_ratio, 4),
        "opening_repeat_ratio": round(opening_repeat_ratio, 4),
        "score": round(min(score, 1.0), 4),
    }


def perplexity_score(words: list[str]) -> dict:
    if len(words) < 4:
        return {"bigram_predictability": 0.0, "trigram_predictability": 0.0, "score": 0.5}

    bigrams = [(words[i], words[i + 1]) for i in range(len(words) - 1)]
    bigram_counter = Counter(bigrams)
    unigram_counter = Counter(words)

    bigram_probs: list[float] = []
    for bg in bigrams:
        joint = bigram_counter[bg]
        prior = unigram_counter[bg[0]]
        bigram_probs.append(joint / prior)

    bigram_pred = sum(bigram_probs) / len(bigram_probs)

    trigrams = [(words[i], words[i + 1], words[i + 2]) for i in range(len(words) - 2)]
    trigram_counter = Counter(trigrams)

    trigram_probs: list[float] = []
    for tg in trigrams:
        joint = trigram_counter[tg]
        prior = bigram_counter[(tg[0], tg[1])]
        if prior > 0:
            trigram_probs.append(joint / prior)

    trigram_pred = sum(trigram_probs) / max(len(trigram_probs), 1)

    score = 0.5 * bigram_pred + 0.5 * trigram_pred

    return {
        "bigram_predictability": round(bigram_pred, 4),
        "trigram_predictability": round(trigram_pred, 4),
        "score": round(min(score, 1.0), 4),
    }


def compute_overall_score(
    keyword_s: float, pattern_s: float, perplex_s: float, vocab_richness: float
) -> float:
    vocab_score = max(1.0 - vocab_richness / 0.8, 0.0)

    overall = (
        0.30 * keyword_s
        + 0.25 * pattern_s
        + 0.25 * perplex_s
        + 0.20 * vocab_score
    )
    return round(min(overall * 100, 100.0), 1)


def risk_level(score: float) -> str:
    if score >= 70:
        return "高风险"
    if score >= 40:
        return "中风险"
    return "低风险"


def generate_suggestions(score: float, features: dict) -> list[str]:
    suggestions: list[str] = []

    if features.get("keyword_score", 0) > 0.5:
        suggestions.append("文本中包含较多AI典型用语（如'此外''然而''综上所述'等），建议替换为更自然的表达。")

    if features.get("pattern_score", 0) > 0.5:
        suggestions.append("句子长度过于均匀，缺乏自然写作的节奏变化，建议增加长短句交替。")

    if features.get("perplexity_score", 0) > 0.6:
        suggestions.append("用词搭配可预测性较高，建议增加个性化表达和非常规词汇搭配。")

    if features.get("vocab_richness", 0) < 0.3:
        suggestions.append("词汇丰富度偏低，建议使用更多样化的词汇。")

    if score >= 70:
        suggestions.append("综合评分较高，建议对文本进行较大幅度的改写。")
    elif score >= 40:
        suggestions.append("存在一定AI痕迹，建议针对标注段落进行局部修改。")
    else:
        suggestions.append("文本整体较为自然，AI痕迹不明显。")

    return suggestions


def analyze_paragraph(text: str) -> dict:
    words = tokenize(text)
    sentences = split_sentences(text)
    stats = basic_stats(text, words, sentences)

    kw = ai_keyword_score(text, stats["total_sentences"])
    sp = sentence_pattern_score(sentences)
    pp = perplexity_score(words)

    score = compute_overall_score(
        kw["score"], sp["score"], pp["score"], stats["vocab_richness"]
    )

    return {
        "ai_score": score,
        "risk_level": risk_level(score),
        "features": {
            "basic_stats": stats,
            "keyword": kw,
            "sentence_pattern": sp,
            "perplexity": pp,
        },
    }


def analyze_text(text: str) -> dict:
    full_words = tokenize(text)
    full_sentences = split_sentences(text)
    full_stats = basic_stats(text, full_words, full_sentences)

    kw = ai_keyword_score(text, full_stats["total_sentences"])
    sp = sentence_pattern_score(full_sentences)
    pp = perplexity_score(full_words)

    overall = compute_overall_score(
        kw["score"], sp["score"], pp["score"], full_stats["vocab_richness"]
    )

    paragraphs = split_paragraphs(text)
    para_results: list[dict] = []
    for para in paragraphs:
        result = analyze_paragraph(para)
        para_results.append({
            "content": para,
            "ai_score": result["ai_score"],
            "risk_level": result["risk_level"],
            "features": result["features"],
        })

    feature_summary = {
        "keyword_score": kw["score"],
        "keyword_density": kw["density"],
        "keyword_hits": kw["hits"],
        "pattern_score": sp["score"],
        "length_std": sp["length_std"],
        "similar_adj_ratio": sp["similar_adj_ratio"],
        "perplexity_score": pp["score"],
        "vocab_richness": full_stats["vocab_richness"],
        "avg_sentence_len": full_stats["avg_sentence_len"],
        "punct_diversity": full_stats["punct_diversity"],
    }

    suggestions = generate_suggestions(overall, feature_summary)

    return {
        "overall_score": overall,
        "risk_level": risk_level(overall),
        "total_words": full_stats["total_words"],
        "total_sentences": full_stats["total_sentences"],
        "paragraphs": para_results,
        "feature_summary": feature_summary,
        "suggestions": suggestions,
    }
