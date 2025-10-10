import subprocess

def generate_health_report(symptoms: list[str], history: str = "") -> str:
    """
    Uses MedLLaMA2 model from Ollama to generate a detailed health report.
    """
    prompt = f"""
Patient symptoms: {', '.join(symptoms)}.
Medical history: {history}.

Please generate a structured health report including:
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
        
        report_text = result.stdout.decode("utf-8").strip()
        return report_text

    except subprocess.CalledProcessError as e:
        error_msg = e.stderr.decode("utf-8") if e.stderr else str(e)
        return f"Error generating report: {error_msg}"

    except Exception as e:
        return f"Unexpected error: {str(e)}"
