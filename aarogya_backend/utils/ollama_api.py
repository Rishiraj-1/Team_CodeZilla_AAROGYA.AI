import subprocess
import re

def generate_health_report(symptoms: list[str], history: str = "") -> dict:
    """
    Structured health report from MedLLaMA2.
    Extracts Diagnosis, Tests, Treatment, Preventive.
    Handles multi-line output safely.
    """
    prompt = f"""
Patient symptoms: {', '.join(symptoms)}.
Medical history: {history}.

Generate a detailed health report including:
- Likely diagnosis
- Recommended tests
- Suggested treatment plan
- Preventive care tips
"""

    try:
        result = subprocess.run(
            ["ollama", "run", "medllama2"],
            input=prompt.encode("utf-8"),
            capture_output=True,
            check=True
        )
        text = result.stdout.decode("utf-8").strip()

        sections = {"diagnosis": "", "tests": "", "treatment": "", "preventive": ""}

        # Multi-pattern regex for each section
        diagnosis_matches = re.findall(r"(likely .*?\.|diagnosis[:\-].*?\.)", text, re.I)
        tests_matches = re.findall(r"(recommend(ed)? .*?\.|X-ray.*?\.|blood.*?\.)", text, re.I)
        treatment_matches = re.findall(r"(course of .*?\.|treat(ment|ment plan).*?\.|medications.*?\.)", text, re.I)
        preventive_matches = re.findall(r"(preventive .*?\.|tips .*?\.|encourage .*?\.|hygiene .*?\.)", text, re.I)

        # Flatten tuples into strings if regex returns groups
        sections["diagnosis"] = " ".join([m[0] if isinstance(m, tuple) else m for m in diagnosis_matches])
        sections["tests"] = " ".join([m[0] if isinstance(m, tuple) else m for m in tests_matches])
        sections["treatment"] = " ".join([m[0] if isinstance(m, tuple) else m for m in treatment_matches])
        sections["preventive"] = " ".join([m[0] if isinstance(m, tuple) else m for m in preventive_matches])

        # Fallback if nothing detected
        if all(not v for v in sections.values()):
            sections = {"raw": text}

        return sections

    except subprocess.CalledProcessError as e:
        error_msg = e.stderr.decode("utf-8") if e.stderr else str(e)
        return {"error": f"Ollama command failed: {error_msg}"}

    except Exception as e:
        return {"error": f"Unexpected error: {str(e)}"}
