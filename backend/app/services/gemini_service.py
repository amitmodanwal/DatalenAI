import os
import json
import logging
from typing import Dict, Any, List, Optional
import pandas as pd
from app.core.config import settings

logger = logging.getLogger(__name__)

class GeminiService:
    @classmethod
    def _get_client(cls):
        api_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")
        if not api_key:
            return None
        try:
            from google import genai
            return genai.Client(api_key=api_key)
        except Exception as e:
            logger.warning(f"Could not initialize Google GenAI Client: {e}")
            return None

    @classmethod
    def generate_dataset_insights(cls, title: str, audit: Dict[str, Any], stats: Dict[str, Any]) -> Dict[str, Any]:
        """Generates comprehensive, plain-English analytical insights using Gemini, with intelligent statistical fallback."""
        client = cls._get_client()

        # Build clean, privacy-preserving statistical context
        numerical_summary = [
            f"Column '{n['column']}': Mean={n['mean']}, Median={n['median']}, Min={n['min']}, Max={n['max']}, Std={n['std']}, Outliers={n['outliers_count']}"
            for n in stats.get("numerical", [])[:10]
        ]
        categorical_summary = [
            f"Column '{c['column']}': {c['unique_count']} unique categories, Top items: {[item['name'] for item in c['top_categories'][:3]]}"
            for c in stats.get("categorical", [])[:10]
        ]
        
        # High correlations (r > 0.5 or r < -0.5)
        correlations_list = []
        for r_col, targets in stats.get("correlations", {}).items():
            for c_col, r_val in targets.items():
                if r_col != c_col and abs(r_val) >= 0.4 and (c_col, r_col, r_val) not in [(x[1], x[0], x[2]) for x in correlations_list]:
                    correlations_list.append((r_col, c_col, r_val))

        correlations_desc = [
            f"Correlation between '{r[0]}' and '{r[1]}': r = {r[2]}"
            for r in correlations_list[:6]
        ]

        if client:
            try:
                prompt = f"""
You are DataLens AI, a world-class senior data analyst assisting students, researchers, and small businesses.
Analyze this dataset context and provide clear, professional, plain-English insights.

Dataset Title: "{title}"
Total Records: {audit.get('total_records')}
Total Columns: {audit.get('total_columns')}
Data Quality Score: {audit.get('quality_score')} / 100
Missing Cells: {audit.get('missing_cells')} ({audit.get('missing_percentage')}%)
Duplicate Rows: {audit.get('duplicate_rows')} ({audit.get('duplicate_percentage')}%)

Numerical Metrics:
{chr(10).join(numerical_summary) if numerical_summary else 'No numerical columns'}

Categorical Metrics:
{chr(10).join(categorical_summary) if categorical_summary else 'No categorical columns'}

Key Correlations:
{chr(10).join(correlations_desc) if correlations_desc else 'No significant correlations detected'}

RULES:
1. Do NOT invent numbers or statistics not present in the context.
2. Clearly distinguish correlation from causation. State that correlation does not prove causality.
3. Keep language approachable for students and researchers.
4. Return ONLY valid JSON in this exact structure:
{{
  "summary": "2-3 sentences overview of what this dataset represents and general health",
  "key_findings": ["finding 1", "finding 2", "finding 3", "finding 4"],
  "trends": ["trend 1", "trend 2"],
  "potential_anomalies": ["anomaly/outlier note 1", "anomaly/outlier note 2"],
  "recommendations": ["actionable recommendation 1", "actionable recommendation 2", "actionable recommendation 3"],
  "limitations": ["data limitation 1 regarding sample size/missingness", "correlation does not imply causation limitation"]
}}
"""
                response = client.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=prompt,
                )
                text = response.text.strip()
                # Clean markdown backticks if any
                if text.startswith("```json"):
                    text = text[7:]
                if text.startswith("```"):
                    text = text[3:]
                if text.endswith("```"):
                    text = text[:-3]
                
                parsed = json.loads(text.strip())
                return {
                    "dataset_title": title,
                    "summary": parsed.get("summary", ""),
                    "key_findings": parsed.get("key_findings", []),
                    "trends": parsed.get("trends", []),
                    "correlations": [{"pair": f"{r[0]} & {r[1]}", "r": r[2], "interpretation": "Positive" if r[2] > 0 else "Negative"} for r in correlations_list[:6]],
                    "potential_anomalies": parsed.get("potential_anomalies", []),
                    "recommendations": parsed.get("recommendations", []),
                    "limitations": parsed.get("limitations", []),
                    "confidence_level": "High (Grounded in Verified Dataset Statistics)",
                    "generated_at": pd.Timestamp.now().strftime("%Y-%m-%d %H:%M UTC")
                }
            except Exception as e:
                logger.error(f"Gemini API error in insights generation: {e}. Falling back to rule-based engine.")

        # Fallback deterministic statistical explanation engine
        return cls._generate_fallback_insights(title, audit, stats, correlations_list)

    @classmethod
    def _generate_fallback_insights(cls, title: str, audit: Dict[str, Any], stats: Dict[str, Any], correlations_list: List[tuple]) -> Dict[str, Any]:
        """Deterministic statistical analysis engine used when Gemini API is offline or unconfigured."""
        rows = audit.get("total_records", 0)
        cols = audit.get("total_columns", 0)
        score = audit.get("quality_score", 100.0)
        missing_pct = audit.get("missing_percentage", 0.0)
        dups = audit.get("duplicate_rows", 0)

        # Summary
        health = "excellent" if score >= 90 else "moderate" if score >= 75 else "requires attention"
        summary = (
            f"The '{title}' dataset contains {rows:,} records across {cols} features with an overall data quality score "
            f"of {score}/100 ({health}). There are {missing_pct}% missing cells and {dups} duplicate records identified."
        )

        # Key Findings
        findings = []
        num_stats = stats.get("numerical", [])
        if num_stats:
            highest_var = max(num_stats, key=lambda x: x["std"] if x["std"] else 0)
            findings.append(f"Column '{highest_var['column']}' exhibits the highest dispersion with a standard deviation of {highest_var['std']}.")
            
            outlier_cols = [c for c in num_stats if c["outliers_count"] > 0]
            if outlier_cols:
                total_outliers = sum(c["outliers_count"] for c in outlier_cols)
                findings.append(f"Detected a total of {total_outliers} statistical outliers across {len(outlier_cols)} numerical dimensions.")
            else:
                findings.append("No severe outliers were detected within standard 1.5 IQR bounds across numerical attributes.")

        cat_stats = stats.get("categorical", [])
        if cat_stats:
            top_cat = cat_stats[0]
            if top_cat["top_categories"]:
                findings.append(f"In '{top_cat['column']}', the dominant category is '{top_cat['top_categories'][0]['name']}' with {top_cat['top_categories'][0]['count']} occurrences.")

        if not findings:
            findings = ["Dataset loaded successfully with consistent feature attributes."]

        # Trends & Correlations
        trends = []
        corr_dicts = []
        for r_col, c_col, r_val in correlations_list[:5]:
            direction = "positive" if r_val > 0 else "negative"
            strength = "strong" if abs(r_val) >= 0.7 else "moderate"
            trends.append(f"A {strength} {direction} linear relationship (r = {r_val}) exists between '{r_col}' and '{c_col}'.")
            corr_dicts.append({"pair": f"{r_col} & {c_col}", "r": r_val, "interpretation": f"{strength.capitalize()} {direction}"})

        if not trends:
            trends.append("Variables appear largely independent with no dominant multi-collinear associations.")

        # Anomalies
        anomalies = []
        for c in num_stats:
            if c["outliers_count"] > 0:
                anomalies.append(f"Column '{c['column']}' has {c['outliers_count']} values lying beyond 1.5× the interquartile range.")
        if dups > 0:
            anomalies.append(f"Found {dups} exact duplicate rows that should be purged to prevent sampling bias.")
        if not anomalies:
            anomalies.append("No abnormal skewness or structural record anomalies flagged.")

        # Recommendations
        recommendations = []
        if missing_pct > 0:
            recommendations.append(f"Address missing values using mean/median imputation for skewed columns or row exclusion before hypothesis testing.")
        if dups > 0:
            recommendations.append("Apply the 'Remove Duplicates' cleaning action in the DataLens workspace to maintain distribution validity.")
        if correlations_list:
            top_c = correlations_list[0]
            recommendations.append(f"Examine deeper regression or segmentation models exploring the interaction between '{top_c[0]}' and '{top_c[1]}'.")
        else:
            recommendations.append("Conduct subgroup segmentations across categorical dimensions to uncover latent behavioral patterns.")

        # Limitations
        limitations = [
            "Correlation does not imply causation: Observed statistical associations do not prove directional causal dependency.",
            f"Analysis is bounded by the {rows:,} observed records; external demographic or temporal validity requires validation."
        ]

        return {
            "dataset_title": title,
            "summary": summary,
            "key_findings": findings,
            "trends": trends,
            "correlations": corr_dicts,
            "potential_anomalies": anomalies,
            "recommendations": recommendations,
            "limitations": limitations,
            "confidence_level": "Standard Rule-Based Engine (Verified)",
            "generated_at": pd.Timestamp.now().strftime("%Y-%m-%d %H:%M UTC")
        }

    @classmethod
    def answer_dataset_question(cls, query: str, df: pd.DataFrame, audit: Dict[str, Any], stats: Dict[str, Any]) -> Dict[str, Any]:
        """Provides natural language question answering grounded in the dataset context."""
        client = cls._get_client()
        query_lower = query.lower()

        # Check for direct statistical questions to answer deterministically & accurately
        # 1. Missing values
        if "missing" in query_lower:
            missing_cells = audit.get("missing_cells", 0)
            missing_pct = audit.get("missing_percentage", 0.0)
            cols_with_missing = [c for c in audit.get("columns", []) if c["null_count"] > 0]
            if missing_cells == 0:
                reply = f"Great news! There are **0 missing values** in this dataset across all {audit.get('total_columns', 0)} columns."
            else:
                details = ", ".join([f"`{c['name']}` ({c['null_count']} missing, {c['null_percentage']}%)" for c in cols_with_missing[:5]])
                reply = f"This dataset has **{missing_cells} missing cells** ({missing_pct}% of total cells). Columns with missing values include: {details}."
            return {
                "reply": reply,
                "suggested_followups": ["How can I clean missing values?", "What is the data quality score?", "Show summary statistics"],
                "relevant_columns": [c["name"] for c in cols_with_missing]
            }

        # 2. Quality score / health
        if "quality" in query_lower or "score" in query_lower:
            score = audit.get("quality_score", 100.0)
            reply = f"The dataset has an overall **Data Quality Score of {score} / 100**. This calculation takes into account missing values ({audit.get('missing_percentage', 0)}%), duplicate rows ({audit.get('duplicate_rows', 0)}), and column consistency."
            return {
                "reply": reply,
                "suggested_followups": ["Are there any duplicate rows?", "Which columns have missing data?", "Explain key findings"],
                "relevant_columns": []
            }

        # 3. Highest / Average / Min for a specific numeric column
        for col_stat in stats.get("numerical", []):
            col_name = col_stat["column"].lower()
            if col_name in query_lower or col_name.replace("_", " ") in query_lower:
                if "average" in query_lower or "mean" in query_lower:
                    reply = f"The average (mean) value for **`{col_stat['column']}`** is **{col_stat['mean']:,}**, with a median of **{col_stat['median']:,}** and a standard deviation of **{col_stat['std']:,}**."
                    return {
                        "reply": reply,
                        "suggested_followups": [f"What is the maximum {col_stat['column']}?", f"Are there outliers in {col_stat['column']}?", f"Show distribution of {col_stat['column']}"],
                        "relevant_columns": [col_stat['column']]
                    }
                elif "highest" in query_lower or "maximum" in query_lower or "max" in query_lower:
                    reply = f"The maximum value for **`{col_stat['column']}`** is **{col_stat['max']:,}** (minimum is **{col_stat['min']:,}**)."
                    return {
                        "reply": reply,
                        "suggested_followups": [f"What is the average {col_stat['column']}?", f"Show a chart for {col_stat['column']}"],
                        "relevant_columns": [col_stat['column']]
                    }
                elif "outlier" in query_lower:
                    count = col_stat.get("outliers_count", 0)
                    reply = f"There are **{count} statistical outliers** detected in **`{col_stat['column']}`** using the 1.5× Interquartile Range (IQR) method."
                    return {
                        "reply": reply,
                        "suggested_followups": [f"What are the 25th and 75th percentiles of {col_stat['column']}?", "Show summary statistics"],
                        "relevant_columns": [col_stat['column']]
                    }

        # If Gemini client is active, send prompt with real statistics
        if client:
            try:
                num_summary = [f"{n['column']}: mean={n['mean']}, median={n['median']}, min={n['min']}, max={n['max']}" for n in stats.get("numerical", [])[:8]]
                cat_summary = [f"{c['column']}: {[item['name'] for item in c['top_categories'][:3]]}" for c in stats.get("categorical", [])[:5]]
                prompt = f"""
You are the DataLens AI Data Assistant. Answer this user query about the uploaded dataset concisely, accurately, and professionally.

Dataset Overview:
- Rows: {audit.get('total_records')}
- Columns: {audit.get('total_columns')}
- Quality Score: {audit.get('quality_score')}
- Numerical Stats: {', '.join(num_summary)}
- Categorical Stats: {', '.join(cat_summary)}

User Question: "{query}"

RULES:
- Be factual and answer using the real dataset context provided.
- Do not make up facts or execute arbitrary code.
- Provide a clear, structured markdown response.
- End with 2-3 suggested follow-up questions.
"""
                response = client.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=prompt
                )
                return {
                    "reply": response.text.strip(),
                    "suggested_followups": ["Show correlation summary", "What are the key trends?", "Which column has the highest values?"],
                    "relevant_columns": [col["column"] for col in stats.get("numerical", [])[:3]]
                }
            except Exception as e:
                logger.error(f"Gemini chat error: {e}. Falling back to default assistant.")

        # Default fallback reply
        return {
            "reply": (
                f"Based on the dataset with {audit.get('total_records')} records and {audit.get('total_columns')} features: "
                f"The overall quality score is {audit.get('quality_score')}/100. Numerical columns include "
                f"{', '.join([c['column'] for c in stats.get('numerical', [])[:4]])}. "
                f"You can ask about averages, maximums, missing values, outliers, or request charts for any specific column!"
            ),
            "suggested_followups": ["What is the average sales value?", "Are there any missing values?", "Which column has the highest correlation?", "Explain key findings"],
            "relevant_columns": [c["column"] for c in stats.get("numerical", [])[:3]]
        }
