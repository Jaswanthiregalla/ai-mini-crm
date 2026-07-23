import os

from openai import OpenAI


def summarize_customer_notes(
    customer_name: str,
    company: str | None,
    notes: list[str],
) -> str:
    api_key = os.getenv("OPENAI_API_KEY")

    if not api_key:
        raise ValueError("OPENAI_API_KEY is not configured")

    if not notes:
        raise ValueError("No customer notes are available to summarize")

    client = OpenAI(api_key=api_key)

    notes_text = "\n".join(
        f"{index}. {note}"
        for index, note in enumerate(notes, start=1)
    )

    prompt = f"""
You are an AI sales assistant helping a sales executive review a customer.

Customer name: {customer_name}
Company: {company or "Not provided"}

Customer notes:
{notes_text}

Create a concise CRM summary.

Include:
1. Customer's main interests or requirements
2. Important concerns or objections
3. Commitments or follow-ups already discussed
4. Recommended next action

Rules:
- Use only the supplied notes.
- Do not invent information.
- Keep the response under 180 words.
- Use clear bullet points.
""".strip()

    response = client.responses.create(
        model=os.getenv("OPENAI_MODEL", "gpt-5-mini"),
        input=prompt,
    )

    summary = response.output_text.strip()

    if not summary:
        raise ValueError("The AI provider returned an empty response")

    return summary