import os
import json
import math
import numpy as np
import pandas as pd
from typing import Dict, Any, List, Optional, Tuple, Union

class DataEngine:
    @staticmethod
    def load_dataset(file_path: str) -> pd.DataFrame:
        """Loads dataset from CSV, Excel, or JSON securely into a Pandas DataFrame."""
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")
        
        ext = os.path.splitext(file_path)[1].lower()
        if ext == ".csv":
            # Attempt UTF-8, fallback to latin-1
            try:
                df = pd.read_csv(file_path)
            except UnicodeDecodeError:
                df = pd.read_csv(file_path, encoding="latin-1")
        elif ext in [".xlsx", ".xls"]:
            try:
                df = pd.read_excel(file_path, engine="openpyxl")
            except Exception:
                df = pd.read_excel(file_path)
        elif ext == ".json":
            try:
                df = pd.read_json(file_path)
            except ValueError:
                # Could be line-delimited JSON
                df = pd.read_json(file_path, lines=True)
        else:
            raise ValueError(f"Unsupported file format: {ext}")
        
        # Clean column names (strip whitespace and handle Unnamed columns)
        clean_cols = []
        for i, c in enumerate(df.columns):
            c_str = str(c).strip()
            if not c_str or c_str.startswith("Unnamed:"):
                clean_cols.append(f"Column_{i+1}")
            else:
                clean_cols.append(c_str)
        df.columns = clean_cols
        return df

    @staticmethod
    def compute_outliers_iqr(series: pd.Series) -> Tuple[int, Optional[float], Optional[float]]:
        """Calculates outliers using the standard IQR method (Q1 - 1.5*IQR, Q3 + 1.5*IQR)."""
        valid_series = pd.to_numeric(series, errors='coerce').dropna()
        if len(valid_series) < 4:
            return 0, None, None
        
        q25 = valid_series.quantile(0.25)
        q75 = valid_series.quantile(0.75)
        iqr = q75 - q25
        lower_bound = q25 - (1.5 * iqr)
        upper_bound = q75 + (1.5 * iqr)
        
        outliers = valid_series[(valid_series < lower_bound) | (valid_series > upper_bound)]
        return int(len(outliers)), float(lower_bound), float(upper_bound)

    @classmethod
    def audit_quality(cls, df: pd.DataFrame) -> Dict[str, Any]:
        """Performs a comprehensive Data Quality Audit following DataLens standards."""
        total_records = int(len(df))
        total_columns = int(len(df.columns))
        
        if total_records == 0 or total_columns == 0:
            return {
                "total_records": 0,
                "total_columns": 0,
                "missing_cells": 0,
                "missing_percentage": 0.0,
                "duplicate_rows": 0,
                "duplicate_percentage": 0.0,
                "quality_score": 100.0,
                "memory_usage_kb": 0.0,
                "columns": []
            }

        total_cells = total_records * total_columns
        missing_cells = int(df.isna().sum().sum())
        missing_percentage = round((missing_cells / total_cells) * 100, 2) if total_cells > 0 else 0.0

        duplicate_rows = int(df.duplicated().sum())
        duplicate_percentage = round((duplicate_rows / total_records) * 100, 2) if total_records > 0 else 0.0

        memory_usage_kb = round(df.memory_usage(deep=True).sum() / 1024, 2)

        # Quality score formula (0-100)
        # Penalties: missing values (up to 40 pts), duplicate rows (up to 30 pts), column issues (up to 30 pts)
        missing_penalty = min(40.0, missing_percentage * 1.5)
        duplicate_penalty = min(30.0, duplicate_percentage * 2.0)
        quality_score = max(5.0, round(100.0 - (missing_penalty + duplicate_penalty), 1))

        column_metadata: List[Dict[str, Any]] = []

        for col in df.columns:
            series = df[col]
            null_count = int(series.isna().sum())
            null_pct = round((null_count / total_records) * 100, 2) if total_records > 0 else 0.0
            unique_count = int(series.nunique(dropna=True))

            is_numeric = bool(pd.api.types.is_numeric_dtype(series))
            is_datetime = bool(pd.api.types.is_datetime64_any_dtype(series))
            is_categorical = bool(isinstance(series.dtype, pd.CategoricalDtype) or (not is_numeric and not is_datetime))

            # Status determination
            if null_pct == 0.0 and (not is_numeric or unique_count > 1):
                col_status = "Good"
            elif null_pct < 15.0:
                col_status = "Warning"
            else:
                col_status = "Attention"

            # Sample values (up to 5 distinct non-null)
            clean_samples = series.dropna().unique()[:5]
            sample_values = [str(v) if not isinstance(v, (int, float, str, bool)) else v for v in clean_samples]

            min_val = None
            max_val = None
            mean_val = None
            outliers_count = 0

            if is_numeric and unique_count > 0:
                numeric_series = pd.to_numeric(series, errors='coerce').dropna()
                if not numeric_series.empty:
                    min_val = float(numeric_series.min()) if not np.isnan(numeric_series.min()) else None
                    max_val = float(numeric_series.max()) if not np.isnan(numeric_series.max()) else None
                    mean_val = round(float(numeric_series.mean()), 2) if not np.isnan(numeric_series.mean()) else None
                    outliers_count, _, _ = cls.compute_outliers_iqr(numeric_series)

            column_metadata.append({
                "name": str(col),
                "dtype": str(series.dtype),
                "total_count": total_records,
                "null_count": null_count,
                "null_percentage": null_pct,
                "unique_count": unique_count,
                "status": col_status,
                "sample_values": sample_values,
                "is_numeric": is_numeric,
                "is_categorical": is_categorical,
                "is_datetime": is_datetime,
                "min_val": min_val,
                "max_val": max_val,
                "mean_val": mean_val,
                "outliers_count": outliers_count
            })

        return {
            "total_records": total_records,
            "total_columns": total_columns,
            "missing_cells": missing_cells,
            "missing_percentage": missing_percentage,
            "duplicate_rows": duplicate_rows,
            "duplicate_percentage": duplicate_percentage,
            "quality_score": quality_score,
            "memory_usage_kb": memory_usage_kb,
            "columns": column_metadata
        }

    @classmethod
    def get_summary_statistics(cls, df: pd.DataFrame) -> Dict[str, Any]:
        """Calculates precise numerical, categorical, and correlation statistics."""
        numerical_stats: List[Dict[str, Any]] = []
        categorical_stats: List[Dict[str, Any]] = []

        # Numerical statistics
        num_cols = df.select_dtypes(include=[np.number]).columns
        for col in num_cols:
            series = df[col].dropna()
            if series.empty:
                continue

            count = int(len(series))
            mean_val = round(float(series.mean()), 3) if not np.isnan(series.mean()) else None
            median_val = round(float(series.median()), 3) if not np.isnan(series.median()) else None
            
            # Mode
            mode_series = series.mode()
            mode_val = round(float(mode_series.iloc[0]), 3) if not mode_series.empty else None

            min_val = round(float(series.min()), 3) if not np.isnan(series.min()) else None
            max_val = round(float(series.max()), 3) if not np.isnan(series.max()) else None
            std_val = round(float(series.std()), 3) if count > 1 and not np.isnan(series.std()) else 0.0

            q25 = round(float(series.quantile(0.25)), 3)
            q75 = round(float(series.quantile(0.75)), 3)

            skewness = None
            if count > 2:
                try:
                    skew_calc = series.skew()
                    skewness = round(float(skew_calc), 3) if not np.isnan(skew_calc) else None
                except Exception:
                    skewness = None

            outliers_count, _, _ = cls.compute_outliers_iqr(series)

            numerical_stats.append({
                "column": str(col),
                "count": count,
                "mean": mean_val,
                "median": median_val,
                "mode": mode_val,
                "min": min_val,
                "max": max_val,
                "std": std_val,
                "q25": q25,
                "q75": q75,
                "skewness": skewness,
                "outliers_count": outliers_count
            })

        # Categorical statistics
        cat_cols = df.select_dtypes(exclude=[np.number, 'datetime']).columns
        for col in cat_cols:
            series = df[col].dropna().astype(str)
            unique_count = int(series.nunique())
            
            # Top 10 categories by frequency
            top_counts = series.value_counts().head(10)
            top_categories = [{"name": str(k), "count": int(v)} for k, v in top_counts.items()]

            categorical_stats.append({
                "column": str(col),
                "unique_count": unique_count,
                "top_categories": top_categories
            })

        # Pearson correlation matrix (numerical columns)
        correlations: Dict[str, Dict[str, float]] = {}
        if len(num_cols) > 1:
            corr_df = df[num_cols].corr(method="pearson").fillna(0.0)
            for r_col in corr_df.index:
                correlations[str(r_col)] = {}
                for c_col in corr_df.columns:
                    val = corr_df.loc[r_col, c_col]
                    correlations[str(r_col)][str(c_col)] = round(float(val), 3) if not np.isnan(val) else 0.0

        return {
            "numerical": numerical_stats,
            "categorical": categorical_stats,
            "correlations": correlations
        }

    @classmethod
    def generate_chart_data(cls, df: pd.DataFrame, chart_type: str, x_column: str,
                            y_column: Optional[str] = None, aggregation: str = "sum",
                            limit: int = 50) -> Dict[str, Any]:
        """Prepares aggregated and clean data for Recharts visualizations."""
        if x_column not in df.columns:
            raise ValueError(f"Column '{x_column}' does not exist in dataset.")

        data: List[Dict[str, Any]] = []

        if chart_type == "histogram":
            # For numerical histogram binning
            series = pd.to_numeric(df[x_column], errors='coerce').dropna()
            if series.empty:
                return {"chart_type": chart_type, "data": [], "x_label": x_column, "y_label": "Frequency"}
            
            counts, bin_edges = np.histogram(series, bins=10)
            for i in range(len(counts)):
                label = f"{round(bin_edges[i], 1)} - {round(bin_edges[i+1], 1)}"
                data.append({"bin": label, "count": int(counts[i])})
            return {"chart_type": chart_type, "data": data, "x_key": "bin", "y_key": "count"}

        elif chart_type == "bar":
            if y_column and y_column in df.columns and pd.api.types.is_numeric_dtype(df[y_column]):
                # Group by x and aggregate y
                if aggregation == "mean":
                    grouped = df.groupby(x_column)[y_column].mean().reset_index()
                elif aggregation == "count":
                    grouped = df.groupby(x_column)[y_column].count().reset_index()
                else: # sum
                    grouped = df.groupby(x_column)[y_column].sum().reset_index()
                
                # Sort descending and limit
                grouped = grouped.sort_values(by=y_column, ascending=False).head(limit)
                for _, row in grouped.iterrows():
                    val = row[y_column]
                    clean_val = round(float(val), 2) if not np.isnan(val) else 0.0
                    data.append({str(x_column): str(row[x_column]), str(y_column): clean_val})
                return {"chart_type": chart_type, "data": data, "x_key": str(x_column), "y_key": str(y_column)}
            else:
                # Value counts of x
                counts = df[x_column].value_counts().head(limit).reset_index()
                counts.columns = [x_column, "count"]
                for _, row in counts.iterrows():
                    data.append({str(x_column): str(row[x_column]), "count": int(row["count"])})
                return {"chart_type": chart_type, "data": data, "x_key": str(x_column), "y_key": "count"}

        elif chart_type == "pie":
            pie_limit = min(limit, 10)
            if y_column and y_column in df.columns and pd.api.types.is_numeric_dtype(df[y_column]):
                if aggregation == "mean":
                    grouped = df.groupby(x_column)[y_column].mean().reset_index()
                elif aggregation == "count":
                    grouped = df.groupby(x_column)[y_column].count().reset_index()
                else: # sum
                    grouped = df.groupby(x_column)[y_column].sum().reset_index()

                grouped = grouped.sort_values(by=y_column, ascending=False)
                top_grouped = grouped.head(pie_limit)
                other_sum = float(grouped.iloc[pie_limit:][y_column].sum()) if len(grouped) > pie_limit else 0.0

                for _, row in top_grouped.iterrows():
                    val = row[y_column]
                    clean_val = round(float(val), 2) if not np.isnan(val) else 0.0
                    data.append({str(x_column): str(row[x_column]), str(y_column): clean_val})

                if other_sum > 0:
                    data.append({str(x_column): "Other", str(y_column): round(other_sum, 2)})

                return {"chart_type": chart_type, "data": data, "x_key": str(x_column), "y_key": str(y_column)}
            else:
                counts = df[x_column].value_counts().reset_index()
                counts.columns = [x_column, "count"]
                top_counts = counts.head(pie_limit)
                other_count = int(counts.iloc[pie_limit:]["count"].sum()) if len(counts) > pie_limit else 0

                for _, row in top_counts.iterrows():
                    data.append({str(x_column): str(row[x_column]), "count": int(row["count"])})

                if other_count > 0:
                    data.append({str(x_column): "Other", "count": other_count})

                return {"chart_type": chart_type, "data": data, "x_key": str(x_column), "y_key": "count"}

        elif chart_type == "line":
            if y_column and y_column in df.columns:
                sub_df = df[[x_column, y_column]].dropna().head(limit)
                for _, row in sub_df.iterrows():
                    y_val = row[y_column]
                    clean_y = round(float(y_val), 2) if isinstance(y_val, (int, float)) and not np.isnan(y_val) else str(y_val)
                    data.append({str(x_column): str(row[x_column]), str(y_column): clean_y})
                return {"chart_type": chart_type, "data": data, "x_key": str(x_column), "y_key": str(y_column)}

        elif chart_type == "scatter":
            if not y_column or y_column not in df.columns:
                raise ValueError("Scatter plot requires both X and Y columns.")
            
            sub_df = df[[x_column, y_column]].dropna().head(100)
            for _, row in sub_df.iterrows():
                try:
                    x_v = float(row[x_column])
                    y_v = float(row[y_column])
                    data.append({"x": x_v, "y": y_v})
                except (ValueError, TypeError):
                    continue
            return {"chart_type": chart_type, "data": data, "x_key": "x", "y_key": "y", "x_label": x_column, "y_label": y_column}

        return {"chart_type": chart_type, "data": data, "x_key": x_column}

    @classmethod
    def apply_cleaning_action(cls, df: pd.DataFrame, action_type: str, params: Dict[str, Any]) -> Tuple[pd.DataFrame, str]:
        """Applies a data cleaning operation and returns (new_df, summary_description)."""
        new_df = df.copy()
        desc = ""

        if action_type == "remove_duplicates":
            before = len(new_df)
            new_df = new_df.drop_duplicates()
            removed = before - len(new_df)
            desc = f"Removed {removed} duplicate rows."

        elif action_type == "drop_missing_rows":
            threshold_cols = params.get("columns", None)
            before = len(new_df)
            if threshold_cols:
                new_df = new_df.dropna(subset=[c for c in threshold_cols if c in new_df.columns])
            else:
                new_df = new_df.dropna()
            removed = before - len(new_df)
            desc = f"Dropped {removed} rows with missing values."

        elif action_type == "impute_missing":
            col = params.get("column")
            strategy = params.get("strategy", "mean") # mean, median, mode, constant
            custom_val = params.get("custom_value")

            if col in new_df.columns:
                nulls_count = int(new_df[col].isna().sum())
                if pd.api.types.is_numeric_dtype(new_df[col]):
                    if strategy == "mean":
                        fill_val = new_df[col].mean()
                        new_df[col] = new_df[col].fillna(fill_val)
                        desc = f"Filled {nulls_count} missing values in '{col}' with mean ({round(fill_val, 2)})."
                    elif strategy == "median":
                        fill_val = new_df[col].median()
                        new_df[col] = new_df[col].fillna(fill_val)
                        desc = f"Filled {nulls_count} missing values in '{col}' with median ({round(fill_val, 2)})."
                    elif strategy == "mode":
                        mode_s = new_df[col].mode()
                        fill_val = mode_s.iloc[0] if not mode_s.empty else 0
                        new_df[col] = new_df[col].fillna(fill_val)
                        desc = f"Filled {nulls_count} missing values in '{col}' with mode ({fill_val})."
                    elif strategy == "constant" and custom_val is not None:
                        new_df[col] = new_df[col].fillna(float(custom_val))
                        desc = f"Filled {nulls_count} missing values in '{col}' with constant ({custom_val})."
                else:
                    # Categorical / string
                    if strategy == "mode":
                        mode_s = new_df[col].mode()
                        fill_val = mode_s.iloc[0] if not mode_s.empty else "Unknown"
                        new_df[col] = new_df[col].fillna(fill_val)
                        desc = f"Filled {nulls_count} missing values in '{col}' with mode ('{fill_val}')."
                    else:
                        fill_val = custom_val if custom_val is not None else "Missing"
                        new_df[col] = new_df[col].fillna(fill_val)
                        desc = f"Filled {nulls_count} missing values in '{col}' with '{fill_val}'."

        elif action_type == "drop_columns":
            cols_to_drop = params.get("columns", [])
            valid_cols = [c for c in cols_to_drop if c in new_df.columns]
            new_df = new_df.drop(columns=valid_cols)
            desc = f"Dropped columns: {', '.join(valid_cols)}."

        elif action_type == "rename_columns":
            rename_map = params.get("rename_map", {})
            valid_map = {k: v for k, v in rename_map.items() if k in new_df.columns and str(v).strip()}
            new_df = new_df.rename(columns=valid_map)
            desc = f"Renamed columns: {', '.join([f'{k} -> {v}' for k, v in valid_map.items()])}."

        elif action_type == "convert_types":
            col = params.get("column")
            target_type = params.get("target_type") # "numeric", "string", "datetime"
            if col in new_df.columns:
                if target_type == "numeric":
                    new_df[col] = pd.to_numeric(new_df[col], errors='coerce')
                    desc = f"Converted column '{col}' to numeric."
                elif target_type == "string":
                    new_df[col] = new_df[col].astype(str)
                    desc = f"Converted column '{col}' to string."
                elif target_type == "datetime":
                    new_df[col] = pd.to_datetime(new_df[col], errors='coerce')
                    desc = f"Converted column '{col}' to datetime."

        return new_df, desc
